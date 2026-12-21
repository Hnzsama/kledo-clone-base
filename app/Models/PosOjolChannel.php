<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property array<int, int>|null $outlet_ids
 */
class PosOjolChannel extends Model
{
    protected $fillable = [
        'company_id',
        'name',
        'outlet_ids',
        'tax_mode',
        'price_mode',
        'price_value',
        'price_unit',
        'apply_scope',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'outlet_ids' => 'array',
            'price_value' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }
}
