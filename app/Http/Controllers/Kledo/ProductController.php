<?php

namespace App\Http\Controllers\Kledo;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Tax;
use App\Models\Unit;
use App\Models\Warehouse;
use App\Services\AutoNumberService;
use App\Services\ExportService;
use App\Services\InventoryService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProductController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $categoryId = $request->integer('product_category_id') ?: $request->integer('category_id');
        $warehouseId = $request->integer('warehouse_id');
        $stockStatus = $request->string('stock_status')->toString();

        $allProducts = Product::query()
            ->where('company_id', $company->id)
            ->with(['category', 'unit', 'warehouseStocks.warehouse'])
            ->latest()
            ->get();

        $availableCount = 0;
        $lowStockCount = 0;
        $outOfStockCount = 0;

        foreach ($allProducts as $p) {
            $qty = (float) $p->warehouseStocks->sum(fn ($s) => (float) $s->qty);
            if ($qty <= 0) {
                $outOfStockCount++;
            } elseif ($qty <= 5) {
                $lowStockCount++;
            } else {
                $availableCount++;
            }
        }

        $filtered = $allProducts->filter(function (Product $p) use ($categoryId, $warehouseId, $stockStatus): bool {
            if ($categoryId > 0 && $p->category_id !== $categoryId) {
                return false;
            }
            if ($warehouseId > 0 && ! $p->warehouseStocks->contains('warehouse_id', $warehouseId)) {
                return false;
            }
            if ($stockStatus !== '') {
                $qty = (float) $p->warehouseStocks->sum(fn ($s) => (float) $s->qty);
                if ($stockStatus === 'available' && $qty <= 5) {
                    return false;
                }
                if ($stockStatus === 'low' && ($qty <= 0 || $qty > 5)) {
                    return false;
                }
                if ($stockStatus === 'out' && $qty > 0) {
                    return false;
                }
            }

            return true;
        });

        $products = $filtered->values()->toBase()->map(function (Product $p): array {
            $totalQty = $p->warehouseStocks->sum(fn ($s) => (float) $s->qty);
            $firstStock = $p->warehouseStocks->first();
            $avgCost = $firstStock !== null ? $firstStock->avg_cost : $p->purchase_price;

            $warehouseBreakdown = [];
            foreach ($p->warehouseStocks as $stock) {
                $warehouseBreakdown[(string) $stock->warehouse_id] = round((float) $stock->qty, 2);
            }

            return [
                'id' => $p->id,
                'name' => $p->name,
                'sku' => $p->sku,
                'category_id' => $p->category_id,
                'category_name' => $p->category !== null ? $p->category->name : '-',
                'unit_id' => $p->unit_id,
                'unit_name' => $p->unit !== null ? $p->unit->name : 'Pcs',
                'purchase_price' => (float) $p->purchase_price,
                'sales_price' => (float) $p->sales_price,
                'min_stock_qty' => (float) $p->min_stock_qty,
                'description' => $p->description,
                'qty' => round((float) $totalQty, 2),
                'hpp' => round((float) $avgCost, 2),
                'track_inventory' => $p->track_inventory,
                'warehouse_stocks' => $warehouseBreakdown,
            ];
        });

        $warehouses = Warehouse::query()
            ->where('company_id', $company->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('kledo/products/index', [
            'products' => $products,
            'categories' => ProductCategory::query()->where('company_id', $company->id)->get(['id', 'name']),
            'units' => Unit::query()->where('company_id', $company->id)->get(['id', 'name']),
            'warehouses' => $warehouses,
            'filters' => [
                'category_id' => $categoryId > 0 ? (string) $categoryId : '',
                'warehouse_id' => $warehouseId > 0 ? (string) $warehouseId : '',
                'stock_status' => $stockStatus,
            ],
            'summary' => [
                'available_count' => $availableCount,
                'low_stock_count' => $lowStockCount,
                'out_of_stock_count' => $outOfStockCount,
                'total_stock' => round((float) $products->sum('qty'), 2),
                'total_value' => round((float) $products->sum(fn (array $p): float => $p['qty'] * $p['sales_price']), 2),
                'total_hpp' => round((float) $products->sum(fn (array $p): float => $p['qty'] * $p['hpp']), 2),
                'total_types' => $allProducts->count(),
            ],
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/products/create', [
            'nextSku' => $autoNumberService->preview($company->id, 'product'),
            'categories' => ProductCategory::query()->where('company_id', $company->id)->get(['id', 'name']),
            'units' => Unit::query()->where('company_id', $company->id)->get(['id', 'name']),
            'taxes' => Tax::query()->where('company_id', $company->id)->get(['id', 'name', 'rate']),
            'accounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id']),
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->get(['id', 'code', 'name']),
        ]);
    }

    public function store(
        Request $request,
        AutoNumberService $autoNumberService,
        InventoryService $inventoryService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:100'],
            'category_id' => ['nullable', 'exists:product_categories,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'length_cm' => ['nullable', 'numeric', 'min:0'],
            'width_cm' => ['nullable', 'numeric', 'min:0'],
            'height_cm' => ['nullable', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
            'is_purchased' => ['boolean'],
            'purchase_price' => ['numeric', 'min:0'],
            'purchase_account_id' => ['nullable', 'exists:accounts,id'],
            'purchase_tax_id' => ['nullable', 'exists:taxes,id'],
            'is_sold' => ['boolean'],
            'sales_price' => ['numeric', 'min:0'],
            'sales_account_id' => ['nullable', 'exists:accounts,id'],
            'sales_tax_id' => ['nullable', 'exists:taxes,id'],
            'track_inventory' => ['boolean'],
            'inventory_account_id' => ['nullable', 'exists:accounts,id'],
            'min_stock_mode' => ['nullable', 'string'],
            'min_stock_qty' => ['nullable', 'numeric', 'min:0'],
            'has_serial_or_batch' => ['boolean'],
            'initial_stock_qty' => ['nullable', 'numeric', 'min:0'],
            'initial_stock_cost' => ['nullable', 'numeric', 'min:0'],
            'initial_warehouse_id' => ['nullable', 'exists:warehouses,id'],
            'wholesale_prices' => ['nullable', 'array'],
            'wholesale_prices.*.min_qty' => ['required', 'numeric', 'min:1'],
            'wholesale_prices.*.mode' => ['required', 'in:rp,percent'],
            'wholesale_prices.*.price' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($company, $validated, $autoNumberService, $inventoryService): void {
            $sku = ! empty($validated['sku'])
                ? $validated['sku']
                : $autoNumberService->generate($company->id, 'product');

            $product = Product::query()->create([
                'company_id' => $company->id,
                'name' => $validated['name'],
                'sku' => $sku,
                'category_id' => $validated['category_id'] ?? null,
                'unit_id' => $validated['unit_id'] ?? null,
                'length_cm' => $validated['length_cm'] ?? null,
                'width_cm' => $validated['width_cm'] ?? null,
                'height_cm' => $validated['height_cm'] ?? null,
                'description' => $validated['description'] ?? null,
                'is_purchased' => (bool) ($validated['is_purchased'] ?? true),
                'purchase_price' => (float) ($validated['purchase_price'] ?? 0),
                'purchase_account_id' => $validated['purchase_account_id'] ?? null,
                'purchase_tax_id' => $validated['purchase_tax_id'] ?? null,
                'is_sold' => (bool) ($validated['is_sold'] ?? true),
                'sales_price' => (float) ($validated['sales_price'] ?? 0),
                'sales_account_id' => $validated['sales_account_id'] ?? null,
                'sales_tax_id' => $validated['sales_tax_id'] ?? null,
                'track_inventory' => (bool) ($validated['track_inventory'] ?? false),
                'inventory_account_id' => $validated['inventory_account_id'] ?? null,
                'min_stock_mode' => $validated['min_stock_mode'] ?? 'global',
                'min_stock_qty' => (float) ($validated['min_stock_qty'] ?? 0),
                'has_serial_or_batch' => (bool) ($validated['has_serial_or_batch'] ?? false),
            ]);

            /** @var array<int, array{min_qty: float|int, mode: string, price: float|int}> $wholesalePrices */
            $wholesalePrices = $validated['wholesale_prices'] ?? [];
            foreach ($wholesalePrices as $tier) {
                $product->wholesalePrices()->create($tier);
            }

            $initialQty = (float) ($validated['initial_stock_qty'] ?? 0);
            if ($product->track_inventory && $initialQty > 0) {
                $warehouseId = ! empty($validated['initial_warehouse_id'])
                    ? (int) $validated['initial_warehouse_id']
                    : Warehouse::query()->where('company_id', $company->id)->where('is_default', true)->firstOrFail()->id;

                $inventoryService->adjustStock(
                    $company->id,
                    $product->id,
                    $warehouseId,
                    $initialQty,
                    (float) ($validated['initial_stock_cost'] ?? $product->purchase_price),
                    'opening',
                    $product,
                );
            }
        });

        return to_route('kledo.products.index')->with('success', 'Produk berhasil ditambahkan.');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = Product::query()
            ->where('company_id', $company->id)
            ->with(['category', 'unit', 'warehouseStocks'])
            ->orderBy('name')
            ->get()
            ->toBase()
            ->map(function (Product $p): array {
                $qty = $p->warehouseStocks->sum(fn ($s) => (float) $s->qty);

                return [
                    $p->name,
                    $p->sku,
                    $p->category !== null ? $p->category->name : '',
                    $p->unit !== null ? $p->unit->name : '',
                    (string) $p->purchase_price,
                    (string) $p->sales_price,
                    (string) $qty,
                ];
            });

        return $exportService->streamCsv(
            'produk.csv',
            ['Nama', 'Kode/SKU', 'Kategori', 'Satuan', 'Harga Beli', 'Harga Jual', 'Qty'],
            $rows,
        );
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($product->company_id !== $company->id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('products', 'sku')->where('company_id', $company->id)->ignore($product->id),
            ],
            'category_id' => ['nullable', 'exists:product_categories,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'sales_price' => ['required', 'numeric', 'min:0'],
            'min_stock_qty' => ['nullable', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        $product->update([
            'name' => $validated['name'],
            'sku' => $validated['sku'] ?? $product->sku,
            'category_id' => $validated['category_id'] ?? null,
            'unit_id' => $validated['unit_id'] ?? null,
            'purchase_price' => $validated['purchase_price'],
            'sales_price' => $validated['sales_price'],
            'min_stock_qty' => $validated['min_stock_qty'] ?? $product->min_stock_qty,
            'description' => $validated['description'] ?? null,
        ]);

        return back()->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($product->company_id !== $company->id, 404);

        $product->delete();

        return back()->with('success', 'Produk berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'category_id' => ['nullable', 'exists:product_categories,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'sales_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        /** @var array<string, mixed> $updates */
        $updates = [];
        foreach (['category_id', 'unit_id', 'purchase_price', 'sales_price'] as $field) {
            if (array_key_exists($field, $validated) && $validated[$field] !== null && $validated[$field] !== '') {
                $updates[$field] = $validated[$field];
            }
        }

        if ($updates !== []) {
            Product::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->update($updates);
        }

        return back()->with('success', 'Produk terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        Product::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Produk terpilih berhasil dihapus (soft delete).');
    }
}
