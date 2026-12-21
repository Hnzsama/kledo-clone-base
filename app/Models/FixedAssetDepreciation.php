<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $period_date
 */
class FixedAssetDepreciation extends Model
{
    protected $fillable = [
        'fixed_asset_id',
        'period_date',
        'amount',
        'accumulated_amount',
        'book_value_after',
    ];

    protected function casts(): array
    {
        return [
            'period_date' => 'date',
            'amount' => 'decimal:2',
            'accumulated_amount' => 'decimal:2',
            'book_value_after' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<FixedAsset, $this> */
    public function fixedAsset(): BelongsTo
    {
        return $this->belongsTo(FixedAsset::class)->withTrashed();
    }
}
