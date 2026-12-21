<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property array<string, mixed>|null $permissions
 */
class CompanyRole extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'description',
        'permissions',
        'transaction_age_limit_days',
        'is_default',
    ];

    protected function casts(): array
    {
        return [
            'permissions' => 'array',
            'transaction_age_limit_days' => 'integer',
            'is_default' => 'boolean',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
