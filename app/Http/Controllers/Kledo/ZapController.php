<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\CanvassingStatus;
use App\Enums\DeliveryStatus;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Canvassing;
use App\Models\CanvassingItem;
use App\Models\Contact;
use App\Models\DeliveryRoute;
use App\Models\Fleet;
use App\Models\Product;
use App\Models\RecapDelivery;
use App\Models\RecapDeliveryItem;
use App\Models\RecapInvoice;
use App\Models\RecapInvoiceItem;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\Setting;
use App\Models\ShippingCompany;
use App\Models\Tag;
use App\Models\User;
use App\Models\Warehouse;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ZapController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/zap/index', [
            'stats' => [
                'recap_invoices' => RecapInvoice::query()->where('company_id', $company->id)->count(),
                'recap_deliveries' => RecapDelivery::query()->where('company_id', $company->id)->count(),
                'fleets' => Fleet::query()->where('company_id', $company->id)->count(),
                'routes' => DeliveryRoute::query()->where('company_id', $company->id)->count(),
                'canvassings' => Canvassing::query()->where('company_id', $company->id)->count(),
            ],
        ]);
    }

    // -------------------------------------------------------------------------
    // Rekap Tagihan
    // -------------------------------------------------------------------------

    public function recapInvoices(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString();

        $query = RecapInvoice::query()
            ->where('company_id', $company->id)
            ->with(['collector', 'tag'])
            ->withCount('items')
            ->latest('recap_date')
            ->latest('id');

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $recaps = $query->get()->map(fn (RecapInvoice $r) => [
            'id' => $r->id,
            'number' => $r->number,
            'reference' => $r->reference ?? '-',
            'recap_date' => $r->recap_date->toDateString(),
            'end_date' => $r->end_date?->toDateString(),
            'collector_contact_id' => $r->collector_contact_id ? (string) $r->collector_contact_id : '',
            'collector_name' => $r->collector_contact_id !== null ? $r->collector->name : '-',
            'tag_name' => $r->tag_id !== null ? $r->tag->name : null,
            'status' => $r->status,
            'status_label' => $r->status === 'completed' ? 'Selesai' : 'Aktif',
            'remaining_amount' => (float) $r->remaining_amount,
            'total' => (float) $r->total,
            'items_count' => (int) ($r->getAttribute('items_count') ?? 0),
            'message' => $r->message ?? '',
        ]);

        return Inertia::render('kledo/zap/recap-invoices/index', [
            'recaps' => $recaps,
            'filters' => [
                'status' => $status ?: 'all',
            ],
            'collectors' => $this->contactOptions($company->id),
        ]);
    }

    public function createRecapInvoice(): Response
    {
        $company = $this->currentCompany();

        $salesInvoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->with('contact')
            ->latest('transaction_date')
            ->get()
            ->toBase()
            ->map(fn (SalesInvoice $inv): array => [
                'id' => $inv->id,
                'number' => $inv->number,
                'customer_name' => $inv->contact->name ?? '-',
                'reference' => $inv->reference ?? '-',
                'due_date' => $inv->due_date?->toDateString() ?? $inv->transaction_date->toDateString(),
                'status' => $inv->status->value,
                'status_label' => $inv->status->label(),
                'remaining_amount' => (float) $inv->remaining_amount,
                'total' => (float) $inv->total,
            ]);

        return Inertia::render('kledo/zap/recap-invoices/create', [
            'nextNumber' => $this->nextDocumentNumber(
                RecapInvoice::withTrashed()->where('company_id', $company->id)->count(),
                'IR',
            ),
            'collectors' => $this->contactOptions($company->id),
            'tags' => $this->tagOptions($company->id),
            'salesInvoices' => $salesInvoices,
        ]);
    }

    public function storeRecapInvoice(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'number' => ['required', 'string', 'max:64'],
            'recap_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date'],
            'collector_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'reference' => ['nullable', 'string', 'max:255'],
            'tag_id' => ['nullable', 'integer', Rule::exists('tags', 'id')->where('company_id', $company->id)],
            'message' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['active', 'completed'])],
            'invoice_ids' => ['nullable', 'array'],
            'invoice_ids.*' => ['integer', Rule::exists('sales_invoices', 'id')->where('company_id', $company->id)],
        ]);

        DB::transaction(function () use ($company, $validated): void {
            /** @var array<int, int> $invoiceIds */
            $invoiceIds = array_values(array_unique($validated['invoice_ids'] ?? []));
            $invoices = SalesInvoice::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $invoiceIds ?: [-1])
                ->get();

            $recap = RecapInvoice::query()->create([
                'company_id' => $company->id,
                'number' => $validated['number'],
                'reference' => $validated['reference'] ?? null,
                'recap_date' => $validated['recap_date'],
                'end_date' => $validated['end_date'] ?? null,
                'collector_contact_id' => $validated['collector_contact_id'] ?? null,
                'tag_id' => $validated['tag_id'] ?? null,
                'status' => $validated['status'] ?? 'active',
                'remaining_amount' => (float) $invoices->sum('remaining_amount'),
                'total' => (float) $invoices->sum('total'),
                'message' => $validated['message'] ?? null,
            ]);

            foreach ($invoices as $invoice) {
                RecapInvoiceItem::query()->create([
                    'recap_invoice_id' => $recap->id,
                    'sales_invoice_id' => $invoice->id,
                ]);
            }
        });

        return to_route('kledo.zap.recap-invoices.index')
            ->with('success', 'Rekap tagihan berhasil dibuat.');
    }

    public function updateRecapInvoice(Request $request, RecapInvoice $recapInvoice): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($recapInvoice->company_id === $company->id, 404);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'completed'])],
            'collector_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'reference' => ['nullable', 'string', 'max:255'],
            'message' => ['nullable', 'string'],
        ]);

        $recapInvoice->update($validated);

        return back()->with('success', 'Rekap tagihan berhasil diperbarui.');
    }

    public function destroyRecapInvoice(RecapInvoice $recapInvoice): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($recapInvoice->company_id === $company->id, 404);

        $recapInvoice->delete();

        return back()->with('success', 'Rekap tagihan berhasil dihapus.');
    }

    public function bulkDestroyRecapInvoices(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $deleted = RecapInvoice::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', "{$deleted} rekap tagihan berhasil dihapus.");
    }

    // -------------------------------------------------------------------------
    // Rekap Pengiriman
    // -------------------------------------------------------------------------

    public function recapDeliveries(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString();

        $query = RecapDelivery::query()
            ->where('company_id', $company->id)
            ->with(['shippingCompany', 'fleet', 'driver', 'startWarehouse', 'endWarehouse'])
            ->withCount('items')
            ->latest('recap_date')
            ->latest('id');

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $recaps = $query->get()->map(fn (RecapDelivery $r) => [
            'id' => $r->id,
            'number' => $r->number,
            'reference' => $r->reference ?? '-',
            'recap_date' => $r->recap_date->toDateString(),
            'shipping_company_name' => $r->shipping_company_id !== null ? $r->shippingCompany->name : 'Armada Perusahaan',
            'fleet_id' => $r->fleet_id ? (string) $r->fleet_id : '',
            'fleet_name' => $r->fleet_id !== null ? $r->fleet->name : '-',
            'driver_contact_id' => $r->driver_contact_id ? (string) $r->driver_contact_id : '',
            'driver_name' => $r->driver_contact_id !== null ? $r->driver->name : '-',
            'status' => $r->status,
            'status_label' => match ($r->status) {
                'in_delivery' => 'Dalam Pengiriman',
                'completed' => 'Selesai',
                default => 'Open',
            },
            'items_count' => (int) ($r->getAttribute('items_count') ?? 0),
            'message' => $r->message ?? '',
        ]);

        return Inertia::render('kledo/zap/recap-deliveries/index', [
            'recaps' => $recaps,
            'filters' => [
                'status' => $status ?: 'all',
            ],
            'fleets' => Fleet::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name', 'plate_number']),
            'drivers' => $this->contactOptions($company->id),
        ]);
    }

    public function createRecapDelivery(): Response
    {
        $company = $this->currentCompany();

        $salesDeliveries = SalesDelivery::query()
            ->where('company_id', $company->id)
            ->with(['contact', 'items'])
            ->latest('delivery_date')
            ->get()
            ->toBase()
            ->map(fn (SalesDelivery $d): array => [
                'id' => $d->id,
                'number' => $d->number,
                'customer_name' => $d->contact->name ?? '-',
                'reference' => $d->reference ?? '-',
                'delivery_date' => $d->delivery_date->toDateString(),
                'total_qty' => (float) $d->items->sum(fn ($item): float => (float) $item->qty),
                'status' => $d->status->value,
                'status_label' => match ($d->status) {
                    DeliveryStatus::Completed => 'Selesai',
                    DeliveryStatus::Shipped => 'Dikirim',
                    default => 'Open',
                },
            ]);

        return Inertia::render('kledo/zap/recap-deliveries/create', [
            'nextNumber' => $this->nextDocumentNumber(
                RecapDelivery::withTrashed()->where('company_id', $company->id)->count(),
                'DR',
            ),
            'shippingCompanies' => ShippingCompany::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'fleets' => Fleet::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name', 'plate_number']),
            'contacts' => $this->contactOptions($company->id),
            'tags' => $this->tagOptions($company->id),
            'salesDeliveries' => $salesDeliveries,
        ]);
    }

    public function storeRecapDelivery(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'number' => ['required', 'string', 'max:64'],
            'recap_date' => ['required', 'date'],
            'shipping_company_id' => ['nullable', 'integer', Rule::exists('shipping_companies', 'id')->where('company_id', $company->id)],
            'start_warehouse_id' => ['nullable', 'integer', Rule::exists('warehouses', 'id')->where('company_id', $company->id)],
            'end_warehouse_id' => ['nullable', 'integer', Rule::exists('warehouses', 'id')->where('company_id', $company->id)],
            'fleet_id' => ['nullable', 'integer', Rule::exists('fleets', 'id')->where('company_id', $company->id)],
            'driver_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'helper_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'reference' => ['nullable', 'string', 'max:255'],
            'tag_id' => ['nullable', 'integer', Rule::exists('tags', 'id')->where('company_id', $company->id)],
            'status' => ['nullable', Rule::in(['open', 'in_delivery', 'completed'])],
            'message' => ['nullable', 'string'],
            'delivery_ids' => ['nullable', 'array'],
            'delivery_ids.*' => ['integer', Rule::exists('sales_deliveries', 'id')->where('company_id', $company->id)],
        ]);

        DB::transaction(function () use ($company, $validated): void {
            /** @var array<int, int> $deliveryIds */
            $deliveryIds = array_values(array_unique($validated['delivery_ids'] ?? []));
            $deliveries = SalesDelivery::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $deliveryIds ?: [-1])
                ->get();

            $recap = RecapDelivery::query()->create([
                'company_id' => $company->id,
                'number' => $validated['number'],
                'reference' => $validated['reference'] ?? null,
                'recap_date' => $validated['recap_date'],
                'shipping_company_id' => $validated['shipping_company_id'] ?? null,
                'start_warehouse_id' => $validated['start_warehouse_id'] ?? null,
                'end_warehouse_id' => $validated['end_warehouse_id'] ?? null,
                'fleet_id' => $validated['fleet_id'] ?? null,
                'driver_contact_id' => $validated['driver_contact_id'] ?? null,
                'helper_contact_id' => $validated['helper_contact_id'] ?? null,
                'tag_id' => $validated['tag_id'] ?? null,
                'status' => $validated['status'] ?? 'open',
                'message' => $validated['message'] ?? null,
            ]);

            foreach ($deliveries as $delivery) {
                RecapDeliveryItem::query()->create([
                    'recap_delivery_id' => $recap->id,
                    'sales_delivery_id' => $delivery->id,
                ]);
            }
        });

        return to_route('kledo.zap.recap-deliveries.index')
            ->with('success', 'Rekap pengiriman berhasil dibuat.');
    }

    public function updateRecapDelivery(Request $request, RecapDelivery $recapDelivery): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($recapDelivery->company_id === $company->id, 404);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['open', 'in_delivery', 'completed'])],
            'fleet_id' => ['nullable', 'integer', Rule::exists('fleets', 'id')->where('company_id', $company->id)],
            'driver_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'reference' => ['nullable', 'string', 'max:255'],
            'message' => ['nullable', 'string'],
        ]);

        $recapDelivery->update($validated);

        return back()->with('success', 'Rekap pengiriman berhasil diperbarui.');
    }

    public function destroyRecapDelivery(RecapDelivery $recapDelivery): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($recapDelivery->company_id === $company->id, 404);

        $recapDelivery->delete();

        return back()->with('success', 'Rekap pengiriman berhasil dihapus.');
    }

    public function bulkDestroyRecapDeliveries(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $deleted = RecapDelivery::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', "{$deleted} rekap pengiriman berhasil dihapus.");
    }

    // -------------------------------------------------------------------------
    // Armada (Fleets)
    // -------------------------------------------------------------------------

    public function fleets(): Response
    {
        $company = $this->currentCompany();

        $fleets = Fleet::query()
            ->where('company_id', $company->id)
            ->with('driver')
            ->orderBy('name')
            ->get()
            ->map(fn (Fleet $f) => [
                'id' => $f->id,
                'name' => $f->name,
                'plate_number' => $f->plate_number,
                'driver_contact_id' => $f->driver_contact_id ? (string) $f->driver_contact_id : '',
                'driver_name' => $f->driver_contact_id !== null ? $f->driver->name : 'Semua Driver',
                'length_cm' => $f->length_cm !== null ? (float) $f->length_cm : null,
                'width_cm' => $f->width_cm !== null ? (float) $f->width_cm : null,
                'height_cm' => $f->height_cm !== null ? (float) $f->height_cm : null,
                'weight_kg' => $f->weight_kg !== null ? (float) $f->weight_kg : null,
                'fuel_consumption' => $f->fuel_consumption !== null ? (float) $f->fuel_consumption : null,
                'notes' => $f->notes ?? '',
                'status' => $f->status,
                'status_label' => $f->status === 'archived' ? 'Diarsipkan' : 'Aktif',
            ]);

        return Inertia::render('kledo/zap/fleets/index', [
            'fleets' => $fleets,
            'drivers' => $this->contactOptions($company->id),
        ]);
    }

    public function createFleet(): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/zap/fleets/create', [
            'contacts' => $this->contactOptions($company->id),
        ]);
    }

    public function storeFleet(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'plate_number' => ['required', 'string', 'max:64'],
            'driver_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'length_cm' => ['nullable', 'numeric', 'min:0'],
            'width_cm' => ['nullable', 'numeric', 'min:0'],
            'height_cm' => ['nullable', 'numeric', 'min:0'],
            'weight_kg' => ['nullable', 'numeric', 'min:0'],
            'fuel_consumption' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'driver_mode' => ['nullable', Rule::in(['all', 'manual'])],
            'helper_mode' => ['nullable', Rule::in(['all', 'manual'])],
            'customer_mode' => ['nullable', Rule::in(['all', 'manual'])],
            'helper_contact_ids' => ['nullable', 'array'],
            'helper_contact_ids.*' => ['integer'],
            'customer_contact_ids' => ['nullable', 'array'],
            'customer_contact_ids.*' => ['integer'],
            'status' => ['nullable', Rule::in(['active', 'archived'])],
        ]);

        Fleet::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'plate_number' => $validated['plate_number'],
            'driver_contact_id' => $validated['driver_contact_id'] ?? null,
            'length_cm' => $validated['length_cm'] ?? null,
            'width_cm' => $validated['width_cm'] ?? null,
            'height_cm' => $validated['height_cm'] ?? null,
            'weight_kg' => $validated['weight_kg'] ?? null,
            'fuel_consumption' => $validated['fuel_consumption'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'driver_mode' => $validated['driver_mode'] ?? 'all',
            'helper_mode' => $validated['helper_mode'] ?? 'all',
            'customer_mode' => $validated['customer_mode'] ?? 'all',
            'helper_contact_ids' => $validated['helper_contact_ids'] ?? [],
            'customer_contact_ids' => $validated['customer_contact_ids'] ?? [],
            'status' => $validated['status'] ?? 'active',
        ]);

        return to_route('kledo.zap.fleets.index')
            ->with('success', 'Armada berhasil ditambahkan.');
    }

    public function updateFleet(Request $request, Fleet $fleet): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($fleet->company_id === $company->id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'plate_number' => ['required', 'string', 'max:64'],
            'driver_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'weight_kg' => ['nullable', 'numeric', 'min:0'],
            'status' => ['required', Rule::in(['active', 'archived'])],
            'notes' => ['nullable', 'string'],
        ]);

        $fleet->update($validated);

        return back()->with('success', 'Armada berhasil diperbarui.');
    }

    public function destroyFleet(Fleet $fleet): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($fleet->company_id === $company->id, 404);

        $fleet->delete();

        return back()->with('success', 'Armada berhasil dihapus.');
    }

    public function bulkDestroyFleets(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $deleted = Fleet::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', "{$deleted} armada berhasil dihapus.");
    }

    // -------------------------------------------------------------------------
    // Rute (DeliveryRoutes)
    // -------------------------------------------------------------------------

    public function routes(): Response
    {
        $company = $this->currentCompany();

        $routes = DeliveryRoute::query()
            ->where('company_id', $company->id)
            ->orderBy('name')
            ->get()
            ->map(fn (DeliveryRoute $r) => [
                'id' => $r->id,
                'name' => $r->name,
                'customer_contact_ids' => $r->customer_contact_ids ?? [],
                'customer_count' => count($r->customer_contact_ids ?? []),
                'driver_mode' => $r->driver_mode,
                'sales_mode' => $r->sales_mode,
                'status' => $r->status,
                'status_label' => $r->status === 'inactive' ? 'Nonaktif' : 'Aktif',
            ]);

        return Inertia::render('kledo/zap/routes/index', [
            'routes' => $routes,
        ]);
    }

    public function createRoute(): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/zap/routes/create', [
            'customers' => Contact::query()
                ->where('company_id', $company->id)
                ->orderBy('name')
                ->get(['id', 'name', 'type', 'billing_address', 'billing_city'])
                ->map(fn (Contact $c) => [
                    'id' => $c->id,
                    'name' => $c->name,
                    'type' => $c->type->value,
                    'address' => $c->billing_address,
                    'city' => $c->billing_city,
                ]),
            'drivers' => $this->contactOptions($company->id),
            'salesUsers' => User::query()->orderBy('name')->get(['id', 'name', 'email']),
        ]);
    }

    public function storeRoute(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'customer_contact_ids' => ['nullable', 'array'],
            'customer_contact_ids.*' => ['integer'],
            'driver_mode' => ['nullable', Rule::in(['all', 'manual'])],
            'driver_contact_ids' => ['nullable', 'array'],
            'driver_contact_ids.*' => ['integer'],
            'sales_mode' => ['nullable', Rule::in(['all', 'manual'])],
            'sales_user_ids' => ['nullable', 'array'],
            'sales_user_ids.*' => ['integer'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        DeliveryRoute::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'customer_contact_ids' => $validated['customer_contact_ids'] ?? [],
            'driver_mode' => $validated['driver_mode'] ?? 'all',
            'driver_contact_ids' => $validated['driver_contact_ids'] ?? [],
            'sales_mode' => $validated['sales_mode'] ?? 'all',
            'sales_user_ids' => $validated['sales_user_ids'] ?? [],
            'status' => $validated['status'] ?? 'active',
        ]);

        return to_route('kledo.zap.routes.index')
            ->with('success', 'Rute pengiriman berhasil ditambahkan.');
    }

    public function updateRoute(Request $request, DeliveryRoute $deliveryRoute): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($deliveryRoute->company_id === $company->id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $deliveryRoute->update($validated);

        return back()->with('success', 'Rute berhasil diperbarui.');
    }

    public function destroyRoute(DeliveryRoute $deliveryRoute): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($deliveryRoute->company_id === $company->id, 404);

        $deliveryRoute->delete();

        return back()->with('success', 'Rute berhasil dihapus.');
    }

    public function bulkDestroyRoutes(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $deleted = DeliveryRoute::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', "{$deleted} rute berhasil dihapus.");
    }

    // -------------------------------------------------------------------------
    // Canvassing
    // -------------------------------------------------------------------------

    public function canvassing(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString();

        $query = Canvassing::query()
            ->where('company_id', $company->id)
            ->with(['salesPerson', 'route', 'tag', 'items'])
            ->latest('start_date')
            ->latest('id');

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $canvassings = $query->get()->map(function (Canvassing $c): array {
            $daysCount = max(1, (int) $c->start_date->diffInDays($c->end_date) + 1);

            return [
                'id' => $c->id,
                'number' => $c->number,
                'reference' => $c->reference ?? '-',
                'start_date' => $c->start_date->toDateString(),
                'end_date' => $c->end_date->toDateString(),
                'days_count' => $daysCount,
                'sales_name' => $c->sales_person_id !== null ? $c->salesPerson->name : '-',
                'status' => $c->status->value,
                'status_label' => $c->status->label(),
                'tag_name' => $c->tag_id !== null ? $c->tag->name : '-',
                'product_types_count' => $c->items->count(),
                'qty_items' => (float) $c->items->sum(fn (CanvassingItem $item): float => (float) $item->qty_taken),
                'total_sales' => (float) $c->total_sales,
                'checkin_count' => (int) $c->checkin_count,
                'notes' => $c->notes ?? '',
            ];
        });

        return Inertia::render('kledo/zap/canvassing/index', [
            'canvassings' => $canvassings,
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function createCanvassing(): Response
    {
        $company = $this->currentCompany();

        $products = Product::query()
            ->where('company_id', $company->id)
            ->with(['unit', 'warehouseStocks'])
            ->orderBy('name')
            ->get()
            ->map(function (Product $p): array {
                $stockByWarehouse = [];
                foreach ($p->warehouseStocks as $stock) {
                    $stockByWarehouse[(string) $stock->warehouse_id] = (float) $stock->qty;
                }

                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'sku' => $p->sku ?? '-',
                    'unit_name' => $p->unit_id !== null ? $p->unit->name : 'Pcs',
                    'stock_by_warehouse' => $stockByWarehouse,
                ];
            });

        return Inertia::render('kledo/zap/canvassing/create', [
            'nextNumber' => $this->nextDocumentNumber(
                Canvassing::withTrashed()->where('company_id', $company->id)->count(),
                'CNV',
            ),
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'salesUsers' => User::query()->orderBy('name')->get(['id', 'name']),
            'helpers' => $this->contactOptions($company->id),
            'routes' => DeliveryRoute::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'tags' => $this->tagOptions($company->id),
            'products' => $products,
        ]);
    }

    public function storeCanvassing(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'number' => ['required', 'string', 'max:64'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'canvas_warehouse_id' => ['nullable', 'integer', Rule::exists('warehouses', 'id')->where('company_id', $company->id)],
            'sales_person_id' => ['required', 'integer', Rule::exists('users', 'id')],
            'helper_contact_id' => ['nullable', 'integer', Rule::exists('contacts', 'id')->where('company_id', $company->id)],
            'route_id' => ['nullable', 'integer', Rule::exists('delivery_routes', 'id')->where('company_id', $company->id)],
            'reference' => ['nullable', 'string', 'max:255'],
            'tag_id' => ['nullable', 'integer', Rule::exists('tags', 'id')->where('company_id', $company->id)],
            'status' => ['nullable', Rule::enum(CanvassingStatus::class)],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', Rule::exists('products', 'id')->where('company_id', $company->id)],
            'items.*.qty_taken' => ['required', 'numeric', 'gt:0'],
        ]);

        DB::transaction(function () use ($company, $validated): void {
            $canvassing = Canvassing::query()->create([
                'company_id' => $company->id,
                'number' => $validated['number'],
                'reference' => $validated['reference'] ?? null,
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'sales_person_id' => $validated['sales_person_id'],
                'helper_contact_id' => $validated['helper_contact_id'] ?? null,
                'route_id' => $validated['route_id'] ?? null,
                'canvas_warehouse_id' => $validated['canvas_warehouse_id'] ?? null,
                'tag_id' => $validated['tag_id'] ?? null,
                'status' => $validated['status'] ?? CanvassingStatus::Active,
                'total_sales' => 0,
                'checkin_count' => 0,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                CanvassingItem::query()->create([
                    'canvassing_id' => $canvassing->id,
                    'product_id' => $item['product_id'],
                    'qty_taken' => $item['qty_taken'],
                    'qty_sold' => 0,
                    'qty_returned' => 0,
                ]);
            }
        });

        return to_route('kledo.zap.canvassing.index')
            ->with('success', 'Dokumen canvassing berhasil dibuat.');
    }

    public function updateCanvassing(Request $request, Canvassing $canvassing): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($canvassing->company_id === $company->id, 404);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(CanvassingStatus::class)],
            'reference' => ['nullable', 'string', 'max:255'],
            'total_sales' => ['nullable', 'numeric', 'min:0'],
            'checkin_count' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $canvassing->update($validated);

        return back()->with('success', 'Dokumen canvassing berhasil diperbarui.');
    }

    public function destroyCanvassing(Canvassing $canvassing): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_unless($canvassing->company_id === $company->id, 404);

        $canvassing->delete();

        return back()->with('success', 'Dokumen canvassing berhasil dihapus.');
    }

    public function bulkDestroyCanvassings(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        $deleted = Canvassing::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', "{$deleted} dokumen canvassing berhasil dihapus.");
    }

    // -------------------------------------------------------------------------
    // Pengaturan Zap (Alur Bisnis)
    // -------------------------------------------------------------------------

    public function settings(): Response
    {
        return Inertia::render('kledo/zap/settings/index');
    }

    public function businessFlowSettings(): Response
    {
        $company = $this->currentCompany();

        $setting = Setting::query()
            ->where('company_id', $company->id)
            ->where('group', 'zap')
            ->where('key', 'business_flow')
            ->first();

        $defaults = [
            'allow_end_canvassing_with_unpaid_invoice' => false,
            'require_fuel_on_delivery_recap_confirm' => true,
            'driver_account_id' => null,
            'return_refund_account_id' => null,
        ];

        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get(['id', 'code', 'name_id']);

        return Inertia::render('kledo/zap/settings/business-flow', [
            'settings' => array_merge($defaults, $setting->value ?? []),
            'accounts' => $accounts,
        ]);
    }

    public function updateBusinessFlowSettings(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'allow_end_canvassing_with_unpaid_invoice' => ['required', 'boolean'],
            'require_fuel_on_delivery_recap_confirm' => ['required', 'boolean'],
            'driver_account_id' => ['nullable', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
            'return_refund_account_id' => ['nullable', 'integer', Rule::exists('accounts', 'id')->where('company_id', $company->id)],
        ]);

        Setting::query()->updateOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'zap',
                'key' => 'business_flow',
            ],
            [
                'value' => $validated,
            ],
        );

        return back()->with('success', 'Pengaturan alur bisnis distribusi berhasil disimpan.');
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    /**
     * @return Collection<int, Contact>
     */
    private function contactOptions(int $companyId)
    {
        return Contact::query()
            ->where('company_id', $companyId)
            ->orderBy('name')
            ->get(['id', 'name', 'type']);
    }

    /**
     * @return Collection<int, Tag>
     */
    private function tagOptions(int $companyId)
    {
        return Tag::query()
            ->where('company_id', $companyId)
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    private function nextDocumentNumber(int $existingCount, string $prefix): string
    {
        return $prefix.'/'.str_pad((string) ($existingCount + 1), 5, '0', STR_PAD_LEFT);
    }
}
