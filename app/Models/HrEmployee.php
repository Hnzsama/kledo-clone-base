<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $join_date
 * @property Carbon|null $end_date
 * @property Carbon|null $birth_date
 */
class HrEmployee extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'contact_id',
        'employee_code',
        'full_name',
        'email',
        'phone',
        'department',
        'job_title',
        'employment_status',
        'join_date',
        'end_date',
        'birth_date',
        'gender',
        'marital_status',
        'religion',
        'education',
        'id_card_number',
        'npwp',
        'address',
        'bank_name',
        'bank_account_number',
        'bank_account_holder',
        'base_salary',
        'position_allowance',
        'transport_allowance',
        'meal_allowance',
        'bpjs_kesehatan_active',
        'bpjs_ketenagakerjaan_active',
        'is_active',
        'ess_enabled',
    ];

    protected function casts(): array
    {
        return [
            'join_date' => 'date',
            'end_date' => 'date',
            'birth_date' => 'date',
            'base_salary' => 'decimal:2',
            'position_allowance' => 'decimal:2',
            'transport_allowance' => 'decimal:2',
            'meal_allowance' => 'decimal:2',
            'bpjs_kesehatan_active' => 'boolean',
            'bpjs_ketenagakerjaan_active' => 'boolean',
            'is_active' => 'boolean',
            'ess_enabled' => 'boolean',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return HasMany<HrAttendance, $this> */
    public function attendances(): HasMany
    {
        return $this->hasMany(HrAttendance::class);
    }

    /** @return HasMany<HrLeave, $this> */
    public function leaves(): HasMany
    {
        return $this->hasMany(HrLeave::class);
    }

    /** @return HasMany<HrPayrollItem, $this> */
    public function payrollItems(): HasMany
    {
        return $this->hasMany(HrPayrollItem::class);
    }

    /** @return HasMany<HrCashAdvance, $this> */
    public function cashAdvances(): HasMany
    {
        return $this->hasMany(HrCashAdvance::class);
    }

    /** @return HasMany<HrReimbursement, $this> */
    public function reimbursements(): HasMany
    {
        return $this->hasMany(HrReimbursement::class);
    }
}
