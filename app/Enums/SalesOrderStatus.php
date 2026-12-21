<?php

namespace App\Enums;

enum SalesOrderStatus: string
{
    case Open = 'open';
    case PartialDelivered = 'partial_delivered';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
}
