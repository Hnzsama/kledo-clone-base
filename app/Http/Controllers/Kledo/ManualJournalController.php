<?php

namespace App\Http\Controllers\Kledo;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\JournalEntry;
use App\Models\ManualJournal;
use App\Models\Tag;
use App\Services\AutoNumberService;
use App\Services\JournalPostingService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ManualJournalController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $journals = ManualJournal::query()
            ->where('company_id', $company->id)
            ->latest('transaction_date')
            ->get()
            ->toBase()
            ->map(fn (ManualJournal $j): array => [
                'id' => $j->id,
                'number' => $j->number,
                'transaction_date' => $j->transaction_date->format('d/m/Y'),
                'transaction_date_raw' => $j->transaction_date->format('Y-m-d'),
                'reference' => $j->reference,
                'total_debit' => (float) $j->total_debit,
                'total_credit' => (float) $j->total_credit,
            ]);

        return Inertia::render('kledo/manual-journals/index', [
            'journals' => $journals,
        ]);
    }

    public function create(AutoNumberService $autoNumberService): Response
    {
        $company = $this->currentCompany();

        return Inertia::render('kledo/manual-journals/create', [
            'nextNumber' => $autoNumberService->preview($company->id, 'manual_journal'),
            'accounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id']),
            'tags' => Tag::query()->where('company_id', $company->id)->get(['id', 'name']),
        ]);
    }

    public function store(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'number' => ['nullable', 'string', 'max:50'],
            'reference' => ['nullable', 'string', 'max:255'],
            'tag_per_item' => ['boolean'],
            'items' => ['required', 'array', 'min:2'],
            'items.*.account_id' => ['required', 'exists:accounts,id'],
            'items.*.description' => ['nullable', 'string', 'max:255'],
            'items.*.debit' => ['required', 'numeric', 'min:0'],
            'items.*.credit' => ['required', 'numeric', 'min:0'],
            'items.*.tag_id' => ['nullable', 'exists:tags,id'],
        ]);

        /** @var array<int, array{account_id: int, description?: string|null, debit: float|int|string, credit: float|int|string, tag_id?: int|null}> $items */
        $items = $validated['items'];
        $totalDebit = 0.0;
        $totalCredit = 0.0;
        foreach ($items as $item) {
            $totalDebit += (float) $item['debit'];
            $totalCredit += (float) $item['credit'];
        }

        if (abs($totalDebit - $totalCredit) > 0.01) {
            return back()->withErrors([
                'items' => 'Total Debit dan Total Kredit harus seimbang.',
            ]);
        }

        DB::transaction(function () use ($company, $validated, $totalDebit, $totalCredit, $autoNumberService, $journalPostingService, $request): void {
            $number = ! empty($validated['number'])
                ? $validated['number']
                : $autoNumberService->generate($company->id, 'manual_journal');

            $journal = ManualJournal::query()->create([
                'company_id' => $company->id,
                'number' => $number,
                'transaction_date' => $validated['transaction_date'],
                'reference' => $validated['reference'] ?? null,
                'tag_per_item' => (bool) ($validated['tag_per_item'] ?? false),
                'total_debit' => $totalDebit,
                'total_credit' => $totalCredit,
                'created_by' => $request->user()?->id,
            ]);

            foreach ($validated['items'] as $item) {
                $journal->items()->create($item);
            }

            $journalPostingService->post(
                $company->id,
                $journal,
                $validated['transaction_date'],
                $number,
                $validated['reference'] ?? 'Jurnal Umum',
                $validated['items'],
            );
        });

        return to_route('kledo.manual-journals.index')
            ->with('success', 'Jurnal umum berhasil disimpan.');
    }

    public function update(Request $request, ManualJournal $manualJournal): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($manualJournal->company_id !== $company->id, 404);

        $validated = $request->validate([
            'transaction_date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($manualJournal, $validated): void {
            $manualJournal->update($validated);

            JournalEntry::query()
                ->where('source_type', $manualJournal->getMorphClass())
                ->where('source_id', $manualJournal->getKey())
                ->update([
                    'entry_date' => $validated['transaction_date'],
                    'memo' => $validated['reference'] ?? 'Jurnal Umum',
                ]);
        });

        return back()->with('success', 'Jurnal umum berhasil diperbarui.');
    }

    public function destroy(
        ManualJournal $manualJournal,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();
        abort_if($manualJournal->company_id !== $company->id, 404);

        DB::transaction(function () use ($manualJournal, $journalPostingService): void {
            $journalPostingService->reverse($manualJournal);
            $manualJournal->delete();
        });

        return back()->with('success', 'Jurnal umum berhasil dihapus (soft delete).');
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
            $journals = ManualJournal::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->get();

            foreach ($journals as $journal) {
                $journalPostingService->reverse($journal);
                $journal->delete();
            }
        });

        return back()->with('success', 'Jurnal umum terpilih berhasil dihapus (soft delete).');
    }
}
