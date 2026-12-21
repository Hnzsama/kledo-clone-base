<?php

namespace App\Support;

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\JournalEntryLine;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

trait BuildsBankAccountSummaries
{
    /**
     * Build Cash & Bank account summaries including a 6-month cumulative balance history.
     *
     * @return Collection<int, array{
     *     id: int,
     *     code: string,
     *     name_id: string,
     *     bank_balance: float,
     *     kledo_balance: float,
     *     history: array<int, array{label: string, balance: float}>
     * }>
     */
    protected function buildBankAccountSummaries(int $companyId): Collection
    {
        $accounts = Account::query()
            ->where('company_id', $companyId)
            ->where('category', AccountCategory::CashAndBank)
            ->withSum('journalLines as total_debit', 'debit')
            ->withSum('journalLines as total_credit', 'credit')
            ->orderBy('code')
            ->get();

        $accountIds = $accounts->pluck('id')->all();
        $now = CarbonImmutable::now();

        $monthBuckets = collect(range(5, 0))->map(function (int $offset) use ($now): array {
            $month = $now->subMonths($offset);

            return [
                'label' => $month->translatedFormat('M'),
                'end' => $month->endOfMonth()->toDateString(),
            ];
        })->values();

        $linesByAccount = $accountIds === []
            ? collect()
            : JournalEntryLine::query()
                ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
                ->whereIn('journal_entry_lines.account_id', $accountIds)
                ->select([
                    'journal_entry_lines.account_id',
                    'journal_entry_lines.debit',
                    'journal_entry_lines.credit',
                    'journal_entries.entry_date',
                ])
                ->get()
                ->groupBy('account_id');

        return $accounts->toBase()->map(function (Account $account) use ($monthBuckets, $linesByAccount): array {
            $debit = (float) ($account->getAttribute('total_debit') ?? 0);
            $credit = (float) ($account->getAttribute('total_credit') ?? 0);
            $opening = (float) $account->opening_balance;
            $kledoBalance = round($opening + ($debit - $credit), 2);
            $accountLines = $linesByAccount->get($account->id, collect());

            $history = $monthBuckets->map(function (array $bucket) use ($accountLines, $opening): array {
                $net = (float) $accountLines
                    ->filter(fn (JournalEntryLine $line): bool => (string) $line->getAttribute('entry_date') <= $bucket['end'])
                    ->sum(fn (JournalEntryLine $line): float => (float) $line->debit - (float) $line->credit);

                return [
                    'label' => $bucket['label'],
                    'balance' => round($opening + $net, 2),
                ];
            })->all();

            return [
                'id' => $account->id,
                'code' => $account->code,
                'name_id' => $account->name_id,
                'bank_balance' => (float) $account->bank_balance,
                'kledo_balance' => $kledoBalance,
                'history' => $history,
            ];
        });
    }
}
