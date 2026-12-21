import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ProductOption, WarehouseRow } from '../types';

export function TransferStockDialog({
    open,
    onOpenChange,
    warehouses,
    products,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    warehouses: WarehouseRow[];
    products: ProductOption[];
}) {
    const form = useForm({
        from_warehouse_id: warehouses[0] ? String(warehouses[0].id) : '',
        to_warehouse_id: warehouses[1] ? String(warehouses[1].id) : '',
        transfer_date: new Date().toISOString().slice(0, 10),
        reference: '',
        items: [
            { product_id: products[0] ? String(products[0].id) : '', qty: 1 },
        ],
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Transfer Stok Antargudang</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/warehouses/transfer', {
                            onSuccess: () => onOpenChange(false),
                        });
                    }}
                    className="space-y-4"
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Dari Gudang</Label>
                            <Select
                                value={form.data.from_warehouse_id}
                                onValueChange={(v) =>
                                    form.setData('from_warehouse_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((w) => (
                                        <SelectItem
                                            key={w.id}
                                            value={String(w.id)}
                                        >
                                            {w.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Ke Gudang</Label>
                            <Select
                                value={form.data.to_warehouse_id}
                                onValueChange={(v) =>
                                    form.setData('to_warehouse_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((w) => (
                                        <SelectItem
                                            key={w.id}
                                            value={String(w.id)}
                                        >
                                            {w.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Produk</Label>
                            <Select
                                value={form.data.items[0]?.product_id}
                                onValueChange={(v) =>
                                    form.setData('items', [
                                        {
                                            product_id: v,
                                            qty: form.data.items[0]?.qty ?? 1,
                                        },
                                    ])
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih produk" />
                                </SelectTrigger>
                                <SelectContent>
                                    {products.map((p) => (
                                        <SelectItem
                                            key={p.id}
                                            value={String(p.id)}
                                        >
                                            {p.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Qty</Label>
                            <Input
                                type="number"
                                min={1}
                                value={form.data.items[0]?.qty ?? 1}
                                onChange={(e) =>
                                    form.setData('items', [
                                        {
                                            product_id:
                                                form.data.items[0]
                                                    ?.product_id ?? '',
                                            qty: Number(e.target.value),
                                        },
                                    ])
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Transfer
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
