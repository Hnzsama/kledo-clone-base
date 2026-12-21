<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Models\HrAttendance;
use App\Models\HrCashAdvance;
use App\Models\HrEmployee;
use App\Models\HrLeave;
use App\Models\HrPayrollRun;
use App\Models\HrReimbursement;
use App\Support\ResolvesCurrentCompany;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class PayrollOverviewController extends Controller
{
    use ResolvesCurrentCompany;

    public function landing(): Response
    {
        $company = $this->currentCompany();

        $activeEmployees = HrEmployee::query()
            ->where('company_id', $company->id)
            ->where('is_active', true)
            ->count();

        $latestRun = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->first();

        $pendingApprovals = HrAttendance::query()
            ->where('company_id', $company->id)
            ->where('approval_status', 'waiting')
            ->count()
            + HrLeave::query()
                ->where('company_id', $company->id)
                ->where('status', 'waiting')
                ->count();

        $openFinance = HrCashAdvance::query()
            ->where('company_id', $company->id)
            ->whereIn('status', ['waiting', 'approved', 'disbursed'])
            ->sum('remaining_amount')
            + HrReimbursement::query()
                ->where('company_id', $company->id)
                ->whereIn('status', ['waiting', 'approved'])
                ->sum('amount');

        return Inertia::render('kledo/payroll/index', [
            'companyName' => $company->name,
            'stats' => [
                'employees' => $activeEmployees,
                'latest_payroll_total' => $latestRun !== null ? (float) $latestRun->total_net : 0.0,
                'latest_payroll_period' => $latestRun !== null ? $latestRun->period_label : '-',
                'pending_approvals' => $pendingApprovals,
                'open_finance' => round((float) $openFinance, 2),
            ],
        ]);
    }

    public function dashboard(): Response
    {
        $company = $this->currentCompany();
        $today = CarbonImmutable::today();

        $employees = HrEmployee::query()
            ->where('company_id', $company->id)
            ->get();

        $activeEmployees = $employees->where('is_active', true);

        $departmentBreakdown = $activeEmployees
            ->groupBy('department')
            ->map(function ($group, $dept): array {
                $totalPayroll = $group->sum(fn (HrEmployee $e): float => (float) $e->base_salary + (float) $e->position_allowance + (float) $e->transport_allowance + (float) $e->meal_allowance);

                return [
                    'department' => (string) $dept,
                    'count' => $group->count(),
                    'total_payroll' => round((float) $totalPayroll, 2),
                ];
            })
            ->values()
            ->all();

        $statusLabels = [
            'permanent' => 'Tetap',
            'contract' => 'Kontrak',
            'probation' => 'Percobaan',
            'intern' => 'Magang',
        ];

        $statusBreakdown = $activeEmployees
            ->groupBy('employment_status')
            ->map(fn ($group, $st): array => [
                'status' => $statusLabels[(string) $st] ?? (string) $st,
                'count' => $group->count(),
            ])
            ->values()
            ->all();

        $genderBreakdown = [
            ['gender' => 'Laki-laki', 'count' => $activeEmployees->where('gender', 'male')->count()],
            ['gender' => 'Perempuan', 'count' => $activeEmployees->where('gender', 'female')->count()],
        ];

        $todayAttendances = HrAttendance::query()
            ->where('company_id', $company->id)
            ->whereDate('attendance_date', $today->toDateString())
            ->get();

        $allRecentAttendances = $todayAttendances->isNotEmpty()
            ? $todayAttendances
            : HrAttendance::query()
                ->where('company_id', $company->id)
                ->latest('attendance_date')
                ->limit(15)
                ->get();

        $attendanceSummary = [
            'present' => $allRecentAttendances->where('status', 'present')->count(),
            'late' => $allRecentAttendances->where('status', 'late')->count(),
            'leave' => $allRecentAttendances->where('status', 'leave')->count(),
            'absent' => $allRecentAttendances->where('status', 'absent')->count(),
            'office' => $allRecentAttendances->where('work_location', 'office')->count(),
            'outside' => $allRecentAttendances->where('work_location', 'outside')->count(),
            'wfh' => $allRecentAttendances->where('work_location', 'wfh')->count(),
        ];

        $latestRun = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->first();

        $monthlyPayrollHistory = HrPayrollRun::query()
            ->where('company_id', $company->id)
            ->orderBy('period_year')
            ->orderBy('period_month')
            ->limit(6)
            ->get()
            ->toBase()
            ->map(fn (HrPayrollRun $run): array => [
                'id' => $run->id,
                'number' => $run->number,
                'period_label' => $run->period_label,
                'status' => $run->status,
                'employee_count' => $run->employee_count,
                'total_gross' => (float) $run->total_gross,
                'total_pph21' => (float) $run->total_pph21,
                'total_net' => (float) $run->total_net,
                'posted_to_accounting' => $run->posted_to_accounting,
            ])
            ->all();

        $pendingLeaves = HrLeave::query()
            ->where('company_id', $company->id)
            ->where('status', 'waiting')
            ->with('employee')
            ->latest('start_date')
            ->limit(5)
            ->get()
            ->toBase()
            ->map(fn (HrLeave $l): array => [
                'id' => $l->id,
                'employee_name' => $l->employee->full_name,
                'leave_type' => $l->leave_type,
                'start_date' => $l->start_date->toDateString(),
                'days' => (float) $l->days,
            ])
            ->all();

        $totalKasbonOutstanding = (float) HrCashAdvance::query()
            ->where('company_id', $company->id)
            ->where('status', 'disbursed')
            ->sum('remaining_amount');

        $totalReimbursementMonth = (float) HrReimbursement::query()
            ->where('company_id', $company->id)
            ->whereDate('request_date', '>=', $today->startOfMonth()->toDateString())
            ->sum('amount');

        $activeCount = max(1, $activeEmployees->count());
        $totalCurrentMonthPayroll = $latestRun !== null
            ? (float) $latestRun->total_net
            : (float) $activeEmployees->sum(fn (HrEmployee $e): float => (float) $e->base_salary + (float) $e->position_allowance);

        return Inertia::render('kledo/payroll/dashboard', [
            'companyName' => $company->name,
            'kpis' => [
                'total_employees' => $activeEmployees->count(),
                'ess_active' => $activeEmployees->where('ess_enabled', true)->count(),
                'monthly_payroll' => round($totalCurrentMonthPayroll, 2),
                'average_salary' => round($totalCurrentMonthPayroll / $activeCount, 2),
                'latest_period' => $latestRun !== null ? $latestRun->period_label : $today->translatedFormat('F Y'),
                'pending_approvals' => HrLeave::query()->where('company_id', $company->id)->where('status', 'waiting')->count()
                    + HrAttendance::query()->where('company_id', $company->id)->where('approval_status', 'waiting')->count(),
                'kasbon_outstanding' => round($totalKasbonOutstanding, 2),
                'reimbursement_month' => round($totalReimbursementMonth, 2),
            ],
            'departmentBreakdown' => $departmentBreakdown,
            'statusBreakdown' => $statusBreakdown,
            'genderBreakdown' => $genderBreakdown,
            'attendanceSummary' => $attendanceSummary,
            'monthlyPayrollHistory' => $monthlyPayrollHistory,
            'pendingLeaves' => $pendingLeaves,
        ]);
    }
}
