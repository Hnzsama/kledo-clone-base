import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface SimpleOption {
    id: number;
    name: string;
}

interface ProductOption {
    id: number;
    name: string;
    sku: string;
    unit_name: string;
    stock_by_warehouse: Record<string, number>;
}

interface CanvasLine {
    product_id: string;
    qty_taken: number;
}

interface Props {
    nextNumber: string;
    warehouses: SimpleOption[];
    salesUsers: SimpleOption[];
    helpers: SimpleOption[];
    routes: SimpleOption[];
    tags: SimpleOption[];
    products: ProductOption[];
}

export default function ZapCanvassingCreate({
    nextNumber,
    warehouses,
    salesUsers,
    helpers,
    routes,
    tags,
    products,
}: Props) {
    const today = new Date().toISOString().slice(0, 10);

    const [number, setNumber] = useState(nextNumber);
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    const [warehouseId, setWarehouseId] = useState(
        warehouses[0] ? String(warehouses[0].id) : '',
    );
    const [salesPersonId, setSalesPersonId] = useState(
        salesUsers[0] ? String(salesUsers[0].id) : '',
    );
    const [helperId, setHelperId] = useState('');
    const [routeId, setRouteId] = useState(
        routes[0] ? String(routes[0].id) : '',
    );
    const [reference, setReference] = useState('');
    const [tagId, setTagId] = useState('');
    const [notes, setNotes] = useState('');
    const [lines, setLines] = useState<CanvasLine[]>([
        {
            product_id: products[0] ? String(products[0].id) : '',
            qty_taken: 10,
        },
    ]);
    const [submitting, setSubmitting] = useState(false);

    const addLine = () => {
        setLines((prev) => [
            ...prev,
            {
                product_id: products[0] ? String(products[0].id) : '',
                qty_taken: 1,
            },
        ]);
    };

    const removeLine = (index: number) => {
        setLines((prev) =>
            prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
        );
    };

    const updateLine = (index: number, patch: Partial<CanvasLine>) => {
        setLines((prev) =>
            prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/zap/canvassing',
            {
                number,
                start_date: startDate,
                end_date: endDate,
                canvas_warehouse_id: warehouseId ? Number(warehouseId) : null,
                sales_person_id: Number(salesPersonId),
                helper_contact_id: helperId ? Number(helperId) : null,
                route_id: routeId ? Number(routeId) : null,
                reference: reference || null,
                tag_id: tagId ? Number(tagId) : null,
                notes: notes || null,
                items: lines
                    .filter((l) => l.product_id && l.qty_taken > 0)
                    .map((l) => ({
                        product_id: Number(l.product_id),
                        qty_taken: Number(l.qty_taken),
                    })),
            },
            {
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Canvassing', href: '/zap/canvassing' },
                { title: 'Tambah Canvassing', href: '/zap/canvassing/create' },
            ]}
        >
            <Head title="Tambah Canvassing" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            asChild
                        >
                            <Link href="/zap/canvassing" className="gap-1.5">
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Tambah Canvassing
                        </h1>
                    </div>
                    <Button type="submit" disabled={submitting}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-1.5">
                            <Label>Tanggal Mulai *</Label>
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tanggal Selesai *</Label>
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Gudang Kanvas *</Label>
                            <Select
                                value={warehouseId || '__none'}
                                onValueChange={(v) =>
                                    setWarehouseId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Gudang" />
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
                            <Label>Nomor *</Label>
                            <Input
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Sales *</Label>
                            <Select
                                value={salesPersonId || '__none'}
                                onValueChange={(v) =>
                                    setSalesPersonId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Sales" />
                                </SelectTrigger>
                                <SelectContent>
                                    {salesUsers.map((u) => (
                                        <SelectItem
                                            key={u.id}
                                            value={String(u.id)}
                                        >
                                            {u.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Helper</Label>
                            <Select
                                value={helperId || '__none'}
                                onValueChange={(v) =>
                                    setHelperId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Helper" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Pilih Helper
                                    </SelectItem>
                                    {helpers.map((h) => (
                                        <SelectItem
                                            key={h.id}
                                            value={String(h.id)}
                                        >
                                            {h.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Rute</Label>
                            <Select
                                value={routeId || '__none'}
                                onValueChange={(v) =>
                                    setRouteId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Rute" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Pilih Rute
                                    </SelectItem>
                                    {routes.map((r) => (
                                        <SelectItem
                                            key={r.id}
                                            value={String(r.id)}
                                        >
                                            {r.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Referensi</Label>
                            <Input
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Referensi tugas kanvas"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tag</Label>
                            <Select
                                value={tagId || '__none'}
                                onValueChange={(v) =>
                                    setTagId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Tag" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Pilih Tag
                                    </SelectItem>
                                    {tags.map((t) => (
                                        <SelectItem
                                            key={t.id}
                                            value={String(t.id)}
                                        >
                                            {t.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                            <Label>Catatan</Label>
                            <Textarea
                                rows={2}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Catatan persiapan stok atau area kunjungan"
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
                        <CardTitle className="text-sm">
                            Daftar Barang Muatan Canvassing
                        </CardTitle>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addLine}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <Plus className="size-3.5" />
                            Tambah baris
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produk</TableHead>
                                    <TableHead className="text-right">
                                        Qty Tersedia
                                    </TableHead>
                                    <TableHead className="w-32 text-right">
                                        Qty
                                    </TableHead>
                                    <TableHead>Satuan</TableHead>
                                    <TableHead className="w-14" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lines.map((line, index) => {
                                    const product = products.find(
                                        (p) => String(p.id) === line.product_id,
                                    );
                                    const availableStock =
                                        product && warehouseId
                                            ? (product.stock_by_warehouse[
                                                  warehouseId
                                              ] ?? 0)
                                            : 0;

                                    return (
                                        <TableRow key={index}>
                                            <TableCell>
                                                <Select
                                                    value={line.product_id}
                                                    onValueChange={(v) =>
                                                        updateLine(index, {
                                                            product_id: v,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Pilih Produk" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {products.map((p) => (
                                                            <SelectItem
                                                                key={p.id}
                                                                value={String(
                                                                    p.id,
                                                                )}
                                                            >
                                                                {p.sku} -{' '}
                                                                {p.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                                                {availableStock.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={line.qty_taken}
                                                    onChange={(e) =>
                                                        updateLine(index, {
                                                            qty_taken: Number(
                                                                e.target.value,
                                                            ),
                                                        })
                                                    }
                                                    className="h-8 text-right tabular-nums"
                                                />
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                {product?.unit_name ?? 'Pcs'}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive"
                                                    onClick={() =>
                                                        removeLine(index)
                                                    }
                                                    disabled={
                                                        lines.length === 1
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </form>
        </KledoLayout>
    );
}
