<?php

namespace App\Enums;

enum AccountCategory: string
{
    case CashAndBank = 'kas_dan_bank';
    case AccountsReceivable = 'akun_piutang';
    case Inventory = 'persediaan';
    case OtherCurrentAsset = 'aktiva_lancar_lainnya';
    case FixedAsset = 'aktiva_tetap';
    case DepreciationAndAmortization = 'depresiasi_dan_amortisasi';
    case OtherAsset = 'aktiva_lainnya';
    case AccountsPayable = 'akun_hutang';
    case OtherCurrentLiability = 'kewajiban_lancar_lainnya';
    case LongTermLiability = 'kewajiban_jangka_panjang';
    case Equity = 'ekuitas';
    case Revenue = 'pendapatan';
    case CostOfGoodsSold = 'beban_pokok_pendapatan';
    case Expense = 'beban';
    case OtherRevenue = 'pendapatan_lainnya';
    case OtherExpense = 'beban_lainnya';

    public function label(): string
    {
        return match ($this) {
            self::CashAndBank => 'Kas & Bank',
            self::AccountsReceivable => 'Akun Piutang',
            self::Inventory => 'Persediaan',
            self::OtherCurrentAsset => 'Aktiva Lancar Lainnya',
            self::FixedAsset => 'Aktiva Tetap',
            self::DepreciationAndAmortization => 'Depresiasi & Amortisasi',
            self::OtherAsset => 'Aktiva Lainnya',
            self::AccountsPayable => 'Akun Hutang',
            self::OtherCurrentLiability => 'Kewajiban Lancar Lainnya',
            self::LongTermLiability => 'Kewajiban Jangka Panjang',
            self::Equity => 'Ekuitas',
            self::Revenue => 'Pendapatan',
            self::CostOfGoodsSold => 'Beban Pokok Pendapatan',
            self::Expense => 'Beban',
            self::OtherRevenue => 'Pendapatan Lainnya',
            self::OtherExpense => 'Beban Lainnya',
        };
    }

    public function normalBalance(): string
    {
        return match ($this) {
            self::CashAndBank,
            self::AccountsReceivable,
            self::Inventory,
            self::OtherCurrentAsset,
            self::FixedAsset,
            self::OtherAsset,
            self::CostOfGoodsSold,
            self::Expense,
            self::OtherExpense => 'debit',
            default => 'credit',
        };
    }
}
