<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transaction_date
 * @property Carbon|null $due_date
 * @property Carbon|null $shipping_date
 * @property InvoiceStatus $status
 */
class PurchaseInvoice extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'contact_id',
        'purchase_order_id',
        'warehouse_id',
        'number',
        'transaction_date',
        'due_date',
        'payment_term_id',
        'reference',
        'shipping_date',
        'shipping_company_id',
        'tracking_number',
        'tag_per_item',
        'tax_inclusive',
        'subtotal',
        'extra_discount_amount',
        'shipping_fee',
        'transaction_fee_amount',
        'total',
        'withholding_id',
        'withholding_amount',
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
            'status' => InvoiceStatus::class,
            'subtotal' => 'decimal:2',
            'total' => 'decimal:2',
            'remaining_amount' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class)->withTrashed();
    }

    /** @return BelongsTo<PaymentTerm, $this> */
    public function paymentTerm(): BelongsTo
    {
        return $this->belongsTo(PaymentTerm::class)->withTrashed();
    }

    /** @return BelongsTo<PurchaseOrder, $this> */
    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class)->withTrashed();
    }

    /** @return HasMany<PurchaseInvoicePayment, $this> */
    public function payments(): HasMany
    {
        return $this->hasMany(PurchaseInvoicePayment::class);
    }

    /** @return MorphMany<TransactionItem, $this> */
    public function items(): MorphMany
    {
        return $this->morphMany(TransactionItem::class, 'document');
    }
}
