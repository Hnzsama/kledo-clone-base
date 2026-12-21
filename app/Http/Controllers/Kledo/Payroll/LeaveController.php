<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Kledo\Payroll\Concerns\ResolvesPayrollOptions;
use App\Models\HrLeave;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LeaveController extends Controller
{
    use ResolvesCurrentCompany;
    use ResolvesPayrollOptions;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $leaves = HrLeave::query()
            ->where('company_id', $company->id)
            ->with('employee')
            ->orderByDesc('start_date')
            ->get()
            ->toBase()
            ->map(fn (HrLeave $l): array => [
                'id' => $l->id,
                'hr_employee_id' => (string) $l->hr_employee_id,
                'employee_code' => $l->employee->employee_code,
                'employee_name' => $l->employee->full_name,
                'department' => $l->employee->department,
                'leave_type' => $l->leave_type,
                'start_date' => $l->start_date->toDateString(),
                'end_date' => $l->end_date->toDateString(),
                'days' => (float) $l->days,
                'reason' => $l->reason ?? '',
                'status' => $l->status,
            ])
            ->all();

        return Inertia::render('kledo/payroll/leaves', [
            'companyName' => $company->name,
            'leaves' => $leaves,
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
            'leave_type' => ['required', Rule::in(['annual', 'special', 'sick', 'permission', 'unpaid', 'national_holiday'])],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'days' => ['required', 'numeric', 'min:0.5'],
            'reason' => ['nullable', 'string'],
        ]);

        HrLeave::query()->create([
            ...$validated,
            'company_id' => $company->id,
            'status' => 'waiting',
        ]);

        return back()->with('success', 'Pengajuan izin & cuti berhasil dibuat.');
    }

    public function update(Request $request, HrLeave $leave): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($leave->company_id === $company->id, 403);

        $validated = $request->validate([
            'hr_employee_id' => [
                'required',
                Rule::exists('hr_employees', 'id')->where('company_id', $company->id),
            ],
            'leave_type' => ['required', Rule::in(['annual', 'special', 'sick', 'permission', 'unpaid', 'national_holiday'])],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'days' => ['required', 'numeric', 'min:0.5'],
            'reason' => ['nullable', 'string'],
        ]);

        $leave->update($validated);

        return back()->with('success', 'Data pengajuan cuti berhasil diperbarui.');
    }

    public function updateStatus(Request $request, HrLeave $leave): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($leave->company_id === $company->id, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['waiting', 'approved', 'rejected'])],
        ]);

        $leave->update([
            'status' => $validated['status'],
            'approved_by' => $validated['status'] === 'approved' ? $request->user()?->id : null,
        ]);

        return back()->with('success', 'Status pengajuan izin & cuti diperbarui.');
    }

    public function destroy(HrLeave $leave): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($leave->company_id === $company->id, 403);

        $leave->delete();

        return back()->with('success', 'Data pengajuan cuti berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        HrLeave::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Pengajuan cuti terpilih berhasil dihapus.');
    }
}
