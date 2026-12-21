<?php

namespace App\Models;

use App\Enums\DiscountMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class TransactionItem extends Model
{
    protected $fillable = [
        'document_type',
        'document_id',
        'product_id',
        'description',
        'qty',
        'unit_id',
        'discount_mode',
        'discount_value',
        'discount_amount',
        'unit_price',
        'tax_id',
        'tax_amount',
        'total',
        'tag_id',
    ];

    protected function casts(): array
    {
        return [
            'qty' => 'decimal:4',
            'discount_mode' => DiscountMode::class,
            'discount_value' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'unit_price' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total' => 'decimal:2',
        ];
    }

    /** @return MorphTo<Model, $this> */
    public function document(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    /** @return BelongsTo<Unit, $this> */
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class)->withTrashed();
    }

    /** @return BelongsTo<Tax, $this> */
    public function tax(): BelongsTo
    {
        return $this->belongsTo(Tax::class)->withTrashed();
    }
}
