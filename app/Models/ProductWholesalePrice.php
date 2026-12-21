<?php

namespace App\Models;

use App\Enums\DiscountMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductWholesalePrice extends Model
{
    protected $fillable = [
        'product_id',
        'min_qty',
        'mode',
        'price',
    ];

    protected function casts(): array
    {
        return [
            'mode' => DiscountMode::class,
            'min_qty' => 'decimal:2',
            'price' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }
}
