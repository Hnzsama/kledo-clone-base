<?php

use App\Models\Account;
use App\Models\Company;
use App\Models\ManualJournal;
use App\Models\Product;
use App\Models\Warehouse;
use App\Services\AutoNumberService;
use App\Services\InventoryService;
use App\Services\JournalPostingService;
use App\Services\TransactionCalculatorService;
use Database\Seeders\DefaultCoaSeeder;
use Database\Seeders\DefaultMasterDataSeeder;

beforeEach(function () {
    $this->company = Company::query()->create([
        'name' => 'Test Corp',
        'currency' => 'IDR',
        'is_active' => true,
    ]);

    $this->seed(DefaultCoaSeeder::class);
    $this->seed(DefaultMasterDataSeeder::class);
});

it('previews and generates sequential auto numbers', function () {
    $service = app(AutoNumberService::class);

    expect($service->preview($this->company->id, 'sales_invoice'))->toBe('INV/00001')
        ->and($service->generate($this->company->id, 'sales_invoice'))->toBe('INV/00001')
        ->and($service->generate($this->company->id, 'sales_invoice'))->toBe('INV/00002')
        ->and($service->preview($this->company->id, 'sales_invoice'))->toBe('INV/00003');
});

it('calculates line items and document footer accurately for exclusive and inclusive tax', function () {
    $calc = app(TransactionCalculatorService::class);

    $exclusive = $calc->calculateDocument([
        [
            'qty' => 2,
            'unit_price' => 100000,
            'discount_mode' => 'percent',
            'discount_value' => 10,
            'tax_rate' => 11,
            'tax_inclusive' => false,
        ],
    ], [
        'extra_discount_mode' => 'rp',
        'extra_discount_value' => 10000,
        'shipping_fee' => 15000,
        'withholding_mode' => 'percent',
        'withholding_value' => 2,
        'down_payment_amount' => 50000,
    ]);

    expect($exclusive['lines'][0]['discount_amount'])->toBe(20000.0)
        ->and($exclusive['lines'][0]['tax_amount'])->toBe(19800.0)
        ->and($exclusive['lines'][0]['total'])->toBe(199800.0)
        ->and($exclusive['subtotal'])->toBe(199800.0)
        ->and($exclusive['total'])->toBe(204800.0)
        ->and($exclusive['withholding_amount'])->toBe(4096.0)
        ->and($exclusive['remaining_amount'])->toBe(150704.0);

    $inclusive = $calc->calculateLine([
        'qty' => 1,
        'unit_price' => 111000,
        'tax_rate' => 11,
        'tax_inclusive' => true,
    ]);

    expect($inclusive['tax_amount'])->toBe(11000.0)
        ->and($inclusive['total'])->toBe(111000.0);
});

it('posts balanced double-entry journals and rejects unbalanced ones', function () {
    $journalService = app(JournalPostingService::class);
    $cash = Account::query()->where('code', '1-10001')->firstOrFail();
    $revenue = Account::query()->where('code', '4-40000')->firstOrFail();

    $source = ManualJournal::query()->create([
        'company_id' => $this->company->id,
        'number' => 'JV/00001',
        'transaction_date' => '2026-12-04',
        'total_debit' => 500000,
        'total_credit' => 500000,
    ]);

    $entry = $journalService->post($this->company->id, $source, '2026-12-04', 'JV/00001', 'Penjualan tunai', [
        ['account_id' => $cash->id, 'debit' => 500000, 'credit' => 0],
        ['account_id' => $revenue->id, 'debit' => 0, 'credit' => 500000],
    ]);

    expect($entry->lines)->toHaveCount(2);

    expect(fn () => $journalService->post($this->company->id, $source, '2026-12-04', 'JV/00001', 'Unbalanced', [
        ['account_id' => $cash->id, 'debit' => 500000, 'credit' => 0],
        ['account_id' => $revenue->id, 'debit' => 0, 'credit' => 400000],
    ]))->toThrow(InvalidArgumentException::class);
});

it('tracks weighted average cost and transfers stock between warehouses', function () {
    $inventoryService = app(InventoryService::class);
    $ua = Warehouse::query()->where('code', 'UA')->firstOrFail();
    $cabang = Warehouse::query()->create([
        'company_id' => $this->company->id,
        'code' => 'CBG1',
        'name' => 'Gudang Cabang 1',
    ]);
    $product = Product::query()->create([
        'company_id' => $this->company->id,
        'name' => 'Kertas A4',
        'sku' => 'SKU/00001',
        'track_inventory' => true,
    ]);

    $inventoryService->adjustStock($this->company->id, $product->id, $ua->id, 10, 50000, 'opening');
    $stock = $inventoryService->adjustStock($this->company->id, $product->id, $ua->id, 10, 60000, 'purchase');

    expect((float) $stock->qty)->toBe(20.0)
        ->and((float) $stock->avg_cost)->toBe(55000.0);

    $transfer = $inventoryService->transfer($this->company->id, $ua->id, $cabang->id, '2026-12-04', [
        ['product_id' => $product->id, 'qty' => 5],
    ]);

    expect($transfer->number)->toBe('TRF/00001')
        ->and((float) $product->warehouseStocks()->where('warehouse_id', $ua->id)->firstOrFail()->qty)->toBe(15.0)
        ->and((float) $product->warehouseStocks()->where('warehouse_id', $cabang->id)->firstOrFail()->qty)->toBe(5.0);
});
