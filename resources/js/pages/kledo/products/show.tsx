import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Printer, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    product: {
        id: number;
        name: string;
        sku: string;
        category: string;
        unit: string;
        description: string;
        purchase_price: number;
        sales_price: number;
        purchase_account: string;
        sales_account: string;
        inventory_account: string;
        track_inventory: boolean;
    };
    kpis: {
        stock_qty: number;
        sales_qty: number;
        sales_total: number;
        purchase_qty: number;
        purchase_total: number;
        hpp: number;
    };
    warehouseStocks: Array<{
        warehouse_id: number;
        warehouse_name: string;
        qty: number;
        value: number;
    }>;
    recentTransactions: Array<{
        date: string;
        type: string;
        number: string;
        description: string;
        qty: number;
        unit_price: number;
        total: number;
        href: string;
    }>;
    stockMovements: Array<{
        date: string;
        warehouse: string;
        type: string;
        qty_change: number;
        unit_cost: number;
    }>;
    warehouseTransfers: Array<{
        date: string;
        number: string;
        from: string;
        to: string;
        reference: string;
        qty: number;
    }>;
    salesInvoices: Array<{
        date: string;
        number: string;
        qty: number;
        unit: string;
        price: number;
        total: number;
        status: string;
        remaining: number;
        href: string;
    }>;
    warehouses: Array<{ id: number; name: string }>;
}

export default function ProductShow({
    product,
    kpis,
    warehouseStocks,
    recentTransactions,
    stockMovements,
    warehouseTransfers,
    salesInvoices,
    warehouses,
}: Props) {
    const [adjustOpen, setAdjustOpen] = useState(false);
    const [warehouseId, setWarehouseId] = useState(
        warehouses[0] ? String(warehouses[0].id) : '',
    );
    const [qtyChange, setQtyChange] = useState('1');
    const [unitCost, setUnitCost] = useState(String(product.purchase_price));
    const [submitting, setSubmitting] = useState(false);

    const handleAdjustSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            `/products/${product.id}/adjust-stock`,
            {
                warehouse_id: Number(warehouseId),
                qty_change: Number(qtyChange),
                unit_cost: Number(unitCost),
            },
            {
                onFinish: () => setSubmitting(false),
                onSuccess: () => {
                    setAdjustOpen(false);
                    toast.success('Penyesuaian stok berhasil disimpan.');
                },
            },
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Produk', href: '/products' },
                { title: product.name, href: `/products/${product.id}` },
            ]}
        >
            <Head title={`Produk - ${product.name}`} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/products">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {product.name}
                                </h1>
                                <Badge variant="outline">{product.sku}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Kategori: {product.category} · Satuan:{' '}
                                {product.unit}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            size="sm"
                            className="h-9 gap-1.5"
                            onClick={() => setAdjustOpen(true)}
                            disabled={warehouses.length === 0}
                        >
                            <SlidersHorizontal className="size-3.5" />
                            Penyesuaian Stok
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-1.5"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-3.5" />
                            Print
                        </Button>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Stok di tangan
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {kpis.stock_qty.toLocaleString('id-ID')}{' '}
                                {product.unit}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-emerald-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Penjualan ({kpis.sales_qty} {product.unit})
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(kpis.sales_total)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-amber-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Pembelian ({kpis.purchase_qty} {product.unit})
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(kpis.purchase_total)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-rose-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Rata-rata HPP
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(kpis.hpp)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Lokasi Gudang
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Gudang</TableHead>
                                            <TableHead className="text-right">
                                                Jml
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Nilai
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {warehouseStocks.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={3}
                                                    className="h-16 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada stok gudang.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            warehouseStocks.map((ws) => (
                                                <TableRow key={ws.warehouse_id}>
                                                    <TableCell>
                                                        <Link
                                                            href={`/warehouses/${ws.warehouse_id}`}
                                                            className="font-medium text-primary hover:underline"
                                                        >
                                                            {ws.warehouse_name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="text-right tabular-nums">
                                                        {ws.qty.toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right font-medium tabular-nums">
                                                        {formatIdr(ws.value)}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Riwayat Transaksi & Pergerakan Produk
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Tabs defaultValue="recent">
                                    <TabsList className="mb-3">
                                        <TabsTrigger value="recent">
                                            Transaksi Terkini
                                        </TabsTrigger>
                                        <TabsTrigger value="movements">
                                            Pergerakan Stok
                                        </TabsTrigger>
                                        <TabsTrigger value="transfers">
                                            Transfer Gudang
                                        </TabsTrigger>
                                        <TabsTrigger value="invoices">
                                            Tagihan Penjualan
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="recent">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Tanggal
                                                    </TableHead>
                                                    <TableHead>Nomor</TableHead>
                                                    <TableHead>Jenis</TableHead>
                                                    <TableHead className="text-right">
                                                        Qty
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Total
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {recentTransactions.length ===
                                                0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={5}
                                                            className="h-16 text-center text-xs text-muted-foreground"
                                                        >
                                                            Belum ada transaksi.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    recentTransactions.map(
                                                        (tx, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>
                                                                    {tx.date}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Link
                                                                        href={
                                                                            tx.href
                                                                        }
                                                                        className="font-medium text-primary hover:underline"
                                                                    >
                                                                        {
                                                                            tx.number
                                                                        }
                                                                    </Link>
                                                                </TableCell>
                                                                <TableCell>
                                                                    {tx.type}
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {tx.qty}
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {formatIdr(
                                                                        tx.total,
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        ),
                                                    )
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TabsContent>

                                    <TabsContent value="movements">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Tanggal
                                                    </TableHead>
                                                    <TableHead>
                                                        Gudang
                                                    </TableHead>
                                                    <TableHead>Tipe</TableHead>
                                                    <TableHead className="text-right">
                                                        Perubahan
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Biaya Satuan
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {stockMovements.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={5}
                                                            className="h-16 text-center text-xs text-muted-foreground"
                                                        >
                                                            Belum ada pergerakan
                                                            stok.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    stockMovements.map(
                                                        (m, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>
                                                                    {m.date}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {
                                                                        m.warehouse
                                                                    }
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge variant="outline">
                                                                        {m.type}
                                                                    </Badge>
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {m.qty_change >
                                                                    0
                                                                        ? `+${m.qty_change}`
                                                                        : m.qty_change}
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {formatIdr(
                                                                        m.unit_cost,
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        ),
                                                    )
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TabsContent>

                                    <TabsContent value="transfers">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Tanggal
                                                    </TableHead>
                                                    <TableHead>Nomor</TableHead>
                                                    <TableHead>Dari</TableHead>
                                                    <TableHead>Ke</TableHead>
                                                    <TableHead className="text-right">
                                                        Qty
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {warehouseTransfers.length ===
                                                0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={5}
                                                            className="h-16 text-center text-xs text-muted-foreground"
                                                        >
                                                            Belum ada transfer
                                                            gudang.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    warehouseTransfers.map(
                                                        (t, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>
                                                                    {t.date}
                                                                </TableCell>
                                                                <TableCell className="font-medium">
                                                                    {t.number}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {t.from}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {t.to}
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {t.qty}
                                                                </TableCell>
                                                            </TableRow>
                                                        ),
                                                    )
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TabsContent>

                                    <TabsContent value="invoices">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Tanggal
                                                    </TableHead>
                                                    <TableHead>Nomor</TableHead>
                                                    <TableHead className="text-right">
                                                        Qty
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Total
                                                    </TableHead>
                                                    <TableHead>
                                                        Status
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {salesInvoices.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={5}
                                                            className="h-16 text-center text-xs text-muted-foreground"
                                                        >
                                                            Belum ada tagihan
                                                            penjualan.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    salesInvoices.map(
                                                        (inv, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>
                                                                    {inv.date}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Link
                                                                        href={
                                                                            inv.href
                                                                        }
                                                                        className="font-medium text-primary hover:underline"
                                                                    >
                                                                        {
                                                                            inv.number
                                                                        }
                                                                    </Link>
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {inv.qty}{' '}
                                                                    {inv.unit}
                                                                </TableCell>
                                                                <TableCell className="text-right tabular-nums">
                                                                    {formatIdr(
                                                                        inv.total,
                                                                    )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge variant="outline">
                                                                        {
                                                                            inv.status
                                                                        }
                                                                    </Badge>
                                                                </TableCell>
                                                            </TableRow>
                                                        ),
                                                    )
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4 lg:col-span-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Spesifikasi & Pemetaan Akun
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Harga Beli
                                    </span>
                                    <span className="font-medium tabular-nums">
                                        {formatIdr(product.purchase_price)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Akun Pembelian
                                    </span>
                                    <span>{product.purchase_account}</span>
                                </div>
                                <div className="flex justify-between gap-2 border-t pt-2">
                                    <span className="text-muted-foreground">
                                        Harga Jual
                                    </span>
                                    <span className="font-medium tabular-nums">
                                        {formatIdr(product.sales_price)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Akun Penjualan
                                    </span>
                                    <span>{product.sales_account}</span>
                                </div>
                                <div className="flex justify-between gap-2 border-t pt-2">
                                    <span className="text-muted-foreground">
                                        Pelacakan Inventori
                                    </span>
                                    <Badge variant="secondary">
                                        {product.track_inventory
                                            ? 'Aktif'
                                            : 'Nonaktif'}
                                    </Badge>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Akun Persediaan
                                    </span>
                                    <span>{product.inventory_account}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Penyesuaian Stok Produk</DialogTitle>
                        <DialogDescription>
                            Tambah (+) atau kurangi (-) kuantitas stok untuk{' '}
                            {product.name}.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAdjustSubmit} className="space-y-3">
                        <div className="space-y-1.5">
                            <Label>Gudang</Label>
                            <Select
                                value={warehouseId}
                                onValueChange={setWarehouseId}
                            >
                                <SelectTrigger className="w-full">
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
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Perubahan Qty (+ / -)</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={qtyChange}
                                    onChange={(e) =>
                                        setQtyChange(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>HPP / Harga Satuan (Rp)</Label>
                                <Input
                                    type="number"
                                    value={unitCost}
                                    onChange={(e) =>
                                        setUnitCost(e.target.value)
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAdjustOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
