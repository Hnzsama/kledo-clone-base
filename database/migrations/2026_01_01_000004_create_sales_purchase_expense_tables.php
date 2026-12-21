<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales_quotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('expiry_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->foreignId('sales_person_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('shipping_date')->nullable();
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->string('tracking_number')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->string('extra_discount_mode', 10)->default('rp');
            $table->decimal('extra_discount_value', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->foreignId('transaction_fee_id')->nullable()->constrained('transaction_fees')->nullOnDelete();
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('draft');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('sales_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('sales_quote_id')->nullable()->constrained('sales_quotes')->nullOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('due_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->foreignId('sales_person_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('shipping_date')->nullable();
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->string('tracking_number')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->string('extra_discount_mode', 10)->default('rp');
            $table->decimal('extra_discount_value', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->foreignId('transaction_fee_id')->nullable()->constrained('transaction_fees')->nullOnDelete();
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->foreignId('down_payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('down_payment_amount', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('open');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('sales_deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('sales_order_id')->nullable()->constrained('sales_orders')->nullOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained('warehouses')->nullOnDelete();
            $table->string('number');
            $table->date('delivery_date');
            $table->string('reference')->nullable();
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->string('tracking_number')->nullable();
            $table->string('status')->default('open');
            $table->text('message')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('sales_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('sales_order_id')->nullable()->constrained('sales_orders')->nullOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained('warehouses')->nullOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('due_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->foreignId('sales_person_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('shipping_date')->nullable();
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->string('tracking_number')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->string('extra_discount_mode', 10)->default('rp');
            $table->decimal('extra_discount_value', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->foreignId('transaction_fee_id')->nullable()->constrained('transaction_fees')->nullOnDelete();
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->foreignId('withholding_id')->nullable()->constrained('withholdings')->nullOnDelete();
            $table->decimal('withholding_amount', 18, 2)->default(0);
            $table->foreignId('down_payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('down_payment_amount', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('unpaid');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('sales_invoice_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_invoice_id')->constrained()->cascadeOnDelete();
            $table->foreignId('account_id')->constrained('accounts')->restrictOnDelete();
            $table->date('payment_date');
            $table->decimal('amount', 18, 2);
            $table->string('reference')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('purchase_quotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('due_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('open');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('purchase_quote_id')->nullable()->constrained('purchase_quotes')->nullOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained('warehouses')->nullOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('due_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->foreignId('down_payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('down_payment_amount', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('draft');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('purchase_deliveries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('purchase_order_id')->nullable()->constrained('purchase_orders')->nullOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained('warehouses')->nullOnDelete();
            $table->string('number');
            $table->date('delivery_date');
            $table->string('reference')->nullable();
            $table->string('status')->default('open');
            $table->text('message')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('purchase_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contact_id')->constrained('contacts')->restrictOnDelete();
            $table->foreignId('purchase_order_id')->nullable()->constrained('purchase_orders')->nullOnDelete();
            $table->foreignId('warehouse_id')->nullable()->constrained('warehouses')->nullOnDelete();
            $table->string('number');
            $table->date('transaction_date');
            $table->date('due_date')->nullable();
            $table->foreignId('payment_term_id')->nullable()->constrained('payment_terms')->nullOnDelete();
            $table->string('reference')->nullable();
            $table->date('shipping_date')->nullable();
            $table->foreignId('shipping_company_id')->nullable()->constrained('shipping_companies')->nullOnDelete();
            $table->string('tracking_number')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->decimal('extra_discount_amount', 18, 2)->default(0);
            $table->decimal('shipping_fee', 18, 2)->default(0);
            $table->decimal('transaction_fee_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->foreignId('withholding_id')->nullable()->constrained('withholdings')->nullOnDelete();
            $table->decimal('withholding_amount', 18, 2)->default(0);
            $table->foreignId('down_payment_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->decimal('down_payment_amount', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('unpaid');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('purchase_invoice_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_invoice_id')->constrained()->cascadeOnDelete();
            $table->foreignId('account_id')->constrained('accounts')->restrictOnDelete();
            $table->date('payment_date');
            $table->decimal('amount', 18, 2);
            $table->string('reference')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('transaction_items', function (Blueprint $table) {
            $table->id();
            $table->morphs('document');
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('description')->nullable();
            $table->decimal('qty', 18, 4)->default(1);
            $table->foreignId('unit_id')->nullable()->constrained('units')->nullOnDelete();
            $table->string('discount_mode', 10)->default('rp');
            $table->decimal('discount_value', 18, 2)->default(0);
            $table->decimal('discount_amount', 18, 2)->default(0);
            $table->decimal('unit_price', 18, 2)->default(0);
            $table->foreignId('tax_id')->nullable()->constrained('taxes')->nullOnDelete();
            $table->decimal('tax_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->foreignId('tag_id')->nullable()->constrained('tags')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('paid_from_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->boolean('pay_later')->default(false);
            $table->foreignId('contact_id')->nullable()->constrained('contacts')->nullOnDelete();
            $table->date('transaction_date');
            $table->string('number');
            $table->string('reference')->nullable();
            $table->boolean('tag_per_item')->default(false);
            $table->boolean('tax_inclusive')->default(false);
            $table->decimal('subtotal', 18, 2)->default(0);
            $table->foreignId('withholding_id')->nullable()->constrained('withholdings')->nullOnDelete();
            $table->decimal('withholding_amount', 18, 2)->default(0);
            $table->decimal('total', 18, 2)->default(0);
            $table->decimal('remaining_amount', 18, 2)->default(0);
            $table->text('message')->nullable();
            $table->string('status')->default('paid');
            $table->timestamps();

            $table->unique(['company_id', 'number']);
        });

        Schema::create('expense_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('expense_id')->constrained()->cascadeOnDelete();
            $table->foreignId('account_id')->constrained('accounts')->restrictOnDelete();
            $table->string('description')->nullable();
            $table->foreignId('tax_id')->nullable()->constrained('taxes')->nullOnDelete();
            $table->decimal('tax_amount', 18, 2)->default(0);
            $table->decimal('amount', 18, 2)->default(0);
            $table->foreignId('tag_id')->nullable()->constrained('tags')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expense_items');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('transaction_items');
        Schema::dropIfExists('purchase_invoice_payments');
        Schema::dropIfExists('purchase_invoices');
        Schema::dropIfExists('purchase_deliveries');
        Schema::dropIfExists('purchase_orders');
        Schema::dropIfExists('purchase_quotes');
        Schema::dropIfExists('sales_invoice_payments');
        Schema::dropIfExists('sales_invoices');
        Schema::dropIfExists('sales_deliveries');
        Schema::dropIfExists('sales_orders');
        Schema::dropIfExists('sales_quotes');
    }
};
