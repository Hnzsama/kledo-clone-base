<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tax extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'rate',
        'is_withholding',
        'sales_tax_account_id',
        'purchase_tax_account_id',
    ];

    protected function casts(): array
    {
        return [
            'rate' => 'decimal:4',
            'is_withholding' => 'boolean',
        ];
    }

    /** @return BelongsTo<Account, $this> */
    public function salesTaxAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'sales_tax_account_id')->withTrashed();
    }

    /** @return BelongsTo<Account, $this> */
    public function purchaseTaxAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'purchase_tax_account_id')->withTrashed();
    }
}
