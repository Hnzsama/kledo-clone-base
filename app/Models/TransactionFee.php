<?php

namespace App\Models;

use App\Enums\DiscountMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property DiscountMode $mode
 */
class TransactionFee extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'account_id',
        'mode',
        'value',
    ];

    protected function casts(): array
    {
        return [
            'mode' => DiscountMode::class,
            'value' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Account, $this> */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class)->withTrashed();
    }
}
