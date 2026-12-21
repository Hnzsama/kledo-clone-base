<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property array<int, int>|null $helper_contact_ids
 * @property array<int, int>|null $customer_contact_ids
 */
class Fleet extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'plate_number',
        'driver_contact_id',
        'length_cm',
        'width_cm',
        'height_cm',
        'weight_kg',
        'fuel_consumption',
        'notes',
        'driver_mode',
        'helper_mode',
        'customer_mode',
        'helper_contact_ids',
        'customer_contact_ids',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'length_cm' => 'decimal:2',
            'width_cm' => 'decimal:2',
            'height_cm' => 'decimal:2',
            'weight_kg' => 'decimal:2',
            'fuel_consumption' => 'decimal:2',
            'helper_contact_ids' => 'array',
            'customer_contact_ids' => 'array',
        ];
    }

    /** @return BelongsTo<Contact, $this> */
    public function driver(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'driver_contact_id')->withTrashed();
    }
}
