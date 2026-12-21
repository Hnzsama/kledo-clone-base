<?php

namespace App\Http\Controllers\Kledo\Payroll;

use App\Enums\ContactType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Kledo\Payroll\StoreEmployeeRequest;
use App\Http\Requests\Kledo\Payroll\UpdateEmployeeRequest;
use App\Models\Contact;
use App\Models\HrEmployee;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $employees = HrEmployee::query()
            ->where('company_id', $company->id)
            ->with('contact')
            ->orderBy('employee_code')
            ->get()
            ->toBase()
            ->map(fn (HrEmployee $e): array => [
                'id' => $e->id,
                'contact_id' => $e->contact_id ? (string) $e->contact_id : '',
                'employee_code' => $e->employee_code,
                'full_name' => $e->full_name,
                'email' => $e->email ?? '',
                'phone' => $e->phone ?? '',
                'department' => $e->department,
                'job_title' => $e->job_title ?? '',
                'employment_status' => $e->employment_status,
                'join_date' => $e->join_date->toDateString(),
                'end_date' => $e->end_date?->toDateString() ?? '',
                'birth_date' => $e->birth_date?->toDateString() ?? '',
                'gender' => $e->gender,
                'marital_status' => $e->marital_status,
                'religion' => $e->religion ?? '',
                'education' => $e->education ?? '',
                'id_card_number' => $e->id_card_number ?? '',
                'npwp' => $e->npwp ?? '',
                'address' => $e->address ?? '',
                'bank_name' => $e->bank_name ?? '',
                'bank_account_number' => $e->bank_account_number ?? '',
                'bank_account_holder' => $e->bank_account_holder ?? '',
                'base_salary' => (float) $e->base_salary,
                'position_allowance' => (float) $e->position_allowance,
                'transport_allowance' => (float) $e->transport_allowance,
                'meal_allowance' => (float) $e->meal_allowance,
                'total_fixed_income' => round(
                    (float) $e->base_salary
                    + (float) $e->position_allowance
                    + (float) $e->transport_allowance
                    + (float) $e->meal_allowance,
                    2,
                ),
                'bpjs_kesehatan_active' => $e->bpjs_kesehatan_active,
                'bpjs_ketenagakerjaan_active' => $e->bpjs_ketenagakerjaan_active,
                'is_active' => $e->is_active,
                'ess_enabled' => $e->ess_enabled,
            ])
            ->all();

        $employeeContacts = Contact::query()
            ->where('company_id', $company->id)
            ->where('type', ContactType::Employee)
            ->orderBy('name')
            ->get()
            ->toBase()
            ->map(fn (Contact $c): array => [
                'id' => (string) $c->id,
                'name' => $c->name,
                'email' => $c->emails[0] ?? '',
                'phone' => $c->phone ?? '',
            ])
            ->all();

        return Inertia::render('kledo/payroll/employees', [
            'companyName' => $company->name,
            'employees' => $employees,
            'employeeContacts' => $employeeContacts,
        ]);
    }

    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validated();

        HrEmployee::query()->create([
            ...$validated,
            'company_id' => $company->id,
            'contact_id' => ! empty($validated['contact_id']) ? (int) $validated['contact_id'] : null,
            'position_allowance' => (float) ($validated['position_allowance'] ?? 0),
            'transport_allowance' => (float) ($validated['transport_allowance'] ?? 0),
            'meal_allowance' => (float) ($validated['meal_allowance'] ?? 0),
            'bpjs_kesehatan_active' => (bool) ($validated['bpjs_kesehatan_active'] ?? true),
            'bpjs_ketenagakerjaan_active' => (bool) ($validated['bpjs_ketenagakerjaan_active'] ?? true),
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'ess_enabled' => (bool) ($validated['ess_enabled'] ?? true),
        ]);

        return back()->with('success', 'Data karyawan berhasil ditambahkan.');
    }

    public function update(UpdateEmployeeRequest $request, HrEmployee $employee): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($employee->company_id === $company->id, 403);

        $validated = $request->validated();

        $employee->update([
            ...$validated,
            'contact_id' => ! empty($validated['contact_id']) ? (int) $validated['contact_id'] : null,
            'position_allowance' => (float) ($validated['position_allowance'] ?? 0),
            'transport_allowance' => (float) ($validated['transport_allowance'] ?? 0),
            'meal_allowance' => (float) ($validated['meal_allowance'] ?? 0),
        ]);

        return back()->with('success', 'Data karyawan berhasil diperbarui.');
    }

    public function destroy(HrEmployee $employee): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($employee->company_id === $company->id, 403);

        $employee->delete();

        return back()->with('success', 'Data karyawan berhasil dihapus (arsip).');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        HrEmployee::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Karyawan terpilih berhasil dihapus.');
    }
}
