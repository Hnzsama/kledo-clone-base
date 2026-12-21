<?php

namespace App\Http\Controllers\Kledo;

use App\Http\Controllers\Controller;
use App\Support\BuildsFinancialReports;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        return Inertia::render('kledo/reports/index');
    }

    public function show(Request $request, string $slug, BuildsFinancialReports $reportBuilder): Response
    {
        $company = $this->currentCompany();
        $dateFrom = $request->string('date_from')->toString() ?: now()->startOfYear()->toDateString();
        $dateTo = $request->string('date_to')->toString() ?: now()->endOfYear()->toDateString();

        $report = $reportBuilder->build($company, $slug, $dateFrom, $dateTo);

        return Inertia::render('kledo/reports/show', [
            'slug' => $slug,
            'title' => $report['title'],
            'description' => $report['description'],
            'columns' => $report['columns'],
            'rows' => $report['rows'],
            'footer' => $report['footer'],
            'numericColumns' => $report['numericColumns'],
            'summary' => $report['summary'],
            'dateFrom' => $dateFrom,
            'dateTo' => $dateTo,
        ]);
    }
}
