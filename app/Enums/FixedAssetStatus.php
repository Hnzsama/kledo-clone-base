<?php

namespace App\Enums;

enum FixedAssetStatus: string
{
    case Draft = 'draft';
    case Registered = 'registered';
    case Disposed = 'disposed';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Registered => 'Terdaftar',
            self::Disposed => 'Terjual/Dilepaskan',
        };
    }
}
