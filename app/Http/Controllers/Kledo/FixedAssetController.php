<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\AccountCategory;
use App\Enums\FixedAssetStatus;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\FixedAsset;
use App\Models\FixedAssetDepreciation;
use App\Services\AutoNumberService;
use App\Services\ExportService;
use App\Services\JournalPostingService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FixedAssetController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $status = $request->string('status')->toString() ?: 'all';

        $query = FixedAsset::query()
            ->where('company_id', $company->id)
            ->with(['assetAccount', 'depreciations']);

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $assets = $query->latest('purchase_date')->get()->toBase()->map(fn (FixedAsset $asset): array => [
            'id' => $asset->id,
            'name' => $asset->name,
            'number' => $asset->number,
            'reference' => $asset->reference,
            'description' => $asset->description,
            'purchase_date' => $asset->purchase_date->format('d/m/Y'),
            'purchase_date_raw' => $asset->purchase_date->format('Y-m-d'),
            'purchase_price' => (float) $asset->purchase_price,
            'residual_value' => (float) $asset->residual_value,
            'book_value' => (float) $asset->book_value,
            'status' => $asset->status->value,
            'status_label' => $asset->status->label(),
            'no_depreciation' => $asset->no_depreciation,
        ]);

        $allAssets = FixedAsset::query()->where('company_id', $company->id)->get();
        $totalAssetValue = (float) $allAssets->where('status', FixedAssetStatus::Registered)->sum('book_value');
        $totalDep = (float) FixedAssetDepreciation::query()
            ->whereHas('fixedAsset', fn ($q) => $q->where('company_id', $company->id))
            ->sum('amount');
        $newAssetsValue = (float) $allAssets
            ->filter(fn (FixedAsset $a) => $a->purchase_date->year === now()->year)
            ->sum('purchase_price');

        return Inertia::render('kledo/fixed-assets/index', [
            'assets' => $assets,
            'activeStatus' => $status,
            'summary' => [
                'asset_value' => round($totalAssetValue, 2),
                'depreciation_total' => round($totalDep, 2),
                'disposal_gain_loss' => 0.0,
                'new_assets_value' => round($newAssetsValue, 2),
            ],
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get(['id', 'code', 'name_id', 'category']);

        return Inertia::render('kledo/fixed-assets/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'fixed_asset'),
            'assetAccounts' => $accounts->where('category', AccountCategory::FixedAsset)->values(),
            'creditAccounts' => $accounts->values(),
            'accumDepAccounts' => $accounts->where('category', AccountCategory::DepreciationAndAmortization)->values(),
            'depExpenseAccounts' => $accounts->where('category', AccountCategory::Expense)->values(),
        ]);
    }

    public function store(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'number' => ['nullable', 'string', 'max:50'],
            'purchase_date' => ['required', 'date'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'asset_account_id' => ['required', 'exists:accounts,id'],
            'credit_account_id' => ['required', 'exists:accounts,id'],
            'reference' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'no_depreciation' => ['boolean'],
            'accum_dep_account_id' => ['nullable', 'exists:accounts,id'],
            'dep_expense_account_id' => ['nullable', 'exists:accounts,id'],
            'useful_life_months' => ['nullable', 'integer', 'min:1'],
            'dep_method' => ['nullable', 'string', 'max:50'],
            'dep_start_date' => ['nullable', 'date'],
            'initial_accum_dep' => ['nullable', 'numeric', 'min:0'],
            'residual_value' => ['nullable', 'numeric', 'min:0'],
            'status' => ['required', Rule::enum(FixedAssetStatus::class)],
        ]);

        DB::transaction(function () use ($company, $validated, $autoNumberService, $journalPostingService): void {
            $number = ! empty($validated['number'])
                ? $validated['number']
                : $autoNumberService->generate($company->id, 'fixed_asset');

            $purchasePrice = (float) $validated['purchase_price'];
            $initialAccum = (float) ($validated['initial_accum_dep'] ?? 0);
            $bookValue = max(0, $purchasePrice - $initialAccum);
            $status = FixedAssetStatus::from($validated['status']);

            $asset = FixedAsset::query()->create([
                'company_id' => $company->id,
                'name' => $validated['name'],
                'number' => $number,
                'purchase_date' => $validated['purchase_date'],
                'purchase_price' => $purchasePrice,
                'asset_account_id' => $validated['asset_account_id'],
                'credit_account_id' => $validated['credit_account_id'],
                'reference' => $validated['reference'] ?? null,
                'description' => $validated['description'] ?? null,
                'no_depreciation' => (bool) ($validated['no_depreciation'] ?? false),
                'accum_dep_account_id' => $validated['accum_dep_account_id'] ?? null,
                'dep_expense_account_id' => $validated['dep_expense_account_id'] ?? null,
                'useful_life_months' => $validated['useful_life_months'] ?? 48,
                'dep_method' => $validated['dep_method'] ?? 'straight_line',
                'dep_start_date' => $validated['dep_start_date'] ?? $validated['purchase_date'],
                'initial_accum_dep' => $initialAccum,
                'residual_value' => (float) ($validated['residual_value'] ?? 0),
                'book_value' => $bookValue,
                'status' => $status,
            ]);

            if ($status === FixedAssetStatus::Registered && $purchasePrice > 0) {
                $journalPostingService->post(
                    companyId: $company->id,
                    source: $asset,
                    entryDate: $validated['purchase_date'],
                    number: $number,
                    memo: 'Perolehan Aset Tetap '.$asset->name,
                    lines: [
                        [
                            'account_id' => (int) $validated['asset_account_id'],
                            'debit' => $purchasePrice,
                            'credit' => 0,
                            'description' => $asset->name,
                        ],
                        [
                            'account_id' => (int) $validated['credit_account_id'],
                            'debit' => 0,
                            'credit' => $purchasePrice,
                            'description' => $asset->name,
                        ],
                    ],
                );
            }
        });

        return redirect('/fixed-assets')->with('success', 'Aset tetap berhasil disimpan.');
    }

    public function runDepreciation(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        $periodDate = now()->endOfMonth()->toDateString();

        $assets = FixedAsset::query()
            ->where('company_id', $company->id)
            ->where('status', FixedAssetStatus::Registered)
            ->where('no_depreciation', false)
            ->whereColumn('book_value', '>', 'residual_value')
            ->get();

        $count = 0;

        DB::transaction(function () use ($assets, $company, $periodDate, $autoNumberService, $journalPostingService, &$count): void {
            foreach ($assets as $asset) {
                $months = max(1, (int) ($asset->useful_life_months ?? 48));
                $depreciable = max(0, (float) $asset->purchase_price - (float) $asset->residual_value);
                $monthlyDep = round($depreciable / $months, 2);
                $remaining = max(0, (float) $asset->book_value - (float) $asset->residual_value);
                $amount = min($monthlyDep, $remaining);

                if ($amount <= 0) {
                    continue;
                }

                $alreadyRun = FixedAssetDepreciation::query()
                    ->where('fixed_asset_id', $asset->id)
                    ->whereDate('period_date', $periodDate)
                    ->exists();

                if ($alreadyRun) {
                    continue;
                }

                $accumulatedAmount = round(
                    (float) $asset->initial_accum_dep + (float) $asset->depreciations()->sum('amount') + $amount,
                    2,
                );

                $bookValueAfter = round((float) $asset->book_value - $amount, 2);

                FixedAssetDepreciation::query()->create([
                    'fixed_asset_id' => $asset->id,
                    'period_date' => $periodDate,
                    'amount' => $amount,
                    'accumulated_amount' => $accumulatedAmount,
                    'book_value_after' => $bookValueAfter,
                ]);

                $asset->update([
                    'book_value' => $bookValueAfter,
                ]);

                if ($asset->dep_expense_account_id && $asset->accum_dep_account_id) {
                    $depNumber = $autoNumberService->generate($company->id, 'manual_journal');
                    $journalPostingService->post(
                        companyId: $company->id,
                        source: $asset,
                        entryDate: $periodDate,
                        number: $depNumber,
                        memo: 'Penyusutan '.$asset->name,
                        lines: [
                            [
                                'account_id' => (int) $asset->dep_expense_account_id,
                                'debit' => $amount,
                                'credit' => 0,
                                'description' => 'Beban penyusutan '.$asset->name,
                            ],
                            [
                                'account_id' => (int) $asset->accum_dep_account_id,
                                'debit' => 0,
                                'credit' => $amount,
                                'description' => 'Akumulasi penyusutan '.$asset->name,
                            ],
                        ],
                    );
                }

                $count++;
            }
        });

        return back()->with('success', $count > 0
            ? "Penyusutan berhasil dijalankan untuk {$count} aset."
            : 'Tidak ada aset yang perlu disusutkan pada periode ini.');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = FixedAsset::query()
            ->where('company_id', $company->id)
            ->latest('purchase_date')
            ->get()
            ->toBase()
            ->map(fn (FixedAsset $a): array => [
                $a->number,
                $a->name,
                $a->purchase_date->format('d/m/Y'),
                $a->purchase_price,
                $a->book_value,
                $a->status->label(),
            ]);

        return $exportService->streamCsv(
            'aset-tetap.csv',
            ['Nomor', 'Nama Aset', 'Tanggal Pembelian', 'Harga Beli', 'Nilai Buku', 'Status'],
            $rows,
        );
    }

    public function update(Request $request, FixedAsset $fixedAsset): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($fixedAsset->company_id !== $company->id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'purchase_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', Rule::enum(FixedAssetStatus::class)],
            'residual_value' => ['nullable', 'numeric', 'min:0'],
        ]);

        $fixedAsset->update([
            'name' => $validated['name'],
            'purchase_date' => $validated['purchase_date'],
            'reference' => $validated['reference'] ?? null,
            'description' => $validated['description'] ?? null,
            'status' => FixedAssetStatus::from($validated['status']),
            'residual_value' => $validated['residual_value'] ?? $fixedAsset->residual_value,
        ]);

        return back()->with('success', 'Aset tetap berhasil diperbarui.');
    }

    public function destroy(
        FixedAsset $fixedAsset,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        abort_if($fixedAsset->company_id !== $company->id, 404);

        DB::transaction(function () use ($fixedAsset, $journalPostingService): void {
            foreach ($fixedAsset->depreciations as $dep) {
                $journalPostingService->reverse($dep);
            }
            $journalPostingService->reverse($fixedAsset);
            $fixedAsset->delete();
        });

        return back()->with('success', 'Aset tetap berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::enum(FixedAssetStatus::class)],
        ]);

        FixedAsset::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->update(['status' => $validated['status']]);

        return back()->with('success', 'Status aset tetap terpilih berhasil diperbarui.');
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
            $assets = FixedAsset::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->with('depreciations')
                ->get();

            foreach ($assets as $asset) {
                foreach ($asset->depreciations as $dep) {
                    $journalPostingService->reverse($dep);
                }
                $journalPostingService->reverse($asset);
                $asset->delete();
            }
        });

        return back()->with('success', 'Aset tetap terpilih berhasil dihapus (soft delete).');
    }
}
