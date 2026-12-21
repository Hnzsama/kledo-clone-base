<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Enums\AccountCategory;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Kledo\Payroll\Concerns\ResolvesPayrollOptions;
use App\Models\Account;
use App\Models\HrCashAdvance;
use App\Models\HrReimbursement;
use App\Services\JournalPostingService;
use App\Services\PayrollCalculationService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PayrollFinanceController extends Controller
{
    use ResolvesCurrentCompany;
    use ResolvesPayrollOptions;

    public function __construct(
        private readonly PayrollCalculationService $payrollService,
        private readonly JournalPostingService $journalService,
    ) {}

    public function index(): Response
    {
        $company = $this->currentCompany();

        $cashAdvances = HrCashAdvance::query()
            ->where('company_id', $company->id)
            ->with(['employee', 'paymentAccount'])
            ->latest('request_date')
            ->get()
            ->toBase()
            ->map(fn (HrCashAdvance $a): array => [
                'id' => $a->id,
                'hr_employee_id' => (string) $a->hr_employee_id,
                'employee_code' => $a->employee->employee_code,
                'employee_name' => $a->employee->full_name,
                'department' => $a->employee->department,
                'number' => $a->number,
                'request_date' => $a->request_date->toDateString(),
                'amount' => (float) $a->amount,
                'remaining_amount' => (float) $a->remaining_amount,
                'installment_months' => $a->installment_months,
                'monthly_deduction' => (float) $a->monthly_deduction,
                'status' => $a->status,
                'payment_account_id' => $a->payment_account_id ? (string) $a->payment_account_id : '',
                'payment_account_name' => $a->payment_account_id !== null ? $a->paymentAccount->name_id : '-',
                'reason' => $a->reason ?? '',
                'posted_to_accounting' => $a->posted_to_accounting,
            ])
            ->all();

        $reimbursements = HrReimbursement::query()
            ->where('company_id', $company->id)
            ->with(['employee', 'paymentAccount', 'expenseAccount'])
            ->latest('request_date')
            ->get()
            ->toBase()
            ->map(fn (HrReimbursement $r): array => [
                'id' => $r->id,
                'hr_employee_id' => (string) $r->hr_employee_id,
                'employee_code' => $r->employee->employee_code,
                'employee_name' => $r->employee->full_name,
                'department' => $r->employee->department,
                'number' => $r->number,
                'request_date' => $r->request_date->toDateString(),
                'category' => $r->category,
                'amount' => (float) $r->amount,
                'status' => $r->status,
                'payment_account_id' => $r->payment_account_id ? (string) $r->payment_account_id : '',
                'payment_account_name' => $r->payment_account_id !== null ? $r->paymentAccount->name_id : '-',
                'expense_account_id' => $r->expense_account_id ? (string) $r->expense_account_id : '',
                'expense_account_name' => $r->expense_account_id !== null ? $r->expenseAccount->name_id : '-',
                'description' => $r->description ?? '',
                'posted_to_accounting' => $r->posted_to_accounting,
            ])
            ->all();

        $expenseAccounts = Account::query()
            ->where('company_id', $company->id)
            ->whereIn('category', [AccountCategory::Expense->value, AccountCategory::CostOfGoodsSold->value, AccountCategory::OtherExpense->value])
            ->orderBy('code')
            ->get()
            ->toBase()
            ->map(fn (Account $acc): array => [
                'id' => (string) $acc->id,
                'code' => $acc->code,
                'name' => "{$acc->code} - {$acc->name_id}",
            ])
            ->all();

        return Inertia::render('kledo/payroll/finance', [
            'companyName' => $company->name,
            'cashAdvances' => $cashAdvances,
            'reimbursements' => $reimbursements,
            'employees' => $this->employeeOptions($company->id),
            'bankAccounts' => $this->bankAccountOptions($company->id),
            'expenseAccounts' => $expenseAccounts,
        ]);
    }

    public function storeCashAdvance(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'request_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'installment_months' => ['required', 'integer', 'min:1', 'max:36'],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'reason' => ['nullable', 'string'],
        ]);

        $amount = round((float) $validated['amount'], 2);
        $months = (int) $validated['installment_months'];
        $seq = HrCashAdvance::withTrashed()->where('company_id', $company->id)->count() + 1;

        HrCashAdvance::query()->create([
            'company_id' => $company->id,
            'hr_employee_id' => (int) $validated['hr_employee_id'],
            'number' => sprintf('KSB/%05d', $seq),
            'request_date' => $validated['request_date'],
            'amount' => $amount,
            'remaining_amount' => $amount,
            'installment_months' => $months,
            'monthly_deduction' => round($amount / $months, 2),
            'status' => 'waiting',
            'payment_account_id' => ! empty($validated['payment_account_id']) ? (int) $validated['payment_account_id'] : null,
            'reason' => $validated['reason'] ?? null,
        ]);

        return back()->with('success', 'Pengajuan kasbon karyawan berhasil dibuat.');
    }

    public function updateCashAdvance(Request $request, HrCashAdvance $cashAdvance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($cashAdvance->company_id === $company->id, 403);

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'request_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'installment_months' => ['required', 'integer', 'min:1', 'max:36'],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'reason' => ['nullable', 'string'],
        ]);

        $amount = round((float) $validated['amount'], 2);
        $months = (int) $validated['installment_months'];

        $cashAdvance->update([
            'hr_employee_id' => (int) $validated['hr_employee_id'],
            'request_date' => $validated['request_date'],
            'amount' => $amount,
            'remaining_amount' => $cashAdvance->status === 'settled' ? 0.0 : $amount,
            'installment_months' => $months,
            'monthly_deduction' => round($amount / $months, 2),
            'payment_account_id' => ! empty($validated['payment_account_id']) ? (int) $validated['payment_account_id'] : null,
            'reason' => $validated['reason'] ?? null,
        ]);

        return back()->with('success', 'Data kasbon berhasil diperbarui.');
    }

    public function updateCashAdvanceStatus(Request $request, HrCashAdvance $cashAdvance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($cashAdvance->company_id === $company->id, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['waiting', 'approved', 'disbursed', 'settled', 'rejected'])],
        ]);

        $cashAdvance->update([
            'status' => $validated['status'],
            'remaining_amount' => $validated['status'] === 'settled' ? 0.0 : $cashAdvance->remaining_amount,
        ]);

        if ($validated['status'] === 'disbursed') {
            $this->payrollService->postCashAdvanceToAccounting($cashAdvance->fresh() ?? $cashAdvance);
        }

        return back()->with('success', 'Status kasbon berhasil diperbarui.');
    }

    public function destroyCashAdvance(HrCashAdvance $cashAdvance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($cashAdvance->company_id === $company->id, 403);

        $this->journalService->reverse($cashAdvance);
        $cashAdvance->delete();

        return back()->with('success', 'Data kasbon berhasil dihapus.');
    }

    public function bulkDestroyCashAdvances(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $items = HrCashAdvance::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->get();

        foreach ($items as $item) {
            $this->journalService->reverse($item);
            $item->delete();
        }

        return back()->with('success', 'Kasbon terpilih berhasil dihapus.');
    }

    public function storeReimbursement(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'request_date' => ['required', 'date'],
            'category' => ['required', 'string', 'max:60'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'expense_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'description' => ['nullable', 'string'],
        ]);

        $seq = HrReimbursement::withTrashed()->where('company_id', $company->id)->count() + 1;

        HrReimbursement::query()->create([
            'company_id' => $company->id,
            'hr_employee_id' => (int) $validated['hr_employee_id'],
            'number' => sprintf('RMB/%05d', $seq),
            'request_date' => $validated['request_date'],
            'category' => $validated['category'],
            'amount' => round((float) $validated['amount'], 2),
            'status' => 'waiting',
            'payment_account_id' => ! empty($validated['payment_account_id']) ? (int) $validated['payment_account_id'] : null,
            'expense_account_id' => ! empty($validated['expense_account_id']) ? (int) $validated['expense_account_id'] : null,
            'description' => $validated['description'] ?? null,
        ]);

        return back()->with('success', 'Klaim reimburse berhasil diajukan.');
    }

    public function updateReimbursement(Request $request, HrReimbursement $reimbursement): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($reimbursement->company_id === $company->id, 403);

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'request_date' => ['required', 'date'],
            'category' => ['required', 'string', 'max:60'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'expense_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'description' => ['nullable', 'string'],
        ]);

        $reimbursement->update([
            ...$validated,
            'amount' => round((float) $validated['amount'], 2),
            'payment_account_id' => ! empty($validated['payment_account_id']) ? (int) $validated['payment_account_id'] : null,
            'expense_account_id' => ! empty($validated['expense_account_id']) ? (int) $validated['expense_account_id'] : null,
        ]);

        return back()->with('success', 'Data reimburse berhasil diperbarui.');
    }

    public function updateReimbursementStatus(Request $request, HrReimbursement $reimbursement): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($reimbursement->company_id === $company->id, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['waiting', 'approved', 'paid', 'rejected'])],
        ]);

        $reimbursement->update([
            'status' => $validated['status'],
        ]);

        if ($validated['status'] === 'paid') {
            $this->payrollService->postReimbursementToAccounting($reimbursement->fresh() ?? $reimbursement);
        }

        return back()->with('success', 'Status reimburse berhasil diperbarui.');
    }

    public function destroyReimbursement(HrReimbursement $reimbursement): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($reimbursement->company_id === $company->id, 403);

        $this->journalService->reverse($reimbursement);
        $reimbursement->delete();

        return back()->with('success', 'Data reimburse berhasil dihapus.');
    }

    public function bulkDestroyReimbursements(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $items = HrReimbursement::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->get();

        foreach ($items as $item) {
            $this->journalService->reverse($item);
            $item->delete();
        }

        return back()->with('success', 'Reimburse terpilih berhasil dihapus.');
    }
}
