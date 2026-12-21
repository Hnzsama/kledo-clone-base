<?php

namespace App\Http\Controllers\Kledo\Sales;

use App\Enums\ContactType;
use App\Enums\SalesQuoteStatus;
use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\PaymentTerm;
use App\Models\Product;
use App\Models\SalesQuote;
use App\Models\Tax;
use App\Models\Unit;
use App\Services\AutoNumberService;
use App\Services\TransactionCalculatorService;
use App\Support\FiltersKledoTransactions;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * @property Carbon $transaction_date
 */
class SalesQuoteController extends Controller
{
    use FiltersKledoTransactions;
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = SalesQuote::query()
            ->where('company_id', $company->id)
            ->with('contact');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $filters = $this->applyTransactionFilters($query, $request);

        $quotes = $query->latest('transaction_date')->get()->toBase()->map(fn (SalesQuote $q): array => [
            'id' => $q->id,
            'number' => $q->number,
            'contact_name' => $q->contact->name ?? '-',
            'reference' => $q->reference,
            'transaction_date' => $q->transaction_date->format('d/m/Y'),
            'transaction_date_raw' => $q->transaction_date->format('Y-m-d'),
            'expiry_date' => $q->expiry_date?->format('d/m/Y') ?? '-',
            'expiry_date_raw' => $q->expiry_date?->format('Y-m-d') ?? '',
            'message' => $q->message,
            'status' => $q->status->value,
            'total' => (float) $q->total,
        ]);

        return Inertia::render('kledo/sales/quotes/index', [
            'quotes' => $quotes,
            'activeStatus' => $status,
            'filters' => $filters,
            'filterOptions' => $this->filterOptions($company->id, ContactType::Customer),
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/sales/quotes/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'sales_quote'),
            'contacts' => Contact::query()->where('company_id', $company->id)->where('type', ContactType::Customer)->get(['id', 'name', 'company_name']),
            'products' => Product::query()->where('company_id', $company->id)->where('is_sold', true)->get(['id', 'name', 'sku', 'sales_price', 'purchase_price', 'unit_id']),
            'units' => Unit::query()->where('company_id', $company->id)->get(['id', 'name']),
            'taxes' => Tax::query()->where('company_id', $company->id)->get(['id', 'name', 'rate']),
            'terms' => PaymentTerm::query()->where('company_id', $company->id)->get(['id', 'name', 'days']),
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
            'number' => ['nullable', 'string', 'max:50'],
            'transaction_date' => ['required', 'date'],
            'expiry_date' => ['nullable', 'date'],
            'payment_term_id' => ['nullable', 'exists:payment_terms,id'],
            'reference' => ['nullable', 'string', 'max:255'],
            'tax_inclusive' => ['boolean'],
            'extra_discount_mode' => ['in:rp,percent'],
            'extra_discount_value' => ['numeric', 'min:0'],
            'shipping_fee' => ['numeric', 'min:0'],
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
            ]);

            $quote = SalesQuote::query()->create([
                'company_id' => $company->id,
                'contact_id' => $validated['contact_id'],
                'number' => ! empty($validated['number']) ? $validated['number'] : $autoNumberService->generate($company->id, 'sales_quote'),
                'transaction_date' => $validated['transaction_date'],
                'expiry_date' => $validated['expiry_date'] ?? null,
                'payment_term_id' => $validated['payment_term_id'] ?? null,
                'reference' => $validated['reference'] ?? null,
                'tax_inclusive' => $taxInclusive,
                'subtotal' => $summary['subtotal'],
                'extra_discount_mode' => $validated['extra_discount_mode'] ?? 'rp',
                'extra_discount_value' => $validated['extra_discount_value'] ?? 0,
                'extra_discount_amount' => $summary['extra_discount_amount'],
                'shipping_fee' => $summary['shipping_fee'],
                'total' => $summary['total'],
                'message' => $validated['message'] ?? null,
                'status' => 'sent',
            ]);

            foreach ($rawItems as $idx => $item) {
                $calc = $summary['lines'][$idx];
                $quote->items()->create([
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

        return to_route('kledo.sales.quotes.index')->with('success', 'Penawaran penjualan berhasil disimpan.');
    }

    public function update(Request $request, SalesQuote $salesQuote): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($salesQuote->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'expiry_date' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::enum(SalesQuoteStatus::class)],
            'message' => ['nullable', 'string'],
        ]);

        $salesQuote->update([
            'transaction_date' => $validated['transaction_date'],
            'expiry_date' => $validated['expiry_date'] ?? null,
            'reference' => $validated['reference'] ?? null,
            'status' => SalesQuoteStatus::from($validated['status']),
            'message' => $validated['message'] ?? null,
        ]);

        return back()->with('success', 'Penawaran penjualan berhasil diperbarui.');
    }

    public function destroy(SalesQuote $salesQuote): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($salesQuote->company_id !== $company->id, 404);

        $salesQuote->delete();

        return back()->with('success', 'Penawaran penjualan berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::enum(SalesQuoteStatus::class)],
        ]);

        SalesQuote::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update(['status' => $validated['status']]);

        return back()->with('success', 'Status penawaran penjualan terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        SalesQuote::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Penawaran penjualan terpilih berhasil dihapus (soft delete).');
    }
}
