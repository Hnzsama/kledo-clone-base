<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contact_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->timestamps();
        });

        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->foreignId('group_id')->nullable()->constrained('contact_groups')->nullOnDelete();
            $table->string('salutation')->nullable();
            $table->string('name');
            $table->string('number')->nullable();
            $table->string('company_name')->nullable();
            $table->string('phone')->nullable();
            $table->string('secondary_phone')->nullable();
            $table->string('fax')->nullable();
            $table->json('emails')->nullable();
            $table->text('billing_address')->nullable();
            $table->string('billing_country')->default('Indonesia');
            $table->string('billing_province')->nullable();
            $table->string('billing_city')->nullable();
            $table->string('billing_district')->nullable();
            $table->string('billing_subdistrict')->nullable();
            $table->string('id_card_type')->nullable();
            $table->string('id_card_number')->nullable();
            $table->string('npwp')->nullable();
            $table->time('open_time')->nullable();
            $table->time('close_time')->nullable();
            $table->foreignId('payable_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('max_payable', 18, 2)->nullable();
            $table->foreignId('receivable_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('max_receivable', 18, 2)->nullable();
            $table->string('min_sales_dp_mode', 10)->default('rp');
            $table->decimal('min_sales_dp_value', 18, 2)->nullable();
            $table->string('min_purchase_dp_mode', 10)->default('rp');
            $table->decimal('min_purchase_dp_value', 18, 2)->nullable();
            $table->boolean('is_taxable')->default(true);
            $table->date('birth_date')->nullable();
            $table->text('description')->nullable();
            $table->string('photo_path')->nullable();
            $table->timestamps();
        });

        Schema::create('contact_addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contact_id')->constrained()->cascadeOnDelete();
            $table->text('address');
            $table->string('country')->default('Indonesia');
            $table->string('province')->nullable();
            $table->string('city')->nullable();
            $table->string('district')->nullable();
            $table->string('subdistrict')->nullable();
            $table->string('postal_code', 20)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('contact_banks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contact_id')->constrained()->cascadeOnDelete();
            $table->string('bank_name');
            $table->string('branch')->nullable();
            $table->string('account_holder')->nullable();
            $table->string('account_number');
            $table->timestamps();
        });

        Schema::create('warehouses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('code');
            $table->string('name');
            $table->text('address')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->unique(['company_id', 'code']);
        });

        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('sku')->nullable();
            $table->foreignId('category_id')->nullable()->constrained('product_categories')->nullOnDelete();
            $table->foreignId('secondary_category_id')->nullable()->constrained('product_categories')->nullOnDelete();
            $table->foreignId('unit_id')->nullable()->constrained('units')->nullOnDelete();
            $table->decimal('length_cm', 10, 2)->nullable();
            $table->decimal('width_cm', 10, 2)->nullable();
            $table->decimal('height_cm', 10, 2)->nullable();
            $table->text('description')->nullable();
            $table->string('image_path')->nullable();
            $table->boolean('is_purchased')->default(true);
            $table->decimal('purchase_price', 18, 2)->default(0);
            $table->foreignId('purchase_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('purchase_tax_id')->nullable()->constrained('taxes')->nullOnDelete();
            $table->boolean('is_sold')->default(true);
            $table->decimal('sales_price', 18, 2)->default(0);
            $table->foreignId('sales_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('sales_tax_id')->nullable()->constrained('taxes')->nullOnDelete();
            $table->boolean('track_inventory')->default(false);
            $table->foreignId('inventory_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->string('min_stock_mode')->default('global');
            $table->decimal('min_stock_qty', 18, 2)->default(0);
            $table->boolean('has_serial_or_batch')->default(false);
            $table->string('pos_extra_group')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'sku']);
        });

        Schema::create('product_wholesale_prices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->decimal('min_qty', 18, 2)->default(1);
            $table->string('mode', 10)->default('rp');
            $table->decimal('price', 18, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('product_warehouses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('warehouse_id')->constrained()->cascadeOnDelete();
            $table->decimal('qty', 18, 4)->default(0);
            $table->decimal('avg_cost', 18, 2)->default(0);
            $table->boolean('is_allowed')->default(true);
            $table->timestamps();

            $table->unique(['product_id', 'warehouse_id']);
        });

        Schema::create('product_serials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained()->nullOnDelete();
            $table->string('serial_number');
            $table->date('expiry_date')->nullable();
            $table->string('status')->default('available');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_serials');
        Schema::dropIfExists('product_warehouses');
        Schema::dropIfExists('product_wholesale_prices');
        Schema::dropIfExists('products');
        Schema::dropIfExists('product_categories');
        Schema::dropIfExists('warehouses');
        Schema::dropIfExists('contact_banks');
        Schema::dropIfExists('contact_addresses');
        Schema::dropIfExists('contacts');
        Schema::dropIfExists('contact_groups');
    }
};
