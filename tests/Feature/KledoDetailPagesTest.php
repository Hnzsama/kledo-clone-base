<?php

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\Product;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\Warehouse;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('renders all 15 kledo detail pages cleanly', function () {
    $company = Company::query()->firstOrFail();
    $contact = Contact::query()->where('company_id', $company->id)->firstOrFail();
    $product = Product::query()->where('company_id', $company->id)->firstOrFail();
    $warehouse = Warehouse::query()->where('company_id', $company->id)->firstOrFail();
    $bank = Account::query()->where('company_id', $company->id)->where('category', AccountCategory::CashAndBank)->firstOrFail();
    $account = Account::query()->where('company_id', $company->id)->where('code', '4-40000')->firstOrFail();
    $fixedAsset = FixedAsset::query()->where('company_id', $company->id)->firstOrFail();

    $salesInvoice = SalesInvoice::query()->where('company_id', $company->id)->firstOrFail();
    $salesQuote = SalesQuote::query()->where('company_id', $company->id)->firstOrFail();
    $salesOrder = SalesOrder::query()->where('company_id', $company->id)->firstOrFail();
    $salesDelivery = SalesDelivery::query()->where('company_id', $company->id)->firstOrFail();

    $purchaseInvoice = PurchaseInvoice::query()->where('company_id', $company->id)->firstOrFail();
    $purchaseQuote = PurchaseQuote::query()->where('company_id', $company->id)->firstOrFail();
    $purchaseOrder = PurchaseOrder::query()->where('company_id', $company->id)->firstOrFail();
    $purchaseDelivery = PurchaseDelivery::query()->where('company_id', $company->id)->firstOrFail();

    $expense = Expense::query()->where('company_id', $company->id)->firstOrFail();

    $this->get("/contacts/{$contact->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/contacts/show'));
    $this->get("/products/{$product->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/products/show'));
    $this->get("/warehouses/{$warehouse->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/warehouses/show'));
    $this->get("/banks/{$bank->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/banks/show')->where('mode', 'bank'));
    $this->get("/accounts/{$account->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/banks/show')->where('mode', 'account'));
    $this->get("/fixed-assets/{$fixedAsset->id}")->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/fixed-assets/show'));

    foreach ([
        "/sales/invoices/{$salesInvoice->id}",
        "/sales/quotes/{$salesQuote->id}",
        "/sales/orders/{$salesOrder->id}",
        "/sales/deliveries/{$salesDelivery->id}",
        "/purchases/invoices/{$purchaseInvoice->id}",
        "/purchases/quotes/{$purchaseQuote->id}",
        "/purchases/orders/{$purchaseOrder->id}",
        "/purchases/deliveries/{$purchaseDelivery->id}",
        "/expenses/{$expense->id}",
    ] as $url) {
        $this->get($url)->assertOk()->assertInertia(fn (Assert $p) => $p->component('kledo/transactions/show'));
    }
});

it('adjusts product stock from product detail page and records stock movement', function () {
    $company = Company::query()->firstOrFail();
    $product = Product::query()->where('company_id', $company->id)->firstOrFail();
    $warehouse = Warehouse::query()->where('company_id', $company->id)->firstOrFail();
    $beforeMovements = StockMovement::query()->where('product_id', $product->id)->count();

    $this->post("/products/{$product->id}/adjust-stock", [
        'warehouse_id' => $warehouse->id,
        'qty_change' => 5,
        'unit_cost' => 50000,
    ])->assertRedirect();

    expect(StockMovement::query()->where('product_id', $product->id)->count())->toBe($beforeMovements + 1);
});
