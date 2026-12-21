<?php

namespace App\Enums;

enum InvoiceStatus: string
{
    case Unpaid = 'unpaid';
    case Partial = 'partial';
    case Paid = 'paid';
    case Uncollectible = 'uncollectible';
    case PartialUncollectible = 'partial_uncollectible';

    public function label(): string
    {
        return match ($this) {
            self::Unpaid => 'Belum Dibayar',
            self::Partial => 'Dibayar Sebagian',
            self::Paid => 'Lunas',
            self::Uncollectible => 'Tak Tertagih',
            self::PartialUncollectible => 'Tak Tertagih Sebagian',
        };
    }
}
