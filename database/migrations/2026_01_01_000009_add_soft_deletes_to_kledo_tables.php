<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** @var array<int, string> */
    private array $tables = [
        'accounts',
        'contacts',
        'contact_groups',
        'products',
        'product_categories',
        'warehouses',
        'taxes',
        'payment_terms',
        'units',
        'tags',
        'shipping_companies',
        'transaction_fees',
        'withholdings',
        'pos_outlets',
        'company_roles',
        'company_users',
        'sales_quotes',
        'sales_orders',
        'sales_deliveries',
        'sales_invoices',
        'purchase_quotes',
        'purchase_orders',
        'purchase_deliveries',
        'purchase_invoices',
        'expenses',
        'manual_journals',
        'fixed_assets',
        'warehouse_transfers',
        'pos_orders',
    ];

    public function up(): void
    {
        foreach ($this->tables as $tableName) {
            if (Schema::hasTable($tableName) && ! Schema::hasColumn($tableName, 'deleted_at')) {
                Schema::table($tableName, function (Blueprint $table): void {
                    $table->softDeletes();
                });
            }
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'deleted_at')) {
                Schema::table($tableName, function (Blueprint $table): void {
                    $table->dropSoftDeletes();
                });
            }
        }
    }
};
