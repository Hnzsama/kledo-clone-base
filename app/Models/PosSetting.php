<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property array<int, int>|null $sales_tag_ids
 * @property array<string, mixed>|null $cashier_config
 */
class PosSetting extends Model
{
    protected $fillable = [
        'company_id',
        'auto_sync_journal',
        'default_customer_id',
        'custom_product_id',
        'spend_account_id',
        'receive_account_id',
        'open_shift_account_id',
        'close_shift_account_id',
        'payment_account_id',
        'sales_tag_ids',
        'service_charge_percent',
        'receipt_header',
        'receipt_footer',
        'ojol_enabled',
        'ojol_markup_percent',
        'ojol_fee_account_id',
        'cashier_config',
    ];

    protected function casts(): array
    {
        return [
            'auto_sync_journal' => 'boolean',
            'ojol_enabled' => 'boolean',
            'ojol_markup_percent' => 'decimal:2',
            'service_charge_percent' => 'decimal:2',
            'sales_tag_ids' => 'array',
            'cashier_config' => 'array',
        ];
    }
}
