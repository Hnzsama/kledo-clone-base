<?php

namespace App\Http\Controllers\Kledo\Purchases;

use App\Enums\AccountCategory;
use App\Enums\ContactType;
use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Contact;
use App\Models\PaymentTerm;
use App\Models\Product;
use App\Models\PurchaseInvoice;
use App\Models\Tax;
use App\Models\Unit;
use App\Models\Warehouse;
use App\Services\AutoNumberService;
use App\Services\ExportService;
use App\Services\InventoryService;
use App\Services\JournalPostingService;
use App\Services\TransactionCalculatorService;
use App\Support\FiltersKledoTransactions;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PurchaseInvoiceController extends Controller
{
    use FiltersKledoTransactions;
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->with([
                'contact',
                'warehouse',
                'paymentTerm',
                'purchaseOrder',
                'payments.account',
                'items.product',
                'items.unit',
            ]);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $filters = $this->applyTransactionFilters($query, $request);

        $invoices = $query->latest('transaction_date')->get()->toBase()->values()->map(function (PurchaseInvoice $inv, int $index) use ($company): array {
            $totalQty = $inv->items->sum(fn ($item) => (float) $item->qty);
            $taxTotal = $inv->items->sum(fn ($item) => (float) $item->tax_amount);
            $subtotalBeforeTax = max(0.0, (float) $inv->total - (float) $taxTotal);
            $lastPayment = $inv->payments->sortByDesc('payment_date')->first();

            return [
                'id' => $inv->id,
                'no_urut' => $index + 1,
                'number' => $inv->number,
                'contact_name' => $inv->contact->name ?? '-',
                'reference' => $inv->reference,
                'po_number' => $inv->purchaseOrder->number ?? '-',
                'warehouse_name' => $inv->warehouse->name ?? '-',
                'total_qty' => round((float) $totalQty, 2),
                'transaction_date' => $inv->transaction_date->format('d/m/Y'),
                'transaction_date_raw' => $inv->transaction_date->format('Y-m-d'),
                'due_date' => $inv->due_date?->format('d/m/Y') ?? '-',
                'due_date_raw' => $inv->due_date?->format('Y-m-d') ?? '',
                'shipping_date' => $inv->shipping_date?->format('d/m/Y') ?? '-',
                'message' => $inv->message,
                'payment_date' => $lastPayment !== null ? $lastPayment->payment_date->format('d/m/Y') : '-',
                'term_name' => $inv->paymentTerm->name ?? '-',
                'tracking_number' => $inv->tracking_number ?? '-',
                'status' => $inv->status->value,
                'status_label' => $inv->status->label(),
                'remaining_amount' => (float) $inv->remaining_amount,
                'subtotal_before_tax' => round($subtotalBeforeTax, 2),
                'subtotal' => (float) $inv->subtotal,
                'total' => (float) $inv->total,
                'payment_accounts' => $inv->payments->map(fn ($p) => $p->account->name_id ?? '')->filter()->unique()->implode(', ') ?: '-',
                'company_name' => $company->name,
                'items' => $inv->items->map(fn ($item) => [
                    'name' => $item->product->name ?? $item->description ?? '-',
                    'qty' => (float) $item->qty,
                    'unit' => $item->unit->name ?? 'Pcs',
                    'price' => (float) $item->unit_price,
                    'total' => (float) $item->total,
                ])->all(),
            ];
        });

        return Inertia::render('kledo/purchases/invoices/index', [
            'invoices' => $invoices,
            'activeStatus' => $status,
            'filters' => $filters,
            'filterOptions' => $this->filterOptions($company->id, ContactType::Vendor),
            'bankAccounts' => Account::query()
                ->where('company_id', $company->id)
                ->where('category', AccountCategory::CashAndBank)
                ->get(['id', 'code', 'name_id']),
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/purchases/invoices/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'purchase_invoice'),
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
        JournalPostingService $journalPostingService,
        InventoryService $inventoryService,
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
            'withholding_amount' => ['numeric', 'min:0'],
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

        DB::transaction(function () use ($company, $validated, $autoNumberService, $calculator, $journalPostingService, $inventoryService): void {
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
                'withholding_mode' => 'rp',
                'withholding_value' => $validated['withholding_amount'] ?? 0,
                'down_payment_amount' => $validated['down_payment_amount'] ?? 0,
            ]);

            $status = $summary['remaining_amount'] <= 0
                ? InvoiceStatus::Paid
                : ($summary['down_payment_amount'] > 0 ? InvoiceStatus::Partial : InvoiceStatus::Unpaid);

            $number = ! empty($validated['number'])
                ? $validated['number']
                : $autoNumberService->generate($company->id, 'purchase_invoice');

            $invoice = PurchaseInvoice::query()->create([
                'company_id' => $company->id,
                'contact_id' => $validated['contact_id'],
                'warehouse_id' => $validated['warehouse_id'] ?? null,
                'number' => $number,
                'transaction_date' => $validated['transaction_date'],
                'due_date' => $validated['due_date'] ?? null,
                'payment_term_id' => $validated['payment_term_id'] ?? null,
                'reference' => $validated['reference'] ?? null,
                'tax_inclusive' => $taxInclusive,
                'subtotal' => $summary['subtotal'],
                'extra_discount_amount' => $summary['extra_discount_amount'],
                'shipping_fee' => $summary['shipping_fee'],
                'total' => $summary['total'],
                'withholding_amount' => $summary['withholding_amount'],
                'down_payment_amount' => $summary['down_payment_amount'],
                'remaining_amount' => $summary['remaining_amount'],
                'message' => $validated['message'] ?? null,
                'status' => $status,
            ]);

            $warehouseId = ! empty($validated['warehouse_id'])
                ? (int) $validated['warehouse_id']
                : Warehouse::query()->where('company_id', $company->id)->where('is_default', true)->value('id');

            foreach ($rawItems as $idx => $item) {
                $calc = $summary['lines'][$idx];
                $invoice->items()->create([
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

                if (! empty($item['product_id']) && $warehouseId !== null) {
                    $product = Product::query()->find((int) $item['product_id']);
                    if ($product !== null && $product->track_inventory) {
                        $inventoryService->adjustStock(
                            $company->id,
                            $product->id,
                            (int) $warehouseId,
                            (float) $item['qty'],
                            (float) $item['unit_price'],
                            'purchase',
                            $invoice,
                        );
                    }
                }
            }

            $invAccount = Account::query()->where('company_id', $company->id)->where('code', '1-10200')->first();
            $apAccount = Account::query()->where('company_id', $company->id)->where('code', '2-20100')->first();

            if ($invAccount !== null && $apAccount !== null && $summary['total'] > 0) {
                $journalPostingService->post(
                    $company->id,
                    $invoice,
                    $validated['transaction_date'],
                    $number,
                    'Tagihan Pembelian '.$number,
                    [
                        ['account_id' => $invAccount->id, 'debit' => $summary['total'], 'credit' => 0],
                        ['account_id' => $apAccount->id, 'debit' => 0, 'credit' => $summary['total']],
                    ],
                );
            }
        });

        return to_route('kledo.purchases.invoices.index')->with('success', 'Tagihan pembelian berhasil disimpan.');
    }

    public function pay(
        Request $request,
        PurchaseInvoice $purchaseInvoice,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'account_id' => ['required', 'exists:accounts,id'],
            'payment_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1'],
            'reference' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($company, $purchaseInvoice, $validated, $journalPostingService): void {
            $amount = min((float) $validated['amount'], (float) $purchaseInvoice->remaining_amount);

            $payment = $purchaseInvoice->payments()->create([
                'account_id' => $validated['account_id'],
                'payment_date' => $validated['payment_date'],
                'amount' => $amount,
                'reference' => $validated['reference'] ?? null,
            ]);

            $remaining = round(max(0.0, (float) $purchaseInvoice->remaining_amount - $amount), 2);
            $purchaseInvoice->update([
                'remaining_amount' => $remaining,
                'status' => $remaining <= 0 ? InvoiceStatus::Paid : InvoiceStatus::Partial,
            ]);

            $apAccount = Account::query()->where('company_id', $company->id)->where('code', '2-20100')->first();
            if ($apAccount !== null && $amount > 0) {
                $journalPostingService->post(
                    $company->id,
                    $payment,
                    $validated['payment_date'],
                    $purchaseInvoice->number,
                    'Pembayaran Tagihan Pembelian '.$purchaseInvoice->number,
                    [
                        ['account_id' => $apAccount->id, 'debit' => $amount, 'credit' => 0],
                        ['account_id' => (int) $validated['account_id'], 'debit' => 0, 'credit' => $amount],
                    ],
                );
            }
        });

        return back()->with('success', 'Pembayaran tagihan pembelian berhasil dicatat.');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->with('contact')
            ->latest('transaction_date')
            ->get()
            ->toBase()
            ->map(fn (PurchaseInvoice $inv): array => [
                $inv->number,
                $inv->contact->name ?? '-',
                $inv->transaction_date->format('d/m/Y'),
                $inv->due_date?->format('d/m/Y') ?? '-',
                $inv->status->label(),
                (string) $inv->remaining_amount,
                (string) $inv->total,
            ]);

        return $exportService->streamCsv(
            'tagihan-pembelian.csv',
            ['Nomor', 'Vendor', 'Tanggal', 'Jatuh Tempo', 'Status', 'Sisa Tagihan', 'Total'],
            $rows,
        );
    }

    public function update(Request $request, PurchaseInvoice $purchaseInvoice): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($purchaseInvoice->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
            'message' => ['nullable', 'string'],
        ]);

        $newStatus = InvoiceStatus::from($validated['status']);
        $paidSoFar = (float) $purchaseInvoice->payments()->sum('amount');
        $remaining = in_array($newStatus, [InvoiceStatus::Paid, InvoiceStatus::Uncollectible], true)
            ? 0.0
            : max(0.0, round((float) $purchaseInvoice->total - $paidSoFar, 2));

        $purchaseInvoice->update([
            'transaction_date' => $validated['transaction_date'],
            'due_date' => $validated['due_date'] ?? null,
            'reference' => $validated['reference'] ?? null,
            'status' => $newStatus,
            'remaining_amount' => $remaining,
            'message' => $validated['message'] ?? null,
        ]);

        return back()->with('success', 'Tagihan pembelian berhasil diperbarui.');
    }

    public function destroy(
        PurchaseInvoice $purchaseInvoice,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        abort_if($purchaseInvoice->company_id !== $company->id, 404);

        DB::transaction(function () use ($purchaseInvoice, $journalPostingService): void {
            foreach ($purchaseInvoice->payments as $payment) {
                $journalPostingService->reverse($payment);
            }
            $journalPostingService->reverse($purchaseInvoice);
            $purchaseInvoice->delete();
        });

        return back()->with('success', 'Tagihan pembelian berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
        ]);

        $newStatus = InvoiceStatus::from($validated['status']);
        $invoices = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->withSum('payments as paid_total', 'amount')
            ->get();

        foreach ($invoices as $invoice) {
            $paidSoFar = (float) ($invoice->getAttribute('paid_total') ?? 0);
            $remaining = in_array($newStatus, [InvoiceStatus::Paid, InvoiceStatus::Uncollectible], true)
                ? 0.0
                : max(0.0, round((float) $invoice->total - $paidSoFar, 2));

            $invoice->update([
                'status' => $newStatus,
                'remaining_amount' => $remaining,
            ]);
        }

        return back()->with('success', 'Status tagihan pembelian terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(
        Request $request,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        DB::transaction(function () use ($company, $validated, $journalPostingService): void {
            $invoices = PurchaseInvoice::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->with('payments')
                ->get();

            foreach ($invoices as $invoice) {
                foreach ($invoice->payments as $payment) {
                    $journalPostingService->reverse($payment);
                }
                $journalPostingService->reverse($invoice);
                $invoice->delete();
            }
        });

        return back()->with('success', 'Tagihan pembelian terpilih berhasil dihapus (soft delete).');
    }
}
