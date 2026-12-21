<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property Carbon $order_date
 * @property Carbon|null $due_date
 * @property array<int, array<string, mixed>>|null $payment_details
 */
class PosOrder extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'pos_outlet_id',
        'pos_shift_id',
        'contact_id',
        'number',
        'order_date',
        'payment_method',
        'order_type',
        'payment_type',
        'status',
        'subtotal',
        'discount_amount',
        'tax_amount',
        'shipping_fee',
        'service_charge',
        'tax_inclusive',
        'voucher_code',
        'due_date',
        'notes',
        'total',
        'paid_amount',
        'change_amount',
        'payment_details',
        'sales_invoice_id',
        'cashier_id',
    ];

    protected function casts(): array
    {
        return [
            'order_date' => 'datetime',
            'due_date' => 'date',
            'subtotal' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'shipping_fee' => 'decimal:2',
            'service_charge' => 'decimal:2',
            'tax_inclusive' => 'boolean',
            'total' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'change_amount' => 'decimal:2',
            'payment_details' => 'array',
        ];
    }

    /** @return BelongsTo<PosOutlet, $this> */
    public function outlet(): BelongsTo
    {
        return $this->belongsTo(PosOutlet::class, 'pos_outlet_id')->withTrashed();
    }

    /** @return BelongsTo<PosShift, $this> */
    public function shift(): BelongsTo
    {
        return $this->belongsTo(PosShift::class, 'pos_shift_id');
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return HasMany<PosOrderItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(PosOrderItem::class);
    }
}
