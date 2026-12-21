<?php

use App\Models\Company;
use App\Models\Product;
use App\Models\User;
use App\Models\Warehouse;
use Database\Seeders\DefaultCoaSeeder;
use Database\Seeders\DefaultMasterDataSeeder;

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->company = Company::query()->create([
        'name' => 'PT Nusantara Niaga Sejahtera',
        'currency' => 'IDR',
        'is_active' => true,
    ]);
    $this->seed(DefaultCoaSeeder::class);
    $this->seed(DefaultMasterDataSeeder::class);
});

it('can create products with wholesale prices and initial stock, and transfer between warehouses', function () {
    $ua = Warehouse::query()->where('code', 'UA')->firstOrFail();

    $this->actingAs($this->user)
        ->get('/products')
        ->assertOk();

    $this->actingAs($this->user)
        ->post('/products', [
            'name' => 'Kopi Arabika',
            'is_purchased' => true,
            'purchase_price' => 40000,
            'is_sold' => true,
            'sales_price' => 65000,
            'track_inventory' => true,
            'initial_stock_qty' => 25,
            'initial_stock_cost' => 40000,
            'initial_warehouse_id' => $ua->id,
            'wholesale_prices' => [
                ['min_qty' => 10, 'mode' => 'rp', 'price' => 55000],
            ],
        ])
        ->assertRedirect('/products');

    $product = Product::query()->where('name', 'Kopi Arabika')->firstOrFail();
    expect($product->wholesalePrices)->toHaveCount(1);

    $this->actingAs($this->user)
        ->post('/warehouses', [
            'code' => 'GDG1',
            'name' => 'Gudang Utama',
        ])
        ->assertRedirect();

    $gdg1 = Warehouse::query()->where('code', 'GDG1')->firstOrFail();

    $this->actingAs($this->user)
        ->post('/warehouses/transfer', [
            'from_warehouse_id' => $ua->id,
            'to_warehouse_id' => $gdg1->id,
            'transfer_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 10],
            ],
        ])
        ->assertRedirect();

    expect((float) $product->warehouseStocks()->where('warehouse_id', $ua->id)->firstOrFail()->qty)->toBe(15.0)
        ->and((float) $product->warehouseStocks()->where('warehouse_id', $gdg1->id)->firstOrFail()->qty)->toBe(10.0);
});
