<?php

namespace App\Models;

use App\Enums\SalesOrderStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transaction_date
 * @property Carbon|null $due_date
 * @property SalesOrderStatus $status
 */
class SalesOrder extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'contact_id',
        'sales_quote_id',
        'number',
        'transaction_date',
        'due_date',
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
        'down_payment_account_id',
        'down_payment_amount',
        'remaining_amount',
        'message',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'due_date' => 'date',
            'shipping_date' => 'date',
            'tag_per_item' => 'boolean',
            'tax_inclusive' => 'boolean',
            'status' => SalesOrderStatus::class,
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
