<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HrPayrollItem extends Model
{
    protected $fillable = [
        'hr_payroll_run_id',
        'hr_employee_id',
        'slip_number',
        'base_salary',
        'allowances',
        'overtime_pay',
        'reimbursement_pay',
        'gross_salary',
        'bpjs_kes_employee',
        'bpjs_tk_employee',
        'bpjs_company',
        'pph21',
        'loan_deduction',
        'other_deduction',
        'net_salary',
        'attendance_days',
        'late_count',
        'sent_to_ess',
    ];

    protected function casts(): array
    {
        return [
            'base_salary' => 'decimal:2',
            'allowances' => 'decimal:2',
            'overtime_pay' => 'decimal:2',
            'reimbursement_pay' => 'decimal:2',
            'gross_salary' => 'decimal:2',
            'bpjs_kes_employee' => 'decimal:2',
            'bpjs_tk_employee' => 'decimal:2',
            'bpjs_company' => 'decimal:2',
            'pph21' => 'decimal:2',
            'loan_deduction' => 'decimal:2',
            'other_deduction' => 'decimal:2',
            'net_salary' => 'decimal:2',
            'attendance_days' => 'integer',
            'late_count' => 'integer',
            'sent_to_ess' => 'boolean',
        ];
    }

    /** @return BelongsTo<HrPayrollRun, $this> */
    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(HrPayrollRun::class, 'hr_payroll_run_id')->withTrashed();
    }

    /** @return BelongsTo<HrEmployee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(HrEmployee::class, 'hr_employee_id')->withTrashed();
    }
}
