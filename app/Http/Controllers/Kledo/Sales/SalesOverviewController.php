<?php

namespace App\Http\Controllers\Kledo\Sales;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\TransactionItem;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class SalesOverviewController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $period = $request->string('period')->toString() ?: 'bulan';

        $startDate = match ($period) {
            'hari' => Carbon::today(),
            'tahun' => Carbon::now()->startOfYear(),
            default => Carbon::now()->startOfMonth(),
        };

        $invoiceQuery = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $startDate);

        $totalSales = (float) (clone $invoiceQuery)->sum('total');
        $totalRemaining = (float) (clone $invoiceQuery)->sum('remaining_amount');
        $totalPaid = max(0.0, $totalSales - $totalRemaining);
        $paidRatio = $totalSales > 0 ? round(($totalPaid / $totalSales) * 100, 1) : 0.0;

        $unpaidQuery = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereIn('status', [InvoiceStatus::Unpaid, InvoiceStatus::Partial]);

        $overdueQuery = (clone $unpaidQuery)->whereDate('due_date', '<', Carbon::today());

        $paymentsReceived = (float) SalesInvoicePayment::query()
            ->whereHas('salesInvoice', fn ($q) => $q->where('company_id', $company->id))
            ->whereDate('payment_date', '>=', $startDate)
            ->sum('amount');

        $monthlySeries = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $monthStart = $month->copy()->startOfMonth();
            $monthEnd = $month->copy()->endOfMonth();

            $monthlySeries[] = [
                'label' => $month->translatedFormat('M'),
                'invoices' => (float) SalesInvoice::query()
                    ->where('company_id', $company->id)
                    ->whereBetween('transaction_date', [$monthStart, $monthEnd])
                    ->sum('total'),
                'orders' => (float) SalesOrder::query()
                    ->where('company_id', $company->id)
                    ->whereBetween('transaction_date', [$monthStart, $monthEnd])
                    ->sum('total'),
                'payments' => (float) SalesInvoicePayment::query()
                    ->whereHas('salesInvoice', fn ($q) => $q->where('company_id', $company->id))
                    ->whereBetween('payment_date', [$monthStart, $monthEnd])
                    ->sum('amount'),
            ];
        }

        $salesByCustomer = (clone $invoiceQuery)
            ->with('contact')
            ->get()
            ->groupBy('contact_id')
            ->map(function ($group): array {
                /** @var SalesInvoice $first */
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

        $salesBySalesPerson = (clone $invoiceQuery)
            ->with('salesPerson')
            ->get()
            ->groupBy('sales_person_id')
            ->map(function ($group): array {
                /** @var SalesInvoice $first */
                $first = $group->first();

                return [
                    'name' => $first->salesPerson->name ?? 'Tanpa Sales Person',
                    'count' => $group->count(),
                    'total' => round((float) $group->sum('total'), 2),
                ];
            })
            ->sortByDesc('total')
            ->values()
            ->take(5)
            ->all();

        $invoiceItems = TransactionItem::query()
            ->where('document_type', SalesInvoice::class)
            ->whereHasMorph('document', [SalesInvoice::class], function ($q) use ($company, $startDate): void {
                $q->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate);
            })
            ->with('product.category')
            ->get();

        $salesByProduct = $invoiceItems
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

        $salesByCategory = $invoiceItems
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

        return Inertia::render('kledo/sales/overview', [
            'period' => $period,
            'metrics' => [
                'total_sales' => $totalSales,
                'total_paid' => $totalPaid,
                'payments_received' => $paymentsReceived > 0 ? $paymentsReceived : $totalPaid,
                'total_remaining' => $totalRemaining,
                'overdue_amount' => (float) (clone $overdueQuery)->sum('remaining_amount'),
                'overdue_count' => (clone $overdueQuery)->count(),
                'unpaid_count' => (clone $unpaidQuery)->count(),
                'paid_ratio' => $paidRatio,
                'invoice_count' => (clone $invoiceQuery)->count(),
                'order_count' => SalesOrder::query()->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate)->count(),
                'quote_count' => SalesQuote::query()->where('company_id', $company->id)->whereDate('transaction_date', '>=', $startDate)->count(),
            ],
            'monthlySeries' => $monthlySeries,
            'salesByCustomer' => $salesByCustomer,
            'salesBySalesPerson' => $salesBySalesPerson,
            'salesByProduct' => $salesByProduct,
            'salesByCategory' => $salesByCategory,
            'unfinished' => [
                'quotes' => SalesQuote::query()->where('company_id', $company->id)->whereIn('status', ['draft', 'sent', 'approved'])->count(),
                'orders' => SalesOrder::query()->where('company_id', $company->id)->whereIn('status', ['open', 'partial_delivered'])->count(),
                'deliveries' => SalesDelivery::query()->where('company_id', $company->id)->whereIn('status', ['open', 'shipped'])->count(),
                'invoices' => (clone $overdueQuery)->count(),
            ],
        ]);
    }
}
