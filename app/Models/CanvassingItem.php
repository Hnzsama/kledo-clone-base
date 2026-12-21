<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CanvassingItem extends Model
{
    protected $fillable = [
        'canvassing_id',
        'product_id',
        'qty_taken',
        'qty_sold',
        'qty_returned',
    ];

    protected function casts(): array
    {
        return [
            'qty_taken' => 'decimal:4',
            'qty_sold' => 'decimal:4',
            'qty_returned' => 'decimal:4',
        ];
    }

    /** @return BelongsTo<Canvassing, $this> */
    public function canvassing(): BelongsTo
    {
        return $this->belongsTo(Canvassing::class)->withTrashed();
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }
}
