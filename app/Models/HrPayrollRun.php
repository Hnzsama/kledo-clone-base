<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $payment_date
 * @property Carbon|null $posted_at
 */
class HrPayrollRun extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'number',
        'period_year',
        'period_month',
        'period_label',
        'payment_date',
        'status',
        'employee_count',
        'total_gross',
        'total_allowances',
        'total_overtime',
        'total_bpjs_company',
        'total_bpjs_employee',
        'total_pph21',
        'total_loan_deduction',
        'total_reimbursement',
        'total_net',
        'payment_account_id',
        'posted_to_accounting',
        'posted_at',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'period_year' => 'integer',
            'period_month' => 'integer',
            'payment_date' => 'date',
            'employee_count' => 'integer',
            'total_gross' => 'decimal:2',
            'total_allowances' => 'decimal:2',
            'total_overtime' => 'decimal:2',
            'total_bpjs_company' => 'decimal:2',
            'total_bpjs_employee' => 'decimal:2',
            'total_pph21' => 'decimal:2',
            'total_loan_deduction' => 'decimal:2',
            'total_reimbursement' => 'decimal:2',
            'total_net' => 'decimal:2',
            'posted_to_accounting' => 'boolean',
            'posted_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    /** @return BelongsTo<Account, $this> */
    public function paymentAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'payment_account_id')->withTrashed();
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<HrPayrollItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(HrPayrollItem::class);
    }
}
