<?php

namespace App\Enums;

enum CanvassingStatus: string
{
    case Draft = 'draft';
    case Active = 'active';
    case StockLocked = 'stock_locked';
    case Ongoing = 'ongoing';
    case StockReturned = 'stock_returned';
    case Completed = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Active => 'Aktif',
            self::StockLocked => 'Stok Terkunci',
            self::Ongoing => 'Berlangsung',
            self::StockReturned => 'Stok Dikembalikan',
            self::Completed => 'Selesai',
        };
    }
}
