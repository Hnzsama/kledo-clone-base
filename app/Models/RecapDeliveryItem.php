<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecapDeliveryItem extends Model
{
    protected $fillable = [
        'recap_delivery_id',
        'sales_delivery_id',
    ];

    /** @return BelongsTo<RecapDelivery, $this> */
    public function recapDelivery(): BelongsTo
    {
        return $this->belongsTo(RecapDelivery::class)->withTrashed();
    }

    /** @return BelongsTo<SalesDelivery, $this> */
    public function salesDelivery(): BelongsTo
    {
        return $this->belongsTo(SalesDelivery::class)->withTrashed();
    }
}
