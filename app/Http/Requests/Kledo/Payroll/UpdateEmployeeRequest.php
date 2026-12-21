<?php

namespace App\Http\Requests\Kledo\Payroll;

use App\Models\HrEmployee;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEmployeeRequest extends FormRequest
{
    use ResolvesCurrentCompany;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $company = $this->currentCompany();
        $employee = $this->route('employee');
        $ignoreId = $employee instanceof HrEmployee ? $employee->id : null;

        return [
            'contact_id' => ['nullable', 'exists:contacts,id'],
            'employee_code' => [
                'required',
                'string',
                'max:40',
                Rule::unique('hr_employees', 'employee_code')
                    ->where('company_id', $company->id)
                    ->ignore($ignoreId),
            ],
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'department' => ['required', 'string', 'max:80'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'employment_status' => ['required', Rule::in(['permanent', 'contract', 'probation', 'intern'])],
            'join_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date'],
            'birth_date' => ['nullable', 'date'],
            'gender' => ['required', Rule::in(['male', 'female'])],
            'marital_status' => ['required', Rule::in(['TK/0', 'TK/1', 'K/0', 'K/1', 'K/2', 'K/3'])],
            'religion' => ['nullable', 'string', 'max:40'],
            'education' => ['nullable', 'string', 'max:60'],
            'id_card_number' => ['nullable', 'string', 'max:40'],
            'npwp' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string'],
            'bank_name' => ['nullable', 'string', 'max:60'],
            'bank_account_number' => ['nullable', 'string', 'max:60'],
            'bank_account_holder' => ['nullable', 'string', 'max:120'],
            'base_salary' => ['required', 'numeric', 'min:0'],
            'position_allowance' => ['nullable', 'numeric', 'min:0'],
            'transport_allowance' => ['nullable', 'numeric', 'min:0'],
            'meal_allowance' => ['nullable', 'numeric', 'min:0'],
            'bpjs_kesehatan_active' => ['boolean'],
            'bpjs_ketenagakerjaan_active' => ['boolean'],
            'is_active' => ['boolean'],
            'ess_enabled' => ['boolean'],
        ];
    }
}
