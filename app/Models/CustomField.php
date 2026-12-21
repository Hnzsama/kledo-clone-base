<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomField extends Model
{
    protected $fillable = [
        'company_id',
        'entity_type',
        'label',
        'field_type',
        'is_required',
        'show_on_print',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'show_on_print' => 'boolean',
        ];
    }

    /** @return BelongsTo<Company, $this> */
    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
