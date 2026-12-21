<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pos_outlets', function (Blueprint $table) {
            $table->string('code', 30)->nullable()->after('company_id');
            $table->foreignId('warehouse_id')->nullable()->after('name')->constrained()->nullOnDelete();
            $table->foreignId('cash_account_id')->nullable()->after('warehouse_id')->constrained('accounts')->nullOnDelete();
            $table->string('phone', 50)->nullable()->after('address');
            $table->boolean('is_active')->default(true)->after('is_default');
        });

        Schema::create('pos_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->unique()->constrained()->cascadeOnDelete();
            $table->boolean('auto_sync_journal')->default(true);
            $table->foreignId('default_customer_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->string('receipt_header')->nullable();
            $table->string('receipt_footer')->nullable();
            $table->boolean('ojol_enabled')->default(false);
            $table->decimal('ojol_markup_percent', 5, 2)->default(0);
            $table->foreignId('ojol_fee_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('pos_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('pos_outlet_id')->constrained('pos_outlets')->cascadeOnDelete();
            $table->string('number', 50);
            $table->dateTime('order_date');
            $table->string('payment_method', 30)->default('cash');
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->decimal('tax_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->decimal('paid_amount', 18, 2)->default(0);
            $table->decimal('change_amount', 18, 2)->default(0);
            $table->foreignId('sales_invoice_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('cashier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('pos_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pos_order_id')->constrained('pos_orders')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->decimal('qty', 15, 2)->default(1);
            $table->decimal('unit_price', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pos_order_items');
        Schema::dropIfExists('pos_orders');
        Schema::dropIfExists('pos_settings');

        Schema::table('pos_outlets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('warehouse_id');
            $table->dropConstrainedForeignId('cash_account_id');
            $table->dropColumn(['code', 'phone', 'is_active']);
        });
    }
};
