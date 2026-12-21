<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\FixedAssetStatus;
use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\FixedAssetDepreciation;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Support\BuildsBankAccountSummaries;
use App\Support\ResolvesCurrentCompany;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    use BuildsBankAccountSummaries;
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();
        $now = now();
        $monthStart = $now->copy()->startOfMonth()->toDateString();
        $monthEnd = $now->copy()->endOfMonth()->toDateString();
        $lastMonthStart = $now->copy()->subMonthNoOverflow()->startOfMonth()->toDateString();
        $lastMonthEnd = $now->copy()->subMonthNoOverflow()->endOfMonth()->toDateString();
        $yearStart = $now->copy()->startOfYear()->toDateString();
        $today = $now->toDateString();

        $bankAccounts = $this->buildBankAccountSummaries($company->id);

        $salesMonthTotal = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereBetween('transaction_date', [$monthStart, $monthEnd])
            ->sum('total');

        $salesYearTotal = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereBetween('transaction_date', [$yearStart, $today])
            ->sum('total');

        $expensesLastMonth = (float) Expense::query()
            ->where('company_id', $company->id)
            ->whereBetween('transaction_date', [$lastMonthStart, $lastMonthEnd])
            ->sum('total');

        $expensesYearTotal = (float) Expense::query()
            ->where('company_id', $company->id)
            ->whereBetween('transaction_date', [$yearStart, $today])
            ->sum('total');

        $purchasesYearTotal = (float) PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereBetween('transaction_date', [$yearStart, $today])
            ->sum('total');

        $receivableWaiting = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->sum('remaining_amount');

        $receivableOverdue = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->whereDate('due_date', '<', $today)
            ->sum('remaining_amount');

        $payableWaiting = (float) PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->sum('remaining_amount');

        $payableOverdue = (float) PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->whereDate('due_date', '<', $today)
            ->sum('remaining_amount');

        $cashIn = (float) SalesInvoicePayment::query()
            ->whereHas('salesInvoice', fn ($q) => $q->where('company_id', $company->id))
            ->sum('amount');
        $cashOut = (float) PurchaseInvoicePayment::query()
            ->whereHas('purchaseInvoice', fn ($q) => $q->where('company_id', $company->id))
            ->sum('amount')
            + (float) Expense::query()->where('company_id', $company->id)->where('status', 'paid')->sum('total');

        $months = collect(range(5, 0))->map(function (int $offset) use ($now, $company): array {
            $m = $now->copy()->subMonths($offset);
            $start = $m->copy()->startOfMonth()->toDateString();
            $end = $m->copy()->endOfMonth()->toDateString();

            return [
                'label' => Carbon::parse($start)->translatedFormat('M'),
                'sales' => (float) SalesInvoice::query()->where('company_id', $company->id)->whereBetween('transaction_date', [$start, $end])->sum('total'),
                'receivable' => (float) SalesInvoice::query()->where('company_id', $company->id)->whereBetween('transaction_date', [$start, $end])->sum('remaining_amount'),
                'payable' => (float) PurchaseInvoice::query()->where('company_id', $company->id)->whereBetween('transaction_date', [$start, $end])->sum('remaining_amount'),
            ];
        })->values();

        $fixedAssetPrice = (float) FixedAsset::query()->where('company_id', $company->id)->where('status', FixedAssetStatus::Registered)->sum('purchase_price');
        $fixedAssetBook = (float) FixedAsset::query()->where('company_id', $company->id)->where('status', FixedAssetStatus::Registered)->sum('book_value');
        $fixedAssetDep = (float) FixedAssetDepreciation::query()->whereHas('fixedAsset', fn ($q) => $q->where('company_id', $company->id))->sum('amount');

        return Inertia::render('kledo/dashboard', [
            'bankAccounts' => $bankAccounts,
            'cashFlow' => [
                'in' => round($cashIn, 2),
                'out' => round($cashOut, 2),
                'net' => round($cashIn - $cashOut, 2),
            ],
            'receivable' => [
                'waiting' => round($receivableWaiting, 2),
                'overdue' => round($receivableOverdue, 2),
            ],
            'payable' => [
                'waiting' => round($payableWaiting, 2),
                'overdue' => round($payableOverdue, 2),
            ],
            'expensesLastMonth' => round($expensesLastMonth, 2),
            'netProfitYear' => round($salesYearTotal - $purchasesYearTotal - $expensesYearTotal, 2),
            'salesMonthTotal' => round($salesMonthTotal, 2),
            'fixedAssets' => [
                'purchase_price' => round($fixedAssetPrice, 2),
                'depreciation' => round($fixedAssetDep, 2),
                'book_value' => round($fixedAssetBook, 2),
            ],
            'monthlySeries' => $months,
        ]);
    }
}
