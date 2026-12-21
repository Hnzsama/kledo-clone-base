<?php

namespace App\Http\Controllers\Kledo\Payroll\Concerns;

use App\Models\Account;
use App\Models\HrEmployee;

trait ResolvesPayrollOptions
{
    /**
     * @return array<int, array{id: string, employee_code: string, full_name: string, department: string}>
     */
    protected function employeeOptions(int $companyId): array
    {
        return HrEmployee::query()
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->orderBy('employee_code')
            ->get()
            ->toBase()
            ->map(fn (HrEmployee $e): array => [
                'id' => (string) $e->id,
                'employee_code' => $e->employee_code,
                'full_name' => $e->full_name,
                'department' => $e->department,
            ])
            ->all();
    }

    /**
     * @return array<int, array{id: string, name: string}>
     */
    protected function bankAccountOptions(int $companyId): array
    {
        return Account::query()
            ->where('company_id', $companyId)
            ->where('is_bank', true)
            ->orderBy('code')
            ->get()
            ->toBase()
            ->map(fn (Account $a): array => [
                'id' => (string) $a->id,
                'name' => "{$a->code} - {$a->name_id}",
            ])
            ->all();
    }
}
