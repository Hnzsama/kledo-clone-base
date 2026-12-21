<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property array<int, int>|null $customer_contact_ids
 * @property array<int, int>|null $driver_contact_ids
 * @property array<int, int>|null $sales_user_ids
 */
class DeliveryRoute extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'customer_contact_ids',
        'driver_mode',
        'driver_contact_ids',
        'sales_mode',
        'sales_user_ids',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'customer_contact_ids' => 'array',
            'driver_contact_ids' => 'array',
            'sales_user_ids' => 'array',
        ];
    }
}
