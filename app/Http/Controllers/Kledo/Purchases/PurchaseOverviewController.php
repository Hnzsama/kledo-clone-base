<?php

namespace App\Http\Controllers\Kledo\Purchases;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\TransactionItem;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseOverviewController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $period = $request->string('period')->toString() ?: 'bulan';

        $startDate = match ($period) {
            'tahun' => Carbon::now()->startOfYear(),
            default => Carbon::now()->startOfMonth(),
        };

        $invoiceQuery = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $startDate);

        $totalPurchases = (float) (clone $invoiceQuery)->sum('total');
        $totalRemaining = (float) (clone $invoiceQuery)->sum('remaining_amount');
        $totalPaid = max(0.0, $totalPurchases - $totalRemaining);
        $paidRatio = $totalPurchases > 0 ? round(($totalPaid / $totalPurchases) * 100, 1) : 0.0;

        $unpaidQuery = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereIn('status', [InvoiceStatus::Unpaid, InvoiceStatus::Partial]);

        $overdueQuery = (clone $unpaidQuery)->whereDate('due_date', '<', Carbon::today());

        $paymentsSent = (float) PurchaseInvoicePayment::query()
            ->whereHas('purchaseInvoice', fn ($q) => $q->where('company_id', $company->id))
            ->whereDate('payment_date', '>=', $startDate)
            ->sum('amount');

        $monthlySeries = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $monthStart = $month->copy()->startOfMonth();
            $monthEnd = $month->copy()->endOfMonth();

            $monthlySeries[] = [
                'label' => $month->translatedFormat('M'),
                'invoices' => (float) PurchaseInvoice::query()
                    ->where('company_id', $company->id)
                    ->whereBetween('transaction_date', [$monthStart, $monthEnd])
                    ->sum('total'),
                'orders' => (float) PurchaseOrder::query()
                    ->where('company_id', $company->id)
                    ->whereBetween('transaction_date', [$monthStart, $monthEnd])
                    ->sum('total'),
                'payments' => (float) PurchaseInvoicePayment::query()
                    ->whereHas('purchaseInvoice', fn ($q) => $q->where('company_id', $company->id))
                    ->whereBetween('payment_date', [$monthStart, $monthEnd])
                    ->sum('amount'),
            ];
        }

        $purchasesByVendor = (clone $invoiceQuery)
            ->with('contact')
            ->get()
            ->groupBy('contact_id')
            ->map(function ($group): array {
                /** @var PurchaseInvoice $first */
                $first = $group->first();

                return [
                    'name' => $first->contact->name ?? '-',
                    'count' => $group->count(),
                    'total' => round((float) $group->sum('total'), 2),
                ];
            })
            ->sortByDesc('total')
            ->values()
            ->take(5)
            ->all();

        $invoiceItems = TransactionItem::query()
            ->where('document_type', PurchaseInvoice::class)
            ->whereHasMorph('document', [PurchaseInvoice::class], function ($q) use ($company, $startDate): void {
                $q->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate);
            })
            ->with('product.category')
            ->get();

        $purchasesByProduct = $invoiceItems
            ->groupBy('product_id')
            ->map(function ($group): array {
                /** @var TransactionItem $first */
                $first = $group->first();

                return [
                    'name' => $first->product->name ?? $first->description ?? '-',
                    'qty' => round((float) $group->sum('qty'), 2),
                    'total' => round((float) $group->sum('total'), 2),
                ];
            })
            ->sortByDesc('total')
            ->values()
            ->take(5)
            ->all();

        $purchasesByCategory = $invoiceItems
            ->groupBy(fn (TransactionItem $item): string => $item->product !== null && $item->product->category !== null ? $item->product->category->name : 'Lainnya')
            ->map(fn ($group, string $catName): array => [
                'name' => $catName,
                'qty' => round((float) $group->sum('qty'), 2),
                'total' => round((float) $group->sum('total'), 2),
            ])
            ->sortByDesc('total')
            ->values()
            ->take(5)
            ->all();

        return Inertia::render('kledo/purchases/overview', [
            'period' => $period,
            'metrics' => [
                'total_purchases' => $totalPurchases,
                'total_paid' => $totalPaid,
                'payments_sent' => $paymentsSent > 0 ? $paymentsSent : $totalPaid,
                'total_remaining' => $totalRemaining,
                'overdue_amount' => (float) (clone $overdueQuery)->sum('remaining_amount'),
                'overdue_count' => (clone $overdueQuery)->count(),
                'unpaid_count' => (clone $unpaidQuery)->count(),
                'paid_ratio' => $paidRatio,
                'invoice_count' => (clone $invoiceQuery)->count(),
                'order_count' => PurchaseOrder::query()->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate)->count(),
                'quote_count' => PurchaseQuote::query()->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate)->count(),
            ],
            'monthlySeries' => $monthlySeries,
            'purchasesByVendor' => $purchasesByVendor,
            'purchasesByProduct' => $purchasesByProduct,
            'purchasesByCategory' => $purchasesByCategory,
            'unfinished' => [
                'quotes' => PurchaseQuote::query()->where('company_id', $company->id)->where('status', 'open')->count(),
                'orders' => PurchaseOrder::query()->where('company_id', $company->id)->whereIn('status', ['draft', 'pending_approval', 'approved', 'partial_delivered'])->count(),
                'deliveries' => PurchaseDelivery::query()->where('company_id', $company->id)->where('status', 'open')->count(),
                'invoices' => (clone $overdueQuery)->count(),
            ],
        ]);
    }
}
