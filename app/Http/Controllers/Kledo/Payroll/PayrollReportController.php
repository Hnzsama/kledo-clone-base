<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Models\HrPayrollItem;
use App\Models\HrPayrollRun;
use App\Support\ResolvesCurrentCompany;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PayrollReportController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $year = $request->integer('year', CarbonImmutable::now()->year);

        $runs = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->where('period_year', $year)
            ->with('items.employee')
            ->orderBy('period_month')
            ->get();

        $payrollSummaryRows = $runs
            ->toBase()
            ->map(fn (HrPayrollRun $r): array => [
                'number' => $r->number,
                'period_label' => $r->period_label,
                'employee_count' => $r->employee_count,
                'total_gross' => (float) $r->total_gross,
                'total_bpjs_company' => (float) $r->total_bpjs_company,
                'total_bpjs_employee' => (float) $r->total_bpjs_employee,
                'total_pph21' => (float) $r->total_pph21,
                'total_loan_deduction' => (float) $r->total_loan_deduction,
                'total_net' => (float) $r->total_net,
                'posted_to_accounting' => $r->posted_to_accounting,
            ])
            ->all();

        $pph21Rows = $runs->flatMap(function (HrPayrollRun $r) {
            return $r->items->map(fn (HrPayrollItem $i): array => [
                'period_label' => $r->period_label,
                'slip_number' => $i->slip_number,
                'employee_code' => $i->employee->employee_code,
                'employee_name' => $i->employee->full_name,
                'npwp' => $i->employee->npwp ?? '-',
                'marital_status' => $i->employee->marital_status,
                'gross_salary' => (float) $i->gross_salary,
                'pph21' => (float) $i->pph21,
            ]);
        })->values()->all();

        $bpjsRows = $runs->flatMap(function (HrPayrollRun $r) {
            return $r->items->map(fn (HrPayrollItem $i): array => [
                'period_label' => $r->period_label,
                'employee_code' => $i->employee->employee_code,
                'employee_name' => $i->employee->full_name,
                'gross_salary' => (float) $i->gross_salary,
                'bpjs_kes_employee' => (float) $i->bpjs_kes_employee,
                'bpjs_tk_employee' => (float) $i->bpjs_tk_employee,
                'bpjs_company' => (float) $i->bpjs_company,
                'total_bpjs' => round((float) $i->bpjs_kes_employee + (float) $i->bpjs_tk_employee + (float) $i->bpjs_company, 2),
            ]);
        })->values()->all();

        $departmentTotals = [];
        foreach ($runs as $run) {
            foreach ($run->items as $item) {
                $dept = $item->employee->department;
                if (! isset($departmentTotals[$dept])) {
                    $departmentTotals[$dept] = [
                        'department' => $dept,
                        'slips_count' => 0,
                        'total_gross' => 0.0,
                        'total_pph21' => 0.0,
                        'total_bpjs' => 0.0,
                        'total_net' => 0.0,
                    ];
                }
                $departmentTotals[$dept]['slips_count']++;
                $departmentTotals[$dept]['total_gross'] = round($departmentTotals[$dept]['total_gross'] + (float) $item->gross_salary, 2);
                $departmentTotals[$dept]['total_pph21'] = round($departmentTotals[$dept]['total_pph21'] + (float) $item->pph21, 2);
                $departmentTotals[$dept]['total_bpjs'] = round($departmentTotals[$dept]['total_bpjs'] + (float) $item->bpjs_kes_employee + (float) $item->bpjs_tk_employee + (float) $item->bpjs_company, 2);
                $departmentTotals[$dept]['total_net'] = round($departmentTotals[$dept]['total_net'] + (float) $item->net_salary, 2);
            }
        }

        return Inertia::render('kledo/payroll/reports', [
            'companyName' => $company->name,
            'year' => $year,
            'payrollSummaryRows' => $payrollSummaryRows,
            'pph21Rows' => $pph21Rows,
            'bpjsRows' => $bpjsRows,
            'departmentRows' => array_values($departmentTotals),
        ]);
    }
}
