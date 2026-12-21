<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transfer_date
 */
class WarehouseTransfer extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'from_warehouse_id',
        'to_warehouse_id',
        'number',
        'transfer_date',
        'reference',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'transfer_date' => 'date',
        ];
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function fromWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'from_warehouse_id')->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function toWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'to_warehouse_id')->withTrashed();
    }

    /** @return HasMany<WarehouseTransferItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(WarehouseTransferItem::class);
    }
}
