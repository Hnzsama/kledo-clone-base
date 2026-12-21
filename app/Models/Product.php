<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'sku',
        'category_id',
        'secondary_category_id',
        'unit_id',
        'length_cm',
        'width_cm',
        'height_cm',
        'description',
        'image_path',
        'is_purchased',
        'purchase_price',
        'purchase_account_id',
        'purchase_tax_id',
        'is_sold',
        'sales_price',
        'sales_account_id',
        'sales_tax_id',
        'track_inventory',
        'inventory_account_id',
        'min_stock_mode',
        'min_stock_qty',
        'has_serial_or_batch',
        'pos_extra_group',
    ];

    protected function casts(): array
    {
        return [
            'is_purchased' => 'boolean',
            'is_sold' => 'boolean',
            'track_inventory' => 'boolean',
            'has_serial_or_batch' => 'boolean',
            'purchase_price' => 'decimal:2',
            'sales_price' => 'decimal:2',
            'min_stock_qty' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<ProductCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id')->withTrashed();
    }

    /** @return BelongsTo<Unit, $this> */
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class)->withTrashed();
    }

    /** @return HasMany<ProductWholesalePrice, $this> */
    public function wholesalePrices(): HasMany
    {
        return $this->hasMany(ProductWholesalePrice::class)->orderBy('min_qty');
    }

    /** @return HasMany<ProductWarehouse, $this> */
    public function warehouseStocks(): HasMany
    {
        return $this->hasMany(ProductWarehouse::class);
    }
}
