<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transaction_date
 * @property Carbon|null $due_date
 */
class PurchaseQuote extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'contact_id',
        'number',
        'transaction_date',
        'due_date',
        'payment_term_id',
        'reference',
        'tag_per_item',
        'tax_inclusive',
        'subtotal',
        'extra_discount_amount',
        'shipping_fee',
        'transaction_fee_amount',
        'total',
        'message',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'due_date' => 'date',
            'tag_per_item' => 'boolean',
            'tax_inclusive' => 'boolean',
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
