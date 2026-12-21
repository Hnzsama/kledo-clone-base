<?php

namespace App\Services;

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\HrAttendance;
use App\Models\HrCashAdvance;
use App\Models\HrEmployee;
use App\Models\HrPayrollItem;
use App\Models\HrPayrollRun;
use App\Models\HrReimbursement;
use App\Models\Setting;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class PayrollCalculationService
{
    public function __construct(
        private readonly JournalPostingService $journalService,
    ) {}

    /**
     * @var array<int, string>
     */
    public const MONTH_NAMES_ID = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    /**
     * @return array{
     *     salary_expense_account_id: int,
     *     bpjs_expense_account_id: int,
     *     pph21_payable_account_id: int,
     *     bpjs_payable_account_id: int,
     *     loan_receivable_account_id: int,
     *     reimbursement_expense_account_id: int,
     *     payment_account_id: int
     * }
     */
    public function getCoaMapping(int $companyId): array
    {
        $setting = Setting::query()
            ->where('company_id', $companyId)
            ->where('group', 'payroll')
            ->where('key', 'coa_mapping')
            ->first();
        $saved = $setting instanceof Setting && is_array($setting->value) ? $setting->value : [];

        $accountsByCode = Account::query()
            ->where('company_id', $companyId)
            ->get()
            ->keyBy('code');

        $validIds = $accountsByCode->pluck('id')->all();

        $resolveAccount = function (string $key, array $preferredCodes, ?AccountCategory $fallbackCategory) use ($saved, $accountsByCode, $validIds, $companyId): int {
            $configuredId = isset($saved[$key]) ? (int) $saved[$key] : 0;
            if ($configuredId > 0 && in_array($configuredId, $validIds, true)) {
                return $configuredId;
            }

            foreach ($preferredCodes as $code) {
                $match = $accountsByCode->get($code);
                if ($match instanceof Account) {
                    return $match->id;
                }
            }

            if ($fallbackCategory !== null) {
                $catAccount = Account::query()
                    ->where('company_id', $companyId)
                    ->where('category', $fallbackCategory)
                    ->orderBy('code')
                    ->first();
                if ($catAccount instanceof Account) {
                    return $catAccount->id;
                }
            }

            return Account::query()->where('company_id', $companyId)->orderBy('id')->value('id') ?? 1;
        };

        return [
            'salary_expense_account_id' => $resolveAccount('salary_expense_account_id', ['6-60300', '6-60000'], AccountCategory::Expense),
            'bpjs_expense_account_id' => $resolveAccount('bpjs_expense_account_id', ['6-60310', '6-60300', '6-60000'], AccountCategory::Expense),
            'pph21_payable_account_id' => $resolveAccount('pph21_payable_account_id', ['2-20600', '2-20500', '2-20100'], AccountCategory::OtherCurrentLiability),
            'bpjs_payable_account_id' => $resolveAccount('bpjs_payable_account_id', ['2-20650', '2-20600', '2-20100'], AccountCategory::OtherCurrentLiability),
            'loan_receivable_account_id' => $resolveAccount('loan_receivable_account_id', ['1-10150', '1-10100'], AccountCategory::AccountsReceivable),
            'reimbursement_expense_account_id' => $resolveAccount('reimbursement_expense_account_id', ['6-60000', '6-60200'], AccountCategory::Expense),
            'payment_account_id' => $resolveAccount('payment_account_id', ['1-10002', '1-10001'], AccountCategory::CashAndBank),
        ];
    }

    /**
     * @return array{
     *     overtime_enabled: bool,
     *     overtime_hourly_divisor: int,
     *     pph21_enabled: bool,
     *     bpjs_kes_enabled: bool,
     *     bpjs_tk_enabled: bool,
     *     thr_multiplier: float,
     *     prorate_basis: string,
     *     rounding_mode: string,
     *     company_bank_name: string,
     *     company_bank_account: string,
     *     company_bank_holder: string,
     *     payday_date: int
     * }
     */
    public function getPayrollRules(int $companyId): array
    {
        $setting = Setting::query()
            ->where('company_id', $companyId)
            ->where('group', 'payroll')
            ->where('key', 'payroll_rules')
            ->first();
        $saved = $setting instanceof Setting && is_array($setting->value) ? $setting->value : [];

        return [
            'overtime_enabled' => (bool) ($saved['overtime_enabled'] ?? true),
            'overtime_hourly_divisor' => max(1, (int) ($saved['overtime_hourly_divisor'] ?? 173)),
            'pph21_enabled' => (bool) ($saved['pph21_enabled'] ?? true),
            'bpjs_kes_enabled' => (bool) ($saved['bpjs_kes_enabled'] ?? true),
            'bpjs_tk_enabled' => (bool) ($saved['bpjs_tk_enabled'] ?? true),
            'thr_multiplier' => (float) ($saved['thr_multiplier'] ?? 1.0),
            'prorate_basis' => (string) ($saved['prorate_basis'] ?? 'working_days'),
            'rounding_mode' => (string) ($saved['rounding_mode'] ?? 'none'),
            'company_bank_name' => (string) ($saved['company_bank_name'] ?? 'BCA'),
            'company_bank_account' => (string) ($saved['company_bank_account'] ?? '5210-8899-1122'),
            'company_bank_holder' => (string) ($saved['company_bank_holder'] ?? 'PT Nusantara Niaga Sejahtera'),
            'payday_date' => max(1, min(28, (int) ($saved['payday_date'] ?? 25))),
        ];
    }

    /**
     * @param  array<string, mixed>  $rules
     * @return array{
     *     base_salary: float,
     *     allowances: float,
     *     overtime_pay: float,
     *     reimbursement_pay: float,
     *     gross_salary: float,
     *     bpjs_kes_employee: float,
     *     bpjs_tk_employee: float,
     *     bpjs_company: float,
     *     pph21: float,
     *     loan_deduction: float,
     *     other_deduction: float,
     *     net_salary: float
     * }
     */
    public function calculateEmployeeSlip(
        HrEmployee $employee,
        int $year,
        int $month,
        array $rules,
        float $overtimeMinutes = 0.0,
        int $attendanceDays = 22,
        int $lateCount = 0,
        float $loanDeduction = 0.0,
        float $reimbursementPay = 0.0,
    ): array {
        $baseSalary = round((float) $employee->base_salary, 2);
        $allowances = round(
            (float) $employee->position_allowance
            + (float) $employee->transport_allowance
            + (float) $employee->meal_allowance,
            2,
        );

        $overtimePay = 0.0;
        if (($rules['overtime_enabled'] ?? true) && $overtimeMinutes > 0 && $baseSalary > 0) {
            $divisor = max(1, (int) ($rules['overtime_hourly_divisor'] ?? 173));
            $hourlyRate = $baseSalary / $divisor;
            $hours = $overtimeMinutes / 60.0;
            $overtimePay = round($hours * 1.5 * $hourlyRate, 2);
        }

        $grossSalary = round($baseSalary + $allowances + $overtimePay, 2);
        $reimbursementPay = round(max(0.0, $reimbursementPay), 2);
        $loanDeduction = round(max(0.0, $loanDeduction), 2);

        $bpjsKesEmployee = 0.0;
        $bpjsKesCompany = 0.0;
        if (($rules['bpjs_kes_enabled'] ?? true) && $employee->bpjs_kesehatan_active && $baseSalary > 0) {
            $bpjsKesBase = min($grossSalary, 12000000.0);
            $bpjsKesEmployee = round($bpjsKesBase * 0.01, 2);
            $bpjsKesCompany = round($bpjsKesBase * 0.04, 2);
        }

        $bpjsTkEmployee = 0.0;
        $bpjsTkCompany = 0.0;
        if (($rules['bpjs_tk_enabled'] ?? true) && $employee->bpjs_ketenagakerjaan_active && $baseSalary > 0) {
            $jhtBase = $grossSalary;
            $jpBase = min($grossSalary, 10042300.0);
            // Employee: JHT 2% + JP 1%
            $bpjsTkEmployee = round(($jhtBase * 0.02) + ($jpBase * 0.01), 2);
            // Company: JHT 3.7% + JP 2% + JKK 0.24% + JKM 0.3%
            $bpjsTkCompany = round(
                ($jhtBase * 0.037) + ($jpBase * 0.02) + ($jhtBase * 0.0024) + ($jhtBase * 0.003),
                2,
            );
        }

        $bpjsCompany = round($bpjsKesCompany + $bpjsTkCompany, 2);

        $pph21 = 0.0;
        if (($rules['pph21_enabled'] ?? true) && $grossSalary > 0) {
            $pph21 = $this->calculateMonthlyPph21($grossSalary, $employee->marital_status);
        }

        $totalDeductions = round($bpjsKesEmployee + $bpjsTkEmployee + $pph21 + $loanDeduction, 2);
        $netSalary = round(max(0.0, $grossSalary + $reimbursementPay - $totalDeductions), 2);

        return [
            'base_salary' => $baseSalary,
            'allowances' => $allowances,
            'overtime_pay' => $overtimePay,
            'reimbursement_pay' => $reimbursementPay,
            'gross_salary' => $grossSalary,
            'bpjs_kes_employee' => $bpjsKesEmployee,
            'bpjs_tk_employee' => $bpjsTkEmployee,
            'bpjs_company' => $bpjsCompany,
            'pph21' => $pph21,
            'loan_deduction' => $loanDeduction,
            'other_deduction' => 0.0,
            'net_salary' => $netSalary,
        ];
    }

    private function calculateMonthlyPph21(float $grossMonthly, string $maritalStatus): float
    {
        // Simplified Indonesian TER category adjustment using PTKP threshold
        $ptkpMonthlyFactor = match ($maritalStatus) {
            'TK/1', 'K/0' => 5850000.0,
            'K/1' => 6300000.0,
            'K/2' => 6750000.0,
            'K/3' => 7200000.0,
            default => 5400000.0,
        };

        if ($grossMonthly <= $ptkpMonthlyFactor) {
            return 0.0;
        }

        $effectiveRate = match (true) {
            $grossMonthly <= 6500000.0 => 0.005,
            $grossMonthly <= 8500000.0 => 0.015,
            $grossMonthly <= 12000000.0 => 0.03,
            $grossMonthly <= 18000000.0 => 0.06,
            $grossMonthly <= 30000000.0 => 0.10,
            default => 0.15,
        };

        return round($grossMonthly * $effectiveRate, 2);
    }

    public function generatePayrollRun(
        int $companyId,
        int $year,
        int $month,
        ?int $paymentAccountId = null,
        ?int $userId = null,
        ?string $notes = null,
        string $status = 'draft',
    ): HrPayrollRun {
        $coa = $this->getCoaMapping($companyId);
        $rules = $this->getPayrollRules($companyId);
        $resolvedAccountId = $paymentAccountId ?? $coa['payment_account_id'];

        $monthName = self::MONTH_NAMES_ID[$month] ?? sprintf('%02d', $month);
        $periodLabel = "{$monthName} {$year}";
        $payday = min($rules['payday_date'], CarbonImmutable::create($year, $month, 1)->daysInMonth);
        $paymentDate = CarbonImmutable::create($year, $month, $payday)->toDateString();

        return DB::transaction(function () use (
            $companyId,
            $year,
            $month,
            $periodLabel,
            $paymentDate,
            $resolvedAccountId,
            $userId,
            $notes,
            $status,
            $rules,
        ): HrPayrollRun {
            $run = HrPayrollRun::query()
                ->where('company_id', $companyId)
                ->where('period_year', $year)
                ->where('period_month', $month)
                ->first();

            if ($run === null) {
                $run = HrPayrollRun::query()->create([
                    'company_id' => $companyId,
                    'number' => sprintf('PR/%d/%02d', $year, $month),
                    'period_year' => $year,
                    'period_month' => $month,
                    'period_label' => $periodLabel,
                    'payment_date' => $paymentDate,
                    'status' => $status,
                    'payment_account_id' => $resolvedAccountId,
                    'notes' => $notes,
                    'created_by' => $userId,
                ]);
            } else {
                $run->update([
                    'period_label' => $periodLabel,
                    'payment_date' => $paymentDate,
                    'payment_account_id' => $resolvedAccountId,
                    'notes' => $notes ?? $run->notes,
                ]);
                $run->items()->delete();
            }

            $employees = HrEmployee::query()
                ->where('company_id', $companyId)
                ->where('is_active', true)
                ->orderBy('employee_code')
                ->get();

            $periodStart = CarbonImmutable::create($year, $month, 1)->startOfMonth()->toDateString();
            $periodEnd = CarbonImmutable::create($year, $month, 1)->endOfMonth()->toDateString();

            $attendanceRows = HrAttendance::query()
                ->where('company_id', $companyId)
                ->whereDate('attendance_date', '>=', $periodStart)
                ->whereDate('attendance_date', '<=', $periodEnd)
                ->where('approval_status', 'approved')
                ->get()
                ->groupBy('hr_employee_id');

            $activeAdvances = HrCashAdvance::query()
                ->where('company_id', $companyId)
                ->where('status', 'disbursed')
                ->where('remaining_amount', '>', 0)
                ->get()
                ->groupBy('hr_employee_id');

            $approvedReimbursements = HrReimbursement::query()
                ->where('company_id', $companyId)
                ->where('status', 'approved')
                ->where('posted_to_accounting', false)
                ->whereDate('request_date', '>=', $periodStart)
                ->whereDate('request_date', '<=', $periodEnd)
                ->get()
                ->groupBy('hr_employee_id');

            $totals = [
                'employee_count' => 0,
                'total_gross' => 0.0,
                'total_allowances' => 0.0,
                'total_overtime' => 0.0,
                'total_bpjs_company' => 0.0,
                'total_bpjs_employee' => 0.0,
                'total_pph21' => 0.0,
                'total_loan_deduction' => 0.0,
                'total_reimbursement' => 0.0,
                'total_net' => 0.0,
            ];

            foreach ($employees as $idx => $emp) {
                $empAtt = $attendanceRows->get($emp->id, collect());
                $overtimeMins = (float) $empAtt->sum('overtime_minutes');
                $attDays = $empAtt->count() > 0 ? $empAtt->count() : 22;
                $lateCount = $empAtt->where('status', 'late')->count();

                $empAdvances = $activeAdvances->get($emp->id, collect());
                $loanDeduction = (float) $empAdvances->sum(function (HrCashAdvance $adv): float {
                    return min((float) $adv->remaining_amount, (float) $adv->monthly_deduction);
                });

                $empReimburse = (float) $approvedReimbursements->get($emp->id, collect())->sum('amount');

                $calc = $this->calculateEmployeeSlip(
                    employee: $emp,
                    year: $year,
                    month: $month,
                    rules: $rules,
                    overtimeMinutes: $overtimeMins,
                    attendanceDays: $attDays,
                    lateCount: $lateCount,
                    loanDeduction: $loanDeduction,
                    reimbursementPay: $empReimburse,
                );

                HrPayrollItem::query()->create([
                    'hr_payroll_run_id' => $run->id,
                    'hr_employee_id' => $emp->id,
                    'slip_number' => sprintf('SLP/%d/%02d/%03d', $year, $month, $idx + 1),
                    'base_salary' => $calc['base_salary'],
                    'allowances' => $calc['allowances'],
                    'overtime_pay' => $calc['overtime_pay'],
                    'reimbursement_pay' => $calc['reimbursement_pay'],
                    'gross_salary' => $calc['gross_salary'],
                    'bpjs_kes_employee' => $calc['bpjs_kes_employee'],
                    'bpjs_tk_employee' => $calc['bpjs_tk_employee'],
                    'bpjs_company' => $calc['bpjs_company'],
                    'pph21' => $calc['pph21'],
                    'loan_deduction' => $calc['loan_deduction'],
                    'other_deduction' => $calc['other_deduction'],
                    'net_salary' => $calc['net_salary'],
                    'attendance_days' => $attDays,
                    'late_count' => $lateCount,
                    'sent_to_ess' => false,
                ]);

                $totals['employee_count']++;
                $totals['total_gross'] = round($totals['total_gross'] + $calc['gross_salary'], 2);
                $totals['total_allowances'] = round($totals['total_allowances'] + $calc['allowances'], 2);
                $totals['total_overtime'] = round($totals['total_overtime'] + $calc['overtime_pay'], 2);
                $totals['total_bpjs_company'] = round($totals['total_bpjs_company'] + $calc['bpjs_company'], 2);
                $totals['total_bpjs_employee'] = round($totals['total_bpjs_employee'] + $calc['bpjs_kes_employee'] + $calc['bpjs_tk_employee'], 2);
                $totals['total_pph21'] = round($totals['total_pph21'] + $calc['pph21'], 2);
                $totals['total_loan_deduction'] = round($totals['total_loan_deduction'] + $calc['loan_deduction'], 2);
                $totals['total_reimbursement'] = round($totals['total_reimbursement'] + $calc['reimbursement_pay'], 2);
                $totals['total_net'] = round($totals['total_net'] + $calc['net_salary'], 2);
            }

            $run->update($totals);

            return $run->fresh(['items.employee', 'paymentAccount']) ?? $run;
        });
    }

    public function postPayrollRunToAccounting(HrPayrollRun $run): void
    {
        $coa = $this->getCoaMapping($run->company_id);
        $paymentAccountId = $run->payment_account_id ?? $coa['payment_account_id'];

        $totalGross = round((float) $run->total_gross, 2);
        $totalBpjsCompany = round((float) $run->total_bpjs_company, 2);
        $totalBpjsEmployee = round((float) $run->total_bpjs_employee, 2);
        $totalPph21 = round((float) $run->total_pph21, 2);
        $totalLoanDeduction = round((float) $run->total_loan_deduction, 2);
        $totalReimbursement = round((float) $run->total_reimbursement, 2);
        $totalNet = round((float) $run->total_net, 2);

        $lines = [];

        if ($totalGross > 0) {
            $lines[] = [
                'account_id' => $coa['salary_expense_account_id'],
                'debit' => $totalGross,
                'credit' => 0.0,
                'description' => "Beban Gaji & Tunjangan {$run->period_label}",
            ];
        }

        if ($totalBpjsCompany > 0) {
            $lines[] = [
                'account_id' => $coa['bpjs_expense_account_id'],
                'debit' => $totalBpjsCompany,
                'credit' => 0.0,
                'description' => "Beban BPJS Perusahaan {$run->period_label}",
            ];
        }

        if ($totalReimbursement > 0) {
            $lines[] = [
                'account_id' => $coa['reimbursement_expense_account_id'],
                'debit' => $totalReimbursement,
                'credit' => 0.0,
                'description' => "Reimbursement Karyawan {$run->period_label}",
            ];
        }

        if ($totalPph21 > 0) {
            $lines[] = [
                'account_id' => $coa['pph21_payable_account_id'],
                'debit' => 0.0,
                'credit' => $totalPph21,
                'description' => "Hutang PPh 21 {$run->period_label}",
            ];
        }

        $bpjsPayable = round($totalBpjsCompany + $totalBpjsEmployee, 2);
        if ($bpjsPayable > 0) {
            $lines[] = [
                'account_id' => $coa['bpjs_payable_account_id'],
                'debit' => 0.0,
                'credit' => $bpjsPayable,
                'description' => "Hutang Iuran BPJS {$run->period_label}",
            ];
        }

        if ($totalLoanDeduction > 0) {
            $lines[] = [
                'account_id' => $coa['loan_receivable_account_id'],
                'debit' => 0.0,
                'credit' => $totalLoanDeduction,
                'description' => "Potongan Cicilan Kasbon {$run->period_label}",
            ];
        }

        // Guarantee strictly balanced journal against floating-point edge cases
        $totalDebits = round($totalGross + $totalBpjsCompany + $totalReimbursement, 2);
        $otherCredits = round($totalPph21 + $bpjsPayable + $totalLoanDeduction, 2);
        $balancedNetCredit = round(max(0.0, $totalDebits - $otherCredits), 2);
        if (abs($balancedNetCredit - $totalNet) <= 0.05) {
            $creditCash = $balancedNetCredit;
        } else {
            $creditCash = $totalNet;
        }

        if ($creditCash > 0) {
            $lines[] = [
                'account_id' => $paymentAccountId,
                'debit' => 0.0,
                'credit' => $creditCash,
                'description' => "Pembayaran Gaji Bersih {$run->period_label}",
            ];
        }

        if ($lines !== []) {
            $this->journalService->post(
                companyId: $run->company_id,
                source: $run,
                entryDate: $run->payment_date,
                number: $run->number,
                memo: "Payroll {$run->period_label} ({$run->employee_count} karyawan)",
                lines: $lines,
            );
        }

        if (! $run->posted_to_accounting && $totalLoanDeduction > 0) {
            $run->loadMissing('items');
            foreach ($run->items as $item) {
                $toDeduct = (float) $item->loan_deduction;
                if ($toDeduct <= 0) {
                    continue;
                }
                $advances = HrCashAdvance::query()
                    ->where('company_id', $run->company_id)
                    ->where('hr_employee_id', $item->hr_employee_id)
                    ->where('status', 'disbursed')
                    ->where('remaining_amount', '>', 0)
                    ->orderBy('request_date')
                    ->get();

                foreach ($advances as $adv) {
                    if ($toDeduct <= 0) {
                        break;
                    }
                    $step = min((float) $adv->remaining_amount, $toDeduct);
                    $nextRemaining = round((float) $adv->remaining_amount - $step, 2);
                    $adv->update([
                        'remaining_amount' => $nextRemaining,
                        'status' => $nextRemaining <= 0.01 ? 'settled' : 'disbursed',
                    ]);
                    $toDeduct = round($toDeduct - $step, 2);
                }
            }
        }

        $run->update([
            'status' => 'paid',
            'payment_account_id' => $paymentAccountId,
            'posted_to_accounting' => true,
            'posted_at' => now(),
        ]);
    }

    public function postCashAdvanceToAccounting(HrCashAdvance $advance): void
    {
        $coa = $this->getCoaMapping($advance->company_id);
        $paymentAccountId = $advance->payment_account_id ?? $coa['payment_account_id'];
        $amount = round((float) $advance->amount, 2);

        if ($amount <= 0) {
            return;
        }

        $employeeName = $advance->hr_employee_id ? $advance->employee->full_name : 'Karyawan';

        $this->journalService->post(
            companyId: $advance->company_id,
            source: $advance,
            entryDate: $advance->request_date,
            number: $advance->number,
            memo: "Pencairan Kasbon {$employeeName}",
            lines: [
                [
                    'account_id' => $coa['loan_receivable_account_id'],
                    'debit' => $amount,
                    'credit' => 0.0,
                    'description' => "Kasbon {$advance->number} - {$employeeName}",
                ],
                [
                    'account_id' => $paymentAccountId,
                    'debit' => 0.0,
                    'credit' => $amount,
                    'description' => "Pencairan Kasbon {$advance->number}",
                ],
            ],
        );

        $advance->update([
            'payment_account_id' => $paymentAccountId,
            'posted_to_accounting' => true,
        ]);
    }

    public function postReimbursementToAccounting(HrReimbursement $reimbursement): void
    {
        $coa = $this->getCoaMapping($reimbursement->company_id);
        $paymentAccountId = $reimbursement->payment_account_id ?? $coa['payment_account_id'];
        $expenseAccountId = $reimbursement->expense_account_id ?? $coa['reimbursement_expense_account_id'];
        $amount = round((float) $reimbursement->amount, 2);

        if ($amount <= 0) {
            return;
        }

        $employeeName = $reimbursement->hr_employee_id ? $reimbursement->employee->full_name : 'Karyawan';

        $this->journalService->post(
            companyId: $reimbursement->company_id,
            source: $reimbursement,
            entryDate: $reimbursement->request_date,
            number: $reimbursement->number,
            memo: "Pembayaran Reimburse {$employeeName} ({$reimbursement->category})",
            lines: [
                [
                    'account_id' => $expenseAccountId,
                    'debit' => $amount,
                    'credit' => 0.0,
                    'description' => "Reimburse {$reimbursement->number} - {$reimbursement->category}",
                ],
                [
                    'account_id' => $paymentAccountId,
                    'debit' => 0.0,
                    'credit' => $amount,
                    'description' => "Pembayaran Reimburse {$reimbursement->number}",
                ],
            ],
        );

        $reimbursement->update([
            'payment_account_id' => $paymentAccountId,
            'expense_account_id' => $expenseAccountId,
            'posted_to_accounting' => true,
        ]);
    }
}
