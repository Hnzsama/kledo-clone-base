<?php

namespace Database\Seeders;

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\Company;
use Illuminate\Database\Seeder;

class DefaultCoaSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::query()->firstOrFail();

        $accounts = [
            ['1-10001', 'Kas', 'Cash', AccountCategory::CashAndBank, true],
            ['1-10002', 'Rekening Bank', 'Bank Account', AccountCategory::CashAndBank, true],
            ['1-10003', 'Giro', 'Giro', AccountCategory::CashAndBank, true],
            ['1-10100', 'Piutang Usaha', 'Accounts Receivable', AccountCategory::AccountsReceivable, false],
            ['1-10200', 'Persediaan Barang', 'Inventory', AccountCategory::Inventory, false],
            ['1-10500', 'Pajak Masukan (PPN)', 'VAT In', AccountCategory::OtherCurrentAsset, false],
            ['1-10705', 'Aset Tetap - Perlengkapan Kantor', 'Fixed Asset - Office Equipment', AccountCategory::FixedAsset, false],
            ['1-10799', 'Akumulasi Penyusutan', 'Accumulated Depreciation', AccountCategory::DepreciationAndAmortization, false],
            ['2-20100', 'Hutang Usaha', 'Accounts Payable', AccountCategory::AccountsPayable, false],
            ['2-20500', 'Pajak Keluaran (PPN)', 'VAT Out', AccountCategory::OtherCurrentLiability, false],
            ['2-20600', 'Hutang Pajak Pemotongan (PPh)', 'Withholding Tax Payable', AccountCategory::OtherCurrentLiability, false],
            ['3-30000', 'Modal Pemilik', 'Owner Equity', AccountCategory::Equity, false],
            ['3-30900', 'Laba Ditahan', 'Retained Earnings', AccountCategory::Equity, false],
            ['4-40000', 'Pendapatan', 'Sales Revenue', AccountCategory::Revenue, false],
            ['4-40100', 'Pendapatan Ongkos Kirim', 'Shipping Revenue', AccountCategory::OtherRevenue, false],
            ['5-50000', 'Beban Pokok Pendapatan', 'Cost of Goods Sold', AccountCategory::CostOfGoodsSold, false],
            ['6-60000', 'Beban Operasional', 'Operating Expense', AccountCategory::Expense, false],
            ['6-60100', 'Beban Penyusutan', 'Depreciation Expense', AccountCategory::Expense, false],
            ['6-60200', 'Biaya Transaksi', 'Transaction Fee Expense', AccountCategory::Expense, false],
        ];

        foreach ($accounts as [$code, $nameId, $nameEn, $category, $isBank]) {
            Account::query()->firstOrCreate(
                ['company_id' => $company->id, 'code' => $code],
                [
                    'name_id' => $nameId,
                    'name_en' => $nameEn,
                    'category' => $category,
                    'is_bank' => $isBank,
                    'is_system' => true,
                ],
            );
        }
    }
}
