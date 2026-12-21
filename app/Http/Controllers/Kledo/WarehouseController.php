<?php

namespace App\Http\Controllers\Kledo;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductWarehouse;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use App\Services\InventoryService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $warehouses = Warehouse::query()
            ->where('company_id', $company->id)
            ->with('productStocks.product')
            ->get()
            ->toBase()
            ->map(function (Warehouse $w): array {
                $totalQty = $w->productStocks->sum(fn (ProductWarehouse $s) => (float) $s->qty);
                $totalValue = $w->productStocks->sum(
                    fn (ProductWarehouse $s) => (float) $s->qty * (float) $s->avg_cost,
                );

                return [
                    'id' => $w->id,
                    'code' => $w->code,
                    'name' => $w->name,
                    'address' => $w->address,
                    'is_default' => $w->is_default,
                    'total_qty' => round((float) $totalQty, 2),
                    'total_value' => round((float) $totalValue, 2),
                ];
            });

        $transfers = WarehouseTransfer::query()
            ->where('company_id', $company->id)
            ->with(['fromWarehouse', 'toWarehouse'])
            ->latest('transfer_date')
            ->get()
            ->toBase()
            ->map(fn (WarehouseTransfer $t): array => [
                'id' => $t->id,
                'transfer_date' => $t->transfer_date->format('d/m/Y'),
                'transfer_date_raw' => $t->transfer_date->format('Y-m-d'),
                'number' => $t->number,
                'reference' => $t->reference,
                'from_warehouse' => $t->fromWarehouse !== null ? $t->fromWarehouse->name : '-',
                'to_warehouse' => $t->toWarehouse !== null ? $t->toWarehouse->name : '-',
                'status' => $t->status,
                'notes' => $t->notes,
            ]);

        $totalStock = $warehouses->sum('total_qty');
        $totalValue = $warehouses->sum('total_value');

        return Inertia::render('kledo/warehouses/index', [
            'warehouses' => $warehouses,
            'transfers' => $transfers,
            'products' => Product::query()->where('company_id', $company->id)->where('track_inventory', true)->get(['id', 'name', 'sku']),
            'metrics' => [
                'total_stock' => round((float) $totalStock, 2),
                'total_value' => round((float) $totalValue, 2),
                'total_hpp' => round((float) $totalValue, 2),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'code' => [
                'required',
                'string',
                'max:20',
                Rule::unique('warehouses', 'code')->where('company_id', $company->id),
            ],
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
        ]);

        Warehouse::query()->create([
            'company_id' => $company->id,
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'address' => $validated['address'] ?? null,
        ]);

        return back()->with('success', 'Gudang berhasil ditambahkan.');
    }

    public function transfer(Request $request, InventoryService $inventoryService): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'from_warehouse_id' => ['required', 'exists:warehouses,id', 'different:to_warehouse_id'],
            'to_warehouse_id' => ['required', 'exists:warehouses,id'],
            'transfer_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.qty' => ['required', 'numeric', 'min:0.0001'],
        ]);

        /** @var array<int, array{product_id: int, qty: float|int|string}> $items */
        $items = $validated['items'];

        $inventoryService->transfer(
            $company->id,
            (int) $validated['from_warehouse_id'],
            (int) $validated['to_warehouse_id'],
            $validated['transfer_date'],
            $items,
            reference: $validated['reference'] ?? null,
        );

        return back()->with('success', 'Transfer stok antar gudang berhasil.');
    }

    public function update(Request $request, Warehouse $warehouse): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($warehouse->company_id !== $company->id, 404);

        $validated = $request->validate([
            'code' => [
                'required',
                'string',
                'max:20',
                Rule::unique('warehouses', 'code')->where('company_id', $company->id)->ignore($warehouse->id),
            ],
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
        ]);

        $warehouse->update([
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'address' => $validated['address'] ?? null,
        ]);

        return back()->with('success', 'Gudang berhasil diperbarui.');
    }

    public function destroy(Warehouse $warehouse): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($warehouse->company_id !== $company->id, 404);

        $warehouse->delete();

        return back()->with('success', 'Gudang berhasil dihapus (soft delete).');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        Warehouse::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Gudang terpilih berhasil dihapus (soft delete).');
    }

    public function updateTransfer(Request $request, WarehouseTransfer $warehouseTransfer): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($warehouseTransfer->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transfer_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['pending', 'completed', 'cancelled'])],
            'notes' => ['nullable', 'string'],
        ]);

        $warehouseTransfer->update($validated);

        return back()->with('success', 'Data transfer gudang berhasil diperbarui.');
    }

    public function destroyTransfer(WarehouseTransfer $warehouseTransfer): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($warehouseTransfer->company_id !== $company->id, 404);

        $warehouseTransfer->delete();

        return back()->with('success', 'Transfer gudang berhasil dihapus (soft delete).');
    }

    public function bulkUpdateTransfer(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::in(['pending', 'completed', 'cancelled'])],
        ]);

        WarehouseTransfer::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update(['status' => $validated['status']]);

        return back()->with('success', 'Status transfer terpilih berhasil diperbarui.');
    }

    public function bulkDestroyTransfer(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        WarehouseTransfer::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Transfer terpilih berhasil dihapus (soft delete).');
    }
}
