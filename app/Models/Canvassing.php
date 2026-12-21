<?php

namespace App\Models;

use App\Enums\CanvassingStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property CanvassingStatus $status
 */
class Canvassing extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'company_id',
        'number',
        'reference',
        'start_date',
        'end_date',
        'sales_person_id',
        'helper_contact_id',
        'route_id',
        'canvas_warehouse_id',
        'tag_id',
        'status',
        'total_sales',
        'checkin_count',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => CanvassingStatus::class,
            'total_sales' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<DeliveryRoute, $this> */
    public function route(): BelongsTo
    {
        return $this->belongsTo(DeliveryRoute::class, 'route_id')->withTrashed();
    }

    /** @return BelongsTo<User, $this> */
    public function salesPerson(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sales_person_id');
    }

    /** @return BelongsTo<Contact, $this> */
    public function helper(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'helper_contact_id')->withTrashed();
    }

    /** @return BelongsTo<Warehouse, $this> */
    public function canvasWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'canvas_warehouse_id')->withTrashed();
    }

    /** @return BelongsTo<Tag, $this> */
    public function tag(): BelongsTo
    {
        return $this->belongsTo(Tag::class)->withTrashed();
    }

    /** @return HasMany<CanvassingItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(CanvassingItem::class);
    }
}
