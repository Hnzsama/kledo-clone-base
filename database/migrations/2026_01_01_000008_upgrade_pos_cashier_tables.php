<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pos_shifts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('pos_outlet_id')->constrained('pos_outlets')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedInteger('shift_number')->default(1);
            $table->dateTime('opened_at');
            $table->dateTime('closed_at')->nullable();
            $table->decimal('opening_cash', 18, 2)->default(0);
            $table->decimal('closing_cash', 18, 2)->nullable();
            $table->decimal('expected_cash', 18, 2)->nullable();
            $table->string('status', 20)->default('open');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('pos_cash_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('pos_shift_id')->constrained('pos_shifts')->cascadeOnDelete();
            $table->foreignId('pos_outlet_id')->constrained('pos_outlets')->cascadeOnDelete();
            $table->string('type', 10);
            $table->decimal('amount', 18, 2);
            $table->foreignId('tag_id')->nullable()->constrained('tags')->nullOnDelete();
            $table->string('description')->nullable();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('pos_ojol_channels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->json('outlet_ids')->nullable();
            $table->string('tax_mode', 20)->default('all');
            $table->string('price_mode', 20)->default('markup');
            $table->decimal('price_value', 10, 2)->default(0);
            $table->string('price_unit', 10)->default('percent');
            $table->string('apply_scope', 20)->default('all');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('pos_orders', function (Blueprint $table) {
            $table->foreignId('pos_shift_id')->nullable()->after('pos_outlet_id')->constrained('pos_shifts')->nullOnDelete();
            $table->foreignId('contact_id')->nullable()->after('pos_shift_id')->constrained('contacts')->nullOnDelete();
            $table->string('order_type', 30)->default('free_table')->after('payment_method');
            $table->string('payment_type', 20)->default('paid')->after('order_type');
            $table->string('status', 20)->default('paid')->after('payment_type');
            $table->decimal('discount_amount', 18, 2)->default(0)->after('subtotal');
            $table->decimal('shipping_fee', 18, 2)->default(0)->after('tax_amount');
            $table->decimal('service_charge', 18, 2)->default(0)->after('shipping_fee');
            $table->boolean('tax_inclusive')->default(false)->after('service_charge');
            $table->string('voucher_code', 50)->nullable()->after('tax_inclusive');
            $table->date('due_date')->nullable()->after('voucher_code');
            $table->text('notes')->nullable()->after('due_date');
            $table->json('payment_details')->nullable()->after('change_amount');
        });

        Schema::table('pos_order_items', function (Blueprint $table) {
            $table->string('custom_name')->nullable()->after('product_id');
            $table->string('description', 200)->nullable()->after('custom_name');
        });

        Schema::table('pos_settings', function (Blueprint $table) {
            $table->foreignId('custom_product_id')->nullable()->after('default_customer_id')->constrained('products')->nullOnDelete();
            $table->foreignId('spend_account_id')->nullable()->after('custom_product_id')->constrained('accounts')->nullOnDelete();
            $table->foreignId('receive_account_id')->nullable()->after('spend_account_id')->constrained('accounts')->nullOnDelete();
            $table->foreignId('open_shift_account_id')->nullable()->after('receive_account_id')->constrained('accounts')->nullOnDelete();
            $table->foreignId('close_shift_account_id')->nullable()->after('open_shift_account_id')->constrained('accounts')->nullOnDelete();
            $table->foreignId('payment_account_id')->nullable()->after('close_shift_account_id')->constrained('accounts')->nullOnDelete();
            $table->json('sales_tag_ids')->nullable()->after('payment_account_id');
            $table->decimal('service_charge_percent', 5, 2)->default(0)->after('sales_tag_ids');
            $table->json('cashier_config')->nullable()->after('ojol_fee_account_id');
        });
    }

    public function down(): void
    {
        Schema::table('pos_settings', function (Blueprint $table) {
            $table->dropConstrainedForeignId('custom_product_id');
            $table->dropConstrainedForeignId('spend_account_id');
            $table->dropConstrainedForeignId('receive_account_id');
            $table->dropConstrainedForeignId('open_shift_account_id');
            $table->dropConstrainedForeignId('close_shift_account_id');
            $table->dropConstrainedForeignId('payment_account_id');
            $table->dropColumn(['sales_tag_ids', 'service_charge_percent', 'cashier_config']);
        });

        Schema::table('pos_order_items', function (Blueprint $table) {
            $table->dropColumn(['custom_name', 'description']);
        });

        Schema::table('pos_orders', function (Blueprint $table) {
            $table->dropConstrainedForeignId('pos_shift_id');
            $table->dropConstrainedForeignId('contact_id');
            $table->dropColumn([
                'order_type', 'payment_type', 'status', 'discount_amount',
                'shipping_fee', 'service_charge', 'tax_inclusive', 'voucher_code',
                'due_date', 'notes', 'payment_details',
            ]);
        });

        Schema::dropIfExists('pos_ojol_channels');
        Schema::dropIfExists('pos_cash_movements');
        Schema::dropIfExists('pos_shifts');
    }
};
