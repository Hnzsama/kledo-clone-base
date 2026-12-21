<?php

namespace App\Models;

use App\Enums\SalesQuoteStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transaction_date
 * @property Carbon|null $expiry_date
 * @property SalesQuoteStatus $status
 */
class SalesQuote extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'contact_id',
        'number',
        'transaction_date',
        'expiry_date',
        'payment_term_id',
        'reference',
        'sales_person_id',
        'shipping_date',
        'shipping_company_id',
        'tracking_number',
        'tag_per_item',
        'tax_inclusive',
        'subtotal',
        'extra_discount_mode',
        'extra_discount_value',
        'extra_discount_amount',
        'shipping_fee',
        'transaction_fee_id',
        'transaction_fee_amount',
        'total',
        'message',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'expiry_date' => 'date',
            'shipping_date' => 'date',
            'tag_per_item' => 'boolean',
            'tax_inclusive' => 'boolean',
            'status' => SalesQuoteStatus::class,
        ];
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return MorphMany<TransactionItem, $this> */
    public function items(): MorphMany
    {
        return $this->morphMany(TransactionItem::class, 'document');
    }
}
