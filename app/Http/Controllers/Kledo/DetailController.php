<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\AccountCategory;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\JournalEntry;
use App\Models\JournalEntryLine;
use App\Models\Product;
use App\Models\ProductWarehouse;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\StockMovement;
use App\Models\TransactionItem;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use App\Services\InventoryService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DetailController extends Controller
{
    use ResolvesCurrentCompany;

    public function contact(Contact $contact): Response
    {
        $company = $this->currentCompany();
        abort_unless($contact->company_id === $company->id, 404);

        $orderedIds = array_values(Contact::query()
            ->where('company_id', $company->id)
            ->orderBy('id')
            ->pluck('id')
            ->all());
        $pos = array_search($contact->id, $orderedIds, true);
        $prevId = (is_int($pos) && $pos > 0) ? $orderedIds[$pos - 1] : null;
        $nextId = (is_int($pos) && $pos < count($orderedIds) - 1) ? $orderedIds[$pos + 1] : null;

        $salesInvoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $purchaseInvoices = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $salesPayments = SalesInvoicePayment::query()
            ->whereHas('salesInvoice', fn ($q) => $q->where('company_id', $company->id)->where('contact_id', $contact->id))
            ->get();

        $purchasePayments = PurchaseInvoicePayment::query()
            ->whereHas('purchaseInvoice', fn ($q) => $q->where('company_id', $company->id)->where('contact_id', $contact->id))
            ->get();

        $expenses = Expense::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $salesQuotes = SalesQuote::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $salesOrders = SalesOrder::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $purchaseOrders = PurchaseOrder::query()
            ->where('company_id', $company->id)
            ->where('contact_id', $contact->id)
            ->latest('transaction_date')
            ->get();

        $openReceivables = $salesInvoices->filter(fn (SalesInvoice $inv): bool => (float) $inv->remaining_amount > 0);
        $openPayables = $purchaseInvoices->filter(fn (PurchaseInvoice $bill): bool => (float) $bill->remaining_amount > 0);
        $todayStr = now()->toDateString();

        $overdueReceivables = $openReceivables->filter(
            fn (SalesInvoice $inv): bool => $inv->due_date !== null && $inv->due_date->toDateString() < $todayStr,
        );
        $overduePayables = $openPayables->filter(
            fn (PurchaseInvoice $bill): bool => $bill->due_date !== null && $bill->due_date->toDateString() < $todayStr,
        );

        $andaHutang = (float) $openPayables->sum(fn (PurchaseInvoice $b): float => (float) $b->remaining_amount);
        $merekaHutang = (float) $openReceivables->sum(fn (SalesInvoice $i): float => (float) $i->remaining_amount);
        $pembayaranDiterima = (float) $salesPayments->sum(fn (SalesInvoicePayment $p): float => (float) $p->amount);
        $pembayaranDikirim = (float) $purchasePayments->sum(fn (PurchaseInvoicePayment $p): float => (float) $p->amount)
            + (float) $expenses->where('pay_later', false)->sum(fn (Expense $e): float => (float) $e->total);

        $cashFlowSeries = [];
        $salesSeries = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = now()->subMonths($i)->startOfMonth();
            $monthEnd = now()->subMonths($i)->endOfMonth();
            $label = $monthStart->translatedFormat('M y');

            $inflow = (float) $salesPayments
                ->filter(fn (SalesInvoicePayment $p): bool => $p->payment_date->between($monthStart, $monthEnd))
                ->sum(fn (SalesInvoicePayment $p): float => (float) $p->amount);

            $outflow = (float) $purchasePayments
                ->filter(fn (PurchaseInvoicePayment $p): bool => $p->payment_date->between($monthStart, $monthEnd))
                ->sum(fn (PurchaseInvoicePayment $p): float => (float) $p->amount)
                + (float) $expenses
                    ->filter(fn (Expense $e): bool => ! $e->pay_later && $e->transaction_date->between($monthStart, $monthEnd))
                    ->sum(fn (Expense $e): float => (float) $e->total);

            $monthSales = (float) $salesInvoices
                ->filter(fn (SalesInvoice $inv): bool => $inv->transaction_date->between($monthStart, $monthEnd))
                ->sum(fn (SalesInvoice $inv): float => (float) $inv->total);

            $cashFlowSeries[] = [
                'month' => $label,
                'masuk' => $inflow,
                'keluar' => $outflow,
            ];
            $salesSeries[] = [
                'month' => $label,
                'total' => $monthSales,
            ];
        }

        $allTransactions = collect();
        foreach ($salesInvoices as $inv) {
            $allTransactions->push([
                'sort' => $inv->transaction_date->toDateString(),
                'date' => $inv->transaction_date->toDateString(),
                'type' => 'Tagihan Penjualan',
                'number' => $inv->number,
                'description' => $inv->message ?? $inv->reference ?? '-',
                'total' => (float) $inv->total,
                'href' => "/sales/invoices/{$inv->id}",
            ]);
        }
        foreach ($salesOrders as $so) {
            $allTransactions->push([
                'sort' => $so->transaction_date->toDateString(),
                'date' => $so->transaction_date->toDateString(),
                'type' => 'Pemesanan Penjualan',
                'number' => $so->number,
                'description' => $so->message ?? $so->reference ?? '-',
                'total' => (float) $so->total,
                'href' => "/sales/orders/{$so->id}",
            ]);
        }
        foreach ($salesQuotes as $sq) {
            $allTransactions->push([
                'sort' => $sq->transaction_date->toDateString(),
                'date' => $sq->transaction_date->toDateString(),
                'type' => 'Penawaran Penjualan',
                'number' => $sq->number,
                'description' => $sq->message ?? $sq->reference ?? '-',
                'total' => (float) $sq->total,
                'href' => "/sales/quotes/{$sq->id}",
            ]);
        }
        foreach ($purchaseInvoices as $bill) {
            $allTransactions->push([
                'sort' => $bill->transaction_date->toDateString(),
                'date' => $bill->transaction_date->toDateString(),
                'type' => 'Tagihan Pembelian',
                'number' => $bill->number,
                'description' => $bill->message ?? $bill->reference ?? '-',
                'total' => (float) $bill->total,
                'href' => "/purchases/invoices/{$bill->id}",
            ]);
        }
        foreach ($purchaseOrders as $po) {
            $allTransactions->push([
                'sort' => $po->transaction_date->toDateString(),
                'date' => $po->transaction_date->toDateString(),
                'type' => 'Pesanan Pembelian',
                'number' => $po->number,
                'description' => $po->message ?? $po->reference ?? '-',
                'total' => (float) $po->total,
                'href' => "/purchases/orders/{$po->id}",
            ]);
        }
        foreach ($expenses as $exp) {
            $allTransactions->push([
                'sort' => $exp->transaction_date->toDateString(),
                'date' => $exp->transaction_date->toDateString(),
                'type' => 'Biaya',
                'number' => $exp->number,
                'description' => $exp->message ?? $exp->reference ?? '-',
                'total' => (float) $exp->total,
                'href' => "/expenses/{$exp->id}",
            ]);
        }

        $accountIds = array_values(array_filter([
            $contact->receivable_account_id,
            $contact->payable_account_id,
        ]));
        $mappedAccounts = Account::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $accountIds ?: [-1])
            ->get()
            ->keyBy('id');

        $receivableAcc = $contact->receivable_account_id ? $mappedAccounts->get($contact->receivable_account_id) : null;
        $payableAcc = $contact->payable_account_id ? $mappedAccounts->get($contact->payable_account_id) : null;

        return Inertia::render('kledo/contacts/show', [
            'contact' => [
                'id' => $contact->id,
                'name' => $contact->name,
                'type' => $contact->type->value,
                'type_label' => $contact->type->label(),
                'company_name' => $contact->company_name ?? '-',
                'email' => $contact->emails[0] ?? '-',
                'phone' => $contact->phone ?? '-',
                'address' => $contact->billing_address ?? '-',
                'city' => $contact->billing_city ?? '-',
                'province' => $contact->billing_province ?? '-',
                'npwp' => $contact->npwp ?? '-',
                'is_taxable' => (bool) $contact->is_taxable,
                'description' => $contact->description ?? '',
                'receivable_account' => $receivableAcc ? "{$receivableAcc->code} - {$receivableAcc->name_id}" : '-',
                'payable_account' => $payableAcc ? "{$payableAcc->code} - {$payableAcc->name_id}" : '-',
            ],
            'prevId' => $prevId,
            'nextId' => $nextId,
            'kpis' => [
                'anda_hutang' => $andaHutang,
                'anda_hutang_count' => $openPayables->count(),
                'mereka_hutang' => $merekaHutang,
                'mereka_hutang_count' => $openReceivables->count(),
                'pembayaran_diterima' => $pembayaranDiterima,
                'pembayaran_diterima_count' => $salesPayments->count(),
                'net_hutang' => $andaHutang - $merekaHutang,
                'net_hutang_count' => $openPayables->count() - $openReceivables->count(),
                'hutang_jatuh_tempo' => (float) $overduePayables->sum(fn (PurchaseInvoice $b): float => (float) $b->remaining_amount),
                'hutang_jatuh_tempo_count' => $overduePayables->count(),
                'piutang_jatuh_tempo' => (float) $overdueReceivables->sum(fn (SalesInvoice $i): float => (float) $i->remaining_amount),
                'piutang_jatuh_tempo_count' => $overdueReceivables->count(),
                'pembayaran_dikirim' => $pembayaranDikirim,
                'pembayaran_dikirim_count' => $purchasePayments->count() + $expenses->where('pay_later', false)->count(),
            ],
            'cashFlowSeries' => $cashFlowSeries,
            'salesSeries' => $salesSeries,
            'receivables' => $openReceivables->values()->toBase()->map(fn (SalesInvoice $inv): array => [
                'id' => $inv->id,
                'date' => $inv->transaction_date->toDateString(),
                'due_date' => $inv->due_date?->toDateString() ?? '-',
                'number' => $inv->number,
                'reference' => $inv->reference ?? '-',
                'total' => (float) $inv->remaining_amount,
                'href' => "/sales/invoices/{$inv->id}",
            ])->all(),
            'payables' => $openPayables->values()->toBase()->map(fn (PurchaseInvoice $bill): array => [
                'id' => $bill->id,
                'date' => $bill->transaction_date->toDateString(),
                'due_date' => $bill->due_date?->toDateString() ?? '-',
                'number' => $bill->number,
                'reference' => $bill->reference ?? '-',
                'total' => (float) $bill->remaining_amount,
                'href' => "/purchases/invoices/{$bill->id}",
            ])->all(),
            'transactions' => $allTransactions->sortByDesc('sort')->values()->all(),
        ]);
    }

    public function product(Product $product): Response
    {
        $company = $this->currentCompany();
        abort_unless($product->company_id === $company->id, 404);

        $product->load(['category', 'unit', 'warehouseStocks.warehouse']);

        $salesItems = TransactionItem::query()
            ->where('document_type', SalesInvoice::class)
            ->where('product_id', $product->id)
            ->with('document')
            ->latest('id')
            ->get();

        $purchaseItems = TransactionItem::query()
            ->where('document_type', PurchaseInvoice::class)
            ->where('product_id', $product->id)
            ->with('document')
            ->latest('id')
            ->get();

        $stockMovements = StockMovement::query()
            ->where('company_id', $company->id)
            ->where('product_id', $product->id)
            ->with('warehouse')
            ->latest('id')
            ->get();

        $transfers = WarehouseTransfer::query()
            ->where('company_id', $company->id)
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
            ->with(['fromWarehouse', 'toWarehouse', 'items' => fn ($q) => $q->where('product_id', $product->id)])
            ->latest('transfer_date')
            ->get();

        $totalStock = (float) $product->warehouseStocks->sum(fn ($s): float => (float) $s->qty);
        $avgHpp = (float) ($product->warehouseStocks->where('qty', '>', 0)->avg('avg_cost') ?? $product->purchase_price);

        $accountIds = array_values(array_filter([
            $product->purchase_account_id,
            $product->sales_account_id,
            $product->inventory_account_id,
        ]));
        $mappedAccounts = Account::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $accountIds ?: [-1])
            ->get()
            ->keyBy('id');

        $recentTransactions = [];
        foreach ($salesItems->merge($purchaseItems)->sortByDesc('id')->take(25) as $item) {
            $doc = $item->document;
            $isSale = $item->document_type === SalesInvoice::class;
            $docDate = '-';
            $docNum = '-';
            $href = $isSale ? '/sales/invoices' : '/purchases/invoices';

            if ($doc instanceof SalesInvoice) {
                $docDate = $doc->transaction_date->toDateString();
                $docNum = $doc->number;
                $href = "/sales/invoices/{$doc->id}";
            } elseif ($doc instanceof PurchaseInvoice) {
                $docDate = $doc->transaction_date->toDateString();
                $docNum = $doc->number;
                $href = "/purchases/invoices/{$doc->id}";
            }

            $recentTransactions[] = [
                'date' => $docDate,
                'type' => $isSale ? 'Tagihan Penjualan' : 'Tagihan Pembelian',
                'number' => $docNum,
                'description' => $item->description,
                'qty' => (float) $item->qty,
                'unit_price' => (float) $item->unit_price,
                'total' => (float) $item->total,
                'href' => $href,
            ];
        }

        $unitName = $product->unit_id !== null ? $product->unit->name : 'Pcs';

        return Inertia::render('kledo/products/show', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
                'sku' => $product->sku ?? '-',
                'category' => $product->category_id !== null ? $product->category->name : 'Umum',
                'unit' => $unitName,
                'description' => $product->description ?? '',
                'purchase_price' => (float) $product->purchase_price,
                'sales_price' => (float) $product->sales_price,
                'purchase_account' => $product->purchase_account_id ? ($mappedAccounts->get($product->purchase_account_id)->name_id ?? '-') : '-',
                'sales_account' => $product->sales_account_id ? ($mappedAccounts->get($product->sales_account_id)->name_id ?? '-') : '-',
                'inventory_account' => $product->inventory_account_id ? ($mappedAccounts->get($product->inventory_account_id)->name_id ?? '-') : '-',
                'track_inventory' => (bool) $product->track_inventory,
            ],
            'kpis' => [
                'stock_qty' => $totalStock,
                'sales_qty' => (float) $salesItems->sum(fn ($i): float => (float) $i->qty),
                'sales_total' => (float) $salesItems->sum(fn ($i): float => (float) $i->total),
                'purchase_qty' => (float) $purchaseItems->sum(fn ($i): float => (float) $i->qty),
                'purchase_total' => (float) $purchaseItems->sum(fn ($i): float => (float) $i->total),
                'hpp' => $avgHpp,
            ],
            'warehouseStocks' => $product->warehouseStocks->toBase()->map(fn ($s): array => [
                'warehouse_id' => $s->warehouse_id,
                'warehouse_name' => $s->warehouse->name ?? '-',
                'qty' => (float) $s->qty,
                'value' => (float) $s->qty * (float) $product->purchase_price,
            ])->all(),
            'recentTransactions' => $recentTransactions,
            'stockMovements' => $stockMovements->toBase()->map(fn (StockMovement $m): array => [
                'date' => $m->created_at?->format('d/m/Y H:i') ?? '-',
                'warehouse' => $m->warehouse->name ?? '-',
                'type' => $m->type,
                'qty_change' => (float) $m->qty_change,
                'unit_cost' => (float) $m->unit_cost,
            ])->all(),
            'warehouseTransfers' => $transfers->toBase()->map(fn (WarehouseTransfer $t): array => [
                'date' => $t->transfer_date->toDateString(),
                'number' => $t->number,
                'from' => $t->fromWarehouse->name ?? '-',
                'to' => $t->toWarehouse->name ?? '-',
                'reference' => $t->reference ?? '-',
                'qty' => (float) $t->items->sum(fn ($i): float => (float) $i->qty),
            ])->all(),
            'salesInvoices' => $salesItems->map(function (TransactionItem $item) use ($unitName): array {
                $doc = $item->document;

                return [
                    'date' => $doc instanceof SalesInvoice ? $doc->transaction_date->toDateString() : '-',
                    'number' => $doc instanceof SalesInvoice ? $doc->number : '-',
                    'qty' => (float) $item->qty,
                    'unit' => $unitName,
                    'price' => (float) $item->unit_price,
                    'total' => (float) $item->total,
                    'status' => $doc instanceof SalesInvoice ? $doc->status->label() : '-',
                    'remaining' => $doc instanceof SalesInvoice ? (float) $doc->remaining_amount : 0.0,
                    'href' => $doc instanceof SalesInvoice ? "/sales/invoices/{$doc->id}" : '/sales/invoices',
                ];
            })->values()->all(),
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function adjustProductStock(
        Request $request,
        Product $product,
        InventoryService $inventoryService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        abort_unless($product->company_id === $company->id, 404);

        $validated = $request->validate([
            'warehouse_id' => ['required', 'integer', Rule::exists('warehouses', 'id')->where('company_id', $company->id)],
            'qty_change' => ['required', 'numeric', 'not_in:0'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
        ]);

        $inventoryService->adjustStock(
            $company->id,
            $product->id,
            (int) $validated['warehouse_id'],
            (float) $validated['qty_change'],
            (float) ($validated['unit_cost'] ?? $product->purchase_price),
            'adjustment',
            $product,
        );

        return back()->with('success', 'Penyesuaian stok produk berhasil disimpan.');
    }

    public function warehouse(Warehouse $warehouse): Response
    {
        $company = $this->currentCompany();
        abort_unless($warehouse->company_id === $company->id, 404);

        $stocks = ProductWarehouse::query()
            ->where('warehouse_id', $warehouse->id)
            ->with(['product.category', 'product.unit'])
            ->get();

        $products = [];
        $totalStock = 0.0;
        $totalValue = 0.0;

        foreach ($stocks as $stock) {
            $product = $stock->product;
            $qty = (float) $stock->qty;
            $cost = (float) ($stock->avg_cost ?: $product->purchase_price);
            $val = $qty * $cost;
            $totalStock += $qty;
            $totalValue += $val;

            $products[] = [
                'product_id' => $stock->product_id,
                'name' => $product->name,
                'sku' => $product->sku ?? '-',
                'category' => $product->category_id !== null ? $product->category->name : 'Umum',
                'qty' => $qty,
                'unit' => $product->unit_id !== null ? $product->unit->name : 'Pcs',
                'hpp' => $cost,
                'value' => $val,
            ];
        }

        $avgHpp = $totalStock > 0 ? $totalValue / $totalStock : 0.0;

        $movements = StockMovement::query()
            ->where('company_id', $company->id)
            ->where('warehouse_id', $warehouse->id)
            ->with('product')
            ->latest('id')
            ->take(50)
            ->get()
            ->toBase()
            ->map(fn (StockMovement $m): array => [
                'date' => $m->created_at?->format('d/m/Y H:i') ?? '-',
                'product_name' => $m->product->name ?? '-',
                'product_id' => $m->product_id,
                'type' => $m->type,
                'qty_change' => (float) $m->qty_change,
                'unit_cost' => (float) $m->unit_cost,
            ])
            ->all();

        return Inertia::render('kledo/warehouses/show', [
            'warehouse' => [
                'id' => $warehouse->id,
                'name' => $warehouse->name,
                'code' => $warehouse->code ?? '-',
                'address' => $warehouse->address ?? '-',
            ],
            'kpis' => [
                'total_stock' => $totalStock,
                'total_value' => $totalValue,
                'avg_hpp' => $avgHpp,
            ],
            'products' => $products,
            'movements' => $movements,
        ]);
    }

    public function bank(Account $account): Response
    {
        return $this->renderAccountLedger($account, 'bank');
    }

    public function account(Account $account): Response
    {
        return $this->renderAccountLedger($account, 'account');
    }

    public function fixedAsset(FixedAsset $fixedAsset): Response
    {
        $company = $this->currentCompany();
        abort_unless($fixedAsset->company_id === $company->id, 404);

        $fixedAsset->load(['assetAccount', 'depreciations']);

        $purchasePrice = (float) $fixedAsset->purchase_price;
        $bookValue = (float) $fixedAsset->book_value;
        $accumulated = max(0.0, $purchasePrice - $bookValue);

        return Inertia::render('kledo/fixed-assets/show', [
            'asset' => [
                'id' => $fixedAsset->id,
                'number' => $fixedAsset->number,
                'name' => $fixedAsset->name,
                'status' => $fixedAsset->status->value,
                'status_label' => $fixedAsset->status->label(),
                'purchase_date' => $fixedAsset->purchase_date->toDateString(),
                'purchase_price' => $purchasePrice,
                'accumulated_depreciation' => $accumulated,
                'book_value' => $bookValue,
                'residual_value' => (float) $fixedAsset->residual_value,
                'useful_life_months' => $fixedAsset->useful_life_months,
                'dep_rate_per_year' => (float) $fixedAsset->dep_rate_per_year,
                'dep_method' => $fixedAsset->dep_method ?? 'Garis Lurus',
                'asset_account' => $fixedAsset->assetAccount ? "{$fixedAsset->assetAccount->code} - {$fixedAsset->assetAccount->name_id}" : '-',
                'reference' => $fixedAsset->reference ?? '-',
                'description' => $fixedAsset->description ?? '-',
            ],
            'depreciations' => $fixedAsset->depreciations->toBase()->map(fn ($d): array => [
                'id' => $d->id,
                'period_date' => $d->period_date->toDateString(),
                'amount' => (float) $d->amount,
                'accumulated_amount' => (float) $d->accumulated_amount,
                'book_value_after' => (float) $d->book_value_after,
            ])->all(),
        ]);
    }

    public function salesInvoice(SalesInvoice $salesInvoice): Response
    {
        $company = $this->currentCompany();
        abort_unless($salesInvoice->company_id === $company->id, 404);

        $salesInvoice->load(['contact', 'warehouse', 'items.product', 'items.unit', 'payments.account']);
        $paidTotal = (float) $salesInvoice->payments->sum(fn (SalesInvoicePayment $p): float => (float) $p->amount);

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $salesInvoice->id,
                'kind' => 'sales_invoice',
                'page_title' => "Detil Tagihan {$salesInvoice->number}",
                'number' => $salesInvoice->number,
                'status' => $salesInvoice->status->value,
                'status_label' => $salesInvoice->status->label(),
                'back_href' => '/sales/invoices',
                'back_label' => 'Tagihan Penjualan',
                'party_label' => 'Pelanggan',
                'party_id' => $salesInvoice->contact_id,
                'party_name' => $salesInvoice->contact->name ?? '-',
                'warehouse_id' => $salesInvoice->warehouse_id,
                'warehouse_name' => $salesInvoice->warehouse->name ?? '-',
                'transaction_date' => $salesInvoice->transaction_date->toDateString(),
                'due_date' => $salesInvoice->due_date?->toDateString() ?? '-',
                'reference' => $salesInvoice->reference ?? '-',
                'message' => $salesInvoice->message ?? '',
                'subtotal' => (float) $salesInvoice->subtotal,
                'tax_total' => (float) $salesInvoice->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $salesInvoice->total,
                'paid_amount' => $paidTotal,
                'remaining_amount' => (float) $salesInvoice->remaining_amount,
                'payment_endpoint' => "/sales/invoices/{$salesInvoice->id}/pay",
                'payment_title' => 'Terima Pembayaran',
                'payment_account_label' => 'Dibayar Ke',
                'create_expense_href' => '/expenses/create',
            ],
            'items' => $this->mapTransactionItems($salesInvoice->items),
            'payments' => $salesInvoice->payments->toBase()->map(fn (SalesInvoicePayment $p): array => [
                'id' => $p->id,
                'date' => $p->payment_date->toDateString(),
                'account_name' => $p->account ? "{$p->account->code} - {$p->account->name_id}" : '-',
                'reference' => $p->reference ?? '-',
                'amount' => (float) $p->amount,
            ])->all(),
            'journal' => $this->loadJournalLines($company->id, SalesInvoice::class, $salesInvoice->id),
            'bankAccounts' => $this->bankAccountOptions($company->id),
            'quickActions' => [],
        ]);
    }

    public function salesQuote(SalesQuote $salesQuote): Response
    {
        $company = $this->currentCompany();
        abort_unless($salesQuote->company_id === $company->id, 404);

        $salesQuote->load(['contact', 'items.product', 'items.unit']);

        $statusVal = $salesQuote->status->value;
        $statusLabel = match ($statusVal) {
            'approved' => 'Disetujui Pelanggan',
            'rejected' => 'Ditolak',
            'sent' => 'Terkirim',
            default => 'Draft',
        };

        $quickActions = [];
        if ($statusVal !== 'approved') {
            $quickActions[] = [
                'label' => 'Tandai Disetujui',
                'method' => 'put',
                'href' => "/sales/quotes/{$salesQuote->id}",
                'payload' => ['status' => 'approved'],
                'variant' => 'default',
            ];
        }
        if ($statusVal === 'approved') {
            $quickActions[] = [
                'label' => '+ Buat Pemesanan',
                'method' => 'link',
                'href' => '/sales/orders/create',
                'variant' => 'outline',
            ];
            $quickActions[] = [
                'label' => '+ Buat Tagihan',
                'method' => 'link',
                'href' => '/sales/invoices/create',
                'variant' => 'default',
            ];
        }

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $salesQuote->id,
                'kind' => 'sales_quote',
                'page_title' => "Detil Penawaran {$salesQuote->number}",
                'number' => $salesQuote->number,
                'status' => $statusVal,
                'status_label' => $statusLabel,
                'back_href' => '/sales/quotes',
                'back_label' => 'Penawaran Penjualan',
                'party_label' => 'Pelanggan',
                'party_id' => $salesQuote->contact_id,
                'party_name' => $salesQuote->contact->name ?? '-',
                'warehouse_id' => null,
                'warehouse_name' => '-',
                'transaction_date' => $salesQuote->transaction_date->toDateString(),
                'due_date' => $salesQuote->expiry_date?->toDateString() ?? '-',
                'reference' => $salesQuote->reference ?? '-',
                'message' => $salesQuote->message ?? '',
                'subtotal' => (float) $salesQuote->subtotal,
                'tax_total' => (float) $salesQuote->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $salesQuote->total,
                'paid_amount' => 0.0,
                'remaining_amount' => 0.0,
            ],
            'items' => $this->mapTransactionItems($salesQuote->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => $quickActions,
        ]);
    }

    public function salesOrder(SalesOrder $salesOrder): Response
    {
        $company = $this->currentCompany();
        abort_unless($salesOrder->company_id === $company->id, 404);

        $salesOrder->load(['contact', 'items.product', 'items.unit']);

        $statusVal = $salesOrder->status->value;
        $statusLabel = match ($statusVal) {
            'completed' => 'Selesai',
            'partial_delivered' => 'Terkirim Sebagian',
            'cancelled' => 'Dibatalkan',
            default => 'Terbuka',
        };

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $salesOrder->id,
                'kind' => 'sales_order',
                'page_title' => "Detil Pemesanan {$salesOrder->number}",
                'number' => $salesOrder->number,
                'status' => $statusVal,
                'status_label' => $statusLabel,
                'back_href' => '/sales/orders',
                'back_label' => 'Pemesanan Penjualan',
                'party_label' => 'Pelanggan',
                'party_id' => $salesOrder->contact_id,
                'party_name' => $salesOrder->contact->name ?? '-',
                'warehouse_id' => null,
                'warehouse_name' => '-',
                'transaction_date' => $salesOrder->transaction_date->toDateString(),
                'due_date' => $salesOrder->due_date?->toDateString() ?? '-',
                'reference' => $salesOrder->reference ?? '-',
                'message' => $salesOrder->message ?? '',
                'subtotal' => (float) $salesOrder->subtotal,
                'tax_total' => (float) $salesOrder->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $salesOrder->total,
                'paid_amount' => (float) $salesOrder->down_payment_amount,
                'remaining_amount' => (float) $salesOrder->remaining_amount,
            ],
            'items' => $this->mapTransactionItems($salesOrder->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => [
                [
                    'label' => '+ Buat Tagihan',
                    'method' => 'link',
                    'href' => '/sales/invoices/create',
                    'variant' => 'default',
                ],
            ],
        ]);
    }

    public function salesDelivery(SalesDelivery $salesDelivery): Response
    {
        $company = $this->currentCompany();
        abort_unless($salesDelivery->company_id === $company->id, 404);

        $salesDelivery->load(['contact', 'items.product', 'items.unit']);

        $statusVal = $salesDelivery->status->value;
        $statusLabel = match ($statusVal) {
            'completed' => 'Selesai',
            'shipped' => 'Dikirim',
            default => 'Open',
        };

        $warehouse = $salesDelivery->warehouse_id
            ? Warehouse::query()->where('company_id', $company->id)->find($salesDelivery->warehouse_id)
            : null;

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $salesDelivery->id,
                'kind' => 'sales_delivery',
                'page_title' => "Detil Pengiriman {$salesDelivery->number}",
                'number' => $salesDelivery->number,
                'status' => $statusVal,
                'status_label' => $statusLabel,
                'back_href' => '/sales/deliveries',
                'back_label' => 'Pengiriman Penjualan',
                'party_label' => 'Pelanggan',
                'party_id' => $salesDelivery->contact_id,
                'party_name' => $salesDelivery->contact->name ?? '-',
                'warehouse_id' => $salesDelivery->warehouse_id,
                'warehouse_name' => $warehouse->name ?? '-',
                'transaction_date' => $salesDelivery->delivery_date->toDateString(),
                'due_date' => $salesDelivery->tracking_number ? "Resi: {$salesDelivery->tracking_number}" : '-',
                'reference' => $salesDelivery->reference ?? '-',
                'message' => $salesDelivery->message ?? '',
                'subtotal' => (float) $salesDelivery->items->sum(fn ($i): float => (float) $i->total - (float) $i->tax_amount),
                'tax_total' => (float) $salesDelivery->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $salesDelivery->items->sum(fn ($i): float => (float) $i->total),
                'paid_amount' => 0.0,
                'remaining_amount' => 0.0,
            ],
            'items' => $this->mapTransactionItems($salesDelivery->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => [],
        ]);
    }

    public function purchaseInvoice(PurchaseInvoice $purchaseInvoice): Response
    {
        $company = $this->currentCompany();
        abort_unless($purchaseInvoice->company_id === $company->id, 404);

        $purchaseInvoice->load(['contact', 'warehouse', 'items.product', 'items.unit', 'payments.account']);
        $paidTotal = (float) $purchaseInvoice->payments->sum(fn (PurchaseInvoicePayment $p): float => (float) $p->amount);

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $purchaseInvoice->id,
                'kind' => 'purchase_invoice',
                'page_title' => "Detil Tagihan Pembelian {$purchaseInvoice->number}",
                'number' => $purchaseInvoice->number,
                'status' => $purchaseInvoice->status->value,
                'status_label' => $purchaseInvoice->status->label(),
                'back_href' => '/purchases/invoices',
                'back_label' => 'Tagihan Pembelian',
                'party_label' => 'Vendor',
                'party_id' => $purchaseInvoice->contact_id,
                'party_name' => $purchaseInvoice->contact->name ?? '-',
                'warehouse_id' => $purchaseInvoice->warehouse_id,
                'warehouse_name' => $purchaseInvoice->warehouse->name ?? '-',
                'transaction_date' => $purchaseInvoice->transaction_date->toDateString(),
                'due_date' => $purchaseInvoice->due_date?->toDateString() ?? '-',
                'reference' => $purchaseInvoice->reference ?? '-',
                'message' => $purchaseInvoice->message ?? '',
                'subtotal' => (float) $purchaseInvoice->subtotal,
                'tax_total' => (float) $purchaseInvoice->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $purchaseInvoice->total,
                'paid_amount' => $paidTotal,
                'remaining_amount' => (float) $purchaseInvoice->remaining_amount,
                'payment_endpoint' => "/purchases/invoices/{$purchaseInvoice->id}/pay",
                'payment_title' => 'Kirim Pembayaran',
                'payment_account_label' => 'Dibayar Dari',
                'create_expense_href' => '/expenses/create',
            ],
            'items' => $this->mapTransactionItems($purchaseInvoice->items),
            'payments' => $purchaseInvoice->payments->toBase()->map(fn (PurchaseInvoicePayment $p): array => [
                'id' => $p->id,
                'date' => $p->payment_date->toDateString(),
                'account_name' => $p->account ? "{$p->account->code} - {$p->account->name_id}" : '-',
                'reference' => $p->reference ?? '-',
                'amount' => (float) $p->amount,
            ])->all(),
            'journal' => $this->loadJournalLines($company->id, PurchaseInvoice::class, $purchaseInvoice->id),
            'bankAccounts' => $this->bankAccountOptions($company->id),
            'quickActions' => [],
        ]);
    }

    public function purchaseQuote(PurchaseQuote $purchaseQuote): Response
    {
        $company = $this->currentCompany();
        abort_unless($purchaseQuote->company_id === $company->id, 404);

        $purchaseQuote->load(['contact', 'items.product', 'items.unit']);

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $purchaseQuote->id,
                'kind' => 'purchase_quote',
                'page_title' => "Detil Penawaran Pembelian {$purchaseQuote->number}",
                'number' => $purchaseQuote->number,
                'status' => $purchaseQuote->status,
                'status_label' => str($purchaseQuote->status)->replace('_', ' ')->title()->toString(),
                'back_href' => '/purchases/quotes',
                'back_label' => 'Penawaran Pembelian',
                'party_label' => 'Vendor',
                'party_id' => $purchaseQuote->contact_id,
                'party_name' => $purchaseQuote->contact->name ?? '-',
                'warehouse_id' => null,
                'warehouse_name' => '-',
                'transaction_date' => $purchaseQuote->transaction_date->toDateString(),
                'due_date' => $purchaseQuote->due_date?->toDateString() ?? '-',
                'reference' => $purchaseQuote->reference ?? '-',
                'message' => $purchaseQuote->message ?? '',
                'subtotal' => (float) $purchaseQuote->subtotal,
                'tax_total' => (float) $purchaseQuote->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $purchaseQuote->total,
                'paid_amount' => 0.0,
                'remaining_amount' => 0.0,
            ],
            'items' => $this->mapTransactionItems($purchaseQuote->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => [
                [
                    'label' => '+ Buat Pesanan Pembelian',
                    'method' => 'link',
                    'href' => '/purchases/orders/create',
                    'variant' => 'default',
                ],
            ],
        ]);
    }

    public function purchaseOrder(PurchaseOrder $purchaseOrder): Response
    {
        $company = $this->currentCompany();
        abort_unless($purchaseOrder->company_id === $company->id, 404);

        $purchaseOrder->load(['contact', 'items.product', 'items.unit']);

        $statusVal = $purchaseOrder->status->value;
        $statusLabel = match ($statusVal) {
            'approved' => 'Disetujui',
            'partial_delivered' => 'Diterima Sebagian',
            'pending_approval' => 'Menunggu Persetujuan',
            default => 'Draft',
        };

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $purchaseOrder->id,
                'kind' => 'purchase_order',
                'page_title' => "Detil Pesanan Pembelian {$purchaseOrder->number}",
                'number' => $purchaseOrder->number,
                'status' => $statusVal,
                'status_label' => $statusLabel,
                'back_href' => '/purchases/orders',
                'back_label' => 'Pesanan Pembelian',
                'party_label' => 'Vendor',
                'party_id' => $purchaseOrder->contact_id,
                'party_name' => $purchaseOrder->contact->name ?? '-',
                'warehouse_id' => $purchaseOrder->warehouse_id,
                'warehouse_name' => '-',
                'transaction_date' => $purchaseOrder->transaction_date->toDateString(),
                'due_date' => $purchaseOrder->due_date?->toDateString() ?? '-',
                'reference' => $purchaseOrder->reference ?? '-',
                'message' => $purchaseOrder->message ?? '',
                'subtotal' => (float) $purchaseOrder->subtotal,
                'tax_total' => (float) $purchaseOrder->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $purchaseOrder->total,
                'paid_amount' => (float) $purchaseOrder->down_payment_amount,
                'remaining_amount' => (float) $purchaseOrder->remaining_amount,
            ],
            'items' => $this->mapTransactionItems($purchaseOrder->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => [
                [
                    'label' => '+ Buat Tagihan Pembelian',
                    'method' => 'link',
                    'href' => '/purchases/invoices/create',
                    'variant' => 'default',
                ],
            ],
        ]);
    }

    public function purchaseDelivery(PurchaseDelivery $purchaseDelivery): Response
    {
        $company = $this->currentCompany();
        abort_unless($purchaseDelivery->company_id === $company->id, 404);

        $purchaseDelivery->load(['contact', 'items.product', 'items.unit']);

        $statusVal = $purchaseDelivery->status->value;
        $statusLabel = match ($statusVal) {
            'completed' => 'Selesai',
            'shipped' => 'Dikirim',
            default => 'Open',
        };

        $warehouse = $purchaseDelivery->warehouse_id
            ? Warehouse::query()->where('company_id', $company->id)->find($purchaseDelivery->warehouse_id)
            : null;

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $purchaseDelivery->id,
                'kind' => 'purchase_delivery',
                'page_title' => "Detil Pengiriman Pembelian {$purchaseDelivery->number}",
                'number' => $purchaseDelivery->number,
                'status' => $statusVal,
                'status_label' => $statusLabel,
                'back_href' => '/purchases/deliveries',
                'back_label' => 'Pengiriman Pembelian',
                'party_label' => 'Vendor',
                'party_id' => $purchaseDelivery->contact_id,
                'party_name' => $purchaseDelivery->contact->name ?? '-',
                'warehouse_id' => $purchaseDelivery->warehouse_id,
                'warehouse_name' => $warehouse->name ?? '-',
                'transaction_date' => $purchaseDelivery->delivery_date->toDateString(),
                'due_date' => '-',
                'reference' => $purchaseDelivery->reference ?? '-',
                'message' => $purchaseDelivery->message ?? '',
                'subtotal' => (float) $purchaseDelivery->items->sum(fn ($i): float => (float) $i->total - (float) $i->tax_amount),
                'tax_total' => (float) $purchaseDelivery->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $purchaseDelivery->items->sum(fn ($i): float => (float) $i->total),
                'paid_amount' => 0.0,
                'remaining_amount' => 0.0,
            ],
            'items' => $this->mapTransactionItems($purchaseDelivery->items),
            'payments' => [],
            'journal' => [],
            'bankAccounts' => [],
            'quickActions' => [],
        ]);
    }

    public function expense(Expense $expense): Response
    {
        $company = $this->currentCompany();
        abort_unless($expense->company_id === $company->id, 404);

        $expense->load(['contact', 'paidFromAccount', 'items.account']);

        $items = $expense->items->toBase()->map(fn ($item): array => [
            'id' => $item->id,
            'product_id' => null,
            'account_id' => $item->account_id,
            'name' => "{$item->account->code} - {$item->account->name_id}",
            'description' => $item->description,
            'qty' => 1.0,
            'unit' => 'Item',
            'unit_price' => (float) $item->amount,
            'tax_amount' => (float) $item->tax_amount,
            'total' => (float) $item->amount + (float) $item->tax_amount,
        ])->all();

        $paidAmount = max(0.0, (float) $expense->total - (float) $expense->remaining_amount);

        return Inertia::render('kledo/transactions/show', [
            'doc' => [
                'id' => $expense->id,
                'kind' => 'expense',
                'page_title' => "Detil Biaya {$expense->number}",
                'number' => $expense->number,
                'status' => $expense->status,
                'status_label' => $expense->status === 'paid' ? 'Lunas' : 'Belum Dibayar',
                'back_href' => '/expenses',
                'back_label' => 'Biaya',
                'party_label' => 'Penerima',
                'party_id' => $expense->contact_id,
                'party_name' => $expense->contact->name ?? '-',
                'warehouse_id' => null,
                'warehouse_name' => $expense->paidFromAccount ? "{$expense->paidFromAccount->code} - {$expense->paidFromAccount->name_id}" : '-',
                'warehouse_label' => 'Dibayar Dari',
                'transaction_date' => $expense->transaction_date->toDateString(),
                'due_date' => '-',
                'reference' => $expense->reference ?? '-',
                'message' => $expense->message ?? '',
                'subtotal' => (float) $expense->subtotal,
                'tax_total' => (float) $expense->items->sum(fn ($i): float => (float) $i->tax_amount),
                'total' => (float) $expense->total,
                'paid_amount' => $paidAmount,
                'remaining_amount' => (float) $expense->remaining_amount,
            ],
            'items' => $items,
            'payments' => [],
            'journal' => $this->loadJournalLines($company->id, Expense::class, $expense->id),
            'bankAccounts' => [],
            'quickActions' => [],
        ]);
    }

    private function renderAccountLedger(Account $account, string $mode): Response
    {
        $company = $this->currentCompany();
        abort_unless($account->company_id === $company->id, 404);

        $lines = JournalEntryLine::query()
            ->select('journal_entry_lines.*')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->where('journal_entries.company_id', $company->id)
            ->where('journal_entry_lines.account_id', $account->id)
            ->with('journalEntry')
            ->orderBy('journal_entries.entry_date')
            ->orderBy('journal_entry_lines.id')
            ->get();

        $opening = (float) $account->opening_balance;
        $running = $opening;
        $isDebitNormal = $account->category->normalBalance() === 'debit';
        $totalDebit = 0.0;
        $totalCredit = 0.0;

        $ledgerRows = [];
        foreach ($lines as $line) {
            $debit = (float) $line->debit;
            $credit = (float) $line->credit;
            $totalDebit += $debit;
            $totalCredit += $credit;
            $running += $isDebitNormal ? ($debit - $credit) : ($credit - $debit);

            $entry = $line->journalEntry;
            $ledgerRows[] = [
                'id' => $line->id,
                'date' => Carbon::parse($entry->entry_date)->toDateString(),
                'number' => $entry->number,
                'description' => $line->description ?: ($entry->memo ?? '-'),
                'debit' => $debit,
                'credit' => $credit,
                'balance' => $running,
                'source_href' => $this->resolveSourceHref($entry->source_type, $entry->source_id),
            ];
        }

        return Inertia::render('kledo/banks/show', [
            'mode' => $mode,
            'account' => [
                'id' => $account->id,
                'code' => $account->code,
                'name' => $account->name_id,
                'category_label' => $account->category->label(),
                'opening_balance' => $opening,
                'total_debit' => $totalDebit,
                'total_credit' => $totalCredit,
                'ending_balance' => $running,
                'net_change' => $totalDebit - $totalCredit,
            ],
            'rows' => array_reverse($ledgerRows),
        ]);
    }

    /**
     * @param  Collection<int, TransactionItem>  $items
     * @return list<array<string, mixed>>
     */
    private function mapTransactionItems($items): array
    {
        return array_values($items->toBase()->map(fn (TransactionItem $item): array => [
            'id' => $item->id,
            'product_id' => $item->product_id,
            'account_id' => null,
            'name' => $item->product_id !== null ? $item->product->name : $item->description,
            'description' => $item->description,
            'qty' => (float) $item->qty,
            'unit' => $item->unit_id !== null ? $item->unit->name : 'Pcs',
            'unit_price' => (float) $item->unit_price,
            'tax_amount' => (float) $item->tax_amount,
            'total' => (float) $item->total,
        ])->all());
    }

    /**
     * @return list<array{account_code: string, account_name: string, debit: float, credit: float}>
     */
    private function loadJournalLines(int $companyId, string $sourceType, int $sourceId): array
    {
        $entries = JournalEntry::query()
            ->where('company_id', $companyId)
            ->where('source_type', $sourceType)
            ->where('source_id', $sourceId)
            ->with('lines.account')
            ->get();

        $rows = [];
        foreach ($entries as $entry) {
            foreach ($entry->lines as $line) {
                $rows[] = [
                    'account_code' => $line->account->code ?? '-',
                    'account_name' => $line->account->name_id ?? '-',
                    'debit' => (float) $line->debit,
                    'credit' => (float) $line->credit,
                ];
            }
        }

        return $rows;
    }

    /**
     * @return list<array{id: int, label: string}>
     */
    private function bankAccountOptions(int $companyId): array
    {
        return array_values(Account::query()
            ->where('company_id', $companyId)
            ->where('category', AccountCategory::CashAndBank)
            ->orderBy('code')
            ->get(['id', 'code', 'name_id'])
            ->toBase()
            ->map(fn (Account $a): array => [
                'id' => $a->id,
                'label' => "{$a->code} - {$a->name_id}",
            ])
            ->all());
    }

    private function resolveSourceHref(?string $sourceType, ?int $sourceId): ?string
    {
        if (! $sourceType || ! $sourceId) {
            return null;
        }

        return match ($sourceType) {
            SalesInvoice::class => "/sales/invoices/{$sourceId}",
            PurchaseInvoice::class => "/purchases/invoices/{$sourceId}",
            Expense::class => "/expenses/{$sourceId}",
            FixedAsset::class => "/fixed-assets/{$sourceId}",
            default => null,
        };
    }
}
