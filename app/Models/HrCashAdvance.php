<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $request_date
 */
class HrCashAdvance extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'hr_employee_id',
        'number',
        'request_date',
        'amount',
        'remaining_amount',
        'installment_months',
        'monthly_deduction',
        'status',
        'payment_account_id',
        'reason',
        'posted_to_accounting',
    ];

    protected function casts(): array
    {
        return [
            'request_date' => 'date',
            'amount' => 'decimal:2',
            'remaining_amount' => 'decimal:2',
            'installment_months' => 'integer',
            'monthly_deduction' => 'decimal:2',
            'posted_to_accounting' => 'boolean',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    /** @return BelongsTo<HrEmployee, $this> */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(HrEmployee::class, 'hr_employee_id')->withTrashed();
    }

    /** @return BelongsTo<Account, $this> */
    public function paymentAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'payment_account_id')->withTrashed();
    }
}
