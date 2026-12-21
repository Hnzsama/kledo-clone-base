<?php

namespace App\Models;

use App\Enums\AccountCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property AccountCategory $category
 */
class Account extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'parent_id',
        'code',
        'name_id',
        'name_en',
        'category',
        'is_bank',
        'is_system',
        'opening_balance',
        'bank_balance',
    ];

    protected function casts(): array
    {
        return [
            'category' => AccountCategory::class,
            'is_bank' => 'boolean',
            'is_system' => 'boolean',
            'opening_balance' => 'decimal:2',
            'bank_balance' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    /** @return BelongsTo<Account, $this> */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id')->withTrashed();
    }

    /** @return HasMany<Account, $this> */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    /** @return HasMany<JournalEntryLine, $this> */
    public function journalLines(): HasMany
    {
        return $this->hasMany(JournalEntryLine::class);
    }
}
