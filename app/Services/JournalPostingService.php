<?php

namespace App\Services;

use App\Models\JournalEntry;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class JournalPostingService
{
    /**
     * @param  array<int, array{
     *     account_id: int,
     *     debit?: float|int|string,
     *     credit?: float|int|string,
     *     description?: string|null,
     *     tag_id?: int|null
     * }>  $lines
     */
    public function post(
        int $companyId,
        Model $source,
        CarbonInterface|string $entryDate,
        ?string $number,
        ?string $memo,
        array $lines,
    ): JournalEntry {
        if ($lines === []) {
            throw new InvalidArgumentException('Journal entry must have at least one line.');
        }

        $totalDebit = 0.0;
        $totalCredit = 0.0;

        foreach ($lines as $line) {
            $debit = round((float) ($line['debit'] ?? 0), 2);
            $credit = round((float) ($line['credit'] ?? 0), 2);

            if ($debit < 0 || $credit < 0) {
                throw new InvalidArgumentException('Debit and credit amounts cannot be negative.');
            }

            $totalDebit += $debit;
            $totalCredit += $credit;
        }

        if (abs($totalDebit - $totalCredit) > 0.01) {
            throw new InvalidArgumentException(
                "Journal entry is unbalanced: debit ({$totalDebit}) != credit ({$totalCredit}).",
            );
        }

        return DB::transaction(function () use ($companyId, $source, $entryDate, $number, $memo, $lines): JournalEntry {
            $this->reverse($source);

            $entry = JournalEntry::query()->create([
                'company_id' => $companyId,
                'source_type' => $source->getMorphClass(),
                'source_id' => $source->getKey(),
                'entry_date' => $entryDate,
                'number' => $number,
                'memo' => $memo,
            ]);

            foreach ($lines as $line) {
                $debit = round((float) ($line['debit'] ?? 0), 2);
                $credit = round((float) ($line['credit'] ?? 0), 2);

                if ($debit === 0.0 && $credit === 0.0) {
                    continue;
                }

                $entry->lines()->create([
                    'account_id' => $line['account_id'],
                    'description' => $line['description'] ?? null,
                    'debit' => $debit,
                    'credit' => $credit,
                    'tag_id' => $line['tag_id'] ?? null,
                ]);
            }

            return $entry->load('lines');
        });
    }

    public function reverse(Model $source): void
    {
        JournalEntry::query()
            ->where('source_type', $source->getMorphClass())
            ->where('source_id', $source->getKey())
            ->delete();
    }
}
