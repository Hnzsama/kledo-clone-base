<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\AccountCategory;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Services\ExportService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AccountController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->withSum('journalLines as total_debit', 'debit')
            ->withSum('journalLines as total_credit', 'credit')
            ->orderBy('code')
            ->get()
            ->toBase()
            ->map(function (Account $account): array {
                $debit = (float) ($account->getAttribute('total_debit') ?? 0);
                $credit = (float) ($account->getAttribute('total_credit') ?? 0);
                $opening = (float) $account->opening_balance;

                $balance = $account->category->normalBalance() === 'debit'
                    ? $opening + ($debit - $credit)
                    : $opening + ($credit - $debit);

                return [
                    'id' => $account->id,
                    'code' => $account->code,
                    'name_id' => $account->name_id,
                    'name_en' => $account->name_en,
                    'category' => $account->category->value,
                    'category_label' => $account->category->label(),
                    'is_bank' => $account->is_bank,
                    'parent_id' => $account->parent_id,
                    'opening_balance' => (float) $account->opening_balance,
                    'bank_balance' => (float) $account->bank_balance,
                    'balance' => round($balance, 2),
                ];
            });

        $categories = collect(AccountCategory::cases())->map(fn (AccountCategory $c) => [
            'value' => $c->value,
            'label' => $c->label(),
        ]);

        return Inertia::render('kledo/accounts/index', [
            'accounts' => $accounts,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name_id' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('accounts', 'code')->where('company_id', $company->id),
            ],
            'category' => ['required', Rule::enum(AccountCategory::class)],
            'parent_id' => ['nullable', 'exists:accounts,id'],
        ]);

        $category = AccountCategory::from($validated['category']);

        Account::query()->create([
            'company_id' => $company->id,
            'name_id' => $validated['name_id'],
            'name_en' => ! empty($validated['name_en']) ? $validated['name_en'] : $validated['name_id'],
            'code' => $validated['code'],
            'category' => $category,
            'parent_id' => $validated['parent_id'] ?? null,
            'is_bank' => $category === AccountCategory::CashAndBank,
        ]);

        return back()->with('success', 'Akun berhasil ditambahkan.');
    }

    public function update(Request $request, Account $account): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($account->company_id !== $company->id, 404);

        $validated = $request->validate([
            'name_id' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('accounts', 'code')->where('company_id', $company->id)->ignore($account->id),
            ],
            'category' => ['required', Rule::enum(AccountCategory::class)],
            'opening_balance' => ['nullable', 'numeric'],
            'bank_balance' => ['nullable', 'numeric'],
        ]);

        $category = AccountCategory::from($validated['category']);

        $account->update([
            'name_id' => $validated['name_id'],
            'name_en' => ! empty($validated['name_en']) ? $validated['name_en'] : $validated['name_id'],
            'code' => $validated['code'],
            'category' => $category,
            'is_bank' => $category === AccountCategory::CashAndBank,
            'opening_balance' => $validated['opening_balance'] ?? $account->opening_balance,
            'bank_balance' => $validated['bank_balance'] ?? $account->bank_balance,
        ]);

        return back()->with('success', 'Akun berhasil diperbarui.');
    }

    public function destroy(Account $account): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($account->company_id !== $company->id, 404);

        $account->delete();

        return back()->with('success', 'Akun berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'category' => ['required', Rule::enum(AccountCategory::class)],
        ]);

        $category = AccountCategory::from($validated['category']);

        Account::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update([
                'category' => $category->value,
                'is_bank' => $category === AccountCategory::CashAndBank,
            ]);

        return back()->with('success', 'Kategori akun terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        Account::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Akun terpilih berhasil dihapus (soft delete).');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get()
            ->toBase()
            ->map(fn (Account $a): array => [
                $a->code,
                $a->name_id,
                $a->name_en ?? $a->name_id,
                $a->category->label(),
                (string) $a->opening_balance,
            ]);

        return $exportService->streamCsv(
            'daftar-akun.csv',
            ['Kode', 'Nama (ID)', 'Nama (EN)', 'Kategori', 'Saldo Awal'],
            $rows,
        );
    }
}
