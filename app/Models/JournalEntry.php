<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * @property Carbon $entry_date
 */
class JournalEntry extends Model
{
    protected $fillable = [
        'company_id',
        'source_type',
        'source_id',
        'entry_date',
        'number',
        'memo',
    ];

    protected function casts(): array
    {
        return [
            'entry_date' => 'date',
        ];
    }

    /** @return MorphTo<Model, $this> */
    public function source(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return HasMany<JournalEntryLine, $this> */
    public function lines(): HasMany
    {
        return $this->hasMany(JournalEntryLine::class);
    }
}
