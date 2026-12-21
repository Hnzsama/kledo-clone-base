<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('warehouse_transfers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('from_warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignId('to_warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->string('number');
            $table->date('transfer_date');
            $table->string('reference')->nullable();
            $table->string('status')->default('completed');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('warehouse_transfer_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('warehouse_transfer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->decimal('qty', 18, 4);
            $table->timestamps();
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('warehouse_id')->constrained('warehouses')->cascadeOnDelete();
            $table->string('type');
            $table->decimal('qty_change', 18, 4);
            $table->decimal('unit_cost', 18, 2)->default(0);
            $table->nullableMorphs('reference');
            $table->timestamps();
        });

        Schema::create('fixed_assets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('number');
            $table->date('purchase_date');
            $table->decimal('purchase_price', 18, 2)->default(0);
            $table->foreignId('asset_account_id')->constrained('accounts')->restrictOnDelete();
            $table->foreignId('credit_account_id')->constrained('accounts')->restrictOnDelete();
            $table->string('description')->nullable();
            $table->string('reference')->nullable();
            $table->string('image_path')->nullable();
            $table->boolean('no_depreciation')->default(true);
            $table->foreignId('accum_dep_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('dep_expense_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('dep_rate_per_year', 8, 4)->default(0);
            $table->unsignedInteger('useful_life_months')->default(0);
            $table->date('useful_life_end_date')->nullable();
            $table->string('dep_method')->default('straight_line');
            $table->date('dep_start_date')->nullable();
            $table->decimal('initial_accum_dep', 18, 2)->default(0);
            $table->decimal('cost_limit', 18, 2)->nullable();
            $table->decimal('residual_value', 18, 2)->default(0);
            $table->decimal('book_value', 18, 2)->default(0);
            $table->string('status')->default('draft');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('fixed_asset_depreciations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fixed_asset_id')->constrained()->cascadeOnDelete();
            $table->date('period_date');
            $table->decimal('amount', 18, 2);
            $table->decimal('accumulated_amount', 18, 2);
            $table->decimal('book_value_after', 18, 2);
            $table->timestamps();
        });

        Schema::create('fleets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('plate_number');
            $table->foreignId('driver_contact_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('delivery_routes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('recap_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('number');
            $table->string('reference')->nullable();
            $table->date('recap_date');
            $table->foreignId('collector_contact_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->string('status')->default('active');
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('recap_invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recap_invoice_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sales_invoice_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('recap_deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('number');
            $table->string('reference')->nullable();
            $table->date('recap_date');
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->foreignId('fleet_id')->nullable()->constrained('fleets')->nullOnDelete();
            $table->foreignId('driver_contact_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->string('status')->default('open');
            $table->timestamps();
        });

        Schema::create('recap_delivery_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recap_delivery_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sales_delivery_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('canvassings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('number');
            $table->string('reference')->nullable();
            $table->date('start_date');
            $table->date('end_date');
            $table->foreignId('sales_person_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('route_id')->nullable()->constrained('delivery_routes')->nullOnDelete();
            $table->string('status')->default('draft');
            $table->decimal('total_sales', 18, 2)->default(0);
            $table->unsignedInteger('checkin_count')->default(0);
            $table->timestamps();
        });

        Schema::create('canvassing_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('canvassing_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->decimal('qty_taken', 18, 4)->default(0);
            $table->decimal('qty_sold', 18, 4)->default(0);
            $table->decimal('qty_returned', 18, 4)->default(0);
            $table->timestamps();
        });

        Schema::create('pos_outlets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('address')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });

        Schema::create('pos_favorite_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('membership_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->cascadeOnDelete();
            $table->string('member_code')->unique();
            $table->unsignedInteger('points_balance')->default(0);
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('membership_benefits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->unsignedInteger('points_required')->default(0);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('membership_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('membership_member_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->integer('points');
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('membership_checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('membership_member_id')->constrained()->cascadeOnDelete();
            $table->foreignId('pos_outlet_id')->nullable()->constrained('pos_outlets')->nullOnDelete();
            $table->timestamp('checked_in_at');
            $table->timestamps();
        });

        Schema::create('faq_articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('category');
            $table->text('content');
            $table->unsignedInteger('views_count')->default(0);
            $table->unsignedInteger('helpful_count')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faq_articles');
        Schema::dropIfExists('membership_checkins');
        Schema::dropIfExists('membership_transactions');
        Schema::dropIfExists('membership_benefits');
        Schema::dropIfExists('membership_members');
        Schema::dropIfExists('pos_favorite_products');
        Schema::dropIfExists('pos_outlets');
        Schema::dropIfExists('canvassing_items');
        Schema::dropIfExists('canvassings');
        Schema::dropIfExists('recap_delivery_items');
        Schema::dropIfExists('recap_deliveries');
        Schema::dropIfExists('recap_invoice_items');
        Schema::dropIfExists('recap_invoices');
        Schema::dropIfExists('delivery_routes');
        Schema::dropIfExists('fleets');
        Schema::dropIfExists('fixed_asset_depreciations');
        Schema::dropIfExists('fixed_assets');
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('warehouse_transfer_items');
        Schema::dropIfExists('warehouse_transfers');
    }
};
