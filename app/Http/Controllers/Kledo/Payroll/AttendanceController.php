<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Kledo\Payroll\Concerns\ResolvesPayrollOptions;
use App\Models\HrAttendance;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    use ResolvesCurrentCompany;
    use ResolvesPayrollOptions;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $attendances = HrAttendance::query()
            ->where('company_id', $company->id)
            ->with('employee')
            ->orderByDesc('attendance_date')
            ->orderBy('hr_employee_id')
            ->get()
            ->toBase()
            ->map(fn (HrAttendance $a): array => [
                'id' => $a->id,
                'hr_employee_id' => (string) $a->hr_employee_id,
                'employee_code' => $a->employee->employee_code,
                'employee_name' => $a->employee->full_name,
                'department' => $a->employee->department,
                'attendance_date' => $a->attendance_date->toDateString(),
                'clock_in' => $a->clock_in ?? '-',
                'clock_out' => $a->clock_out ?? '-',
                'work_location' => $a->work_location,
                'status' => $a->status,
                'approval_status' => $a->approval_status,
                'late_minutes' => $a->late_minutes,
                'overtime_minutes' => $a->overtime_minutes,
                'notes' => $a->notes ?? '',
            ])
            ->all();

        return Inertia::render('kledo/payroll/presence', [
            'companyName' => $company->name,
            'attendances' => $attendances,
            'employees' => $this->employeeOptions($company->id),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'attendance_date' => ['required', 'date'],
            'clock_in' => ['nullable', 'string', 'max:10'],
            'clock_out' => ['nullable', 'string', 'max:10'],
            'work_location' => ['required', Rule::in(['office', 'outside', 'wfh'])],
            'status' => ['required', Rule::in(['present', 'late', 'early_leave', 'absent', 'leave'])],
            'approval_status' => ['required', Rule::in(['approved', 'waiting', 'rejected'])],
            'late_minutes' => ['nullable', 'integer', 'min:0'],
            'overtime_minutes' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        HrAttendance::query()->create([
            ...$validated,
            'company_id' => $company->id,
            'late_minutes' => (int) ($validated['late_minutes'] ?? 0),
            'overtime_minutes' => (int) ($validated['overtime_minutes'] ?? 0),
        ]);

        return back()->with('success', 'Data presensi karyawan berhasil dicatat.');
    }

    public function update(Request $request, HrAttendance $attendance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($attendance->company_id === $company->id, 403);

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'attendance_date' => ['required', 'date'],
            'clock_in' => ['nullable', 'string', 'max:10'],
            'clock_out' => ['nullable', 'string', 'max:10'],
            'work_location' => ['required', Rule::in(['office', 'outside', 'wfh'])],
            'status' => ['required', Rule::in(['present', 'late', 'early_leave', 'absent', 'leave'])],
            'approval_status' => ['required', Rule::in(['approved', 'waiting', 'rejected'])],
            'late_minutes' => ['nullable', 'integer', 'min:0'],
            'overtime_minutes' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $attendance->update([
            ...$validated,
            'late_minutes' => (int) ($validated['late_minutes'] ?? 0),
            'overtime_minutes' => (int) ($validated['overtime_minutes'] ?? 0),
        ]);

        return back()->with('success', 'Data presensi berhasil diperbarui.');
    }

    public function approve(Request $request, HrAttendance $attendance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($attendance->company_id === $company->id, 403);

        $validated = $request->validate([
            'approval_status' => ['required', Rule::in(['approved', 'rejected'])],
        ]);

        $attendance->update([
            'approval_status' => $validated['approval_status'],
        ]);

        return back()->with('success', 'Status persetujuan presensi berhasil diperbarui.');
    }

    public function destroy(HrAttendance $attendance): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($attendance->company_id === $company->id, 403);

        $attendance->delete();

        return back()->with('success', 'Data presensi berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        HrAttendance::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Presensi terpilih berhasil dihapus.');
    }
}
