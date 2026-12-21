<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\AccountCategory;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\Tag;
use App\Models\Tax;
use App\Services\AutoNumberService;
use App\Services\ExportService;
use App\Services\JournalPostingService;
use App\Support\FiltersKledoTransactions;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExpenseController extends Controller
{
    use FiltersKledoTransactions;
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = Expense::query()
            ->where('company_id', $company->id)
            ->with(['contact', 'paidFromAccount', 'items.account']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $filters = $this->applyTransactionFilters($query, $request);

        $expenses = $query->latest('transaction_date')->get()->toBase()->map(fn (Expense $e): array => [
            'id' => $e->id,
            'number' => $e->number,
            'transaction_date' => $e->transaction_date->format('d/m/Y'),
            'transaction_date_raw' => $e->transaction_date->format('Y-m-d'),
            'contact_id' => $e->contact_id,
            'contact_name' => $e->contact->name ?? '-',
            'paid_from' => $e->pay_later ? 'Bayar Nanti' : ($e->paidFromAccount->name_id ?? '-'),
            'reference' => $e->reference,
            'message' => $e->message,
            'status' => $e->status,
            'remaining_amount' => $e->status === 'paid' ? 0.0 : (float) $e->total,
            'total' => (float) $e->total,
        ]);

        $baseSummaryQuery = Expense::query()->where('company_id', $company->id);
        $now = now();
        $monthQuery = (clone $baseSummaryQuery)->whereBetween('transaction_date', [
            $now->copy()->startOfMonth()->toDateString(),
            $now->copy()->endOfMonth()->toDateString(),
        ]);
        $thirtyDaysQuery = (clone $baseSummaryQuery)->whereBetween('transaction_date', [
            $now->copy()->subDays(30)->toDateString(),
            $now->toDateString(),
        ]);
        $unpaidQuery = (clone $baseSummaryQuery)->where('status', '!=', 'paid');
        $overdueQuery = (clone $baseSummaryQuery)->where('status', '!=', 'paid')->whereDate('transaction_date', '<', $now->toDateString());

        return Inertia::render('kledo/expenses/index', [
            'expenses' => $expenses,
            'activeStatus' => $status,
            'filters' => $filters,
            'filterOptions' => $this->filterOptions($company->id),
            'summary' => [
                'month_total' => (float) $monthQuery->sum('total'),
                'month_count' => $monthQuery->count(),
                'thirty_days_total' => (float) $thirtyDaysQuery->sum('total'),
                'thirty_days_count' => $thirtyDaysQuery->count(),
                'unpaid_total' => (float) $unpaidQuery->sum('total'),
                'unpaid_count' => $unpaidQuery->count(),
                'overdue_total' => (float) $overdueQuery->sum('total'),
                'overdue_count' => $overdueQuery->count(),
            ],
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/expenses/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'expense'),
            'bankAccounts' => Account::query()->where('company_id', $company->id)->where('category', AccountCategory::CashAndBank)->get(['id', 'code', 'name_id']),
            'expenseAccounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id']),
            'contacts' => Contact::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name', 'company_name']),
            'taxes' => Tax::query()->where('company_id', $company->id)->get(['id', 'name', 'rate']),
            'tags' => Tag::query()->where('company_id', $company->id)->get(['id', 'name']),
        ]);
    }

    public function store(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'paid_from_account_id' => ['nullable', 'exists:accounts,id'],
            'pay_later' => ['boolean'],
            'contact_id' => ['nullable', 'exists:contacts,id'],
            'transaction_date' => ['required', 'date'],
            'number' => ['nullable', 'string', 'max:50'],
            'reference' => ['nullable', 'string', 'max:255'],
            'tag_per_item' => ['boolean'],
            'tax_inclusive' => ['boolean'],
            'withholding_amount' => ['numeric', 'min:0'],
            'message' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.account_id' => ['required', 'exists:accounts,id'],
            'items.*.description' => ['nullable', 'string'],
            'items.*.tax_id' => ['nullable', 'exists:taxes,id'],
            'items.*.amount' => ['required', 'numeric', 'min:0.01'],
            'items.*.tag_id' => ['nullable', 'exists:tags,id'],
        ]);

        DB::transaction(function () use ($company, $validated, $autoNumberService, $journalPostingService): void {
            $payLater = (bool) ($validated['pay_later'] ?? false);
            $taxInclusive = (bool) ($validated['tax_inclusive'] ?? false);
            $taxRates = Tax::query()->where('company_id', $company->id)->pluck('rate', 'id');

            /** @var array<int, array<string, mixed>> $rawItems */
            $rawItems = $validated['items'];
            $subtotal = 0.0;
            $journalLines = [];

            foreach ($rawItems as $item) {
                $amount = (float) $item['amount'];
                $rate = ! empty($item['tax_id']) ? (float) ($taxRates[$item['tax_id']] ?? 0) : 0.0;
                $taxAmount = $rate > 0
                    ? ($taxInclusive ? round($amount - ($amount / (1 + $rate / 100)), 2) : round($amount * ($rate / 100), 2))
                    : 0.0;
                $lineTotal = $taxInclusive ? $amount : ($amount + $taxAmount);
                $subtotal += $lineTotal;

                $journalLines[] = [
                    'account_id' => (int) $item['account_id'],
                    'debit' => $lineTotal,
                    'credit' => 0,
                    'description' => $item['description'] ?? null,
                    'tag_id' => $item['tag_id'] ?? null,
                ];
            }

            $withholding = (float) ($validated['withholding_amount'] ?? 0);
            $total = round($subtotal, 2);
            $remaining = $payLater ? max(0.0, $total - $withholding) : 0.0;
            $number = ! empty($validated['number']) ? $validated['number'] : $autoNumberService->generate($company->id, 'expense');

            $expense = Expense::query()->create([
                'company_id' => $company->id,
                'paid_from_account_id' => $payLater ? null : ($validated['paid_from_account_id'] ?? null),
                'pay_later' => $payLater,
                'contact_id' => $validated['contact_id'] ?? null,
                'transaction_date' => $validated['transaction_date'],
                'number' => $number,
                'reference' => $validated['reference'] ?? null,
                'tag_per_item' => (bool) ($validated['tag_per_item'] ?? false),
                'tax_inclusive' => $taxInclusive,
                'subtotal' => $subtotal,
                'withholding_amount' => $withholding,
                'total' => $total,
                'remaining_amount' => $remaining,
                'message' => $validated['message'] ?? null,
                'status' => $payLater ? 'unpaid' : 'paid',
            ]);

            foreach ($rawItems as $item) {
                $expense->items()->create([
                    'account_id' => $item['account_id'],
                    'description' => $item['description'] ?? null,
                    'tax_id' => $item['tax_id'] ?? null,
                    'amount' => $item['amount'],
                    'tag_id' => $item['tag_id'] ?? null,
                ]);
            }

            $creditAccountId = $payLater
                ? Account::query()->where('company_id', $company->id)->where('code', '2-20100')->value('id')
                : ($validated['paid_from_account_id'] ?? Account::query()->where('company_id', $company->id)->where('code', '1-10001')->value('id'));

            if ($creditAccountId !== null && $total > 0) {
                $journalLines[] = [
                    'account_id' => (int) $creditAccountId,
                    'debit' => 0,
                    'credit' => $total,
                ];

                $journalPostingService->post(
                    $company->id,
                    $expense,
                    $validated['transaction_date'],
                    $number,
                    'Biaya '.$number,
                    $journalLines,
                );
            }
        });

        return to_route('kledo.expenses.index')->with('success', 'Biaya berhasil disimpan.');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = Expense::query()
            ->where('company_id', $company->id)
            ->with('contact')
            ->latest('transaction_date')
            ->get()
            ->toBase()
            ->map(fn (Expense $e): array => [
                $e->number,
                $e->transaction_date->format('d/m/Y'),
                $e->contact->name ?? '-',
                $e->status,
                (string) $e->total,
            ]);

        return $exportService->streamCsv(
            'biaya.csv',
            ['Nomor', 'Tanggal', 'Penerima', 'Status', 'Total'],
            $rows,
        );
    }

    public function update(Request $request, Expense $expense): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($expense->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['paid', 'unpaid'])],
            'message' => ['nullable', 'string'],
        ]);

        $expense->update([
            'transaction_date' => $validated['transaction_date'],
            'reference' => $validated['reference'] ?? null,
            'status' => $validated['status'],
            'pay_later' => $validated['status'] === 'unpaid',
            'remaining_amount' => $validated['status'] === 'paid' ? 0 : (float) $expense->total,
            'message' => $validated['message'] ?? null,
        ]);

        return back()->with('success', 'Biaya berhasil diperbarui.');
    }

    public function destroy(
        Expense $expense,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        abort_if($expense->company_id !== $company->id, 404);

        DB::transaction(function () use ($expense, $journalPostingService): void {
            $journalPostingService->reverse($expense);
            $expense->delete();
        });

        return back()->with('success', 'Biaya berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::in(['paid', 'unpaid'])],
        ]);

        $expenses = Expense::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->get();

        foreach ($expenses as $expense) {
            $expense->update([
                'status' => $validated['status'],
                'pay_later' => $validated['status'] === 'unpaid',
                'remaining_amount' => $validated['status'] === 'paid' ? 0 : (float) $expense->total,
            ]);
        }

        return back()->with('success', 'Status biaya terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(
        Request $request,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        DB::transaction(function () use ($company, $validated, $journalPostingService): void {
            $expenses = Expense::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->get();

            foreach ($expenses as $expense) {
                $journalPostingService->reverse($expense);
                $expense->delete();
            }
        });

        return back()->with('success', 'Biaya terpilih berhasil dihapus (soft delete).');
    }
}
