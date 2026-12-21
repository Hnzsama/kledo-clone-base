<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\AccountCategory;
use App\Enums\ContactType;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Contact;
use App\Models\PosCashMovement;
use App\Models\PosOjolChannel;
use App\Models\PosOrder;
use App\Models\PosOrderItem;
use App\Models\PosOutlet;
use App\Models\PosProductFavorite;
use App\Models\PosSetting;
use App\Models\PosShift;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Tag;
use App\Models\Warehouse;
use App\Services\AutoNumberService;
use App\Services\InventoryService;
use App\Services\JournalPostingService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    use ResolvesCurrentCompany;

    private function ensureDefaults(int $companyId): PosOutlet
    {
        $defaultWarehouse = Warehouse::query()->where('company_id', $companyId)->first();
        $defaultCashAccount = Account::query()
            ->where('company_id', $companyId)
            ->where('category', AccountCategory::CashAndBank)
            ->orderBy('code')
            ->first();

        $outlet = PosOutlet::query()->firstOrCreate(
            ['company_id' => $companyId, 'is_default' => true],
            [
                'code' => 'DO',
                'name' => 'Default Outlet',
                'warehouse_id' => $defaultWarehouse?->id,
                'cash_account_id' => $defaultCashAccount?->id,
                'phone' => '123456',
                'is_active' => true,
            ],
        );

        if ($outlet->warehouse_id === null && $defaultWarehouse !== null) {
            $outlet->update([
                'warehouse_id' => $defaultWarehouse->id,
                'cash_account_id' => $outlet->cash_account_id ?? $defaultCashAccount?->id,
            ]);
        }

        PosSetting::query()->firstOrCreate(
            ['company_id' => $companyId],
            [
                'auto_sync_journal' => true,
                'ojol_enabled' => false,
                'ojol_markup_percent' => 0,
                'service_charge_percent' => 0,
            ],
        );

        return $outlet;
    }

    /**
     * @return array<string, mixed>
     */
    private function formatShift(PosShift $shift): array
    {
        return [
            'id' => $shift->id,
            'shift_number' => $shift->shift_number,
            'pos_outlet_id' => $shift->pos_outlet_id,
            'outlet_name' => $shift->outlet !== null ? $shift->outlet->name : 'Default Outlet',
            'outlet_code' => $shift->outlet !== null ? ($shift->outlet->code ?? 'DO') : 'DO',
            'user_name' => $shift->user !== null ? $shift->user->name : 'Kasir',
            'opened_at' => $shift->opened_at->format('d M Y H:i'),
            'closed_at' => $shift->closed_at !== null ? $shift->closed_at->format('d M Y H:i') : null,
            'opening_cash' => (float) $shift->opening_cash,
            'closing_cash' => $shift->closing_cash !== null ? (float) $shift->closing_cash : null,
            'expected_cash' => $shift->expected_cash !== null ? (float) $shift->expected_cash : null,
            'status' => $shift->status,
        ];
    }

    public function index(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $todayOrders = PosOrder::query()
            ->where('company_id', $company->id)
            ->whereDate('order_date', now()->toDateString());

        $recentOrders = PosOrder::query()
            ->where('company_id', $company->id)
            ->with('outlet')
            ->latest('order_date')
            ->limit(10)
            ->get()
            ->toBase()
            ->map(fn (PosOrder $o): array => [
                'id' => $o->id,
                'number' => $o->number,
                'order_date' => $o->order_date->format('d/m/Y H:i'),
                'outlet_name' => $o->outlet !== null ? $o->outlet->name : '-',
                'payment_method' => strtoupper($o->payment_method),
                'status' => $o->status ?? 'paid',
                'total' => (float) $o->total,
            ]);

        return Inertia::render('kledo/pos', [
            'stats' => [
                'outlets_count' => PosOutlet::query()->where('company_id', $company->id)->count(),
                'favorites_count' => PosProductFavorite::query()->where('company_id', $company->id)->count(),
                'today_count' => (clone $todayOrders)->count(),
                'today_total' => (float) (clone $todayOrders)->sum('total'),
            ],
            'recentOrders' => $recentOrders,
        ]);
    }

    public function cashier(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $outlets = PosOutlet::query()
            ->where('company_id', $company->id)
            ->where('is_active', true)
            ->get(['id', 'code', 'name', 'warehouse_id', 'cash_account_id', 'is_default', 'phone']);

        $activeShiftModel = PosShift::query()
            ->where('company_id', $company->id)
            ->where('status', 'open')
            ->with(['outlet', 'user'])
            ->latest('opened_at')
            ->first();

        $favoriteIds = PosProductFavorite::query()
            ->where('company_id', $company->id)
            ->pluck('product_id')
            ->all();

        $products = Product::query()
            ->where('company_id', $company->id)
            ->with(['category', 'warehouseStocks'])
            ->orderBy('name')
            ->get()
            ->toBase()
            ->map(fn (Product $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'sku' => $p->sku,
                'category_name' => $p->category !== null ? $p->category->name : 'Other',
                'sales_price' => (float) $p->sales_price,
                'qty' => round((float) $p->warehouseStocks->sum(fn ($s) => (float) $s->qty), 2),
                'is_favorite' => in_array($p->id, $favoriteIds, true),
            ]);

        $categories = ProductCategory::query()
            ->where('company_id', $company->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        $contacts = Contact::query()
            ->where('company_id', $company->id)
            ->where('type', ContactType::Customer)
            ->orderBy('name')
            ->get(['id', 'name', 'phone']);

        $parkedOrders = PosOrder::query()
            ->where('company_id', $company->id)
            ->whereIn('status', ['open', 'partial'])
            ->with(['items.product', 'contact'])
            ->latest('order_date')
            ->get()
            ->toBase()
            ->map(fn (PosOrder $o): array => [
                'id' => $o->id,
                'number' => $o->number,
                'order_date' => $o->order_date->format('d/m/Y H:i'),
                'order_type' => $o->order_type ?? 'free_table',
                'contact_id' => $o->contact_id,
                'contact_name' => $o->contact !== null ? $o->contact->name : 'POS Customer',
                'status' => $o->status ?? 'open',
                'notes' => $o->notes,
                'total' => (float) $o->total,
                'items' => $o->items->toBase()->map(fn (PosOrderItem $item): array => [
                    'product_id' => $item->product_id,
                    'name' => $item->custom_name ?? ($item->product !== null ? $item->product->name : 'Custom Product'),
                    'description' => $item->description,
                    'qty' => (float) $item->qty,
                    'unit_price' => (float) $item->unit_price,
                ])->all(),
            ]);

        $setting = PosSetting::query()->where('company_id', $company->id)->first();
        $nextNumber = str_replace('INV/', 'INV/', $autoNumberService->preview($company->id, 'sales_invoice'));

        return Inertia::render('kledo/pos/cashier', [
            'outlets' => $outlets,
            'activeShift' => $activeShiftModel !== null ? $this->formatShift($activeShiftModel) : null,
            'products' => $products,
            'categories' => $categories,
            'contacts' => $contacts,
            'tags' => Tag::query()->where('company_id', $company->id)->get(['id', 'name']),
            'bankAccounts' => Account::query()
                ->where('company_id', $company->id)
                ->where('category', AccountCategory::CashAndBank)
                ->orderBy('code')
                ->get(['id', 'code', 'name_id']),
            'ojolChannels' => PosOjolChannel::query()
                ->where('company_id', $company->id)
                ->where('is_active', true)
                ->get(),
            'parkedOrders' => $parkedOrders,
            'nextOrderNumber' => $nextNumber,
            'setting' => [
                'ojol_enabled' => $setting !== null && $setting->ojol_enabled,
                'ojol_markup_percent' => $setting !== null ? (float) $setting->ojol_markup_percent : 0.0,
                'service_charge_percent' => $setting !== null ? (float) $setting->service_charge_percent : 0.0,
                'default_customer_id' => $setting !== null && $setting->default_customer_id !== null ? (string) $setting->default_customer_id : '',
                'receipt_header' => $setting !== null && $setting->receipt_header !== null ? $setting->receipt_header : $company->name,
                'receipt_footer' => $setting !== null && $setting->receipt_footer !== null ? $setting->receipt_footer : 'Terima kasih telah berbelanja!',
            ],
        ]);
    }

    public function openShift(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'pos_outlet_id' => ['required', 'exists:pos_outlets,id'],
            'opening_cash' => ['required', 'numeric', 'min:0'],
            'force_new' => ['boolean'],
        ]);

        if (! empty($validated['force_new'])) {
            PosShift::query()
                ->where('company_id', $company->id)
                ->where('status', 'open')
                ->update([
                    'status' => 'closed',
                    'closed_at' => now(),
                ]);
        }

        $nextShiftNum = ((int) PosShift::query()->where('company_id', $company->id)->max('shift_number')) + 1;

        PosShift::query()->create([
            'company_id' => $company->id,
            'pos_outlet_id' => (int) $validated['pos_outlet_id'],
            'user_id' => $request->user()?->id,
            'shift_number' => $nextShiftNum,
            'opened_at' => now(),
            'opening_cash' => (float) $validated['opening_cash'],
            'status' => 'open',
        ]);

        return back()->with('success', "Shift #{$nextShiftNum} berhasil dibuka.");
    }

    public function closeShift(Request $request, PosShift $posShift): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($posShift->company_id !== $company->id) {
            abort(403);
        }

        $validated = $request->validate([
            'closing_cash' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $cashSales = (float) PosOrder::query()
            ->where('pos_shift_id', $posShift->id)
            ->where('status', 'paid')
            ->where('payment_method', 'cash')
            ->sum('total');

        $cashIn = (float) PosCashMovement::query()
            ->where('pos_shift_id', $posShift->id)
            ->where('type', 'in')
            ->sum('amount');

        $cashOut = (float) PosCashMovement::query()
            ->where('pos_shift_id', $posShift->id)
            ->where('type', 'out')
            ->sum('amount');

        $expected = round((float) $posShift->opening_cash + $cashSales + $cashIn - $cashOut, 2);

        $posShift->update([
            'closing_cash' => (float) $validated['closing_cash'],
            'expected_cash' => $expected,
            'closed_at' => now(),
            'status' => 'closed',
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', "Shift #{$posShift->shift_number} berhasil ditutup.");
    }

    public function checkout(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
        InventoryService $inventoryService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'pos_outlet_id' => ['required', 'exists:pos_outlets,id'],
            'pos_shift_id' => ['nullable', 'exists:pos_shifts,id'],
            'contact_id' => ['nullable', 'exists:contacts,id'],
            'existing_order_id' => ['nullable', 'exists:pos_orders,id'],
            'action' => ['nullable', 'in:pay,credit,park'],
            'order_type' => ['nullable', 'string', 'max:30'],
            'payment_method' => ['required', 'string', 'max:30'],
            'paid_amount' => ['required', 'numeric', 'min:0'],
            'discount_amount' => ['nullable', 'numeric', 'min:0'],
            'tax_amount' => ['nullable', 'numeric', 'min:0'],
            'shipping_fee' => ['nullable', 'numeric', 'min:0'],
            'service_charge' => ['nullable', 'numeric', 'min:0'],
            'tax_inclusive' => ['boolean'],
            'voucher_code' => ['nullable', 'string', 'max:50'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
            'payment_details' => ['nullable', 'array'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'exists:products,id'],
            'items.*.custom_name' => ['nullable', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string', 'max:200'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        $orderNumber = '';
        $action = $validated['action'] ?? 'pay';

        DB::transaction(function () use ($company, $validated, $action, $autoNumberService, $journalPostingService, $inventoryService, $request, &$orderNumber): void {
            /** @var PosOutlet $outlet */
            $outlet = PosOutlet::query()
                ->where('company_id', $company->id)
                ->findOrFail((int) $validated['pos_outlet_id']);

            $activeShiftId = $validated['pos_shift_id'] ?? PosShift::query()
                ->where('company_id', $company->id)
                ->where('status', 'open')
                ->latest('opened_at')
                ->value('id');

            $subtotal = 0.0;
            foreach ($validated['items'] as $item) {
                $subtotal += round((float) $item['qty'] * (float) $item['unit_price'], 2);
            }

            $discount = (float) ($validated['discount_amount'] ?? 0);
            $tax = (float) ($validated['tax_amount'] ?? 0);
            $shipping = (float) ($validated['shipping_fee'] ?? 0);
            $service = (float) ($validated['service_charge'] ?? 0);
            $taxInclusive = (bool) ($validated['tax_inclusive'] ?? false);

            $grandTotal = max(0, round($subtotal - $discount + ($taxInclusive ? 0 : $tax) + $shipping + $service, 2));
            $paid = (float) $validated['paid_amount'];
            $change = $action === 'pay' ? max(0, round($paid - $grandTotal, 2)) : 0.0;

            $status = match ($action) {
                'park' => 'open',
                'credit' => $paid > 0 && $paid < $grandTotal ? 'partial' : 'open',
                default => 'paid',
            };
            $paymentType = $action === 'credit' ? 'credit' : 'paid';

            if (! empty($validated['existing_order_id'])) {
                /** @var PosOrder $order */
                $order = PosOrder::query()
                    ->where('company_id', $company->id)
                    ->findOrFail((int) $validated['existing_order_id']);
                $orderNumber = $order->number;
                $order->items()->delete();
                $order->update([
                    'pos_outlet_id' => $outlet->id,
                    'pos_shift_id' => $activeShiftId ? (int) $activeShiftId : null,
                    'contact_id' => $validated['contact_id'] ?? null,
                    'order_date' => now(),
                    'payment_method' => $validated['payment_method'],
                    'order_type' => $validated['order_type'] ?? 'free_table',
                    'payment_type' => $paymentType,
                    'status' => $status,
                    'subtotal' => $subtotal,
                    'discount_amount' => $discount,
                    'tax_amount' => $tax,
                    'shipping_fee' => $shipping,
                    'service_charge' => $service,
                    'tax_inclusive' => $taxInclusive,
                    'voucher_code' => $validated['voucher_code'] ?? null,
                    'due_date' => $validated['due_date'] ?? null,
                    'notes' => $validated['notes'] ?? null,
                    'total' => $grandTotal,
                    'paid_amount' => $paid,
                    'change_amount' => $change,
                    'payment_details' => $validated['payment_details'] ?? null,
                ]);
            } else {
                $generated = $autoNumberService->generate($company->id, 'sales_invoice');
                $orderNumber = str_replace('INV/', 'POS/', $generated);

                $order = PosOrder::query()->create([
                    'company_id' => $company->id,
                    'pos_outlet_id' => $outlet->id,
                    'pos_shift_id' => $activeShiftId ? (int) $activeShiftId : null,
                    'contact_id' => $validated['contact_id'] ?? null,
                    'number' => $orderNumber,
                    'order_date' => now(),
                    'payment_method' => $validated['payment_method'],
                    'order_type' => $validated['order_type'] ?? 'free_table',
                    'payment_type' => $paymentType,
                    'status' => $status,
                    'subtotal' => $subtotal,
                    'discount_amount' => $discount,
                    'tax_amount' => $tax,
                    'shipping_fee' => $shipping,
                    'service_charge' => $service,
                    'tax_inclusive' => $taxInclusive,
                    'voucher_code' => $validated['voucher_code'] ?? null,
                    'due_date' => $validated['due_date'] ?? null,
                    'notes' => $validated['notes'] ?? null,
                    'total' => $grandTotal,
                    'paid_amount' => $paid,
                    'change_amount' => $change,
                    'payment_details' => $validated['payment_details'] ?? null,
                    'cashier_id' => $request->user()?->id,
                ]);
            }

            $customProductFallback = null;
            foreach ($validated['items'] as $item) {
                $qty = (float) $item['qty'];
                $price = (float) $item['unit_price'];
                $lineTotal = round($qty * $price, 2);

                $productId = isset($item['product_id']) ? (int) $item['product_id'] : null;
                $customName = $item['custom_name'] ?? null;

                if ($productId === null) {
                    if ($customProductFallback === null) {
                        $customProductFallback = Product::query()->firstOrCreate(
                            ['company_id' => $company->id, 'name' => 'Custom Product'],
                            ['sku' => 'CUSTOM-POS', 'purchase_price' => 0, 'sales_price' => 0, 'track_inventory' => false, 'is_sold' => true],
                        );
                    }
                    $productId = $customProductFallback->id;
                }

                $order->items()->create([
                    'product_id' => $productId,
                    'custom_name' => $customName,
                    'description' => $item['description'] ?? null,
                    'qty' => $qty,
                    'unit_price' => $price,
                    'total' => $lineTotal,
                ]);

                if ($action !== 'park') {
                    /** @var Product|null $product */
                    $product = Product::query()->find($productId);
                    $warehouseId = $outlet->warehouse_id ?? Warehouse::query()->where('company_id', $company->id)->value('id');
                    if ($product !== null && $product->track_inventory && $warehouseId !== null) {
                        $inventoryService->adjustStock(
                            companyId: $company->id,
                            productId: $product->id,
                            warehouseId: (int) $warehouseId,
                            qtyChange: -$qty,
                            unitCost: (float) $product->purchase_price,
                            type: 'pos_sale',
                            reference: $order,
                        );
                    }
                }
            }

            $setting = PosSetting::query()->where('company_id', $company->id)->first();
            $shouldSync = $setting === null || $setting->auto_sync_journal;

            if ($action !== 'park' && $shouldSync && $grandTotal > 0) {
                $debitAccount = $action === 'credit'
                    ? Account::query()->where('company_id', $company->id)->where('category', AccountCategory::AccountsReceivable)->first()
                    : ($outlet->cashAccount ?? Account::query()->where('company_id', $company->id)->where('category', AccountCategory::CashAndBank)->first());
                $revenueAccount = Account::query()->where('company_id', $company->id)->where('category', AccountCategory::Revenue)->first();

                if ($debitAccount !== null && $revenueAccount !== null) {
                    $journalPostingService->post(
                        companyId: $company->id,
                        source: $order,
                        entryDate: now()->toDateString(),
                        number: $orderNumber,
                        memo: 'Penjualan POS '.$orderNumber.' ('.$outlet->name.')',
                        lines: [
                            [
                                'account_id' => $debitAccount->id,
                                'debit' => $grandTotal,
                                'credit' => 0,
                                'description' => 'Transaksi kasir '.$orderNumber,
                            ],
                            [
                                'account_id' => $revenueAccount->id,
                                'debit' => 0,
                                'credit' => $grandTotal,
                                'description' => 'Pendapatan POS '.$orderNumber,
                            ],
                        ],
                    );
                }
            }
        });

        $msg = $action === 'park'
            ? "Pesanan {$orderNumber} disimpan sementara."
            : "Transaksi {$orderNumber} berhasil disimpan.";

        return back()->with('success', $msg);
    }

    public function voidOrder(PosOrder $posOrder): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($posOrder->company_id !== $company->id) {
            abort(403);
        }

        $posOrder->update(['status' => 'void']);

        return back()->with('success', "Transaksi {$posOrder->number} dibatalkan (Void).");
    }

    public function cashierTransactions(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $activeShiftModel = PosShift::query()
            ->where('company_id', $company->id)
            ->where('status', 'open')
            ->with(['outlet', 'user'])
            ->latest('opened_at')
            ->first();

        $allOrders = PosOrder::query()
            ->where('company_id', $company->id)
            ->with(['outlet', 'contact', 'items.product'])
            ->latest('order_date')
            ->get()
            ->toBase()
            ->map(fn (PosOrder $o): array => [
                'id' => $o->id,
                'number' => $o->number,
                'order_date' => $o->order_date->format('d/m/Y H:i'),
                'outlet_name' => $o->outlet !== null ? $o->outlet->name : 'Default Outlet',
                'customer_name' => $o->contact !== null ? $o->contact->name : 'POS Customer',
                'order_type' => $o->order_type ?? 'free_table',
                'payment_method' => strtoupper($o->payment_method),
                'status' => $o->status ?? 'paid',
                'total' => (float) $o->total,
                'paid_amount' => (float) $o->paid_amount,
            ]);

        $shifts = PosShift::query()
            ->where('company_id', $company->id)
            ->with(['outlet', 'user'])
            ->latest('opened_at')
            ->get()
            ->toBase()
            ->map(fn (PosShift $s): array => $this->formatShift($s));

        $cashMovements = PosCashMovement::query()
            ->where('company_id', $company->id)
            ->with(['shift', 'tag', 'user'])
            ->latest()
            ->get()
            ->toBase()
            ->map(fn (PosCashMovement $m): array => [
                'id' => $m->id,
                'type' => $m->type,
                'amount' => (float) $m->amount,
                'description' => $m->description ?? '-',
                'tag_name' => $m->tag !== null ? $m->tag->name : '-',
                'shift_number' => $m->shift !== null ? $m->shift->shift_number : 0,
                'created_at' => $m->created_at !== null ? $m->created_at->format('d/m/Y H:i') : '-',
            ]);

        $cashIn = (float) PosCashMovement::query()->where('company_id', $company->id)->where('type', 'in')->sum('amount');
        $cashOut = (float) PosCashMovement::query()->where('company_id', $company->id)->where('type', 'out')->sum('amount');
        $salesTotal = (float) PosOrder::query()->where('company_id', $company->id)->where('status', 'paid')->sum('total');
        $refundTotal = (float) PosOrder::query()->where('company_id', $company->id)->where('status', 'void')->sum('total');

        return Inertia::render('kledo/pos/cashier-transactions', [
            'activeShift' => $activeShiftModel !== null ? $this->formatShift($activeShiftModel) : null,
            'orders' => $allOrders,
            'shifts' => $shifts,
            'cashMovements' => $cashMovements,
            'cashSummary' => [
                'cash_in' => $cashIn,
                'cash_out' => $cashOut,
                'refund' => $refundTotal,
                'sales' => $salesTotal,
                'total_cash' => round($cashIn + $salesTotal - $cashOut - $refundTotal, 2),
            ],
            'tags' => Tag::query()->where('company_id', $company->id)->get(['id', 'name']),
        ]);
    }

    public function storeCashMovement(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'type' => ['required', 'in:in,out'],
            'amount' => ['required', 'numeric', 'min:1'],
            'tag_id' => ['nullable', 'exists:tags,id'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $shift = PosShift::query()
            ->where('company_id', $company->id)
            ->where('status', 'open')
            ->latest('opened_at')
            ->first();

        if ($shift === null) {
            return back()->withErrors(['shift' => 'Buka shift terlebih dahulu sebelum mencatat kas masuk/keluar.']);
        }

        PosCashMovement::query()->create([
            'company_id' => $company->id,
            'pos_shift_id' => $shift->id,
            'pos_outlet_id' => $shift->pos_outlet_id,
            'type' => $validated['type'],
            'amount' => (float) $validated['amount'],
            'tag_id' => $validated['tag_id'] ?? null,
            'description' => $validated['description'] ?? null,
            'user_id' => $request->user()?->id,
        ]);

        return back()->with('success', 'Kas masuk/keluar berhasil dicatat.');
    }

    public function cashierReports(Request $request): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);
        $period = $request->string('period')->toString() ?: 'today';

        $startDate = match ($period) {
            'yesterday' => now()->subDay()->startOfDay(),
            '7days' => now()->subDays(6)->startOfDay(),
            'month' => now()->startOfMonth(),
            default => now()->startOfDay(),
        };
        $endDate = $period === 'yesterday' ? now()->subDay()->endOfDay() : now()->endOfDay();

        $orders = PosOrder::query()
            ->where('company_id', $company->id)
            ->whereBetween('order_date', [$startDate, $endDate])
            ->with(['outlet', 'items.product'])
            ->get();

        $paidOrders = $orders->where('status', '!=', 'void');
        $voidOrders = $orders->where('status', 'void');

        $totalProductsQty = 0.0;
        /** @var array<int, array{name: string, qty: float, total: float}> $productAgg */
        $productAgg = [];
        foreach ($paidOrders as $order) {
            foreach ($order->items as $item) {
                $totalProductsQty += (float) $item->qty;
                $pid = $item->product_id;
                $name = $item->custom_name ?? ($item->product !== null ? $item->product->name : 'Produk');
                if (! isset($productAgg[$pid])) {
                    $productAgg[$pid] = ['name' => $name, 'qty' => 0.0, 'total' => 0.0];
                }
                $productAgg[$pid]['qty'] += (float) $item->qty;
                $productAgg[$pid]['total'] += (float) $item->total;
            }
        }

        usort($productAgg, fn (array $a, array $b): int => $b['total'] <=> $a['total']);

        $activeShiftModel = PosShift::query()
            ->where('company_id', $company->id)
            ->where('status', 'open')
            ->with(['outlet', 'user'])
            ->latest('opened_at')
            ->first();

        return Inertia::render('kledo/pos/cashier-reports', [
            'period' => $period,
            'activeShift' => $activeShiftModel !== null ? $this->formatShift($activeShiftModel) : null,
            'summary' => [
                'total_sales' => round((float) $paidOrders->sum('total'), 2),
                'total_transactions' => $paidOrders->count(),
                'total_products' => round($totalProductsQty, 2),
                'payments_received' => round((float) $paidOrders->sum('paid_amount'), 2),
                'refund' => round((float) $voidOrders->sum('total'), 2),
            ],
            'topProducts' => array_slice($productAgg, 0, 10),
            'orders' => $orders->values()->toBase()->map(fn (PosOrder $o): array => [
                'id' => $o->id,
                'number' => $o->number,
                'order_date' => $o->order_date->format('d/m/Y H:i'),
                'outlet_name' => $o->outlet !== null ? $o->outlet->name : 'Default Outlet',
                'payment_method' => strtoupper($o->payment_method),
                'status' => $o->status ?? 'paid',
                'total' => (float) $o->total,
            ]),
        ]);
    }

    public function cashierSettings(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);
        $setting = PosSetting::query()->where('company_id', $company->id)->firstOrFail();

        $activeShiftModel = PosShift::query()
            ->where('company_id', $company->id)
            ->where('status', 'open')
            ->with(['outlet', 'user'])
            ->latest('opened_at')
            ->first();

        return Inertia::render('kledo/pos/cashier-settings', [
            'activeShift' => $activeShiftModel !== null ? $this->formatShift($activeShiftModel) : null,
            'cashierConfig' => $setting->cashier_config ?? [],
        ]);
    }

    public function updateCashierSettings(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'config' => ['required', 'array'],
        ]);

        PosSetting::query()->updateOrCreate(
            ['company_id' => $company->id],
            ['cashier_config' => $validated['config']],
        );

        return back()->with('success', 'Pengaturan kasir berhasil disimpan.');
    }

    public function favorites(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $favorites = PosProductFavorite::query()
            ->where('company_id', $company->id)
            ->with('product.category')
            ->orderBy('sort_order')
            ->get()
            ->toBase()
            ->map(fn (PosProductFavorite $f): array => [
                'id' => $f->id,
                'product_id' => $f->product_id,
                'product_name' => $f->product !== null ? $f->product->name : '-',
                'sku' => $f->product !== null ? $f->product->sku : '-',
                'category_name' => $f->product?->category !== null ? $f->product->category->name : '-',
                'sales_price' => $f->product !== null ? (float) $f->product->sales_price : 0.0,
                'sort_order' => $f->sort_order,
            ]);

        $products = Product::query()
            ->where('company_id', $company->id)
            ->orderBy('name')
            ->get(['id', 'name', 'sku']);

        return Inertia::render('kledo/pos/product-favorites', [
            'favorites' => $favorites,
            'products' => $products,
        ]);
    }

    public function storeFavorite(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'product_id' => ['nullable', 'exists:products,id'],
            'product_ids' => ['nullable', 'array'],
            'product_ids.*' => ['exists:products,id'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        /** @var array<int, int> $ids */
        $ids = [];
        if (! empty($validated['product_id'])) {
            $ids[] = (int) $validated['product_id'];
        }
        if (! empty($validated['product_ids']) && is_array($validated['product_ids'])) {
            foreach ($validated['product_ids'] as $id) {
                $ids[] = (int) $id;
            }
        }

        foreach (array_unique($ids) as $idx => $productId) {
            PosProductFavorite::query()->firstOrCreate(
                ['company_id' => $company->id, 'product_id' => $productId],
                ['sort_order' => ($validated['sort_order'] ?? 0) + $idx],
            );
        }

        return back()->with('success', 'Produk favorit ditambahkan.');
    }

    public function destroyFavorite(PosProductFavorite $favorite): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($favorite->company_id === $company->id) {
            $favorite->delete();
        }

        return back()->with('success', 'Produk favorit dihapus.');
    }

    public function outlets(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $outlets = PosOutlet::query()
            ->where('company_id', $company->id)
            ->with(['warehouse', 'cashAccount'])
            ->get()
            ->toBase()
            ->map(fn (PosOutlet $o): array => [
                'id' => $o->id,
                'code' => $o->code ?? 'DO',
                'name' => $o->name,
                'warehouse_id' => $o->warehouse_id,
                'warehouse_name' => $o->warehouse !== null ? $o->warehouse->name : '-',
                'cash_account_id' => $o->cash_account_id,
                'cash_account_name' => $o->cashAccount !== null ? $o->cashAccount->name_id : '-',
                'address' => $o->address,
                'phone' => $o->phone,
                'is_default' => $o->is_default,
                'is_active' => $o->is_active,
            ]);

        return Inertia::render('kledo/pos/outlets', [
            'outlets' => $outlets,
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->get(['id', 'name']),
            'cashAccounts' => Account::query()
                ->where('company_id', $company->id)
                ->where('category', AccountCategory::CashAndBank)
                ->orderBy('code')
                ->get(['id', 'code', 'name_id']),
        ]);
    }

    public function storeOutlet(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:255'],
            'warehouse_id' => ['nullable', 'exists:warehouses,id'],
            'cash_account_id' => ['nullable', 'exists:accounts,id'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:50'],
        ]);

        $code = ! empty($validated['code'])
            ? strtoupper($validated['code'])
            : strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $validated['name']) ?: 'OUT', 0, 4)).'-'.rand(10, 99);

        PosOutlet::query()->create([
            'company_id' => $company->id,
            'code' => $code,
            'name' => $validated['name'],
            'warehouse_id' => $validated['warehouse_id'] ?? null,
            'cash_account_id' => $validated['cash_account_id'] ?? null,
            'address' => $validated['address'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'is_default' => false,
            'is_active' => true,
        ]);

        return back()->with('success', 'Outlet POS berhasil ditambahkan.');
    }

    public function updateOutlet(Request $request, PosOutlet $posOutlet): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($posOutlet->company_id !== $company->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'warehouse_id' => ['nullable', 'exists:warehouses,id'],
            'cash_account_id' => ['nullable', 'exists:accounts,id'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:50'],
        ]);

        $posOutlet->update($validated);

        return back()->with('success', 'Outlet POS berhasil diperbarui.');
    }

    public function destroyOutlet(PosOutlet $posOutlet): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($posOutlet->company_id === $company->id && ! $posOutlet->is_default) {
            $posOutlet->delete();
        }

        return back()->with('success', 'Outlet POS berhasil dihapus.');
    }

    public function settings(): Response
    {
        $company = $this->currentCompany();
        $this->ensureDefaults($company->id);

        $setting = PosSetting::query()->where('company_id', $company->id)->firstOrFail();

        return Inertia::render('kledo/pos/settings', [
            'setting' => [
                'auto_sync_journal' => $setting->auto_sync_journal,
                'default_customer_id' => $setting->default_customer_id !== null ? (string) $setting->default_customer_id : '',
                'custom_product_id' => $setting->custom_product_id !== null ? (string) $setting->custom_product_id : '',
                'spend_account_id' => $setting->spend_account_id !== null ? (string) $setting->spend_account_id : '',
                'receive_account_id' => $setting->receive_account_id !== null ? (string) $setting->receive_account_id : '',
                'open_shift_account_id' => $setting->open_shift_account_id !== null ? (string) $setting->open_shift_account_id : '',
                'close_shift_account_id' => $setting->close_shift_account_id !== null ? (string) $setting->close_shift_account_id : '',
                'payment_account_id' => $setting->payment_account_id !== null ? (string) $setting->payment_account_id : '',
                'sales_tag_ids' => $setting->sales_tag_ids ?? [],
                'service_charge_percent' => (float) $setting->service_charge_percent,
                'receipt_header' => $setting->receipt_header ?? '',
                'receipt_footer' => $setting->receipt_footer ?? '',
                'ojol_enabled' => $setting->ojol_enabled,
                'ojol_markup_percent' => (float) $setting->ojol_markup_percent,
                'ojol_fee_account_id' => $setting->ojol_fee_account_id !== null ? (string) $setting->ojol_fee_account_id : '',
            ],
            'ojolChannels' => PosOjolChannel::query()->where('company_id', $company->id)->get(),
            'products' => Product::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'customers' => Contact::query()->where('company_id', $company->id)->orderBy('name')->get(['id', 'name']),
            'accounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id']),
            'expenseAccounts' => Account::query()
                ->where('company_id', $company->id)
                ->where('category', AccountCategory::Expense)
                ->orderBy('code')
                ->get(['id', 'code', 'name_id']),
            'tags' => Tag::query()->where('company_id', $company->id)->get(['id', 'name']),
            'outlets' => PosOutlet::query()->where('company_id', $company->id)->get(['id', 'name']),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'auto_sync_journal' => ['boolean'],
            'default_customer_id' => ['nullable', 'exists:contacts,id'],
            'custom_product_id' => ['nullable', 'exists:products,id'],
            'spend_account_id' => ['nullable', 'exists:accounts,id'],
            'receive_account_id' => ['nullable', 'exists:accounts,id'],
            'open_shift_account_id' => ['nullable', 'exists:accounts,id'],
            'close_shift_account_id' => ['nullable', 'exists:accounts,id'],
            'payment_account_id' => ['nullable', 'exists:accounts,id'],
            'sales_tag_ids' => ['nullable', 'array'],
            'service_charge_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'receipt_header' => ['nullable', 'string', 'max:255'],
            'receipt_footer' => ['nullable', 'string', 'max:255'],
            'ojol_enabled' => ['boolean'],
            'ojol_markup_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'ojol_fee_account_id' => ['nullable', 'exists:accounts,id'],
        ]);

        PosSetting::query()->updateOrCreate(
            ['company_id' => $company->id],
            [
                'auto_sync_journal' => (bool) ($validated['auto_sync_journal'] ?? true),
                'default_customer_id' => ($validated['default_customer_id'] ?? null) ?: null,
                'custom_product_id' => ($validated['custom_product_id'] ?? null) ?: null,
                'spend_account_id' => ($validated['spend_account_id'] ?? null) ?: null,
                'receive_account_id' => ($validated['receive_account_id'] ?? null) ?: null,
                'open_shift_account_id' => ($validated['open_shift_account_id'] ?? null) ?: null,
                'close_shift_account_id' => ($validated['close_shift_account_id'] ?? null) ?: null,
                'payment_account_id' => ($validated['payment_account_id'] ?? null) ?: null,
                'sales_tag_ids' => $validated['sales_tag_ids'] ?? [],
                'service_charge_percent' => (float) ($validated['service_charge_percent'] ?? 0),
                'receipt_header' => $validated['receipt_header'] ?? null,
                'receipt_footer' => $validated['receipt_footer'] ?? null,
                'ojol_enabled' => (bool) ($validated['ojol_enabled'] ?? false),
                'ojol_markup_percent' => (float) ($validated['ojol_markup_percent'] ?? 0),
                'ojol_fee_account_id' => ($validated['ojol_fee_account_id'] ?? null) ?: null,
            ],
        );

        return back()->with('success', 'Pengaturan POS berhasil disimpan.');
    }

    public function storeOjolChannel(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'outlet_ids' => ['nullable', 'array'],
            'tax_mode' => ['required', 'in:all,partial,none'],
            'price_mode' => ['required', 'in:markup,discount'],
            'price_value' => ['required', 'numeric', 'min:0'],
            'price_unit' => ['required', 'in:percent,rp'],
            'apply_scope' => ['required', 'in:all,per_product'],
        ]);

        PosOjolChannel::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'outlet_ids' => $validated['outlet_ids'] ?? [],
            'tax_mode' => $validated['tax_mode'],
            'price_mode' => $validated['price_mode'],
            'price_value' => (float) $validated['price_value'],
            'price_unit' => $validated['price_unit'],
            'apply_scope' => $validated['apply_scope'],
            'is_active' => true,
        ]);

        return back()->with('success', 'Channel Ojek Online berhasil ditambahkan.');
    }

    public function destroyOjolChannel(PosOjolChannel $posOjolChannel): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($posOjolChannel->company_id === $company->id) {
            $posOjolChannel->delete();
        }

        return back()->with('success', 'Channel Ojek Online berhasil dihapus.');
    }
}
