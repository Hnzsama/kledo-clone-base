<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AutoNumberFormat extends Model
{
    protected $fillable = [
        'company_id',
        'entity_type',
        'prefix',
        'padding',
        'next_number',
        'reset_cycle',
    ];

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
