<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $recap_date
 * @property Carbon|null $end_date
 */
class RecapInvoice extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'number',
        'reference',
        'recap_date',
        'end_date',
        'collector_contact_id',
        'tag_id',
        'status',
        'remaining_amount',
        'total',
        'message',
    ];

    protected function casts(): array
    {
        return [
            'recap_date' => 'date',
            'end_date' => 'date',
            'remaining_amount' => 'decimal:2',
            'total' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Contact, $this> */
    public function collector(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'collector_contact_id')->withTrashed();
    }

    /** @return BelongsTo<Tag, $this> */
    public function tag(): BelongsTo
    {
        return $this->belongsTo(Tag::class)->withTrashed();
    }

    /** @return HasMany<RecapInvoiceItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(RecapInvoiceItem::class);
    }
}
