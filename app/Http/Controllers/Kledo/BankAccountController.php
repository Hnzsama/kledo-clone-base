<?php

namespace App\Http\Controllers\Kledo;

use App\Http\Controllers\Controller;
use App\Models\ManualJournal;
use App\Services\AutoNumberService;
use App\Services\JournalPostingService;
use App\Support\BuildsBankAccountSummaries;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BankAccountController extends Controller
{
    use BuildsBankAccountSummaries;
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $banks = $this->buildBankAccountSummaries($company->id);

        return Inertia::render('kledo/banks/index', [
            'banks' => $banks,
        ]);
    }

    public function transfer(
        Request $request,
        AutoNumberService $autoNumberService,
        JournalPostingService $journalPostingService,
    ): RedirectResponse {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'from_account_id' => ['required', 'exists:accounts,id', 'different:to_account_id'],
            'to_account_id' => ['required', 'exists:accounts,id'],
            'transfer_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1'],
            'memo' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($company, $validated, $autoNumberService, $journalPostingService, $request): void {
            $number = $autoNumberService->generate($company->id, 'manual_journal');
            $amount = (float) $validated['amount'];

            $journal = ManualJournal::query()->create([
                'company_id' => $company->id,
                'number' => $number,
                'transaction_date' => $validated['transfer_date'],
                'reference' => $validated['memo'] ?? 'Transfer Kas & Bank',
                'total_debit' => $amount,
                'total_credit' => $amount,
                'created_by' => $request->user()?->id,
            ]);

            $lines = [
                [
                    'account_id' => (int) $validated['to_account_id'],
                    'debit' => $amount,
                    'credit' => 0,
                    'description' => $validated['memo'] ?? 'Transfer masuk',
                ],
                [
                    'account_id' => (int) $validated['from_account_id'],
                    'debit' => 0,
                    'credit' => $amount,
                    'description' => $validated['memo'] ?? 'Transfer keluar',
                ],
            ];

            foreach ($lines as $line) {
                $journal->items()->create($line);
            }

            $journalPostingService->post(
                $company->id,
                $journal,
                $validated['transfer_date'],
                $number,
                $validated['memo'] ?? 'Transfer Kas & Bank',
                $lines,
            );
        });

        return back()->with('success', 'Transfer Kas & Bank berhasil dicatat.');
    }
}
