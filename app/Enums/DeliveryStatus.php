<?php

namespace App\Enums;

enum DeliveryStatus: string
{
    case Open = 'open';
    case Shipped = 'shipped';
    case Completed = 'completed';
}
