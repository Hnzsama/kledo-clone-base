<?php

use App\Enums\ContactType;
use App\Models\Account;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Product;
use App\Models\PurchaseInvoice;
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

it('can create purchase quotes, orders, invoices with stock in and payment, plus expenses', function () {
    $vendor = Contact::query()->create([
        'company_id' => $this->company->id,
        'type' => ContactType::Vendor,
        'name' => 'PT Pemasok Utama',
    ]);
    $product = Product::query()->create([
        'company_id' => $this->company->id,
        'name' => 'Bahan Baku',
        'sku' => 'SKU/70001',
        'purchase_price' => 50000,
        'sales_price' => 80000,
        'track_inventory' => true,
    ]);
    $ua = Warehouse::query()->where('code', 'UA')->firstOrFail();

    $this->actingAs($this->user)
        ->post('/purchases/quotes', [
            'contact_id' => $vendor->id,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 5, 'unit_price' => 50000],
            ],
        ])
        ->assertRedirect('/purchases/quotes');

    $this->actingAs($this->user)
        ->post('/purchases/orders', [
            'contact_id' => $vendor->id,
            'warehouse_id' => $ua->id,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 5, 'unit_price' => 50000],
            ],
        ])
        ->assertRedirect('/purchases/orders');

    $this->actingAs($this->user)
        ->post('/purchases/invoices', [
            'contact_id' => $vendor->id,
            'warehouse_id' => $ua->id,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 5, 'unit_price' => 50000],
            ],
        ])
        ->assertRedirect('/purchases/invoices');

    $invoice = PurchaseInvoice::query()->firstOrFail();
    expect((float) $invoice->total)->toBe(250000.0)
        ->and((float) $product->warehouseStocks()->where('warehouse_id', $ua->id)->firstOrFail()->qty)->toBe(5.0);

    $cash = Account::query()->where('code', '1-10001')->firstOrFail();
    $expenseAcc = Account::query()->where('code', '6-60000')->firstOrFail();

    $this->actingAs($this->user)
        ->post("/purchases/invoices/{$invoice->id}/pay", [
            'account_id' => $cash->id,
            'payment_date' => '2026-12-04',
            'amount' => 250000,
        ])
        ->assertRedirect();

    expect($invoice->fresh()->status->value)->toBe('paid');

    $this->actingAs($this->user)
        ->post('/expenses', [
            'paid_from_account_id' => $cash->id,
            'pay_later' => false,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['account_id' => $expenseAcc->id, 'description' => 'Listrik', 'amount' => 150000],
            ],
        ])
        ->assertRedirect('/expenses');

    $this->assertDatabaseHas('expenses', ['total' => 150000, 'status' => 'paid']);
    $this->actingAs($this->user)->get('/purchases/overview')->assertOk();
    $this->actingAs($this->user)->get('/purchases/deliveries')->assertOk();
    $this->actingAs($this->user)->get('/purchases/invoices/export')->assertOk();
    $this->actingAs($this->user)->get('/expenses/export')->assertOk();
});
