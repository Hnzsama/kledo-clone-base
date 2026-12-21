<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $recap_date
 */
class RecapDelivery extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'number',
        'reference',
        'recap_date',
        'shipping_company_id',
        'start_warehouse_id',
        'end_warehouse_id',
        'fleet_id',
        'driver_contact_id',
        'helper_contact_id',
        'tag_id',
        'status',
        'message',
    ];

    protected function casts(): array
    {
        return [
            'recap_date' => 'date',
        ];
    }

    /** @return BelongsTo<Fleet, $this> */
    public function fleet(): BelongsTo
    {
        return $this->belongsTo(Fleet::class)->withTrashed();
    }

    /** @return BelongsTo<Contact, $this> */
    public function driver(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'driver_contact_id')->withTrashed();
    }

    /** @return BelongsTo<Contact, $this> */
    public function helper(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'helper_contact_id')->withTrashed();
    }

    /** @return BelongsTo<ShippingCompany, $this> */
    public function shippingCompany(): BelongsTo
    {
        return $this->belongsTo(ShippingCompany::class)->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function startWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'start_warehouse_id')->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function endWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'end_warehouse_id')->withTrashed();
    }

    /** @return BelongsTo<Tag, $this> */
    public function tag(): BelongsTo
    {
        return $this->belongsTo(Tag::class)->withTrashed();
    }

    /** @return HasMany<RecapDeliveryItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(RecapDeliveryItem::class);
    }
}
