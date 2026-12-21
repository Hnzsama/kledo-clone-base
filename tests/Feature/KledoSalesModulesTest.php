<?php

use App\Enums\ContactType;
use App\Models\Account;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Product;
use App\Models\SalesInvoice;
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

it('can create sales quotes, orders, and invoices with payment and journal posting', function () {
    $customer = Contact::query()->create([
        'company_id' => $this->company->id,
        'type' => ContactType::Customer,
        'name' => 'PT Pembeli Setia',
    ]);
    $product = Product::query()->create([
        'company_id' => $this->company->id,
        'name' => 'Barang Dagang',
        'sku' => 'SKU/90001',
        'sales_price' => 100000,
        'purchase_price' => 60000,
        'track_inventory' => true,
    ]);
    $ua = Warehouse::query()->where('code', 'UA')->firstOrFail();

    $this->actingAs($this->user)
        ->post('/sales/quotes', [
            'contact_id' => $customer->id,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 2, 'unit_price' => 100000],
            ],
        ])
        ->assertRedirect('/sales/quotes');

    $this->actingAs($this->user)
        ->post('/sales/orders', [
            'contact_id' => $customer->id,
            'transaction_date' => '2026-12-04',
            'down_payment_amount' => 50000,
            'items' => [
                ['product_id' => $product->id, 'qty' => 2, 'unit_price' => 100000],
            ],
        ])
        ->assertRedirect('/sales/orders');

    $this->actingAs($this->user)
        ->post('/sales/invoices', [
            'contact_id' => $customer->id,
            'warehouse_id' => $ua->id,
            'transaction_date' => '2026-12-04',
            'items' => [
                ['product_id' => $product->id, 'qty' => 2, 'unit_price' => 100000],
            ],
        ])
        ->assertRedirect('/sales/invoices');

    $invoice = SalesInvoice::query()->firstOrFail();
    expect((float) $invoice->total)->toBe(200000.0)
        ->and((float) $invoice->remaining_amount)->toBe(200000.0);

    $cash = Account::query()->where('code', '1-10001')->firstOrFail();

    $this->actingAs($this->user)
        ->post("/sales/invoices/{$invoice->id}/pay", [
            'account_id' => $cash->id,
            'payment_date' => '2026-12-04',
            'amount' => 200000,
        ])
        ->assertRedirect();

    expect((float) $invoice->fresh()->remaining_amount)->toBe(0.0)
        ->and($invoice->fresh()->status->value)->toBe('paid');

    $this->actingAs($this->user)->get('/sales/overview')->assertOk();
    $this->actingAs($this->user)->get('/sales/deliveries')->assertOk();
    $this->actingAs($this->user)->get('/sales/invoices/export')->assertOk();
});

it('streams sales invoice pdf with sanitized filename when number contains slashes', function () {
    $customer = Contact::query()->create([
        'company_id' => $this->company->id,
        'type' => ContactType::Customer,
        'name' => 'PT Pembeli PDF',
    ]);

    $invoice = SalesInvoice::query()->create([
        'company_id' => $this->company->id,
        'contact_id' => $customer->id,
        'number' => 'INV/00006',
        'transaction_date' => '2026-12-13',
        'due_date' => '2026-12-28',
        'subtotal' => 100000,
        'total' => 100000,
        'remaining_amount' => 100000,
        'status' => 'unpaid',
    ]);

    $response = $this->actingAs($this->user)
        ->get("/sales/invoices/{$invoice->id}/pdf")
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');

    $disposition = (string) $response->headers->get('Content-Disposition');

    expect($disposition)
        ->toContain('Faktur-INV-00006.pdf')
        ->not->toContain('/')
        ->not->toContain('\\');
});
