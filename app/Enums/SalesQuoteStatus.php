<?php

namespace App\Enums;

enum SalesQuoteStatus: string
{
    case Draft = 'draft';
    case Sent = 'sent';
    case Rejected = 'rejected';
    case Approved = 'approved';
    case Completed = 'completed';
    case PartialOrdered = 'partial_ordered';
}
