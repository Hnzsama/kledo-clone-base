<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipCheckin extends Model
{
    protected $fillable = [
        'membership_member_id',
        'pos_outlet_id',
        'checked_in_at',
    ];

    protected function casts(): array
    {
        return [
            'checked_in_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<MembershipMember, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(MembershipMember::class, 'membership_member_id');
    }
}
