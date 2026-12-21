<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fleets', function (Blueprint $table): void {
            $table->decimal('length_cm', 10, 2)->nullable()->after('driver_contact_id');
            $table->decimal('width_cm', 10, 2)->nullable()->after('length_cm');
            $table->decimal('height_cm', 10, 2)->nullable()->after('width_cm');
            $table->decimal('weight_kg', 10, 2)->nullable()->after('height_cm');
            $table->decimal('fuel_consumption', 10, 2)->nullable()->after('weight_kg');
            $table->text('notes')->nullable()->after('fuel_consumption');
            $table->string('driver_mode')->default('all')->after('notes');
            $table->string('helper_mode')->default('all')->after('driver_mode');
            $table->string('customer_mode')->default('all')->after('helper_mode');
            $table->json('helper_contact_ids')->nullable()->after('customer_mode');
            $table->json('customer_contact_ids')->nullable()->after('helper_contact_ids');
            $table->softDeletes();
        });

        Schema::table('delivery_routes', function (Blueprint $table): void {
            $table->json('customer_contact_ids')->nullable()->after('name');
            $table->string('driver_mode')->default('all')->after('customer_contact_ids');
            $table->json('driver_contact_ids')->nullable()->after('driver_mode');
            $table->string('sales_mode')->default('all')->after('driver_contact_ids');
            $table->json('sales_user_ids')->nullable()->after('sales_mode');
            $table->softDeletes();
        });

        Schema::table('recap_invoices', function (Blueprint $table): void {
            $table->date('end_date')->nullable()->after('recap_date');
            $table->foreignId('tag_id')->nullable()->after('collector_contact_id')->constrained('tags')->nullOnDelete();
            $table->text('message')->nullable()->after('total');
            $table->softDeletes();
        });

        Schema::table('recap_deliveries', function (Blueprint $table): void {
            $table->foreignId('start_warehouse_id')->nullable()->after('shipping_company_id')->constrained('warehouses')->nullOnDelete();
            $table->foreignId('end_warehouse_id')->nullable()->after('start_warehouse_id')->constrained('warehouses')->nullOnDelete();
            $table->foreignId('helper_contact_id')->nullable()->after('driver_contact_id')->constrained('contacts')->nullOnDelete();
            $table->foreignId('tag_id')->nullable()->after('helper_contact_id')->constrained('tags')->nullOnDelete();
            $table->text('message')->nullable()->after('status');
            $table->softDeletes();
        });

        Schema::table('canvassings', function (Blueprint $table): void {
            $table->foreignId('canvas_warehouse_id')->nullable()->after('route_id')->constrained('warehouses')->nullOnDelete();
            $table->foreignId('helper_contact_id')->nullable()->after('sales_person_id')->constrained('contacts')->nullOnDelete();
            $table->foreignId('tag_id')->nullable()->after('canvas_warehouse_id')->constrained('tags')->nullOnDelete();
            $table->text('notes')->nullable()->after('checkin_count');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('canvassings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('canvas_warehouse_id');
            $table->dropConstrainedForeignId('helper_contact_id');
            $table->dropConstrainedForeignId('tag_id');
            $table->dropColumn(['notes', 'deleted_at']);
        });

        Schema::table('recap_deliveries', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('start_warehouse_id');
            $table->dropConstrainedForeignId('end_warehouse_id');
            $table->dropConstrainedForeignId('helper_contact_id');
            $table->dropConstrainedForeignId('tag_id');
            $table->dropColumn(['message', 'deleted_at']);
        });

        Schema::table('recap_invoices', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('tag_id');
            $table->dropColumn(['end_date', 'message', 'deleted_at']);
        });

        Schema::table('delivery_routes', function (Blueprint $table): void {
            $table->dropColumn([
                'customer_contact_ids',
                'driver_mode',
                'driver_contact_ids',
                'sales_mode',
                'sales_user_ids',
                'deleted_at',
            ]);
        });

        Schema::table('fleets', function (Blueprint $table): void {
            $table->dropColumn([
                'length_cm',
                'width_cm',
                'height_cm',
                'weight_kg',
                'fuel_consumption',
                'notes',
                'driver_mode',
                'helper_mode',
                'customer_mode',
                'helper_contact_ids',
                'customer_contact_ids',
                'deleted_at',
            ]);
        });
    }
};
