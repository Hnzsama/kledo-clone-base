<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductWarehouse extends Model
{
    protected $fillable = [
        'product_id',
        'warehouse_id',
        'qty',
        'avg_cost',
        'is_allowed',
    ];

    protected function casts(): array
    {
        return [
            'qty' => 'decimal:4',
            'avg_cost' => 'decimal:2',
            'is_allowed' => 'boolean',
        ];
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class)->withTrashed();
    }
}
