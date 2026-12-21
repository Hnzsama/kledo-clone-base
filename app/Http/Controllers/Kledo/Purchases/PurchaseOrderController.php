<?php

namespace App\Http\Controllers\Kledo\Purchases;

use App\Enums\ContactType;
use App\Enums\PurchaseOrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\PaymentTerm;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\Tax;
use App\Models\Unit;
use App\Models\Warehouse;
use App\Services\AutoNumberService;
use App\Services\TransactionCalculatorService;
use App\Support\FiltersKledoTransactions;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseOrderController extends Controller
{
    use FiltersKledoTransactions;
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = PurchaseOrder::query()
            ->where('company_id', $company->id)
            ->with('contact');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $filters = $this->applyTransactionFilters($query, $request);

        $orders = $query->latest('transaction_date')->get()->toBase()->map(fn (PurchaseOrder $o): array => [
            'id' => $o->id,
            'number' => $o->number,
            'contact_name' => $o->contact->name ?? '-',
            'reference' => $o->reference,
            'transaction_date' => $o->transaction_date->format('d/m/Y'),
            'transaction_date_raw' => $o->transaction_date->format('Y-m-d'),
            'due_date' => $o->due_date?->format('d/m/Y') ?? '-',
            'due_date_raw' => $o->due_date?->format('Y-m-d') ?? '',
            'message' => $o->message,
            'status' => $o->status->value,
            'down_payment_amount' => (float) $o->down_payment_amount,
            'total' => (float) $o->total,
        ]);

        return Inertia::render('kledo/purchases/orders/index', [
            'orders' => $orders,
            'activeStatus' => $status,
            'filters' => $filters,
            'filterOptions' => $this->filterOptions($company->id, ContactType::Vendor),
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/purchases/orders/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'purchase_order'),
            'contacts' => Contact::query()->where('company_id', $company->id)->where('type', ContactType::Vendor)->get(['id', 'name', 'company_name']),
            'products' => Product::query()->where('company_id', $company->id)->where('is_purchased', true)->get(['id', 'name', 'sku', 'sales_price', 'purchase_price', 'unit_id']),
            'units' => Unit::query()->where('company_id', $company->id)->get(['id', 'name']),
            'taxes' => Tax::query()->where('company_id', $company->id)->get(['id', 'name', 'rate']),
            'terms' => PaymentTerm::query()->where('company_id', $company->id)->get(['id', 'name', 'days']),
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->get(['id', 'code', 'name']),
        ]);
    }

    public function store(
        Request $request,
        AutoNumberService $autoNumberService,
        TransactionCalculatorService $calculator,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'contact_id' => ['required', 'exists:contacts,id'],
            'warehouse_id' => ['nullable', 'exists:warehouses,id'],
            'number' => ['nullable', 'string', 'max:50'],
            'transaction_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date'],
            'payment_term_id' => ['nullable', 'exists:payment_terms,id'],
            'reference' => ['nullable', 'string', 'max:255'],
            'tax_inclusive' => ['boolean'],
            'extra_discount_mode' => ['in:rp,percent'],
            'extra_discount_value' => ['numeric', 'min:0'],
            'shipping_fee' => ['numeric', 'min:0'],
            'down_payment_amount' => ['numeric', 'min:0'],
            'message' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'exists:products,id'],
            'items.*.description' => ['nullable', 'string'],
            'items.*.qty' => ['required', 'numeric', 'min:0.0001'],
            'items.*.unit_id' => ['nullable', 'exists:units,id'],
            'items.*.discount_mode' => ['in:rp,percent'],
            'items.*.discount_value' => ['numeric', 'min:0'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.tax_id' => ['nullable', 'exists:taxes,id'],
        ]);

        DB::transaction(function () use ($company, $validated, $autoNumberService, $calculator): void {
            $taxRates = Tax::query()->where('company_id', $company->id)->pluck('rate', 'id');
            $taxInclusive = (bool) ($validated['tax_inclusive'] ?? false);

            /** @var array<int, array<string, mixed>> $rawItems */
            $rawItems = $validated['items'];
            $calcInput = array_map(fn (array $item): array => [
                'qty' => $item['qty'],
                'unit_price' => $item['unit_price'],
                'discount_mode' => $item['discount_mode'] ?? 'rp',
                'discount_value' => $item['discount_value'] ?? 0,
                'tax_rate' => ! empty($item['tax_id']) ? (float) ($taxRates[$item['tax_id']] ?? 0) : 0,
                'tax_inclusive' => $taxInclusive,
            ], $rawItems);

            $summary = $calculator->calculateDocument($calcInput, [
                'extra_discount_mode' => $validated['extra_discount_mode'] ?? 'rp',
                'extra_discount_value' => $validated['extra_discount_value'] ?? 0,
                'shipping_fee' => $validated['shipping_fee'] ?? 0,
                'down_payment_amount' => $validated['down_payment_amount'] ?? 0,
            ]);

            $order = PurchaseOrder::query()->create([
                'company_id' => $company->id,
                'contact_id' => $validated['contact_id'],
                'warehouse_id' => $validated['warehouse_id'] ?? null,
                'number' => ! empty($validated['number']) ? $validated['number'] : $autoNumberService->generate($company->id, 'purchase_order'),
                'transaction_date' => $validated['transaction_date'],
                'due_date' => $validated['due_date'] ?? null,
                'payment_term_id' => $validated['payment_term_id'] ?? null,
                'reference' => $validated['reference'] ?? null,
                'tax_inclusive' => $taxInclusive,
                'subtotal' => $summary['subtotal'],
                'extra_discount_amount' => $summary['extra_discount_amount'],
                'shipping_fee' => $summary['shipping_fee'],
                'total' => $summary['total'],
                'down_payment_amount' => $summary['down_payment_amount'],
                'remaining_amount' => $summary['remaining_amount'],
                'message' => $validated['message'] ?? null,
                'status' => 'approved',
            ]);

            foreach ($rawItems as $idx => $item) {
                $calc = $summary['lines'][$idx];
                $order->items()->create([
                    'product_id' => $item['product_id'] ?? null,
                    'description' => $item['description'] ?? null,
                    'qty' => $item['qty'],
                    'unit_id' => $item['unit_id'] ?? null,
                    'discount_mode' => $item['discount_mode'] ?? 'rp',
                    'discount_value' => $item['discount_value'] ?? 0,
                    'discount_amount' => $calc['discount_amount'],
                    'unit_price' => $item['unit_price'],
                    'tax_id' => $item['tax_id'] ?? null,
                    'tax_amount' => $calc['tax_amount'],
                    'total' => $calc['total'],
                ]);
            }
        });

        return to_route('kledo.purchases.orders.index')->with('success', 'Pesanan pembelian berhasil disimpan.');
    }

    public function update(Request $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($purchaseOrder->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::enum(PurchaseOrderStatus::class)],
            'message' => ['nullable', 'string'],
        ]);

        $purchaseOrder->update([
            'transaction_date' => $validated['transaction_date'],
            'due_date' => $validated['due_date'] ?? null,
            'reference' => $validated['reference'] ?? null,
            'status' => PurchaseOrderStatus::from($validated['status']),
            'message' => $validated['message'] ?? null,
        ]);

        return back()->with('success', 'Pesanan pembelian berhasil diperbarui.');
    }

    public function destroy(PurchaseOrder $purchaseOrder): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($purchaseOrder->company_id !== $company->id, 404);

        $purchaseOrder->delete();

        return back()->with('success', 'Pesanan pembelian berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::enum(PurchaseOrderStatus::class)],
        ]);

        PurchaseOrder::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update(['status' => $validated['status']]);

        return back()->with('success', 'Status pesanan pembelian terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        PurchaseOrder::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Pesanan pembelian terpilih berhasil dihapus (soft delete).');
    }
}
