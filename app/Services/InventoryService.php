<?php

namespace App\Services;

use App\Models\ProductWarehouse;
use App\Models\StockMovement;
use App\Models\WarehouseTransfer;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class InventoryService
{
    public function __construct(
        private readonly AutoNumberService $autoNumberService,
    ) {}

    public function adjustStock(
        int $companyId,
        int $productId,
        int $warehouseId,
        float $qtyChange,
        float $unitCost,
        string $type,
        ?Model $reference = null,
    ): ProductWarehouse {
        return DB::transaction(function () use ($companyId, $productId, $warehouseId, $qtyChange, $unitCost, $type, $reference): ProductWarehouse {
            $stock = ProductWarehouse::query()
                ->where('product_id', $productId)
                ->where('warehouse_id', $warehouseId)
                ->lockForUpdate()
                ->first();

            if (! $stock) {
                $stock = ProductWarehouse::query()->create([
                    'product_id' => $productId,
                    'warehouse_id' => $warehouseId,
                    'qty' => 0,
                    'avg_cost' => 0,
                    'is_allowed' => true,
                ]);
            }

            $currentQty = (float) $stock->qty;
            $currentAvg = (float) $stock->avg_cost;
            $newQty = $currentQty + $qtyChange;

            if ($qtyChange > 0 && $newQty > 0) {
                $totalValue = (max(0.0, $currentQty) * $currentAvg) + ($qtyChange * $unitCost);
                $stock->avg_cost = round($totalValue / $newQty, 2);
            }

            $stock->qty = $newQty;
            $stock->save();

            StockMovement::query()->create([
                'company_id' => $companyId,
                'product_id' => $productId,
                'warehouse_id' => $warehouseId,
                'type' => $type,
                'qty_change' => $qtyChange,
                'unit_cost' => $unitCost,
                'reference_type' => $reference?->getMorphClass(),
                'reference_id' => $reference?->getKey(),
            ]);

            return $stock;
        });
    }

    /**
     * @param  array<int, array{product_id: int, qty: float|int|string}>  $items
     */
    public function transfer(
        int $companyId,
        int $fromWarehouseId,
        int $toWarehouseId,
        CarbonInterface|string $transferDate,
        array $items,
        ?string $number = null,
        ?string $reference = null,
        ?string $notes = null,
    ): WarehouseTransfer {
        if ($fromWarehouseId === $toWarehouseId) {
            throw new InvalidArgumentException('Source and destination warehouses must differ.');
        }

        if ($items === []) {
            throw new InvalidArgumentException('Warehouse transfer must contain at least one item.');
        }

        return DB::transaction(function () use ($companyId, $fromWarehouseId, $toWarehouseId, $transferDate, $items, $number, $reference, $notes): WarehouseTransfer {
            $transfer = WarehouseTransfer::query()->create([
                'company_id' => $companyId,
                'from_warehouse_id' => $fromWarehouseId,
                'to_warehouse_id' => $toWarehouseId,
                'number' => $number ?: $this->autoNumberService->generate($companyId, 'warehouse_transfer'),
                'transfer_date' => $transferDate,
                'reference' => $reference,
                'status' => 'completed',
                'notes' => $notes,
            ]);

            foreach ($items as $item) {
                $qty = (float) $item['qty'];
                if ($qty <= 0) {
                    throw new InvalidArgumentException('Transfer quantity must be greater than zero.');
                }

                $transfer->items()->create([
                    'product_id' => $item['product_id'],
                    'qty' => $qty,
                ]);

                $sourceStock = ProductWarehouse::query()
                    ->where('product_id', $item['product_id'])
                    ->where('warehouse_id', $fromWarehouseId)
                    ->first();

                $unitCost = $sourceStock ? (float) $sourceStock->avg_cost : 0.0;

                $this->adjustStock($companyId, $item['product_id'], $fromWarehouseId, -$qty, $unitCost, 'transfer_out', $transfer);
                $this->adjustStock($companyId, $item['product_id'], $toWarehouseId, $qty, $unitCost, 'transfer_in', $transfer);
            }

            return $transfer->load('items');
        });
    }
}
