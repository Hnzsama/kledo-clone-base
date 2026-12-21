<?php

namespace App\Models;

use App\Enums\FixedAssetStatus;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property Carbon $purchase_date
 * @property Carbon|null $useful_life_end_date
 * @property Carbon|null $dep_start_date
 * @property FixedAssetStatus $status
 */
class FixedAsset extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'number',
        'purchase_date',
        'purchase_price',
        'asset_account_id',
        'credit_account_id',
        'description',
        'reference',
        'image_path',
        'no_depreciation',
        'accum_dep_account_id',
        'dep_expense_account_id',
        'dep_rate_per_year',
        'useful_life_months',
        'useful_life_end_date',
        'dep_method',
        'dep_start_date',
        'initial_accum_dep',
        'cost_limit',
        'residual_value',
        'book_value',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'purchase_date' => 'date',
            'useful_life_end_date' => 'date',
            'dep_start_date' => 'date',
            'no_depreciation' => 'boolean',
            'status' => FixedAssetStatus::class,
            'purchase_price' => 'decimal:2',
            'book_value' => 'decimal:2',
            'residual_value' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Account, $this> */
    public function assetAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'asset_account_id')->withTrashed();
    }

    /** @return HasMany<FixedAssetDepreciation, $this> */
    public function depreciations(): HasMany
    {
        return $this->hasMany(FixedAssetDepreciation::class);
    }
}
