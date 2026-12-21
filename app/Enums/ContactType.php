<?php

namespace App\Enums;

enum ContactType: string
{
    case Customer = 'pelanggan';
    case Vendor = 'vendor';
    case Employee = 'pegawai';
    case Investor = 'investor';
    case Other = 'lainnya';

    public function label(): string
    {
        return match ($this) {
            self::Customer => 'Pelanggan',
            self::Vendor => 'Vendor',
            self::Employee => 'Pegawai',
            self::Investor => 'Investor',
            self::Other => 'Lainnya',
        };
    }
}
