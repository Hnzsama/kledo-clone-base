<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $transaction_date
 */
class Expense extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'paid_from_account_id',
        'pay_later',
        'contact_id',
        'transaction_date',
        'number',
        'reference',
        'tag_per_item',
        'tax_inclusive',
        'subtotal',
        'withholding_id',
        'withholding_amount',
        'total',
        'remaining_amount',
        'message',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'pay_later' => 'boolean',
            'tag_per_item' => 'boolean',
            'tax_inclusive' => 'boolean',
            'transaction_date' => 'date',
            'subtotal' => 'decimal:2',
            'total' => 'decimal:2',
            'remaining_amount' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Account, $this> */
    public function paidFromAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'paid_from_account_id')->withTrashed();
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return HasMany<ExpenseItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(ExpenseItem::class);
    }

    /** @return MorphMany<Attachment, $this> */
    public function attachments(): MorphMany
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }
}
