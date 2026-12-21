<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Kledo\Payroll\Concerns\ResolvesPayrollOptions;
use App\Models\HrPayrollItem;
use App\Models\HrPayrollRun;
use App\Services\JournalPostingService;
use App\Services\PayrollCalculationService;
use App\Support\ResolvesCurrentCompany;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PayrollRunController extends Controller
{
    use ResolvesCurrentCompany;
    use ResolvesPayrollOptions;

    public function __construct(
        private readonly PayrollCalculationService $payrollService,
        private readonly JournalPostingService $journalService,
    ) {}

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $now = CarbonImmutable::now();

        $year = $request->integer('year', $now->year);
        if ($year < 2020 || $year > 2100) {
            $year = $now->year;
        }
        $month = $request->integer('month', $now->month);
        if ($month < 1 || $month > 12) {
            $month = $now->month;
        }

        $runsInYear = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->where('period_year', $year)
            ->get()
            ->keyBy('period_month');

        $months = [];
        foreach (PayrollCalculationService::MONTH_NAMES_ID as $m => $label) {
            $runForMonth = $runsInYear->get($m);
            $months[] = [
                'month' => $m,
                'label' => $label,
                'run_id' => $runForMonth instanceof HrPayrollRun ? $runForMonth->id : null,
                'status' => $runForMonth instanceof HrPayrollRun ? $runForMonth->status : null,
                'total_net' => $runForMonth instanceof HrPayrollRun ? (float) $runForMonth->total_net : 0.0,
                'posted_to_accounting' => $runForMonth instanceof HrPayrollRun ? $runForMonth->posted_to_accounting : false,
            ];
        }

        $allRuns = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->with('paymentAccount')
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->get()
            ->toBase()
            ->map(fn (HrPayrollRun $r): array => [
                'id' => $r->id,
                'number' => $r->number,
                'period_year' => $r->period_year,
                'period_month' => $r->period_month,
                'period_label' => $r->period_label,
                'payment_date' => $r->payment_date->toDateString(),
                'status' => $r->status,
                'employee_count' => $r->employee_count,
                'total_gross' => (float) $r->total_gross,
                'total_allowances' => (float) $r->total_allowances,
                'total_overtime' => (float) $r->total_overtime,
                'total_bpjs_company' => (float) $r->total_bpjs_company,
                'total_bpjs_employee' => (float) $r->total_bpjs_employee,
                'total_pph21' => (float) $r->total_pph21,
                'total_loan_deduction' => (float) $r->total_loan_deduction,
                'total_reimbursement' => (float) $r->total_reimbursement,
                'total_net' => (float) $r->total_net,
                'payment_account_id' => $r->payment_account_id ? (string) $r->payment_account_id : '',
                'payment_account_name' => $r->payment_account_id !== null ? $r->paymentAccount->name_id : '-',
                'posted_to_accounting' => $r->posted_to_accounting,
                'notes' => $r->notes ?? '',
            ])
            ->all();

        $selectedRunModel = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->where('period_year', $year)
            ->where('period_month', $month)
            ->with(['items.employee', 'paymentAccount'])
            ->first();

        $selectedRun = null;
        $slips = [];
        if ($selectedRunModel !== null) {
            $selectedRun = [
                'id' => $selectedRunModel->id,
                'number' => $selectedRunModel->number,
                'period_year' => $selectedRunModel->period_year,
                'period_month' => $selectedRunModel->period_month,
                'period_label' => $selectedRunModel->period_label,
                'payment_date' => $selectedRunModel->payment_date->toDateString(),
                'status' => $selectedRunModel->status,
                'employee_count' => $selectedRunModel->employee_count,
                'total_gross' => (float) $selectedRunModel->total_gross,
                'total_allowances' => (float) $selectedRunModel->total_allowances,
                'total_overtime' => (float) $selectedRunModel->total_overtime,
                'total_bpjs_company' => (float) $selectedRunModel->total_bpjs_company,
                'total_bpjs_employee' => (float) $selectedRunModel->total_bpjs_employee,
                'total_pph21' => (float) $selectedRunModel->total_pph21,
                'total_loan_deduction' => (float) $selectedRunModel->total_loan_deduction,
                'total_reimbursement' => (float) $selectedRunModel->total_reimbursement,
                'total_net' => (float) $selectedRunModel->total_net,
                'payment_account_id' => $selectedRunModel->payment_account_id ? (string) $selectedRunModel->payment_account_id : '',
                'payment_account_name' => $selectedRunModel->payment_account_id !== null ? $selectedRunModel->paymentAccount->name_id : '-',
                'posted_to_accounting' => $selectedRunModel->posted_to_accounting,
                'posted_at' => $selectedRunModel->posted_at?->toDateTimeString(),
                'notes' => $selectedRunModel->notes ?? '',
            ];

            $slips = $selectedRunModel->items
                ->toBase()
                ->map(fn (HrPayrollItem $item): array => [
                    'id' => $item->id,
                    'slip_number' => $item->slip_number,
                    'employee_id' => $item->hr_employee_id,
                    'employee_code' => $item->employee->employee_code,
                    'employee_name' => $item->employee->full_name,
                    'department' => $item->employee->department,
                    'job_title' => $item->employee->job_title ?? '-',
                    'bank_name' => $item->employee->bank_name ?? '-',
                    'bank_account_number' => $item->employee->bank_account_number ?? '-',
                    'base_salary' => (float) $item->base_salary,
                    'allowances' => (float) $item->allowances,
                    'overtime_pay' => (float) $item->overtime_pay,
                    'reimbursement_pay' => (float) $item->reimbursement_pay,
                    'gross_salary' => (float) $item->gross_salary,
                    'bpjs_kes_employee' => (float) $item->bpjs_kes_employee,
                    'bpjs_tk_employee' => (float) $item->bpjs_tk_employee,
                    'bpjs_company' => (float) $item->bpjs_company,
                    'pph21' => (float) $item->pph21,
                    'loan_deduction' => (float) $item->loan_deduction,
                    'other_deduction' => (float) $item->other_deduction,
                    'net_salary' => (float) $item->net_salary,
                    'attendance_days' => $item->attendance_days,
                    'late_count' => $item->late_count,
                    'sent_to_ess' => $item->sent_to_ess,
                ])
                ->all();
        }

        return Inertia::render('kledo/payroll/runs', [
            'companyName' => $company->name,
            'selectedYear' => $year,
            'selectedMonth' => $month,
            'months' => $months,
            'selectedRun' => $selectedRun,
            'slips' => $slips,
            'allRuns' => $allRuns,
            'bankAccounts' => $this->bankAccountOptions($company->id),
        ]);
    }

    public function generate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'period_year' => ['required', 'integer', 'min:2020', 'max:2100'],
            'period_month' => ['required', 'integer', 'min:1', 'max:12'],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'notes' => ['nullable', 'string'],
        ]);

        $run = $this->payrollService->generatePayrollRun(
            companyId: $company->id,
            year: (int) $validated['period_year'],
            month: (int) $validated['period_month'],
            paymentAccountId: ! empty($validated['payment_account_id']) ? (int) $validated['payment_account_id'] : null,
            userId: $request->user()?->id,
            notes: $validated['notes'] ?? null,
        );

        return redirect("/payroll/runs?year={$run->period_year}&month={$run->period_month}")
            ->with('success', "Payroll {$run->period_label} berhasil di-generate untuk {$run->employee_count} karyawan.");
    }

    public function postJournal(HrPayrollRun $payrollRun): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($payrollRun->company_id === $company->id, 403);

        $this->payrollService->postPayrollRunToAccounting($payrollRun);

        return back()->with('success', "Jurnal Payroll {$payrollRun->period_label} berhasil diposting ke Akuntansi Kledo.");
    }

    public function sendEss(HrPayrollRun $payrollRun): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($payrollRun->company_id === $company->id, 403);

        $payrollRun->items()->update(['sent_to_ess' => true]);

        return back()->with('success', "Slip gaji {$payrollRun->period_label} berhasil dikirim ke aplikasi ESS karyawan.");
    }

    public function update(Request $request, HrPayrollRun $payrollRun): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($payrollRun->company_id === $company->id, 403);

        $validated = $request->validate([
            'payment_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['draft', 'approved', 'paid'])],
            'payment_account_id' => ['nullable', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'notes' => ['nullable', 'string'],
        ]);

        $payrollRun->update($validated);

        return back()->with('success', 'Data periode payroll berhasil diperbarui.');
    }

    public function destroy(HrPayrollRun $payrollRun): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($payrollRun->company_id === $company->id, 403);

        $this->journalService->reverse($payrollRun);
        $payrollRun->delete();

        return back()->with('success', 'Periode payroll berhasil dihapus dan jurnal terkait dibatalkan.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $runs = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->get();

        foreach ($runs as $run) {
            $this->journalService->reverse($run);
            $run->delete();
        }

        return back()->with('success', 'Periode payroll terpilih berhasil dihapus.');
    }
}
