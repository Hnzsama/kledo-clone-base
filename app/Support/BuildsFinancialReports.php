<?php

namespace App\Support;

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\AuditLog;
use App\Models\Company;
use App\Models\Expense;
use App\Models\ExpenseItem;
use App\Models\FixedAsset;
use App\Models\FixedAssetDepreciation;
use App\Models\JournalEntryLine;
use App\Models\PosOrder;
use App\Models\Product;
use App\Models\PurchaseInvoice;
use App\Models\SalesInvoice;
use App\Models\StockMovement;
use App\Models\TransactionItem;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Builds structured tables, summaries, and footers for all Kledo financial
 * and operational reports.
 */
class BuildsFinancialReports
{
    /**
     * Build a report dataset for the given slug and date window.
     *
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    public function build(Company $company, string $slug, string $dateFrom, string $dateTo): array
    {
        return match ($slug) {
            'neraca' => $this->buildNeraca($company, $dateTo),
            'laba-rugi' => $this->buildLabaRugi($company, $dateFrom, $dateTo),
            'arus-kas' => $this->buildArusKas($company, $dateFrom, $dateTo),
            'perubahan-modal' => $this->buildPerubahanModal($company, $dateFrom, $dateTo),
            'jurnal' => $this->buildJurnal($company, $dateFrom, $dateTo),
            'buku-besar' => $this->buildBukuBesar($company, $dateFrom, $dateTo),
            'neraca-saldo' => $this->buildNeracaSaldo($company, $dateFrom, $dateTo),
            'penjualan-per-pelanggan' => $this->buildPenjualanPerPelanggan($company, $dateFrom, $dateTo),
            'penjualan-per-produk' => $this->buildPenjualanPerProduk($company, $dateFrom, $dateTo),
            'umur-piutang' => $this->buildUmurPiutang($company, $dateTo),
            'pembelian-per-vendor' => $this->buildPembelianPerVendor($company, $dateFrom, $dateTo),
            'umur-hutang' => $this->buildUmurHutang($company, $dateTo),
            'biaya-per-kategori' => $this->buildBiayaPerKategori($company, $dateFrom, $dateTo),
            'pajak-penjualan' => $this->buildPajakPenjualan($company, $dateFrom, $dateTo),
            'ringkasan-inventori' => $this->buildRingkasanInventori($company),
            'pergerakan-stok' => $this->buildPergerakanStok($company, $dateFrom, $dateTo),
            'daftar-aset-tetap' => $this->buildDaftarAsetTetap($company),
            'penyusutan-aset' => $this->buildPenyusutanAset($company, $dateFrom, $dateTo),
            'realisasi-anggaran' => $this->buildRealisasiAnggaran($company, $dateFrom, $dateTo),
            'rekap-pos' => $this->buildRekapPos($company, $dateFrom, $dateTo),
            'ringkasan-eksekutif' => $this->buildRingkasanEksekutif($company, $dateFrom, $dateTo),
            'aktivitas-log' => $this->buildAktivitasLog($company, $dateFrom, $dateTo),
            default => [
                'title' => str($slug)->replace('-', ' ')->title()->toString(),
                'description' => 'Laporan transaksi dan keuangan.',
                'columns' => ['Keterangan', 'Nilai'],
                'rows' => [],
                'footer' => [],
                'numericColumns' => [],
                'summary' => [],
            ],
        };
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildNeraca(Company $company, string $dateTo): array
    {
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get();

        $movements = $this->accountMovements($company->id, null, $dateTo);

        $assetCategories = [
            AccountCategory::CashAndBank,
            AccountCategory::AccountsReceivable,
            AccountCategory::Inventory,
            AccountCategory::OtherCurrentAsset,
            AccountCategory::FixedAsset,
            AccountCategory::DepreciationAndAmortization,
            AccountCategory::OtherAsset,
        ];
        $liabilityCategories = [
            AccountCategory::AccountsPayable,
            AccountCategory::OtherCurrentLiability,
            AccountCategory::LongTermLiability,
        ];

        $rows = [];
        $totalAsset = 0.0;
        $totalLiability = 0.0;
        $totalEquity = 0.0;
        $netIncome = 0.0;

        foreach ($accounts as $account) {
            $mov = $movements[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $balance = $this->signedBalance($account, $mov['debit'], $mov['credit'], true);

            if (in_array($account->category, $assetCategories, true)) {
                $displayBalance = $account->category === AccountCategory::DepreciationAndAmortization
                    ? -$balance
                    : $balance;
                $totalAsset += $displayBalance;
                $rows[] = ['Aset', $account->code, $account->name_id, $account->category->label(), $this->formatRp($displayBalance)];
            } elseif (in_array($account->category, $liabilityCategories, true)) {
                $totalLiability += $balance;
                $rows[] = ['Kewajiban', $account->code, $account->name_id, $account->category->label(), $this->formatRp($balance)];
            } elseif ($account->category === AccountCategory::Equity) {
                $totalEquity += $balance;
                $rows[] = ['Ekuitas', $account->code, $account->name_id, $account->category->label(), $this->formatRp($balance)];
            } elseif ($this->isRevenueCategory($account->category)) {
                $netIncome += $balance;
            } elseif ($this->isExpenseCategory($account->category)) {
                $netIncome -= $balance;
            }
        }

        $totalEquity += $netIncome;
        $rows[] = ['Ekuitas', '3-99999', 'Laba / (Rugi) Periode Berjalan', 'Ekuitas', $this->formatRp($netIncome)];

        return [
            'title' => 'Neraca',
            'description' => 'Posisi aset, kewajiban, dan ekuitas perusahaan hingga '.$dateTo.'.',
            'columns' => ['Kelompok', 'Kode', 'Nama Akun', 'Kategori', 'Saldo'],
            'rows' => $rows,
            'footer' => ['Total Kewajiban + Ekuitas', '', '', '', $this->formatRp($totalLiability + $totalEquity)],
            'numericColumns' => [4],
            'summary' => [
                ['label' => 'Total Aset', 'value' => $this->formatRp($totalAsset), 'tone' => 'positive'],
                ['label' => 'Total Kewajiban', 'value' => $this->formatRp($totalLiability), 'tone' => 'negative'],
                ['label' => 'Total Ekuitas', 'value' => $this->formatRp($totalEquity), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildLabaRugi(Company $company, string $dateFrom, string $dateTo): array
    {
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get();

        $movements = $this->accountMovements($company->id, $dateFrom, $dateTo);

        $rows = [];
        $totalRevenue = 0.0;
        $totalExpense = 0.0;

        foreach ($accounts as $account) {
            if (! $this->isRevenueCategory($account->category) && ! $this->isExpenseCategory($account->category)) {
                continue;
            }

            $mov = $movements[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $amount = $this->signedBalance($account, $mov['debit'], $mov['credit'], false);

            if ($this->isRevenueCategory($account->category)) {
                $totalRevenue += $amount;
                $group = 'Pendapatan';
            } else {
                $totalExpense += $amount;
                $group = $account->category === AccountCategory::CostOfGoodsSold ? 'HPP' : 'Beban';
            }

            $rows[] = [$group, $account->code, $account->name_id, $account->category->label(), $this->formatRp($amount)];
        }

        $netProfit = $totalRevenue - $totalExpense;

        return [
            'title' => 'Laba Rugi',
            'description' => 'Ringkasan pendapatan, harga pokok penjualan, dan beban operasional.',
            'columns' => ['Kelompok', 'Kode', 'Nama Akun', 'Kategori', 'Jumlah'],
            'rows' => $rows,
            'footer' => ['Laba / (Rugi) Bersih', '', '', '', $this->formatRp($netProfit)],
            'numericColumns' => [4],
            'summary' => [
                ['label' => 'Total Pendapatan', 'value' => $this->formatRp($totalRevenue), 'tone' => 'positive'],
                ['label' => 'Total HPP & Beban', 'value' => $this->formatRp($totalExpense), 'tone' => 'negative'],
                ['label' => 'Laba / (Rugi) Bersih', 'value' => $this->formatRp($netProfit), 'tone' => $netProfit >= 0 ? 'positive' : 'negative'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildArusKas(Company $company, string $dateFrom, string $dateTo): array
    {
        $cashAccounts = Account::query()
            ->where('company_id', $company->id)
            ->where('category', AccountCategory::CashAndBank)
            ->get();

        $cashAccountIds = $cashAccounts->pluck('id')->all();
        $priorMovements = $this->accountMovementsBefore($company->id, $dateFrom);

        $openingCash = $cashAccounts->sum(function (Account $a) use ($priorMovements): float {
            $mov = $priorMovements[$a->id] ?? ['debit' => 0.0, 'credit' => 0.0];

            return (float) $a->opening_balance + ($mov['debit'] - $mov['credit']);
        });

        $lines = JournalEntryLine::query()
            ->select('journal_entry_lines.*')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->where('journal_entries.company_id', $company->id)
            ->whereIn('journal_entry_lines.account_id', $cashAccountIds ?: [-1])
            ->whereDate('journal_entries.entry_date', '>=', $dateFrom)
            ->whereDate('journal_entries.entry_date', '<=', $dateTo)
            ->with(['journalEntry', 'account'])
            ->orderBy('journal_entries.entry_date')
            ->orderBy('journal_entry_lines.id')
            ->get();

        $runningBalance = $openingCash;
        $totalIn = 0.0;
        $totalOut = 0.0;
        $rows = [];

        foreach ($lines as $line) {
            $in = (float) $line->debit;
            $out = (float) $line->credit;
            $runningBalance += ($in - $out);
            $totalIn += $in;
            $totalOut += $out;

            $entry = $line->journalEntry;
            $sourceType = (string) ($entry->source_type ?? '');
            $memo = strtolower((string) ($entry->memo ?? ''));

            $activity = 'Operasi';
            if (str_contains($sourceType, 'FixedAsset')) {
                $activity = 'Investasi';
            } elseif (str_contains($memo, 'modal') || str_contains($memo, 'ekuitas') || str_contains($memo, 'prive')) {
                $activity = 'Pendanaan';
            }

            $rows[] = [
                $entry->entry_date->format('d/m/Y'),
                $entry->number,
                $line->account->name_id ?? '-',
                $activity,
                $line->description ?: ($entry->memo ?? '-'),
                $this->formatRp($in),
                $this->formatRp($out),
                $this->formatRp($runningBalance),
            ];
        }

        return [
            'title' => 'Arus Kas',
            'description' => 'Aliran kas masuk dan keluar pada seluruh akun Kas & Bank.',
            'columns' => ['Tanggal', 'Nomor Jurnal', 'Akun Kas & Bank', 'Aktivitas', 'Keterangan', 'Kas Masuk', 'Kas Keluar', 'Saldo'],
            'rows' => $rows,
            'footer' => ['Total Periode', '', '', '', '', $this->formatRp($totalIn), $this->formatRp($totalOut), $this->formatRp($runningBalance)],
            'numericColumns' => [5, 6, 7],
            'summary' => [
                ['label' => 'Saldo Awal Kas', 'value' => $this->formatRp($openingCash), 'tone' => 'default'],
                ['label' => 'Total Kas Masuk', 'value' => $this->formatRp($totalIn), 'tone' => 'positive'],
                ['label' => 'Total Kas Keluar', 'value' => $this->formatRp($totalOut), 'tone' => 'negative'],
                ['label' => 'Saldo Akhir Kas', 'value' => $this->formatRp($runningBalance), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPerubahanModal(Company $company, string $dateFrom, string $dateTo): array
    {
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get();

        $beforeMov = $this->accountMovementsBefore($company->id, $dateFrom);
        $periodMov = $this->accountMovements($company->id, $dateFrom, $dateTo);

        $rows = [];
        $sumOpening = 0.0;
        $sumAdd = 0.0;
        $sumSub = 0.0;
        $sumClosing = 0.0;
        $periodNetIncome = 0.0;
        $priorNetIncome = 0.0;

        foreach ($accounts as $account) {
            $b = $beforeMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $p = $periodMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];

            if ($account->category === AccountCategory::Equity) {
                $opening = $this->signedBalance($account, $b['debit'], $b['credit'], true);
                $addition = $p['credit'];
                $reduction = $p['debit'];
                $closing = $opening + $addition - $reduction;

                $sumOpening += $opening;
                $sumAdd += $addition;
                $sumSub += $reduction;
                $sumClosing += $closing;

                $rows[] = [
                    $account->code,
                    $account->name_id,
                    $this->formatRp($opening),
                    $this->formatRp($addition),
                    $this->formatRp($reduction),
                    $this->formatRp($closing),
                ];
            } elseif ($this->isRevenueCategory($account->category)) {
                $priorNetIncome += $this->signedBalance($account, $b['debit'], $b['credit'], true);
                $periodNetIncome += $this->signedBalance($account, $p['debit'], $p['credit'], false);
            } elseif ($this->isExpenseCategory($account->category)) {
                $priorNetIncome -= $this->signedBalance($account, $b['debit'], $b['credit'], true);
                $periodNetIncome -= $this->signedBalance($account, $p['debit'], $p['credit'], false);
            }
        }

        $incomeAdd = max(0.0, $periodNetIncome);
        $incomeSub = max(0.0, -$periodNetIncome);
        $incomeClosing = $priorNetIncome + $periodNetIncome;

        $sumOpening += $priorNetIncome;
        $sumAdd += $incomeAdd;
        $sumSub += $incomeSub;
        $sumClosing += $incomeClosing;

        $rows[] = [
            '3-99999',
            'Laba / (Rugi) Periode Berjalan',
            $this->formatRp($priorNetIncome),
            $this->formatRp($incomeAdd),
            $this->formatRp($incomeSub),
            $this->formatRp($incomeClosing),
        ];

        return [
            'title' => 'Perubahan Modal',
            'description' => 'Pergerakan akun ekuitas dan akumulasi laba rugi periode ini.',
            'columns' => ['Kode', 'Komponen Ekuitas', 'Saldo Awal', 'Penambahan', 'Pengurangan', 'Saldo Akhir'],
            'rows' => $rows,
            'footer' => ['Total Ekuitas', '', $this->formatRp($sumOpening), $this->formatRp($sumAdd), $this->formatRp($sumSub), $this->formatRp($sumClosing)],
            'numericColumns' => [2, 3, 4, 5],
            'summary' => [
                ['label' => 'Modal Awal', 'value' => $this->formatRp($sumOpening), 'tone' => 'default'],
                ['label' => 'Laba / (Rugi) Periode', 'value' => $this->formatRp($periodNetIncome), 'tone' => $periodNetIncome >= 0 ? 'positive' : 'negative'],
                ['label' => 'Modal Akhir', 'value' => $this->formatRp($sumClosing), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildJurnal(Company $company, string $dateFrom, string $dateTo): array
    {
        $lines = JournalEntryLine::query()
            ->select('journal_entry_lines.*')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->where('journal_entries.company_id', $company->id)
            ->whereDate('journal_entries.entry_date', '>=', $dateFrom)
            ->whereDate('journal_entries.entry_date', '<=', $dateTo)
            ->with(['journalEntry', 'account'])
            ->orderByDesc('journal_entries.entry_date')
            ->orderByDesc('journal_entries.id')
            ->orderBy('journal_entry_lines.id')
            ->get();

        $totalDebit = 0.0;
        $totalCredit = 0.0;
        $entryIds = [];
        $rows = [];

        foreach ($lines as $line) {
            $debit = (float) $line->debit;
            $credit = (float) $line->credit;
            $totalDebit += $debit;
            $totalCredit += $credit;
            if ($line->journal_entry_id) {
                $entryIds[$line->journal_entry_id] = true;
            }

            $entry = $line->journalEntry;
            $accountLabel = "{$line->account->code} - {$line->account->name_id}";

            $rows[] = [
                $entry->entry_date->format('d/m/Y'),
                $entry->number,
                $accountLabel,
                $line->description ?: ($entry->memo ?? '-'),
                $this->formatRp($debit),
                $this->formatRp($credit),
            ];
        }

        return [
            'title' => 'Jurnal',
            'description' => 'Rincian debit dan kredit seluruh entri jurnal transaksi.',
            'columns' => ['Tanggal', 'Nomor Jurnal', 'Akun', 'Keterangan', 'Debit', 'Kredit'],
            'rows' => $rows,
            'footer' => ['Total', '', '', '', $this->formatRp($totalDebit), $this->formatRp($totalCredit)],
            'numericColumns' => [4, 5],
            'summary' => [
                ['label' => 'Jumlah Jurnal', 'value' => number_format(count($entryIds), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Baris', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Debit', 'value' => $this->formatRp($totalDebit), 'tone' => 'positive'],
                ['label' => 'Total Kredit', 'value' => $this->formatRp($totalCredit), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildBukuBesar(Company $company, string $dateFrom, string $dateTo): array
    {
        $priorMov = $this->accountMovementsBefore($company->id, $dateFrom);

        $lines = JournalEntryLine::query()
            ->select('journal_entry_lines.*')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('accounts', 'accounts.id', '=', 'journal_entry_lines.account_id')
            ->where('journal_entries.company_id', $company->id)
            ->whereDate('journal_entries.entry_date', '>=', $dateFrom)
            ->whereDate('journal_entries.entry_date', '<=', $dateTo)
            ->with(['journalEntry', 'account'])
            ->orderBy('accounts.code')
            ->orderBy('journal_entries.entry_date')
            ->orderBy('journal_entry_lines.id')
            ->get();

        /** @var array<int, float> $runningByAccount */
        $runningByAccount = [];
        $totalDebit = 0.0;
        $totalCredit = 0.0;
        $rows = [];

        foreach ($lines as $line) {
            $account = $line->account;
            $accountId = (int) $line->account_id;
            if (! array_key_exists($accountId, $runningByAccount)) {
                $b = $priorMov[$accountId] ?? ['debit' => 0.0, 'credit' => 0.0];
                $runningByAccount[$accountId] = $this->signedBalance($account, $b['debit'], $b['credit'], true);
            }

            $debit = (float) $line->debit;
            $credit = (float) $line->credit;
            $delta = $account->category->normalBalance() === 'debit'
                ? ($debit - $credit)
                : ($credit - $debit);
            $runningByAccount[$accountId] += $delta;

            $totalDebit += $debit;
            $totalCredit += $credit;

            $entry = $line->journalEntry;

            $rows[] = [
                $account->code,
                $account->name_id,
                $entry->entry_date->format('d/m/Y'),
                $entry->number,
                $line->description ?: ($entry->memo ?? '-'),
                $this->formatRp($debit),
                $this->formatRp($credit),
                $this->formatRp($runningByAccount[$accountId]),
            ];
        }

        return [
            'title' => 'Buku Besar',
            'description' => 'Mutasi debit, kredit, dan saldo berjalan per akun CoA.',
            'columns' => ['Kode Akun', 'Nama Akun', 'Tanggal', 'Nomor Jurnal', 'Keterangan', 'Debit', 'Kredit', 'Saldo'],
            'rows' => $rows,
            'footer' => ['Total Mutasi', '', '', '', '', $this->formatRp($totalDebit), $this->formatRp($totalCredit), ''],
            'numericColumns' => [5, 6, 7],
            'summary' => [
                ['label' => 'Akun Bermutasi', 'value' => number_format(count($runningByAccount), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Transaksi', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Debit', 'value' => $this->formatRp($totalDebit), 'tone' => 'positive'],
                ['label' => 'Total Kredit', 'value' => $this->formatRp($totalCredit), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildNeracaSaldo(Company $company, string $dateFrom, string $dateTo): array
    {
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get();

        $beforeMov = $this->accountMovementsBefore($company->id, $dateFrom);
        $periodMov = $this->accountMovements($company->id, $dateFrom, $dateTo);

        $rows = [];
        $sumDebit = 0.0;
        $sumCredit = 0.0;

        foreach ($accounts as $account) {
            $b = $beforeMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $p = $periodMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];

            $opening = $this->signedBalance($account, $b['debit'], $b['credit'], true);
            $closing = $this->signedBalance($account, $b['debit'] + $p['debit'], $b['credit'] + $p['credit'], true);

            $sumDebit += $p['debit'];
            $sumCredit += $p['credit'];

            $rows[] = [
                $account->code,
                $account->name_id,
                $account->category->label(),
                $this->formatRp($opening),
                $this->formatRp($p['debit']),
                $this->formatRp($p['credit']),
                $this->formatRp($closing),
            ];
        }

        return [
            'title' => 'Neraca Saldo',
            'description' => 'Saldo awal, mutasi periode, dan saldo akhir seluruh akun CoA.',
            'columns' => ['Kode', 'Nama Akun', 'Kategori', 'Saldo Awal', 'Mutasi Debit', 'Mutasi Kredit', 'Saldo Akhir'],
            'rows' => $rows,
            'footer' => ['Total Mutasi Periode', '', '', '', $this->formatRp($sumDebit), $this->formatRp($sumCredit), ''],
            'numericColumns' => [3, 4, 5, 6],
            'summary' => [
                ['label' => 'Total Akun CoA', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Mutasi Debit', 'value' => $this->formatRp($sumDebit), 'tone' => 'positive'],
                ['label' => 'Total Mutasi Kredit', 'value' => $this->formatRp($sumCredit), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPenjualanPerPelanggan(Company $company, string $dateFrom, string $dateTo): array
    {
        $invoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with('contact')
            ->get();

        /** @var Collection<int|string, array{name: string, count: int, subtotal: float, total: float, remaining: float}> $grouped */
        $grouped = collect();
        foreach ($invoices as $inv) {
            $key = $inv->contact_id ?? 0;
            $curr = $grouped->get($key, [
                'name' => $inv->contact->name ?? 'Pelanggan Umum',
                'count' => 0,
                'subtotal' => 0.0,
                'total' => 0.0,
                'remaining' => 0.0,
            ]);
            $curr['count']++;
            $curr['subtotal'] += (float) $inv->subtotal;
            $curr['total'] += (float) $inv->total;
            $curr['remaining'] += (float) $inv->remaining_amount;
            $grouped->put($key, $curr);
        }

        $sorted = $grouped->sortByDesc('total')->values();
        $rows = [];
        $sumCount = 0;
        $sumSub = 0.0;
        $sumTotal = 0.0;
        $sumPaid = 0.0;
        $sumRem = 0.0;

        foreach ($sorted as $item) {
            $paid = max(0.0, $item['total'] - $item['remaining']);
            $sumCount += $item['count'];
            $sumSub += $item['subtotal'];
            $sumTotal += $item['total'];
            $sumPaid += $paid;
            $sumRem += $item['remaining'];

            $rows[] = [
                $item['name'],
                (string) $item['count'],
                $this->formatRp($item['subtotal']),
                $this->formatRp($item['total']),
                $this->formatRp($paid),
                $this->formatRp($item['remaining']),
            ];
        }

        return [
            'title' => 'Penjualan per Pelanggan',
            'description' => 'Rekap tagihan penjualan berdasarkan pelanggan.',
            'columns' => ['Pelanggan', 'Jml Tagihan', 'Subtotal', 'Total Penjualan', 'Sudah Dibayar', 'Sisa Piutang'],
            'rows' => $rows,
            'footer' => ['Total', (string) $sumCount, $this->formatRp($sumSub), $this->formatRp($sumTotal), $this->formatRp($sumPaid), $this->formatRp($sumRem)],
            'numericColumns' => [1, 2, 3, 4, 5],
            'summary' => [
                ['label' => 'Total Pelanggan', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Penjualan', 'value' => $this->formatRp($sumTotal), 'tone' => 'positive'],
                ['label' => 'Sudah Dibayar', 'value' => $this->formatRp($sumPaid), 'tone' => 'positive'],
                ['label' => 'Sisa Piutang', 'value' => $this->formatRp($sumRem), 'tone' => $sumRem > 0 ? 'negative' : 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPenjualanPerProduk(Company $company, string $dateFrom, string $dateTo): array
    {
        $invoiceIds = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->pluck('id')
            ->all();

        $items = TransactionItem::query()
            ->where('document_type', SalesInvoice::class)
            ->whereIn('document_id', $invoiceIds ?: [-1])
            ->with(['product.category'])
            ->get();

        /** @var Collection<int|string, array{sku: string, name: string, category: string, qty: float, discount: float, tax: float, total: float}> $grouped */
        $grouped = collect();
        foreach ($items as $item) {
            $key = $item->product_id ?? $item->description;
            $hasProduct = $item->product_id !== null;
            $curr = $grouped->get($key, [
                'sku' => $hasProduct ? ($item->product->sku ?? '-') : '-',
                'name' => $hasProduct ? $item->product->name : $item->description,
                'category' => ($hasProduct && $item->product->category_id !== null)
                    ? $item->product->category->name
                    : 'Umum',
                'qty' => 0.0,
                'discount' => 0.0,
                'tax' => 0.0,
                'total' => 0.0,
            ]);
            $curr['qty'] += (float) $item->qty;
            $curr['discount'] += (float) $item->discount_amount;
            $curr['tax'] += (float) $item->tax_amount;
            $curr['total'] += (float) $item->total;
            $grouped->put($key, $curr);
        }

        $sorted = $grouped->sortByDesc('total')->values();
        $rows = [];
        $sumQty = 0.0;
        $sumDisc = 0.0;
        $sumTax = 0.0;
        $sumTotal = 0.0;

        foreach ($sorted as $row) {
            $sumQty += $row['qty'];
            $sumDisc += $row['discount'];
            $sumTax += $row['tax'];
            $sumTotal += $row['total'];

            $rows[] = [
                $row['sku'],
                $row['name'],
                $row['category'],
                $this->formatQty($row['qty']),
                $this->formatRp($row['discount']),
                $this->formatRp($row['tax']),
                $this->formatRp($row['total']),
            ];
        }

        return [
            'title' => 'Penjualan per Produk',
            'description' => 'Performa penjualan, kuantitas, dan kontribusi tiap SKU.',
            'columns' => ['SKU', 'Nama Produk', 'Kategori', 'Qty Terjual', 'Diskon', 'Pajak', 'Total Penjualan'],
            'rows' => $rows,
            'footer' => ['Total', '', '', $this->formatQty($sumQty), $this->formatRp($sumDisc), $this->formatRp($sumTax), $this->formatRp($sumTotal)],
            'numericColumns' => [3, 4, 5, 6],
            'summary' => [
                ['label' => 'SKU Terjual', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Qty', 'value' => $this->formatQty($sumQty), 'tone' => 'default'],
                ['label' => 'Total Penjualan', 'value' => $this->formatRp($sumTotal), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildUmurPiutang(Company $company, string $dateTo): array
    {
        $asOf = Carbon::parse($dateTo)->min(now());
        $invoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with('contact')
            ->orderBy('due_date')
            ->get();

        return $this->formatAgingReport(
            title: 'Umur Piutang',
            description: 'Analisis piutang pelanggan yang belum dilunasi berdasarkan tanggal jatuh tempo.',
            partyColumn: 'Pelanggan',
            emptySummaryLabel: 'Total Piutang',
            invoices: $invoices,
            asOf: $asOf,
        );
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPembelianPerVendor(Company $company, string $dateFrom, string $dateTo): array
    {
        $invoices = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with('contact')
            ->get();

        /** @var Collection<int|string, array{name: string, count: int, subtotal: float, total: float, remaining: float}> $grouped */
        $grouped = collect();
        foreach ($invoices as $inv) {
            $key = $inv->contact_id ?? 0;
            $curr = $grouped->get($key, [
                'name' => $inv->contact->name ?? 'Vendor Umum',
                'count' => 0,
                'subtotal' => 0.0,
                'total' => 0.0,
                'remaining' => 0.0,
            ]);
            $curr['count']++;
            $curr['subtotal'] += (float) $inv->subtotal;
            $curr['total'] += (float) $inv->total;
            $curr['remaining'] += (float) $inv->remaining_amount;
            $grouped->put($key, $curr);
        }

        $sorted = $grouped->sortByDesc('total')->values();
        $rows = [];
        $sumCount = 0;
        $sumSub = 0.0;
        $sumTotal = 0.0;
        $sumPaid = 0.0;
        $sumRem = 0.0;

        foreach ($sorted as $item) {
            $paid = max(0.0, $item['total'] - $item['remaining']);
            $sumCount += $item['count'];
            $sumSub += $item['subtotal'];
            $sumTotal += $item['total'];
            $sumPaid += $paid;
            $sumRem += $item['remaining'];

            $rows[] = [
                $item['name'],
                (string) $item['count'],
                $this->formatRp($item['subtotal']),
                $this->formatRp($item['total']),
                $this->formatRp($paid),
                $this->formatRp($item['remaining']),
            ];
        }

        return [
            'title' => 'Pembelian per Vendor',
            'description' => 'Rekap tagihan pembelian berdasarkan pemasok / vendor.',
            'columns' => ['Vendor', 'Jml Tagihan', 'Subtotal', 'Total Pembelian', 'Sudah Dibayar', 'Sisa Hutang'],
            'rows' => $rows,
            'footer' => ['Total', (string) $sumCount, $this->formatRp($sumSub), $this->formatRp($sumTotal), $this->formatRp($sumPaid), $this->formatRp($sumRem)],
            'numericColumns' => [1, 2, 3, 4, 5],
            'summary' => [
                ['label' => 'Total Vendor', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Pembelian', 'value' => $this->formatRp($sumTotal), 'tone' => 'default'],
                ['label' => 'Sudah Dibayar', 'value' => $this->formatRp($sumPaid), 'tone' => 'positive'],
                ['label' => 'Sisa Hutang', 'value' => $this->formatRp($sumRem), 'tone' => $sumRem > 0 ? 'negative' : 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildUmurHutang(Company $company, string $dateTo): array
    {
        $asOf = Carbon::parse($dateTo)->min(now());
        $invoices = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with('contact')
            ->orderBy('due_date')
            ->get();

        return $this->formatAgingReport(
            title: 'Umur Hutang',
            description: 'Analisis hutang usaha kepada vendor berdasarkan tanggal jatuh tempo.',
            partyColumn: 'Vendor',
            emptySummaryLabel: 'Total Hutang',
            invoices: $invoices,
            asOf: $asOf,
        );
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildBiayaPerKategori(Company $company, string $dateFrom, string $dateTo): array
    {
        $expenseIds = Expense::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->pluck('id')
            ->all();

        $items = ExpenseItem::query()
            ->whereIn('expense_id', $expenseIds ?: [-1])
            ->with('account')
            ->get();

        /** @var Collection<int|string, array{code: string, name: string, count: int, subtotal: float, tax: float, total: float}> $grouped */
        $grouped = collect();
        foreach ($items as $item) {
            $key = $item->account_id;
            $curr = $grouped->get($key, [
                'code' => $item->account->code ?? '-',
                'name' => $item->account->name_id ?? $item->description,
                'count' => 0,
                'subtotal' => 0.0,
                'tax' => 0.0,
                'total' => 0.0,
            ]);
            $curr['count']++;
            $curr['subtotal'] += (float) $item->amount;
            $curr['tax'] += (float) $item->tax_amount;
            $curr['total'] += (float) $item->amount + (float) $item->tax_amount;
            $grouped->put($key, $curr);
        }

        $sorted = $grouped->sortByDesc('total')->values();
        $rows = [];
        $sumCount = 0;
        $sumSub = 0.0;
        $sumTax = 0.0;
        $sumTotal = 0.0;

        foreach ($sorted as $row) {
            $sumCount += $row['count'];
            $sumSub += $row['subtotal'];
            $sumTax += $row['tax'];
            $sumTotal += $row['total'];

            $rows[] = [
                $row['code'],
                $row['name'],
                (string) $row['count'],
                $this->formatRp($row['subtotal']),
                $this->formatRp($row['tax']),
                $this->formatRp($row['total']),
            ];
        }

        return [
            'title' => 'Biaya per Kategori',
            'description' => 'Ringkasan pengeluaran operasional berdasarkan akun biaya.',
            'columns' => ['Kode Akun', 'Kategori Biaya', 'Jml Item', 'Subtotal', 'Pajak', 'Total Biaya'],
            'rows' => $rows,
            'footer' => ['Total', '', (string) $sumCount, $this->formatRp($sumSub), $this->formatRp($sumTax), $this->formatRp($sumTotal)],
            'numericColumns' => [2, 3, 4, 5],
            'summary' => [
                ['label' => 'Kategori Biaya', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Item Biaya', 'value' => number_format($sumCount, 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Pengeluaran', 'value' => $this->formatRp($sumTotal), 'tone' => 'negative'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPajakPenjualan(Company $company, string $dateFrom, string $dateTo): array
    {
        $entries = [];

        $salesInvoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with(['contact', 'items'])
            ->get();

        foreach ($salesInvoices as $inv) {
            $tax = (float) $inv->items->sum(fn ($i): float => (float) $i->tax_amount);
            if ($tax <= 0) {
                continue;
            }
            $entries[] = [
                'sort' => $inv->transaction_date->format('Y-m-d'),
                'date' => $inv->transaction_date->format('d/m/Y'),
                'type' => 'PPN Keluaran (Penjualan)',
                'number' => $inv->number,
                'contact' => $inv->contact->name ?? 'Pelanggan',
                'dpp' => (float) $inv->subtotal,
                'tax' => $tax,
                'isOutput' => true,
            ];
        }

        $posOrders = PosOrder::query()
            ->where('company_id', $company->id)
            ->where('status', '!=', 'void')
            ->where('tax_amount', '>', 0)
            ->whereDate('order_date', '>=', $dateFrom)
            ->whereDate('order_date', '<=', $dateTo)
            ->with('contact')
            ->get();

        foreach ($posOrders as $order) {
            $entries[] = [
                'sort' => $order->order_date->format('Y-m-d'),
                'date' => $order->order_date->format('d/m/Y'),
                'type' => 'PPN Keluaran (POS)',
                'number' => $order->number,
                'contact' => $order->contact->name ?? 'Pelanggan POS',
                'dpp' => (float) $order->subtotal,
                'tax' => (float) $order->tax_amount,
                'isOutput' => true,
            ];
        }

        $purchaseInvoices = PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with(['contact', 'items'])
            ->get();

        foreach ($purchaseInvoices as $bill) {
            $tax = (float) $bill->items->sum(fn ($i): float => (float) $i->tax_amount);
            if ($tax <= 0) {
                continue;
            }
            $entries[] = [
                'sort' => $bill->transaction_date->format('Y-m-d'),
                'date' => $bill->transaction_date->format('d/m/Y'),
                'type' => 'PPN Masukan (Pembelian)',
                'number' => $bill->number,
                'contact' => $bill->contact->name ?? 'Vendor',
                'dpp' => (float) $bill->subtotal,
                'tax' => $tax,
                'isOutput' => false,
            ];
        }

        $expenses = Expense::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->with(['contact', 'items'])
            ->get();

        foreach ($expenses as $expense) {
            $tax = (float) $expense->items->sum(fn ($i): float => (float) $i->tax_amount);
            if ($tax <= 0) {
                continue;
            }
            $entries[] = [
                'sort' => $expense->transaction_date->format('Y-m-d'),
                'date' => $expense->transaction_date->format('d/m/Y'),
                'type' => 'PPN Masukan (Biaya)',
                'number' => $expense->number,
                'contact' => $expense->contact->name ?? 'Biaya Operasional',
                'dpp' => (float) $expense->subtotal,
                'tax' => $tax,
                'isOutput' => false,
            ];
        }

        usort($entries, fn (array $a, array $b): int => strcmp($b['sort'], $a['sort']));

        $ppnOut = 0.0;
        $ppnIn = 0.0;
        $sumDpp = 0.0;
        $sumTax = 0.0;
        $rows = [];

        foreach ($entries as $e) {
            if ($e['isOutput']) {
                $ppnOut += $e['tax'];
            } else {
                $ppnIn += $e['tax'];
            }
            $sumDpp += $e['dpp'];
            $sumTax += $e['tax'];

            $rows[] = [
                $e['date'],
                $e['type'],
                $e['number'],
                $e['contact'],
                $this->formatRp($e['dpp']),
                $this->formatRp($e['tax']),
            ];
        }

        $netTax = $ppnOut - $ppnIn;

        return [
            'title' => 'Pajak Penjualan & Pembelian',
            'description' => 'Ringkasan PPN keluaran dari penjualan dan PPN masukan dari pembelian/biaya.',
            'columns' => ['Tanggal', 'Jenis Pajak', 'Nomor Dokumen', 'Kontak', 'DPP', 'Nominal Pajak'],
            'rows' => $rows,
            'footer' => ['Total', '', '', '', $this->formatRp($sumDpp), $this->formatRp($sumTax)],
            'numericColumns' => [4, 5],
            'summary' => [
                ['label' => 'PPN Keluaran', 'value' => $this->formatRp($ppnOut), 'tone' => 'positive'],
                ['label' => 'PPN Masukan', 'value' => $this->formatRp($ppnIn), 'tone' => 'default'],
                ['label' => 'Pajak Kurang / (Lebih) Bayar', 'value' => $this->formatRp($netTax), 'tone' => $netTax > 0 ? 'negative' : 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildRingkasanInventori(Company $company): array
    {
        $products = Product::query()
            ->where('company_id', $company->id)
            ->with(['category', 'warehouseStocks'])
            ->orderBy('sku')
            ->get();

        $rows = [];
        $totalQty = 0.0;
        $totalVal = 0.0;

        foreach ($products as $p) {
            $qty = (float) $p->warehouseStocks->sum(fn ($s): float => (float) $s->qty);
            $buy = (float) $p->purchase_price;
            $sell = (float) $p->sales_price;
            $val = $qty * $buy;
            $totalQty += $qty;
            $totalVal += $val;

            $rows[] = [
                $p->sku ?? '-',
                $p->name,
                $p->category_id !== null ? $p->category->name : 'Umum',
                $this->formatQty($qty),
                $this->formatRp($buy),
                $this->formatRp($sell),
                $this->formatRp($val),
            ];
        }

        return [
            'title' => 'Ringkasan Inventori',
            'description' => 'Stok tersedia dan valuasi nilai persediaan seluruh produk.',
            'columns' => ['SKU', 'Nama Produk', 'Kategori', 'Stok', 'Harga Beli', 'Harga Jual', 'Nilai Persediaan'],
            'rows' => $rows,
            'footer' => ['Total Persediaan', '', '', $this->formatQty($totalQty), '', '', $this->formatRp($totalVal)],
            'numericColumns' => [3, 4, 5, 6],
            'summary' => [
                ['label' => 'Total SKU', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Unit Stok', 'value' => $this->formatQty($totalQty), 'tone' => 'default'],
                ['label' => 'Nilai Persediaan', 'value' => $this->formatRp($totalVal), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPergerakanStok(Company $company, string $dateFrom, string $dateTo): array
    {
        $movements = StockMovement::query()
            ->where('company_id', $company->id)
            ->whereDate('created_at', '>=', $dateFrom)
            ->whereDate('created_at', '<=', $dateTo)
            ->with(['product', 'warehouse'])
            ->latest('id')
            ->get();

        $typeLabels = [
            'opening_stock' => 'Saldo Awal',
            'purchase' => 'Pembelian',
            'sale' => 'Penjualan',
            'pos' => 'Penjualan POS',
            'transfer_in' => 'Transfer Masuk',
            'transfer_out' => 'Transfer Keluar',
            'adjustment' => 'Penyesuaian',
        ];

        $totalIn = 0.0;
        $totalOut = 0.0;
        $totalVal = 0.0;
        $rows = [];

        foreach ($movements as $mov) {
            $qty = (float) $mov->qty_change;
            $in = max(0.0, $qty);
            $out = max(0.0, -$qty);
            $cost = (float) $mov->unit_cost;
            $val = abs($qty) * $cost;

            $totalIn += $in;
            $totalOut += $out;
            $totalVal += $val;

            $rows[] = [
                $mov->created_at?->format('d/m/Y H:i') ?? '-',
                $mov->product->name ?? '-',
                $mov->warehouse->name ?? '-',
                $typeLabels[$mov->type] ?? str($mov->type)->replace('_', ' ')->title()->toString(),
                $in > 0 ? $this->formatQty($in) : '-',
                $out > 0 ? $this->formatQty($out) : '-',
                $this->formatRp($cost),
                $this->formatRp($val),
            ];
        }

        return [
            'title' => 'Pergerakan Stok',
            'description' => 'Riwayat keluar masuk stok barang per gudang.',
            'columns' => ['Tanggal', 'Produk', 'Gudang', 'Tipe', 'Masuk', 'Keluar', 'Harga Satuan', 'Nilai'],
            'rows' => $rows,
            'footer' => ['Total', '', '', '', $this->formatQty($totalIn), $this->formatQty($totalOut), '', $this->formatRp($totalVal)],
            'numericColumns' => [4, 5, 6, 7],
            'summary' => [
                ['label' => 'Total Pergerakan', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Masuk', 'value' => $this->formatQty($totalIn), 'tone' => 'positive'],
                ['label' => 'Total Keluar', 'value' => $this->formatQty($totalOut), 'tone' => 'negative'],
                ['label' => 'Total Nilai', 'value' => $this->formatRp($totalVal), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildDaftarAsetTetap(Company $company): array
    {
        $assets = FixedAsset::query()
            ->where('company_id', $company->id)
            ->orderByDesc('purchase_date')
            ->get();

        $totalCost = 0.0;
        $totalAccum = 0.0;
        $totalBook = 0.0;
        $rows = [];

        foreach ($assets as $asset) {
            $cost = (float) $asset->purchase_price;
            $book = (float) $asset->book_value;
            $accum = max(0.0, $cost - $book);

            $totalCost += $cost;
            $totalAccum += $accum;
            $totalBook += $book;

            $rows[] = [
                $asset->number,
                $asset->name,
                $asset->purchase_date->format('d/m/Y'),
                $this->formatRp($cost),
                $this->formatRp($accum),
                $this->formatRp($book),
                $asset->status->label(),
            ];
        }

        return [
            'title' => 'Daftar Aset Tetap',
            'description' => 'Nilai perolehan, akumulasi penyusutan, dan nilai buku aset tetap.',
            'columns' => ['Nomor', 'Nama Aset', 'Tgl Beli', 'Harga Perolehan', 'Akum. Penyusutan', 'Nilai Buku', 'Status'],
            'rows' => $rows,
            'footer' => ['Total', '', '', $this->formatRp($totalCost), $this->formatRp($totalAccum), $this->formatRp($totalBook), ''],
            'numericColumns' => [3, 4, 5],
            'summary' => [
                ['label' => 'Jumlah Aset', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Perolehan', 'value' => $this->formatRp($totalCost), 'tone' => 'default'],
                ['label' => 'Akum. Penyusutan', 'value' => $this->formatRp($totalAccum), 'tone' => 'negative'],
                ['label' => 'Total Nilai Buku', 'value' => $this->formatRp($totalBook), 'tone' => 'positive'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildPenyusutanAset(Company $company, string $dateFrom, string $dateTo): array
    {
        $schedules = FixedAssetDepreciation::query()
            ->select('fixed_asset_depreciations.*')
            ->join('fixed_assets', 'fixed_assets.id', '=', 'fixed_asset_depreciations.fixed_asset_id')
            ->where('fixed_assets.company_id', $company->id)
            ->whereNull('fixed_assets.deleted_at')
            ->whereDate('fixed_asset_depreciations.period_date', '>=', $dateFrom)
            ->whereDate('fixed_asset_depreciations.period_date', '<=', $dateTo)
            ->with('fixedAsset')
            ->orderByDesc('fixed_asset_depreciations.period_date')
            ->orderByDesc('fixed_asset_depreciations.id')
            ->get();

        $totalExpense = 0.0;
        $latestBookByAsset = [];
        $rows = [];

        foreach ($schedules as $row) {
            $amount = (float) $row->amount;
            $accum = (float) $row->accumulated_amount;
            $bookAfter = (float) $row->book_value_after;
            $totalExpense += $amount;

            if (! array_key_exists($row->fixed_asset_id, $latestBookByAsset)) {
                $latestBookByAsset[$row->fixed_asset_id] = $accum;
            }

            $rows[] = [
                $row->period_date->format('d/m/Y'),
                $row->fixedAsset->number ?? '-',
                $row->fixedAsset->name ?? '-',
                $this->formatRp($amount),
                $this->formatRp($accum),
                $this->formatRp($bookAfter),
            ];
        }

        $totalAccumLatest = array_sum($latestBookByAsset);

        return [
            'title' => 'Penyusutan Aset',
            'description' => 'Jadwal beban depresiasi periodik untuk seluruh aset tetap.',
            'columns' => ['Periode', 'Nomor Aset', 'Nama Aset', 'Beban Penyusutan', 'Akumulasi', 'Nilai Buku Akhir'],
            'rows' => $rows,
            'footer' => ['Total Beban Penyusutan', '', '', $this->formatRp($totalExpense), '', ''],
            'numericColumns' => [3, 4, 5],
            'summary' => [
                ['label' => 'Periode Tercatat', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Total Beban Penyusutan', 'value' => $this->formatRp($totalExpense), 'tone' => 'negative'],
                ['label' => 'Akumulasi Terakhir', 'value' => $this->formatRp($totalAccumLatest), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildRealisasiAnggaran(Company $company, string $dateFrom, string $dateTo): array
    {
        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->orderBy('code')
            ->get();

        $movements = $this->accountMovements($company->id, $dateFrom, $dateTo);

        $rows = [];
        $sumBudget = 0.0;
        $sumActual = 0.0;

        foreach ($accounts as $account) {
            if (! $this->isRevenueCategory($account->category) && ! $this->isExpenseCategory($account->category)) {
                continue;
            }

            $mov = $movements[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $actual = max(0.0, $this->signedBalance($account, $mov['debit'], $mov['credit'], false));

            $isRevenue = $this->isRevenueCategory($account->category);
            $floor = $isRevenue ? 5000000.0 : 2000000.0;
            $factor = $isRevenue ? 1.15 : 1.20;
            $budget = max($floor, ceil(($actual * $factor) / 500000.0) * 500000.0);

            $variance = $budget - $actual;
            $pct = $budget > 0 ? round(($actual / $budget) * 100, 1) : 0.0;

            $sumBudget += $budget;
            $sumActual += $actual;

            $rows[] = [
                $account->code,
                $account->name_id,
                $isRevenue ? 'Pendapatan' : 'Biaya / HPP',
                $this->formatRp($budget),
                $this->formatRp($actual),
                $this->formatRp($variance),
                number_format($pct, 1, ',', '.').'%',
            ];
        }

        $avgPct = $sumBudget > 0 ? round(($sumActual / $sumBudget) * 100, 1) : 0.0;

        return [
            'title' => 'Realisasi Anggaran',
            'description' => 'Perbandingan target anggaran akun pendapatan dan biaya terhadap realisasi aktual.',
            'columns' => ['Kode', 'Nama Akun', 'Kelompok', 'Anggaran (Target)', 'Realisasi Aktual', 'Selisih', '% Realisasi'],
            'rows' => $rows,
            'footer' => ['Total', '', '', $this->formatRp($sumBudget), $this->formatRp($sumActual), $this->formatRp($sumBudget - $sumActual), number_format($avgPct, 1, ',', '.').'%'],
            'numericColumns' => [3, 4, 5, 6],
            'summary' => [
                ['label' => 'Total Anggaran', 'value' => $this->formatRp($sumBudget), 'tone' => 'default'],
                ['label' => 'Total Realisasi', 'value' => $this->formatRp($sumActual), 'tone' => 'positive'],
                ['label' => 'Rata-rata Capaian', 'value' => number_format($avgPct, 1, ',', '.').'%', 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildRekapPos(Company $company, string $dateFrom, string $dateTo): array
    {
        $orders = PosOrder::query()
            ->where('company_id', $company->id)
            ->whereDate('order_date', '>=', $dateFrom)
            ->whereDate('order_date', '<=', $dateTo)
            ->with(['outlet', 'contact'])
            ->latest('order_date')
            ->get();

        $paidCount = 0;
        $totalSales = 0.0;
        $rows = [];

        foreach ($orders as $order) {
            $total = (float) $order->total;
            if ($order->status === 'paid') {
                $paidCount++;
                $totalSales += $total;
            }

            $rows[] = [
                $order->order_date->format('d/m/Y H:i'),
                $order->number,
                $order->outlet->name ?? '-',
                $order->contact_id !== null ? $order->contact->name : 'Pelanggan Walk-in',
                strtoupper((string) $order->payment_method),
                str($order->status)->upper()->toString(),
                $this->formatRp($total),
            ];
        }

        $avgTicket = $paidCount > 0 ? $totalSales / $paidCount : 0.0;

        return [
            'title' => 'Rekap Penjualan POS',
            'description' => 'Ringkasan transaksi kasir POS dari seluruh outlet.',
            'columns' => ['Tanggal', 'Nomor Struk', 'Outlet', 'Pelanggan', 'Metode Bayar', 'Status', 'Total'],
            'rows' => $rows,
            'footer' => ['Total Penjualan Lunas', '', '', '', '', '', $this->formatRp($totalSales)],
            'numericColumns' => [6],
            'summary' => [
                ['label' => 'Total Transaksi', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Transaksi Lunas', 'value' => number_format($paidCount, 0, ',', '.'), 'tone' => 'positive'],
                ['label' => 'Total Penjualan POS', 'value' => $this->formatRp($totalSales), 'tone' => 'positive'],
                ['label' => 'Rata-rata Struk', 'value' => $this->formatRp($avgTicket), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildRingkasanEksekutif(Company $company, string $dateFrom, string $dateTo): array
    {
        $salesTotal = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->sum('total');

        $posTotal = (float) PosOrder::query()
            ->where('company_id', $company->id)
            ->where('status', 'paid')
            ->whereDate('order_date', '>=', $dateFrom)
            ->whereDate('order_date', '<=', $dateTo)
            ->sum('total');

        $purchaseTotal = (float) PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->sum('total');

        $expenseTotal = (float) Expense::query()
            ->where('company_id', $company->id)
            ->whereDate('transaction_date', '>=', $dateFrom)
            ->whereDate('transaction_date', '<=', $dateTo)
            ->sum('total');

        $arTotal = (float) SalesInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->sum('remaining_amount');

        $apTotal = (float) PurchaseInvoice::query()
            ->where('company_id', $company->id)
            ->where('remaining_amount', '>', 0)
            ->sum('remaining_amount');

        $accounts = Account::query()->where('company_id', $company->id)->get();
        $cumMov = $this->accountMovements($company->id, null, $dateTo);
        $periodMov = $this->accountMovements($company->id, $dateFrom, $dateTo);

        $cashBalance = 0.0;
        $plRevenue = 0.0;
        $plCogs = 0.0;
        $plExpense = 0.0;

        foreach ($accounts as $account) {
            if ($account->category === AccountCategory::CashAndBank) {
                $m = $cumMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
                $cashBalance += $this->signedBalance($account, $m['debit'], $m['credit'], true);
            } elseif ($this->isRevenueCategory($account->category)) {
                $m = $periodMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
                $plRevenue += $this->signedBalance($account, $m['debit'], $m['credit'], false);
            } elseif ($account->category === AccountCategory::CostOfGoodsSold) {
                $m = $periodMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
                $plCogs += $this->signedBalance($account, $m['debit'], $m['credit'], false);
            } elseif ($this->isExpenseCategory($account->category)) {
                $m = $periodMov[$account->id] ?? ['debit' => 0.0, 'credit' => 0.0];
                $plExpense += $this->signedBalance($account, $m['debit'], $m['credit'], false);
            }
        }

        $inventoryVal = (float) Product::query()
            ->where('company_id', $company->id)
            ->with('warehouseStocks')
            ->get()
            ->sum(fn (Product $p): float => (float) $p->warehouseStocks->sum(fn ($s): float => (float) $s->qty) * (float) $p->purchase_price);

        $assetBookVal = (float) FixedAsset::query()
            ->where('company_id', $company->id)
            ->sum('book_value');

        $grossProfit = $plRevenue - $plCogs;
        $netProfit = $grossProfit - $plExpense;

        $rows = [
            ['Penjualan Tagihan', 'Pendapatan', 'Akumulasi faktur penjualan periode ini', $this->formatRp($salesTotal)],
            ['Penjualan Kasir POS', 'Pendapatan', 'Transaksi POS berstatus lunas periode ini', $this->formatRp($posTotal)],
            ['Pendapatan Tercatat (Jurnal)', 'Profitabilitas', 'Total pendapatan akuntansi periode ini', $this->formatRp($plRevenue)],
            ['Harga Pokok Penjualan (HPP)', 'Profitabilitas', 'Beban pokok produk terjual', $this->formatRp($plCogs)],
            ['Laba Kotor', 'Profitabilitas', 'Pendapatan dikurangi HPP', $this->formatRp($grossProfit)],
            ['Beban Operasional & Lainnya', 'Biaya', 'Biaya operasional & penyusutan periode ini', $this->formatRp($plExpense)],
            ['Laba / (Rugi) Bersih', 'Profitabilitas', 'Hasil akhir kinerja keuangan periode ini', $this->formatRp($netProfit)],
            ['Total Pembelian', 'Pembelian', 'Akumulasi tagihan pembelian periode ini', $this->formatRp($purchaseTotal)],
            ['Total Pengeluaran Biaya', 'Biaya', 'Dokumen biaya langsung periode ini', $this->formatRp($expenseTotal)],
            ['Saldo Kas & Bank', 'Likuiditas', 'Posisi saldo kas, bank, dan giro', $this->formatRp($cashBalance)],
            ['Piutang Usaha Terbuka', 'Modal Kerja', 'Tagihan penjualan menunggu pelunasan', $this->formatRp($arTotal)],
            ['Hutang Usaha Terbuka', 'Modal Kerja', 'Tagihan pembelian menunggu pelunasan', $this->formatRp($apTotal)],
            ['Nilai Persediaan Barang', 'Aset Lancar', 'Valuasi stok berdasarkan harga beli', $this->formatRp($inventoryVal)],
            ['Nilai Buku Aset Tetap', 'Aset Tetap', 'Nilai buku bersih seluruh aset tetap', $this->formatRp($assetBookVal)],
        ];

        return [
            'title' => 'Ringkasan Eksekutif',
            'description' => 'Indikator kinerja utama keuangan, likuiditas, dan aset perusahaan.',
            'columns' => ['Indikator Kinerja', 'Kategori', 'Keterangan', 'Nilai'],
            'rows' => $rows,
            'footer' => [],
            'numericColumns' => [3],
            'summary' => [
                ['label' => 'Total Pendapatan', 'value' => $this->formatRp($plRevenue), 'tone' => 'positive'],
                ['label' => 'Laba / (Rugi) Bersih', 'value' => $this->formatRp($netProfit), 'tone' => $netProfit >= 0 ? 'positive' : 'negative'],
                ['label' => 'Saldo Kas & Bank', 'value' => $this->formatRp($cashBalance), 'tone' => 'positive'],
                ['label' => 'Nilai Aset & Stok', 'value' => $this->formatRp($inventoryVal + $assetBookVal), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function buildAktivitasLog(Company $company, string $dateFrom, string $dateTo): array
    {
        $logs = AuditLog::query()
            ->where('company_id', $company->id)
            ->whereDate('created_at', '>=', $dateFrom)
            ->whereDate('created_at', '<=', $dateTo)
            ->with('user')
            ->latest('id')
            ->get();

        $userIds = [];
        $rows = [];

        foreach ($logs as $log) {
            if ($log->user_id) {
                $userIds[$log->user_id] = true;
            }
            $rows[] = [
                $log->created_at?->format('d/m/Y H:i') ?? '-',
                $log->user_id !== null ? $log->user->name : 'Sistem',
                strtoupper($log->action),
                str($log->entity_type)->replace('_', ' ')->title()->toString(),
                $log->description ?? '-',
            ];
        }

        return [
            'title' => 'Log Aktivitas',
            'description' => 'Jejak audit perubahan data dan aktivitas pengguna.',
            'columns' => ['Waktu', 'Pengguna', 'Aksi', 'Modul', 'Deskripsi'],
            'rows' => $rows,
            'footer' => [],
            'numericColumns' => [],
            'summary' => [
                ['label' => 'Total Aktivitas', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Pengguna Aktif', 'value' => number_format(count($userIds), 0, ',', '.'), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * @param  Collection<int, SalesInvoice>|Collection<int, PurchaseInvoice>  $invoices
     * @return array{
     *     title: string,
     *     description: string,
     *     columns: list<string>,
     *     rows: list<list<string>>,
     *     footer: list<string>,
     *     numericColumns: list<int>,
     *     summary: list<array{label: string, value: string, tone: 'default'|'positive'|'negative'}>
     * }
     */
    private function formatAgingReport(
        string $title,
        string $description,
        string $partyColumn,
        string $emptySummaryLabel,
        Collection $invoices,
        Carbon $asOf,
    ): array {
        $rows = [];
        $b0 = 0.0;
        $b30 = 0.0;
        $b60 = 0.0;
        $b60plus = 0.0;

        foreach ($invoices as $inv) {
            $rem = (float) $inv->remaining_amount;
            $due = $inv->due_date ?? $inv->transaction_date;
            $daysOverdue = (int) $due->diffInDays($asOf, false);

            $c0 = 0.0;
            $c30 = 0.0;
            $c60 = 0.0;
            $c60p = 0.0;

            if ($daysOverdue <= 0) {
                $c0 = $rem;
                $b0 += $rem;
            } elseif ($daysOverdue <= 30) {
                $c30 = $rem;
                $b30 += $rem;
            } elseif ($daysOverdue <= 60) {
                $c60 = $rem;
                $b60 += $rem;
            } else {
                $c60p = $rem;
                $b60plus += $rem;
            }

            $rows[] = [
                $inv->number,
                $inv->contact->name ?? '-',
                $due->format('d/m/Y'),
                $this->formatRp($c0),
                $this->formatRp($c30),
                $this->formatRp($c60),
                $this->formatRp($c60p),
                $this->formatRp($rem),
            ];
        }

        $totalAll = $b0 + $b30 + $b60 + $b60plus;
        $overdueTotal = $b30 + $b60 + $b60plus;

        return [
            'title' => $title,
            'description' => $description,
            'columns' => ['Nomor Tagihan', $partyColumn, 'Jatuh Tempo', 'Belum JT', '1–30 Hr', '31–60 Hr', '> 60 Hr', 'Total Sisa'],
            'rows' => $rows,
            'footer' => ['Total', '', '', $this->formatRp($b0), $this->formatRp($b30), $this->formatRp($b60), $this->formatRp($b60plus), $this->formatRp($totalAll)],
            'numericColumns' => [3, 4, 5, 6, 7],
            'summary' => [
                ['label' => 'Tagihan Terbuka', 'value' => number_format(count($rows), 0, ',', '.'), 'tone' => 'default'],
                ['label' => 'Belum Jatuh Tempo', 'value' => $this->formatRp($b0), 'tone' => 'default'],
                ['label' => 'Lewat Jatuh Tempo', 'value' => $this->formatRp($overdueTotal), 'tone' => $overdueTotal > 0 ? 'negative' : 'default'],
                ['label' => $emptySummaryLabel, 'value' => $this->formatRp($totalAll), 'tone' => 'default'],
            ],
        ];
    }

    /**
     * Sum debit/credit per account for journal entries within an optional lower bound and upper bound.
     *
     * @return array<int, array{debit: float, credit: float}>
     */
    private function accountMovements(int $companyId, ?string $from, string $to): array
    {
        $query = DB::table('journal_entry_lines')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->where('journal_entries.company_id', $companyId)
            ->whereDate('journal_entries.entry_date', '<=', $to);

        if ($from !== null) {
            $query->whereDate('journal_entries.entry_date', '>=', $from);
        }

        $rows = $query
            ->groupBy('journal_entry_lines.account_id')
            ->selectRaw('journal_entry_lines.account_id, SUM(journal_entry_lines.debit) as total_debit, SUM(journal_entry_lines.credit) as total_credit')
            ->get();

        $result = [];
        foreach ($rows as $row) {
            $result[(int) $row->account_id] = [
                'debit' => (float) $row->total_debit,
                'credit' => (float) $row->total_credit,
            ];
        }

        return $result;
    }

    /**
     * Sum debit/credit per account strictly before a given start date.
     *
     * @return array<int, array{debit: float, credit: float}>
     */
    private function accountMovementsBefore(int $companyId, string $beforeDate): array
    {
        $rows = DB::table('journal_entry_lines')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->where('journal_entries.company_id', $companyId)
            ->whereDate('journal_entries.entry_date', '<', $beforeDate)
            ->groupBy('journal_entry_lines.account_id')
            ->selectRaw('journal_entry_lines.account_id, SUM(journal_entry_lines.debit) as total_debit, SUM(journal_entry_lines.credit) as total_credit')
            ->get();

        $result = [];
        foreach ($rows as $row) {
            $result[(int) $row->account_id] = [
                'debit' => (float) $row->total_debit,
                'credit' => (float) $row->total_credit,
            ];
        }

        return $result;
    }

    private function signedBalance(Account $account, float $debit, float $credit, bool $includeOpening): float
    {
        $opening = $includeOpening ? (float) $account->opening_balance : 0.0;

        return $account->category->normalBalance() === 'debit'
            ? $opening + ($debit - $credit)
            : $opening + ($credit - $debit);
    }

    private function isRevenueCategory(AccountCategory $category): bool
    {
        return in_array($category, [
            AccountCategory::Revenue,
            AccountCategory::OtherRevenue,
        ], true);
    }

    private function isExpenseCategory(AccountCategory $category): bool
    {
        return in_array($category, [
            AccountCategory::CostOfGoodsSold,
            AccountCategory::Expense,
            AccountCategory::OtherExpense,
        ], true);
    }

    private function formatRp(float $amount): string
    {
        $rounded = (float) round($amount);
        if ($rounded < 0) {
            return '-Rp '.number_format(abs($rounded), 0, ',', '.');
        }

        return 'Rp '.number_format($rounded, 0, ',', '.');
    }

    private function formatQty(float $qty): string
    {
        if (abs($qty - round($qty)) < 0.0001) {
            return number_format($qty, 0, ',', '.');
        }

        return rtrim(rtrim(number_format($qty, 2, ',', '.'), '0'), ',');
    }
}
