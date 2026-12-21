<?php

namespace App\Models;

use App\Enums\DiscountMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property DiscountMode $mode
 */
class Withholding extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'account_id',
        'mode',
        'rate',
    ];

    protected function casts(): array
    {
        return [
            'mode' => DiscountMode::class,
            'rate' => 'decimal:4',
        ];
    }

    /** @return BelongsTo<Account, $this> */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class)->withTrashed();
    }
}
