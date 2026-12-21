<?php

use App\Models\Account;
use App\Models\PosOutlet;
use App\Models\PosShift;
use App\Models\Product;
use App\Models\User;
use App\Models\Warehouse;
use App\Services\InventoryService;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('loads all POS and Web Cashier pages', function () {
    $this->get('/pos')->assertOk();
    $this->get('/cashier')->assertOk();
    $this->get('/cashier/transactions')->assertOk();
    $this->get('/cashier/reports')->assertOk();
    $this->get('/cashier/settings')->assertOk();
    $this->get('/pos/product-favorites')->assertOk();
    $this->get('/pos/outlets')->assertOk();
    $this->get('/pos/settings')->assertOk();
});

it('manages shifts, cash movements, parked orders, checkout with custom products, outlets, favorites, settings, and ojol', function () {
    $warehouse = Warehouse::query()->firstOrFail();
    $account = Account::query()->where('company_id', $warehouse->company_id)->firstOrFail();

    $product = Product::query()->create([
        'company_id' => $warehouse->company_id,
        'name' => 'Kopi Susu',
        'sku' => 'KOPI-01',
        'purchase_price' => 10000,
        'sales_price' => 20000,
        'track_inventory' => true,
    ]);

    app(InventoryService::class)->adjustStock(
        companyId: $warehouse->company_id,
        productId: $product->id,
        warehouseId: $warehouse->id,
        qtyChange: 10,
        unitCost: 10000,
        type: 'opening',
    );

    // Outlets CRUD
    $this->post('/pos/outlets', [
        'code' => 'OUT-002',
        'name' => 'Cabang Barat',
        'phone' => '08123456',
        'warehouse_id' => $warehouse->id,
    ])->assertRedirect();

    $newOutlet = PosOutlet::query()->where('company_id', $warehouse->company_id)->where('name', 'Cabang Barat')->firstOrFail();
    $this->put("/pos/outlets/{$newOutlet->id}", [
        'name' => 'Cabang Barat Updated',
        'phone' => '08129999',
    ])->assertRedirect();
    $this->assertDatabaseHas('pos_outlets', ['id' => $newOutlet->id, 'name' => 'Cabang Barat Updated']);

    // Multi-row Favorites
    $this->post('/pos/product-favorites', [
        'product_ids' => [$product->id],
    ])->assertRedirect();
    $this->assertDatabaseHas('pos_favorite_products', ['product_id' => $product->id]);

    // Settings + Ojol Channel
    $this->put('/pos/settings', [
        'auto_sync_journal' => true,
        'spend_account_id' => $account->id,
        'receive_account_id' => $account->id,
        'open_shift_account_id' => $account->id,
        'close_shift_account_id' => $account->id,
        'payment_account_id' => $account->id,
        'service_charge_percent' => 5,
        'ojol_enabled' => true,
        'ojol_markup_percent' => 10,
    ])->assertRedirect();

    $this->post('/pos/ojol-channels', [
        'name' => 'GoFood',
        'tax_mode' => 'all',
        'price_mode' => 'markup',
        'price_value' => 20,
        'price_unit' => 'percent',
        'apply_scope' => 'all',
    ])->assertRedirect();
    $this->assertDatabaseHas('pos_ojol_channels', ['name' => 'GoFood', 'price_value' => 20]);

    // Cashier Shift Open & Cash Movement
    $defaultOutlet = PosOutlet::query()->where('company_id', $warehouse->company_id)->where('is_default', true)->firstOrFail();
    $this->post('/cashier/shifts/open', [
        'pos_outlet_id' => $defaultOutlet->id,
        'opening_cash' => 200000,
    ])->assertRedirect();

    $shift = PosShift::query()->where('company_id', $warehouse->company_id)->where('status', 'open')->firstOrFail();

    $this->post('/cashier/cash-movements', [
        'type' => 'in',
        'amount' => 50000,
        'description' => 'Modal tambahan',
    ])->assertRedirect();

    // Park Order + Checkout including Custom Product
    $this->post('/cashier/checkout', [
        'pos_outlet_id' => $defaultOutlet->id,
        'pos_shift_id' => $shift->id,
        'action' => 'park',
        'payment_method' => 'cash',
        'paid_amount' => 0,
        'items' => [
            ['product_id' => $product->id, 'qty' => 1, 'unit_price' => 20000],
        ],
    ])->assertRedirect();

    $this->assertDatabaseHas('pos_orders', ['company_id' => $warehouse->company_id, 'status' => 'open']);

    $this->post('/cashier/checkout', [
        'pos_outlet_id' => $defaultOutlet->id,
        'pos_shift_id' => $shift->id,
        'action' => 'pay',
        'payment_method' => 'cash',
        'paid_amount' => 60000,
        'items' => [
            ['product_id' => $product->id, 'qty' => 2, 'unit_price' => 20000],
            ['custom_name' => 'Biaya Bungkus Khusus', 'qty' => 1, 'unit_price' => 5000],
        ],
    ])->assertRedirect();

    $this->assertDatabaseHas('pos_orders', [
        'company_id' => $warehouse->company_id,
        'status' => 'paid',
        'total' => 45000.00,
        'change_amount' => 15000.00,
    ]);

    $this->assertDatabaseHas('product_warehouses', [
        'product_id' => $product->id,
        'warehouse_id' => $warehouse->id,
        'qty' => 8.0,
    ]);

    // Close shift and compute expected cash: 200000 + 45000 + 50000 = 295000
    $this->post("/cashier/shifts/{$shift->id}/close", [
        'closing_cash' => 295000,
    ])->assertRedirect();

    $this->assertDatabaseHas('pos_shifts', [
        'id' => $shift->id,
        'status' => 'closed',
        'expected_cash' => 295000.00,
    ]);
});
