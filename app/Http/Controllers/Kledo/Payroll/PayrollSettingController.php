<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Setting;
use App\Services\PayrollCalculationService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PayrollSettingController extends Controller
{
    use ResolvesCurrentCompany;

    public function __construct(
        private readonly PayrollCalculationService $payrollService,
    ) {}

    public function index(): Response
    {
        $company = $this->currentCompany();

        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get()
            ->toBase()
            ->map(fn (Account $acc): array => [
                'id' => (string) $acc->id,
                'code' => $acc->code,
                'name' => "{$acc->code} - {$acc->name_id}",
                'category' => $acc->category->value,
                'is_bank' => $acc->is_bank,
            ])
            ->all();

        $coa = $this->payrollService->getCoaMapping($company->id);
        $rules = $this->payrollService->getPayrollRules($company->id);

        return Inertia::render('kledo/payroll/settings', [
            'companyName' => $company->name,
            'coaMapping' => array_map('strval', $coa),
            'payrollRules' => $rules,
            'accounts' => $accounts,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'coa_mapping' => ['required', 'array'],
            'coa_mapping.salary_expense_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.bpjs_expense_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.pph21_payable_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.bpjs_payable_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.loan_receivable_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.reimbursement_expense_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'coa_mapping.payment_account_id' => ['required', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'payroll_rules' => ['required', 'array'],
            'payroll_rules.overtime_enabled' => ['boolean'],
            'payroll_rules.overtime_hourly_divisor' => ['required', 'integer', 'min:100', 'max:300'],
            'payroll_rules.pph21_enabled' => ['boolean'],
            'payroll_rules.bpjs_kes_enabled' => ['boolean'],
            'payroll_rules.bpjs_tk_enabled' => ['boolean'],
            'payroll_rules.thr_multiplier' => ['required', 'numeric', 'min:0.5', 'max:5'],
            'payroll_rules.prorate_basis' => ['required', Rule::in(['working_days', 'calendar_days'])],
            'payroll_rules.rounding_mode' => ['required', Rule::in(['none', 'nearest_100', 'nearest_1000'])],
            'payroll_rules.company_bank_name' => ['required', 'string', 'max:60'],
            'payroll_rules.company_bank_account' => ['required', 'string', 'max:60'],
            'payroll_rules.company_bank_holder' => ['required', 'string', 'max:120'],
            'payroll_rules.payday_date' => ['required', 'integer', 'min:1', 'max:28'],
        ]);

        Setting::query()->updateOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'payroll',
                'key' => 'coa_mapping',
            ],
            [
                'value' => $validated['coa_mapping'],
            ],
        );

        Setting::query()->updateOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'payroll',
                'key' => 'payroll_rules',
            ],
            [
                'value' => $validated['payroll_rules'],
            ],
        );

        return back()->with('success', 'Pengaturan HR & Payroll & pemetaan akun COA Kledo berhasil disimpan.');
    }
}
