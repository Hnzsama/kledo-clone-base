<?php

use App\Enums\AccountCategory;
use App\Enums\ContactType;
use App\Enums\DeliveryStatus;
use App\Enums\FixedAssetStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PurchaseOrderStatus;
use App\Enums\SalesOrderStatus;
use App\Enums\SalesQuoteStatus;
use App\Models\Account;
use App\Models\Company;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\JournalEntry;
use App\Models\ManualJournal;
use App\Models\Product;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\Tax;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);
    $this->company = Company::query()->firstOrFail();
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('updates single rows and bulk-updates records across all Kledo modules', function () {
    $product = Product::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/products/{$product->id}", [
        'name' => 'Produk Updated',
        'sku' => $product->sku,
        'category_id' => $product->category_id,
        'unit_id' => $product->unit_id,
        'purchase_price' => 80000,
        'sales_price' => 125000,
        'min_stock_qty' => 8,
        'description' => 'Diubah lewat CRUD test',
    ])->assertRedirect();
    expect($product->fresh()->name)->toBe('Produk Updated');

    $productIds = Product::query()->where('company_id', $this->company->id)->limit(2)->pluck('id')->all();
    $this->post('/products/bulk-update', ['ids' => $productIds, 'sales_price' => 139000])->assertRedirect();
    expect((float) Product::query()->findOrFail($productIds[1])->sales_price)->toBe(139000.0);

    $contact = Contact::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/contacts/{$contact->id}", [
        'type' => ContactType::Customer->value,
        'name' => 'Kontak Updated',
        'phone' => '081299998888',
        'email' => 'kontak@nusantaraniaga.co.id',
        'billing_city' => 'Semarang',
    ])->assertRedirect();
    expect($contact->fresh()->name)->toBe('Kontak Updated');

    $contactIds = Contact::query()->where('company_id', $this->company->id)->limit(2)->pluck('id')->all();
    $this->post('/contacts/bulk-update', ['ids' => $contactIds, 'type' => ContactType::Vendor->value])->assertRedirect();
    expect(Contact::query()->findOrFail($contactIds[0])->type)->toBe(ContactType::Vendor);

    $account = Account::query()->where('company_id', $this->company->id)->where('code', '1-10003')->firstOrFail();
    $this->put("/accounts/{$account->id}", [
        'name_id' => 'Giro Operasional Updated',
        'code' => $account->code,
        'category' => AccountCategory::CashAndBank->value,
        'bank_balance' => 17500000,
    ])->assertRedirect();
    expect($account->fresh()->name_id)->toBe('Giro Operasional Updated');

    $this->post('/accounts/bulk-update', ['ids' => [$account->id], 'category' => AccountCategory::OtherCurrentAsset->value])->assertRedirect();
    expect($account->fresh()->category)->toBe(AccountCategory::OtherCurrentAsset);

    $warehouse = Warehouse::query()->where('company_id', $this->company->id)->where('code', 'GDG-SBY')->firstOrFail();
    $this->put("/warehouses/{$warehouse->id}", [
        'code' => 'GDG-SBY',
        'name' => 'Gudang Surabaya Updated',
        'address' => 'Jl. Perak Barat 99',
    ])->assertRedirect();
    expect($warehouse->fresh()->name)->toBe('Gudang Surabaya Updated');

    $transfer = WarehouseTransfer::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/warehouses/transfers/{$transfer->id}", [
        'transfer_date' => now()->toDateString(),
        'reference' => 'REF-TRF-UPD',
        'status' => 'pending',
        'notes' => 'Catatan mutasi diperbarui',
    ])->assertRedirect();
    expect($transfer->fresh()->notes)->toBe('Catatan mutasi diperbarui');

    $this->post('/warehouses/transfers/bulk-update', ['ids' => [$transfer->id], 'status' => 'completed'])->assertRedirect();
    expect($transfer->fresh()->status)->toBe('completed');

    $mj = ManualJournal::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/manual-journal/{$mj->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'JV-UPDATED',
    ])->assertRedirect();
    expect($mj->fresh()->reference)->toBe('JV-UPDATED');

    $expense = Expense::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/expenses/{$expense->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'EXP-UPD',
        'status' => 'unpaid',
        'message' => 'Ubah status biaya',
    ])->assertRedirect();
    expect($expense->fresh()->status)->toBe('unpaid');
    $this->post('/expenses/bulk-update', ['ids' => [$expense->id], 'status' => 'paid'])->assertRedirect();
    expect($expense->fresh()->status)->toBe('paid');

    $asset = FixedAsset::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/fixed-assets/{$asset->id}", [
        'name' => 'Aset Updated',
        'purchase_date' => now()->subMonth()->toDateString(),
        'reference' => 'FA-UPD',
        'status' => FixedAssetStatus::Registered->value,
        'residual_value' => 1000000,
    ])->assertRedirect();
    expect($asset->fresh()->name)->toBe('Aset Updated');
    $this->post('/fixed-assets/bulk-update', ['ids' => [$asset->id], 'status' => FixedAssetStatus::Disposed->value])->assertRedirect();
    expect($asset->fresh()->status)->toBe(FixedAssetStatus::Disposed);

    $sq = SalesQuote::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/sales/quotes/{$sq->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'SQ-UPD',
        'status' => SalesQuoteStatus::Completed->value,
    ])->assertRedirect();
    expect($sq->fresh()->status)->toBe(SalesQuoteStatus::Completed);

    $so = SalesOrder::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/sales/orders/{$so->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'SO-UPD',
        'status' => SalesOrderStatus::Completed->value,
    ])->assertRedirect();
    expect($so->fresh()->status)->toBe(SalesOrderStatus::Completed);

    $sd = SalesDelivery::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/sales/deliveries/{$sd->id}", [
        'delivery_date' => now()->toDateString(),
        'reference' => 'SD-UPD',
        'tracking_number' => 'RESI-999',
        'status' => DeliveryStatus::Completed->value,
    ])->assertRedirect();
    expect($sd->fresh()->tracking_number)->toBe('RESI-999');

    $si = SalesInvoice::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/sales/invoices/{$si->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'SI-UPD',
        'status' => InvoiceStatus::Paid->value,
    ])->assertRedirect();
    expect($si->fresh()->status)->toBe(InvoiceStatus::Paid);
    $this->post('/sales/invoices/bulk-update', ['ids' => [$si->id], 'status' => InvoiceStatus::Unpaid->value])->assertRedirect();
    expect($si->fresh()->status)->toBe(InvoiceStatus::Unpaid);

    $pq = PurchaseQuote::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/purchases/quotes/{$pq->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'PQ-UPD',
        'status' => 'completed',
    ])->assertRedirect();
    expect($pq->fresh()->status)->toBe('completed');

    $po = PurchaseOrder::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/purchases/orders/{$po->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'PO-UPD',
        'status' => PurchaseOrderStatus::Completed->value,
    ])->assertRedirect();
    expect($po->fresh()->status)->toBe(PurchaseOrderStatus::Completed);

    $pd = PurchaseDelivery::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/purchases/deliveries/{$pd->id}", [
        'delivery_date' => now()->toDateString(),
        'reference' => 'PD-UPD',
        'status' => DeliveryStatus::Completed->value,
    ])->assertRedirect();
    expect($pd->fresh()->status)->toBe(DeliveryStatus::Completed);

    $pi = PurchaseInvoice::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put("/purchases/invoices/{$pi->id}", [
        'transaction_date' => now()->toDateString(),
        'reference' => 'PI-UPD',
        'status' => InvoiceStatus::Paid->value,
    ])->assertRedirect();
    expect($pi->fresh()->status)->toBe(InvoiceStatus::Paid);
});

it('preserves assigned references cleanly via soft delete when deleting sensitive master records', function () {
    $invoice = SalesInvoice::query()
        ->where('company_id', $this->company->id)
        ->with(['contact', 'warehouse', 'items.product'])
        ->firstOrFail();

    $assignedCustomer = $invoice->contact;
    $assignedCustomerName = $assignedCustomer->name;
    $assignedProduct = $invoice->items->first()?->product;
    $assignedProductName = $assignedProduct?->name;
    $assignedWarehouse = $invoice->warehouse;
    $assignedWarehouseName = $assignedWarehouse?->name;
    $assignedAccount = Account::query()->where('company_id', $this->company->id)->where('code', '1-10002')->firstOrFail();
    $assignedTax = Tax::query()->where('company_id', $this->company->id)->where('name', 'PPN 11%')->firstOrFail();

    $this->delete("/contacts/{$assignedCustomer->id}")->assertRedirect();
    $this->assertSoftDeleted('contacts', ['id' => $assignedCustomer->id]);

    if ($assignedProduct !== null) {
        $this->delete("/products/{$assignedProduct->id}")->assertRedirect();
        $this->assertSoftDeleted('products', ['id' => $assignedProduct->id]);
    }

    if ($assignedWarehouse !== null) {
        $this->delete("/warehouses/{$assignedWarehouse->id}")->assertRedirect();
        $this->assertSoftDeleted('warehouses', ['id' => $assignedWarehouse->id]);
    }

    $this->delete("/accounts/{$assignedAccount->id}")->assertRedirect();
    $this->assertSoftDeleted('accounts', ['id' => $assignedAccount->id]);

    $this->delete("/company-settings/taxes/{$assignedTax->id}")->assertRedirect();
    $this->assertSoftDeleted('taxes', ['id' => $assignedTax->id]);

    // Assigned references still resolve cleanly via withTrashed()
    $freshInvoice = SalesInvoice::query()
        ->with(['contact', 'warehouse', 'items.product'])
        ->findOrFail($invoice->id);
    expect($freshInvoice->contact?->name)->toBe($assignedCustomerName);
    if ($assignedWarehouseName !== null) {
        expect($freshInvoice->warehouse?->name)->toBe($assignedWarehouseName);
    }
    if ($assignedProductName !== null) {
        expect($freshInvoice->items->first()?->product?->name)->toBe($assignedProductName);
    }

    // All sensitive pages and financial reports continue returning 200 OK without errors
    foreach ([
        '/dashboard',
        '/sales/invoices',
        '/purchases/invoices',
        '/expenses',
        '/warehouses',
        '/accounts',
        '/banks',
        '/products',
        '/contacts',
        '/reports/laba-rugi',
        '/reports/neraca',
        '/reports/jurnal',
        '/pos',
        '/cashier',
    ] as $route) {
        $this->get($route)->assertOk();
    }
});

it('reverses journals when soft-deleting financial documents and supports bulk delete', function () {
    $invoice = SalesInvoice::query()->where('company_id', $this->company->id)->firstOrFail();
    expect(JournalEntry::query()
        ->where('source_type', $invoice->getMorphClass())
        ->where('source_id', $invoice->id)
        ->count())->toBe(1);

    $this->delete("/sales/invoices/{$invoice->id}")->assertRedirect();
    $this->assertSoftDeleted('sales_invoices', ['id' => $invoice->id]);
    expect(JournalEntry::query()
        ->where('source_type', $invoice->getMorphClass())
        ->where('source_id', $invoice->id)
        ->count())->toBe(0);

    $expense = Expense::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->delete("/expenses/{$expense->id}")->assertRedirect();
    $this->assertSoftDeleted('expenses', ['id' => $expense->id]);
    expect(JournalEntry::query()
        ->where('source_type', $expense->getMorphClass())
        ->where('source_id', $expense->id)
        ->count())->toBe(0);

    $mj = ManualJournal::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->delete("/manual-journal/{$mj->id}")->assertRedirect();
    $this->assertSoftDeleted('manual_journals', ['id' => $mj->id]);

    $asset = FixedAsset::query()->where('company_id', $this->company->id)->where('number', 'FA/00001')->firstOrFail();
    $this->delete("/fixed-assets/{$asset->id}")->assertRedirect();
    $this->assertSoftDeleted('fixed_assets', ['id' => $asset->id]);
    expect(JournalEntry::query()
        ->where('source_type', $asset->getMorphClass())
        ->where('source_id', $asset->id)
        ->count())->toBe(0);

    $remainingProductIds = Product::query()->where('company_id', $this->company->id)->limit(2)->pluck('id')->all();
    $this->post('/products/bulk-delete', ['ids' => $remainingProductIds])->assertRedirect();
    foreach ($remainingProductIds as $id) {
        $this->assertSoftDeleted('products', ['id' => $id]);
    }
});
