import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { AlertTriangle, PackageCheck, PackageX, Tag } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    KledoDataTable,
    SortableHeader,
    type SummaryCardItem,
} from '@/components/data-table/kledo-data-table';
import {
    KledoFilterPanel,
    type KledoFilterValues,
} from '@/components/data-table/kledo-filter-panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface ProductRow {
    id: number;
    name: string;
    sku: string | null;
    category_id: number | null;
    category_name: string;
    unit_id: number | null;
    unit_name: string;
    purchase_price: number;
    sales_price: number;
    min_stock_qty: number;
    description: string | null;
    qty: number;
    hpp: number;
    track_inventory: boolean;
    warehouse_stocks: Record<string, number>;
}

interface OptionItem {
    id: number;
    name: string;
}

interface ProductSummary {
    available_count: number;
    low_stock_count: number;
    out_of_stock_count: number;
    total_stock: number;
    total_value: number;
    total_hpp: number;
    total_types: number;
}

interface Props {
    products: ProductRow[];
    categories: OptionItem[];
    units: OptionItem[];
    warehouses: OptionItem[];
    filters: {
        category_id?: string;
        warehouse_id?: string;
        stock_status?: string;
    };
    summary: ProductSummary;
}

export default function ProductsIndex({
    products,
    categories,
    units,
    warehouses,
    filters,
    summary,
}: Props) {
    const [showStockPerWarehouse, setShowStockPerWarehouse] = useState(false);
    const [filterValues, setFilterValues] = useState<KledoFilterValues>({
        product_category_id: filters.category_id ?? '',
        warehouse_id: filters.warehouse_id ?? '',
    });

    const [editingProduct, setEditingProduct] = useState<ProductRow | null>(
        null,
    );
    const editForm = useForm({
        name: '',
        sku: '',
        category_id: '',
        unit_id: '',
        purchase_price: '',
        sales_price: '',
        min_stock_qty: '',
        description: '',
    });

    const [bulkEditState, setBulkEditState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);
    const [bulkCategory, setBulkCategory] = useState('');
    const [bulkUnit, setBulkUnit] = useState('');
    const [bulkPurchasePrice, setBulkPurchasePrice] = useState('');
    const [bulkSalesPrice, setBulkSalesPrice] = useState('');

    const openEdit = (row: ProductRow) => {
        setEditingProduct(row);
        editForm.setData({
            name: row.name,
            sku: row.sku ?? '',
            category_id: row.category_id ? String(row.category_id) : '',
            unit_id: row.unit_id ? String(row.unit_id) : '',
            purchase_price: String(row.purchase_price),
            sales_price: String(row.sales_price),
            min_stock_qty: String(row.min_stock_qty ?? 0),
            description: row.description ?? '',
        });
    };

    const applyFilters = (
        extra: KledoFilterValues = filterValues,
        stockStatus = filters.stock_status ?? '',
    ) => {
        router.get(
            '/products',
            {
                ...(extra.product_category_id
                    ? { product_category_id: extra.product_category_id }
                    : {}),
                ...(extra.warehouse_id
                    ? { warehouse_id: extra.warehouse_id }
                    : {}),
                ...(stockStatus ? { stock_status: stockStatus } : {}),
            },
            { preserveState: true },
        );
    };

    const summaryCards: SummaryCardItem[] = [
        {
            title: 'Produk Stok Tersedia',
            value: summary.available_count,
            accentColor: 'emerald',
            icon: <PackageCheck className="size-4" />,
            onClick: () => applyFilters(filterValues, 'available'),
        },
        {
            title: 'Produk Stok Hampir Habis',
            value: summary.low_stock_count,
            accentColor: 'amber',
            icon: <AlertTriangle className="size-4" />,
            onClick: () => applyFilters(filterValues, 'low'),
        },
        {
            title: 'Produk Stok Habis',
            value: summary.out_of_stock_count,
            accentColor: 'rose',
            icon: <PackageX className="size-4" />,
            onClick: () => applyFilters(filterValues, 'out'),
        },
        {
            title: 'Total Stok',
            value: summary.total_stock.toLocaleString('id-ID'),
            accentColor: 'blue',
            icon: <PackageCheck className="size-4" />,
        },
        {
            title: 'Total Nilai Produk',
            value: `Rp ${summary.total_value.toLocaleString('id-ID')}`,
            accentColor: 'amber',
            icon: <Tag className="size-4" />,
        },
        {
            title: 'Total HPP',
            value: `Rp ${summary.total_hpp.toLocaleString('id-ID')}`,
            accentColor: 'orange',
            icon: <Tag className="size-4" />,
        },
        {
            title: 'Total Jenis Produk',
            value: summary.total_types,
            accentColor: 'emerald',
            icon: <PackageCheck className="size-4" />,
        },
    ];

    const columns = useMemo<ColumnDef<ProductRow>[]>(() => {
        const baseColumns: ColumnDef<ProductRow>[] = [
            {
                accessorKey: 'name',
                meta: { label: 'Nama' },
                header: ({ column }) => (
                    <SortableHeader
                        label="Nama"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === 'asc')
                        }
                    />
                ),
                cell: ({ row }) => (
                    <div>
                        <Link
                            href={`/products/${row.original.id}`}
                            className="font-medium text-primary hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        {row.original.track_inventory && (
                            <Badge
                                variant="secondary"
                                className="mt-0.5 text-[10px]"
                            >
                                Terlacak
                            </Badge>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'sku',
                meta: { label: 'Kode/SKU' },
                header: 'Kode/SKU',
                cell: ({ row }) => (
                    <span className="font-mono text-xs">
                        {row.original.sku ?? '-'}
                    </span>
                ),
            },
            {
                accessorKey: 'category_name',
                meta: { label: 'Kategori' },
                header: 'Kategori',
            },
            {
                accessorKey: 'unit_name',
                meta: { label: 'Satuan' },
                header: 'Satuan',
            },
            {
                accessorKey: 'purchase_price',
                meta: { label: 'Harga Beli' },
                header: () => <div className="text-right">Harga Beli</div>,
                cell: ({ row }) => (
                    <div className="text-right tabular-nums">
                        Rp {row.original.purchase_price.toLocaleString('id-ID')}
                    </div>
                ),
            },
            {
                accessorKey: 'sales_price',
                meta: { label: 'Harga Jual' },
                header: () => <div className="text-right">Harga Jual</div>,
                cell: ({ row }) => (
                    <div className="text-right font-medium tabular-nums">
                        Rp {row.original.sales_price.toLocaleString('id-ID')}
                    </div>
                ),
            },
            {
                accessorKey: 'qty',
                meta: { label: 'Qty' },
                header: () => <div className="text-right">Qty</div>,
                cell: ({ row }) => (
                    <div className="text-right tabular-nums">
                        {row.original.qty}
                    </div>
                ),
            },
            {
                accessorKey: 'hpp',
                meta: { label: 'HPP' },
                header: () => <div className="text-right">HPP</div>,
                cell: ({ row }) => (
                    <div className="text-right tabular-nums">
                        Rp {row.original.hpp.toLocaleString('id-ID')}
                    </div>
                ),
            },
        ];

        if (!showStockPerWarehouse) {
            return baseColumns;
        }

        const warehouseColumns: ColumnDef<ProductRow>[] = warehouses.map(
            (wh) => ({
                id: `warehouse_${wh.id}`,
                meta: { label: `Stok ${wh.name}` },
                header: () => <div className="text-right">{wh.name}</div>,
                cell: ({ row }) => (
                    <div className="text-right tabular-nums">
                        {row.original.warehouse_stocks[String(wh.id)] ?? 0}
                    </div>
                ),
            }),
        );

        return [...baseColumns, ...warehouseColumns];
    }, [showStockPerWarehouse, warehouses]);

    return (
        <KledoLayout breadcrumbs={[{ title: 'Produk', href: '/products' }]}>
            <Head title="Produk" />
            <KledoDataTable
                title="Produk"
                summaryCards={summaryCards}
                columns={columns}
                data={products}
                searchPlaceholder="Cari"
                headerExtraActions={
                    <Button
                        size="sm"
                        className="h-9 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={() => router.visit('/products/create')}
                    >
                        <Tag className="size-3.5" />
                        Aturan Harga
                    </Button>
                }
                reportHref="/reports"
                guideItems={[
                    { label: 'Cara Tambah Produk' },
                    { label: 'Kelola Stok & HPP' },
                ]}
                createLabel="Tambah"
                onCreate={() => router.visit('/products/create')}
                importMenuItems={[
                    {
                        label: 'Ekspor CSV',
                        onClick: () => {
                            window.location.href = '/products/export';
                        },
                    },
                ]}
                onExport={() => {
                    window.location.href = '/products/export';
                }}
                onPrint={() => window.print()}
                getRowLabel={(row) => row.name}
                onRowEdit={openEdit}
                onRowDelete={(row) =>
                    router.delete(`/products/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) => {
                    setBulkCategory('');
                    setBulkUnit('');
                    setBulkPurchasePrice('');
                    setBulkSalesPrice('');
                    setBulkEditState({
                        ids: selectedRows.map((r) => r.id),
                        clear,
                    });
                }}
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/products/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                filterContent={
                    <KledoFilterPanel
                        values={filterValues}
                        onChange={setFilterValues}
                        options={{
                            productCategories: categories.map((c) => ({
                                value: String(c.id),
                                label: c.name,
                            })),
                            warehouses: warehouses.map((w) => ({
                                value: String(w.id),
                                label: w.name,
                            })),
                        }}
                        onApply={() => applyFilters(filterValues, '')}
                        onReset={() => {
                            setFilterValues({});
                            applyFilters({}, '');
                        }}
                    />
                }
                toolbarExtraControls={
                    <div className="flex items-center gap-2 pl-1">
                        <Switch
                            id="show-stock-per-warehouse"
                            checked={showStockPerWarehouse}
                            onCheckedChange={(checked) =>
                                setShowStockPerWarehouse(!!checked)
                            }
                        />
                        <Label
                            htmlFor="show-stock-per-warehouse"
                            className="cursor-pointer text-xs font-normal text-muted-foreground"
                        >
                            Tampilkan stok per gudang
                        </Label>
                    </div>
                }
            />

            <Dialog
                open={editingProduct !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingProduct(null);
                    }
                }}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Ubah Produk</DialogTitle>
                        <DialogDescription>
                            Perbarui informasi produk tanpa memutus histori
                            transaksi & stok.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingProduct) {
                                return;
                            }
                            editForm.put(`/products/${editingProduct.id}`, {
                                preserveScroll: true,
                                onSuccess: () => setEditingProduct(null),
                            });
                        }}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Nama Produk *</Label>
                            <Input
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>SKU</Label>
                            <Input
                                value={editForm.data.sku}
                                onChange={(e) =>
                                    editForm.setData('sku', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Min. Stok</Label>
                            <Input
                                type="number"
                                min={0}
                                value={editForm.data.min_stock_qty}
                                onChange={(e) =>
                                    editForm.setData(
                                        'min_stock_qty',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kategori</Label>
                            <Select
                                value={editForm.data.category_id || 'none'}
                                onValueChange={(v) =>
                                    editForm.setData(
                                        'category_id',
                                        v === 'none' ? '' : v,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Umum</SelectItem>
                                    {categories.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Satuan</Label>
                            <Select
                                value={editForm.data.unit_id || 'none'}
                                onValueChange={(v) =>
                                    editForm.setData(
                                        'unit_id',
                                        v === 'none' ? '' : v,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih satuan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Default
                                    </SelectItem>
                                    {units.map((u) => (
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
                            <Label>Harga Beli *</Label>
                            <Input
                                type="number"
                                min={0}
                                value={editForm.data.purchase_price}
                                onChange={(e) =>
                                    editForm.setData(
                                        'purchase_price',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Harga Jual *</Label>
                            <Input
                                type="number"
                                min={0}
                                value={editForm.data.sales_price}
                                onChange={(e) =>
                                    editForm.setData(
                                        'sales_price',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Deskripsi</Label>
                            <Textarea
                                value={editForm.data.description}
                                onChange={(e) =>
                                    editForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                rows={2}
                            />
                        </div>
                        <DialogFooter className="sm:col-span-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingProduct(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                            >
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={bulkEditState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkEditState(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Massal Produk ({bulkEditState?.ids.length ?? 0}{' '}
                            produk)
                        </DialogTitle>
                        <DialogDescription>
                            Kosongkan kolom yang tidak ingin diubah.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!bulkEditState) {
                                return;
                            }
                            router.post(
                                '/products/bulk-update',
                                {
                                    ids: bulkEditState.ids,
                                    ...(bulkCategory
                                        ? { category_id: Number(bulkCategory) }
                                        : {}),
                                    ...(bulkUnit
                                        ? { unit_id: Number(bulkUnit) }
                                        : {}),
                                    ...(bulkPurchasePrice !== ''
                                        ? {
                                              purchase_price:
                                                  Number(bulkPurchasePrice),
                                          }
                                        : {}),
                                    ...(bulkSalesPrice !== ''
                                        ? {
                                              sales_price:
                                                  Number(bulkSalesPrice),
                                          }
                                        : {}),
                                },
                                {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        bulkEditState.clear();
                                        setBulkEditState(null);
                                    },
                                },
                            );
                        }}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="space-y-1.5">
                            <Label>Kategori Baru</Label>
                            <Select
                                value={bulkCategory || 'skip'}
                                onValueChange={(v) =>
                                    setBulkCategory(v === 'skip' ? '' : v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Tidak diubah" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="skip">
                                        Tidak diubah
                                    </SelectItem>
                                    {categories.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Satuan Baru</Label>
                            <Select
                                value={bulkUnit || 'skip'}
                                onValueChange={(v) =>
                                    setBulkUnit(v === 'skip' ? '' : v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Tidak diubah" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="skip">
                                        Tidak diubah
                                    </SelectItem>
                                    {units.map((u) => (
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
                            <Label>Harga Beli Baru</Label>
                            <Input
                                type="number"
                                min={0}
                                value={bulkPurchasePrice}
                                onChange={(e) =>
                                    setBulkPurchasePrice(e.target.value)
                                }
                                placeholder="Kosongkan jika tetap"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Harga Jual Baru</Label>
                            <Input
                                type="number"
                                min={0}
                                value={bulkSalesPrice}
                                onChange={(e) =>
                                    setBulkSalesPrice(e.target.value)
                                }
                                placeholder="Kosongkan jika tetap"
                            />
                        </div>
                        <DialogFooter className="sm:col-span-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setBulkEditState(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit">
                                Terapkan ke {bulkEditState?.ids.length ?? 0}{' '}
                                Produk
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
