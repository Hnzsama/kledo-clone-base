<?php

namespace App\Models;

use App\Enums\ContactType;
use App\Enums\DiscountMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property ContactType $type
 * @property array<int, string>|null $emails
 */
class Contact extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'type',
        'group_id',
        'salutation',
        'name',
        'number',
        'company_name',
        'phone',
        'secondary_phone',
        'fax',
        'emails',
        'billing_address',
        'billing_country',
        'billing_province',
        'billing_city',
        'billing_district',
        'billing_subdistrict',
        'id_card_type',
        'id_card_number',
        'npwp',
        'open_time',
        'close_time',
        'payable_account_id',
        'max_payable',
        'receivable_account_id',
        'max_receivable',
        'min_sales_dp_mode',
        'min_sales_dp_value',
        'min_purchase_dp_mode',
        'min_purchase_dp_value',
        'is_taxable',
        'birth_date',
        'description',
        'photo_path',
    ];

    protected function casts(): array
    {
        return [
            'type' => ContactType::class,
            'emails' => 'array',
            'min_sales_dp_mode' => DiscountMode::class,
            'min_purchase_dp_mode' => DiscountMode::class,
            'is_taxable' => 'boolean',
            'birth_date' => 'date',
            'max_payable' => 'decimal:2',
            'max_receivable' => 'decimal:2',
            'min_sales_dp_value' => 'decimal:2',
            'min_purchase_dp_value' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<ContactGroup, $this> */
    public function group(): BelongsTo
    {
        return $this->belongsTo(ContactGroup::class, 'group_id')->withTrashed();
    }

    /** @return HasMany<ContactAddress, $this> */
    public function addresses(): HasMany
    {
        return $this->hasMany(ContactAddress::class)->orderBy('sort_order');
    }

    /** @return HasMany<ContactBank, $this> */
    public function banks(): HasMany
    {
        return $this->hasMany(ContactBank::class);
    }
}
