<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ManualJournalItem extends Model
{
    protected $fillable = [
        'manual_journal_id',
        'account_id',
        'description',
        'debit',
        'credit',
        'tag_id',
    ];

    protected function casts(): array
    {
        return [
            'debit' => 'decimal:2',
            'credit' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<ManualJournal, $this> */
    public function manualJournal(): BelongsTo
    {
        return $this->belongsTo(ManualJournal::class)->withTrashed();
    }

    /** @return BelongsTo<Account, $this> */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class)->withTrashed();
    }

    /** @return BelongsTo<Tag, $this> */
    public function tag(): BelongsTo
    {
        return $this->belongsTo(Tag::class)->withTrashed();
    }
}
