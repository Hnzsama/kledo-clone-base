import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    warehouse: {
        id: number;
        name: string;
        code: string;
        address: string;
    };
    kpis: {
        total_stock: number;
        total_value: number;
        avg_hpp: number;
    };
    products: Array<{
        product_id: number;
        name: string;
        sku: string;
        category: string;
        qty: number;
        unit: string;
        hpp: number;
        value: number;
    }>;
    movements: Array<{
        date: string;
        product_name: string;
        product_id: number;
        type: string;
        qty_change: number;
        unit_cost: number;
    }>;
}

export default function WarehouseShow({
    warehouse,
    kpis,
    products,
    movements,
}: Props) {
    const [search, setSearch] = useState('');

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return products;
        }
        return products.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q),
        );
    }, [products, search]);

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Inventori', href: '/warehouses' },
                {
                    title: `${warehouse.name} (${warehouse.code})`,
                    href: `/warehouses/${warehouse.id}`,
                },
            ]}
        >
            <Head title={`Gudang - ${warehouse.name}`} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/warehouses">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {warehouse.name}
                                </h1>
                                <Badge variant="outline">
                                    {warehouse.code}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {warehouse.address}
                            </p>
                        </div>
                    </div>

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

                <div className="grid gap-3 sm:grid-cols-3">
                    <Card className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Total Stok
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {kpis.total_stock.toLocaleString('id-ID')}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-amber-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Total Nilai Produk
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(kpis.total_value)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-rose-500">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Rata-Rata HPP
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(kpis.avg_hpp)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-col gap-2 border-b pb-3 sm:flex-row sm:items-center sm:justify-between">
                        <CardTitle className="text-sm">
                            Daftar Stok Produk di Gudang ({products.length})
                        </CardTitle>
                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau SKU produk..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nama Produk</TableHead>
                                    <TableHead>Kode / SKU</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead className="text-right">
                                        Qty
                                    </TableHead>
                                    <TableHead>Satuan</TableHead>
                                    <TableHead className="text-right">
                                        Nilai
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="h-20 text-center text-muted-foreground"
                                        >
                                            Belum ada stok produk di gudang ini.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredProducts.map((p) => (
                                        <TableRow key={p.product_id}>
                                            <TableCell className="font-medium">
                                                <Link
                                                    href={`/products/${p.product_id}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {p.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{p.sku}</TableCell>
                                            <TableCell>{p.category}</TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {p.qty.toLocaleString('id-ID')}
                                            </TableCell>
                                            <TableCell>{p.unit}</TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatIdr(p.value)}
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
                            Riwayat Pergerakan Stok Gudang
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Produk</TableHead>
                                    <TableHead>Tipe</TableHead>
                                    <TableHead className="text-right">
                                        Perubahan Qty
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Biaya Satuan
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {movements.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="h-16 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada riwayat pergerakan stok.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    movements.map((m, i) => (
                                        <TableRow key={i}>
                                            <TableCell>{m.date}</TableCell>
                                            <TableCell>
                                                <Link
                                                    href={`/products/${m.product_id}`}
                                                    className="font-medium text-primary hover:underline"
                                                >
                                                    {m.product_name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {m.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {m.qty_change > 0
                                                    ? `+${m.qty_change}`
                                                    : m.qty_change}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatIdr(m.unit_cost)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </KledoLayout>
    );
}
