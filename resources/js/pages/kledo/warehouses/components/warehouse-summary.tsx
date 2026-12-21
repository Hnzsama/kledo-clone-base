import { Tag, Wallet, Warehouse as WarehouseIcon } from 'lucide-react';
import {
    WarehouseDonutChart,
    formatCompactIdr,
    formatIdr,
} from '@/components/charts/kledo-charts';
import type { WarehouseMetrics, WarehouseRow } from '../types';

export function WarehouseSummary({
    warehouses,
    metrics,
}: {
    warehouses: WarehouseRow[];
    metrics: WarehouseMetrics;
}) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-l-4 border-l-emerald-500 bg-card p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                        Total Stok
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                            <WarehouseIcon className="size-4" />
                        </div>
                        <p className="text-xl font-bold tabular-nums">
                            {metrics.total_stock.toLocaleString('id-ID')}
                        </p>
                    </div>
                </div>

                <div className="rounded-xl border border-l-4 border-l-amber-500 bg-card p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                        Total Nilai Produk
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                            <Wallet className="size-4" />
                        </div>
                        <p className="text-xl font-bold tabular-nums">
                            Rp {metrics.total_value.toLocaleString('id-ID')}
                        </p>
                    </div>
                </div>

                <div className="rounded-xl border border-l-4 border-l-rose-500 bg-card p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                        Total HPP
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
                            <Tag className="size-4" />
                        </div>
                        <p className="text-xl font-bold tabular-nums">
                            Rp {metrics.total_hpp.toLocaleString('id-ID')}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border bg-card p-5">
                    <h2 className="mb-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Stok Per Gudang
                    </h2>
                    <WarehouseDonutChart
                        items={warehouses.map((w) => ({
                            id: w.id,
                            name: w.name,
                            value: w.total_qty,
                        }))}
                        centerTitle="Total Unit"
                        centerValue={metrics.total_stock.toLocaleString(
                            'id-ID',
                        )}
                        formatValue={(val) => val.toLocaleString('id-ID')}
                    />
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <h2 className="mb-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Nilai Produk Per Gudang
                    </h2>
                    <WarehouseDonutChart
                        items={warehouses.map((w) => ({
                            id: w.id,
                            name: w.name,
                            value: w.total_value,
                        }))}
                        centerTitle="Total Nilai"
                        centerValue={formatCompactIdr(metrics.total_value)}
                        formatValue={formatIdr}
                    />
                </div>
            </div>
        </div>
    );
}
