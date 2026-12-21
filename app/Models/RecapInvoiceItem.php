<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecapInvoiceItem extends Model
{
    protected $fillable = [
        'recap_invoice_id',
        'sales_invoice_id',
    ];

    /** @return BelongsTo<RecapInvoice, $this> */
    public function recapInvoice(): BelongsTo
    {
        return $this->belongsTo(RecapInvoice::class)->withTrashed();
    }

    /** @return BelongsTo<SalesInvoice, $this> */
    public function salesInvoice(): BelongsTo
    {
        return $this->belongsTo(SalesInvoice::class)->withTrashed();
    }
}
