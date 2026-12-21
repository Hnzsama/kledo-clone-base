<?php

namespace App\Http\Controllers\Kledo\Sales;

use App\Enums\ContactType;
use App\Enums\DeliveryStatus;
use App\Http\Controllers\Controller;
use App\Models\SalesDelivery;
use App\Support\FiltersKledoTransactions;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SalesDeliveryController extends Controller
{
    use FiltersKledoTransactions;
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = SalesDelivery::query()
            ->where('company_id', $company->id)
            ->with('contact');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $filters = $this->applyTransactionFilters($query, $request, 'delivery_date');

        $deliveries = $query->latest('delivery_date')->get()->toBase()->map(fn (SalesDelivery $d): array => [
            'id' => $d->id,
            'number' => $d->number,
            'contact_name' => $d->contact->name ?? '-',
            'reference' => $d->reference,
            'delivery_date' => $d->delivery_date->format('d/m/Y'),
            'delivery_date_raw' => $d->delivery_date->format('Y-m-d'),
            'tracking_number' => $d->tracking_number ?? '',
            'message' => $d->message,
            'status' => $d->status->value,
        ]);

        return Inertia::render('kledo/sales/deliveries/index', [
            'deliveries' => $deliveries,
            'activeStatus' => $status,
            'filters' => $filters,
            'filterOptions' => $this->filterOptions($company->id, ContactType::Customer),
        ]);
    }

    public function update(Request $request, SalesDelivery $salesDelivery): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($salesDelivery->company_id !== $company->id, 404);

        $validated = $request->validate([
            'delivery_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'tracking_number' => ['nullable', 'string', 'max:100'],
            'status' => ['required', Rule::enum(DeliveryStatus::class)],
            'message' => ['nullable', 'string'],
        ]);

        $salesDelivery->update([
            'delivery_date' => $validated['delivery_date'],
            'reference' => $validated['reference'] ?? null,
            'tracking_number' => $validated['tracking_number'] ?? null,
            'status' => DeliveryStatus::from($validated['status']),
            'message' => $validated['message'] ?? null,
        ]);

        return back()->with('success', 'Pengiriman penjualan berhasil diperbarui.');
    }

    public function destroy(SalesDelivery $salesDelivery): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($salesDelivery->company_id !== $company->id, 404);

        $salesDelivery->delete();

        return back()->with('success', 'Pengiriman penjualan berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::enum(DeliveryStatus::class)],
        ]);

        SalesDelivery::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update(['status' => $validated['status']]);

        return back()->with('success', 'Status pengiriman penjualan terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        SalesDelivery::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Pengiriman penjualan terpilih berhasil dihapus (soft delete).');
    }
}
