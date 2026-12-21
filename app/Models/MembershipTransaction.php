<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipTransaction extends Model
{
    protected $fillable = [
        'membership_member_id',
        'type',
        'points',
        'description',
    ];

    /** @return BelongsTo<MembershipMember, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(MembershipMember::class, 'membership_member_id');
    }
}
