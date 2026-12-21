import { Head, Link, router } from '@inertiajs/react';
import {
    BarChart3,
    ChevronDown,
    ChevronUp,
    Filter,
    HelpCircle,
    LayoutGrid,
    List,
    MoreVertical,
    Package,
    Pencil,
    Plus,
    Printer,
    Search,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    BulkStatusEditDialog,
    DocumentEditDialog,
    type DocumentEditState,
} from '@/components/data-table/kledo-crud-dialogs';
import { KledoDataTable } from '@/components/data-table/kledo-data-table';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import KledoLayout from '@/layouts/kledo-layout';
import { TransferStockDialog } from './components/transfer-dialog';
import {
    transferColumns,
    warehouseColumns,
} from './components/warehouse-columns';
import {
    CreateWarehouseDialog,
    DeleteWarehouseDialog,
    EditWarehouseDialog,
} from './components/warehouse-dialogs';
import { WarehouseSummary } from './components/warehouse-summary';
import {
    TRANSFER_STATUS_OPTIONS,
    type WarehouseRow,
    type WarehousesIndexProps,
} from './types';

export default function WarehousesIndex({
    warehouses,
    transfers,
    products,
    metrics,
}: WarehousesIndexProps) {
    const [openWarehouse, setOpenWarehouse] = useState(false);
    const [openTransfer, setOpenTransfer] = useState(false);
    const [showSummary, setShowSummary] = useState(true);
    const [showStockPerWarehouse, setShowStockPerWarehouse] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [warehouseSearch, setWarehouseSearch] = useState('');
    const [onlyDefault, setOnlyDefault] = useState<'all' | 'default'>('all');
    const [editingWarehouse, setEditingWarehouse] =
        useState<WarehouseRow | null>(null);
    const [deletingWarehouse, setDeletingWarehouse] =
        useState<WarehouseRow | null>(null);
    const [editingTransfer, setEditingTransfer] =
        useState<DocumentEditState | null>(null);
    const [bulkTransferState, setBulkTransferState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const filteredWarehouses = useMemo(() => {
        const q = warehouseSearch.trim().toLowerCase();
        return warehouses.filter((w) => {
            if (onlyDefault === 'default' && !w.is_default) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                w.name.toLowerCase().includes(q) ||
                w.code.toLowerCase().includes(q)
            );
        });
    }, [warehouses, warehouseSearch, onlyDefault]);

    return (
        <KledoLayout
            breadcrumbs={[{ title: 'Inventori', href: '/warehouses' }]}
        >
            <Head title="Inventori" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Inventori
                    </h1>

                    <div className="flex flex-col items-end gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="h-9 gap-1.5"
                            >
                                <Link href="/reports">
                                    <BarChart3 className="size-3.5" />
                                    Laporan
                                </Link>
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-9 gap-1.5"
                                    >
                                        <HelpCircle className="size-3.5" />
                                        Panduan
                                        <ChevronDown className="size-3.5 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                        Cara Tambah Gudang
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setOpenTransfer(true)}
                                    >
                                        Transfer Stok Antargudang
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <div className="inline-flex items-center">
                                <Button
                                    size="sm"
                                    className="h-9 gap-1.5 rounded-r-none bg-blue-600 text-white hover:bg-blue-700"
                                    onClick={() => setOpenWarehouse(true)}
                                >
                                    <Plus className="size-3.5" />
                                    Tambah Gudang
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            size="sm"
                                            className="h-9 rounded-l-none border-l border-blue-500 bg-blue-600 px-2 text-white hover:bg-blue-700"
                                        >
                                            <ChevronDown className="size-3.5" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                setOpenWarehouse(true)
                                            }
                                        >
                                            Tambah Gudang
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                setOpenTransfer(true)
                                            }
                                        >
                                            Transfer Gabungan
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-9"
                                    >
                                        <MoreVertical className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                        onClick={() => setOpenTransfer(true)}
                                    >
                                        Transfer Stok Antargudang
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-3.5" />
                            Print
                        </Button>
                    </div>
                </div>

                {showSummary && (
                    <WarehouseSummary
                        warehouses={warehouses}
                        metrics={metrics}
                    />
                )}

                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={() => setShowSummary((prev) => !prev)}
                        className="inline-flex flex-col items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                    >
                        {showSummary ? (
                            <ChevronUp className="size-3.5" />
                        ) : (
                            <ChevronDown className="size-3.5" />
                        )}
                        <span>
                            {showSummary ? 'Tutup' : 'Lihat Selengkapnya'}
                        </span>
                    </button>
                </div>

                <div className="space-y-4 rounded-xl border bg-card p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 gap-1.5 self-start"
                                >
                                    <Filter className="size-3.5" />
                                    Filter
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="start" className="w-64 p-4">
                                <div className="space-y-3">
                                    <Label className="text-xs">
                                        Tipe Gudang
                                    </Label>
                                    <Select
                                        value={onlyDefault}
                                        onValueChange={(v) =>
                                            setOnlyDefault(
                                                v as 'all' | 'default',
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua Gudang
                                            </SelectItem>
                                            <SelectItem value="default">
                                                Gudang Utama
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </PopoverContent>
                        </Popover>

                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={warehouseSearch}
                                onChange={(e) =>
                                    setWarehouseSearch(e.target.value)
                                }
                                placeholder="Cari nama atau kode gudang..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <Label
                                htmlFor="warehouse-stock-toggle"
                                className="cursor-pointer text-xs font-normal text-muted-foreground"
                            >
                                Tampilkan stok per gudang
                            </Label>
                            <Switch
                                id="warehouse-stock-toggle"
                                checked={showStockPerWarehouse}
                                onCheckedChange={(v) =>
                                    setShowStockPerWarehouse(!!v)
                                }
                            />
                        </div>

                        <div className="inline-flex items-center gap-1">
                            <Button
                                type="button"
                                variant={
                                    viewMode === 'list' ? 'default' : 'outline'
                                }
                                size="icon"
                                className="size-8"
                                onClick={() => setViewMode('list')}
                                title="Tampilan Daftar"
                            >
                                <List className="size-4" />
                            </Button>
                            <Button
                                type="button"
                                variant={
                                    viewMode === 'grid' ? 'default' : 'outline'
                                }
                                size="icon"
                                className="size-8"
                                onClick={() => setViewMode('grid')}
                                title="Tampilan Grid"
                            >
                                <LayoutGrid className="size-4" />
                            </Button>
                        </div>
                    </div>

                    {viewMode === 'grid' ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredWarehouses.map((w) => (
                                <div
                                    key={w.id}
                                    className="overflow-hidden rounded-xl border bg-background/40 transition-colors hover:border-primary/40"
                                >
                                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-amber-200/80 via-amber-300/70 to-orange-300/80">
                                        <Package className="size-16 text-amber-800/80" />
                                    </div>
                                    <div className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <Link
                                                    href={`/warehouses/${w.id}`}
                                                    className="block truncate text-sm font-semibold text-primary hover:underline"
                                                >
                                                    {w.name}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    Kode: {w.code}
                                                </p>
                                            </div>
                                            {showStockPerWarehouse && (
                                                <div className="shrink-0 text-right text-xs whitespace-nowrap">
                                                    <p className="text-muted-foreground">
                                                        Total Kuantitas:{' '}
                                                        <span className="font-semibold text-foreground tabular-nums">
                                                            {w.total_qty}
                                                        </span>
                                                    </p>
                                                    <p className="mt-0.5 font-semibold tabular-nums">
                                                        Rp{' '}
                                                        {w.total_value.toLocaleString(
                                                            'id-ID',
                                                        )}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-3 flex items-center justify-end gap-1 border-t pt-2">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 gap-1 px-2 text-xs"
                                                onClick={() =>
                                                    setEditingWarehouse(w)
                                                }
                                            >
                                                <Pencil className="size-3" />
                                                Ubah
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 gap-1 px-2 text-xs text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    setDeletingWarehouse(w)
                                                }
                                            >
                                                <Trash2 className="size-3" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <KledoDataTable
                            columns={warehouseColumns}
                            data={filteredWarehouses}
                            searchPlaceholder="Cari gudang..."
                            getRowLabel={(row) => `${row.code} - ${row.name}`}
                            onRowEdit={setEditingWarehouse}
                            onRowDelete={(row) =>
                                router.delete(`/warehouses/${row.id}`, {
                                    preserveScroll: true,
                                })
                            }
                            onBulkDelete={(selectedRows, clear) =>
                                router.post(
                                    '/warehouses/bulk-delete',
                                    { ids: selectedRows.map((r) => r.id) },
                                    { preserveScroll: true, onSuccess: clear },
                                )
                            }
                        />
                    )}
                </div>

                <div className="space-y-4 rounded-xl border bg-card p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">
                            Transfer Gabungan
                        </h2>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs"
                            onClick={() => setOpenTransfer(true)}
                        >
                            <Plus className="size-3.5" />
                            Buat Transfer
                        </Button>
                    </div>
                    <KledoDataTable
                        columns={transferColumns}
                        data={transfers}
                        searchPlaceholder="Cari nomor transfer..."
                        getRowLabel={(row) => row.number}
                        onRowEdit={(row) =>
                            setEditingTransfer({
                                id: row.id,
                                number: row.number,
                                date: row.transfer_date_raw ?? '',
                                reference: row.reference ?? '',
                                status: row.status,
                                message: row.notes ?? '',
                            })
                        }
                        onRowDelete={(row) =>
                            router.delete(`/warehouses/transfers/${row.id}`, {
                                preserveScroll: true,
                            })
                        }
                        onBulkEdit={(selectedRows, clear) =>
                            setBulkTransferState({
                                ids: selectedRows.map((r) => r.id),
                                clear,
                            })
                        }
                        onBulkDelete={(selectedRows, clear) =>
                            router.post(
                                '/warehouses/transfers/bulk-delete',
                                { ids: selectedRows.map((r) => r.id) },
                                { preserveScroll: true, onSuccess: clear },
                            )
                        }
                    />
                </div>
            </div>

            <CreateWarehouseDialog
                open={openWarehouse}
                onOpenChange={setOpenWarehouse}
            />
            <TransferStockDialog
                open={openTransfer}
                onOpenChange={setOpenTransfer}
                warehouses={warehouses}
                products={products}
            />
            <EditWarehouseDialog
                warehouse={editingWarehouse}
                onClose={() => setEditingWarehouse(null)}
            />
            <DeleteWarehouseDialog
                warehouse={deletingWarehouse}
                onClose={() => setDeletingWarehouse(null)}
            />

            <DocumentEditDialog
                open={editingTransfer !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingTransfer(null);
                    }
                }}
                title="Ubah Transfer Gudang"
                initialData={editingTransfer}
                updateUrl={
                    editingTransfer
                        ? `/warehouses/transfers/${editingTransfer.id}`
                        : ''
                }
                dateField="transfer_date"
                dateLabel="Tanggal Transfer"
                messageField="notes"
                statusOptions={TRANSFER_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkTransferState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkTransferState(null);
                    }
                }}
                title="Ubah Status Massal Transfer"
                selectedIds={bulkTransferState?.ids ?? []}
                postUrl="/warehouses/transfers/bulk-update"
                statusOptions={TRANSFER_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkTransferState?.clear();
                    setBulkTransferState(null);
                }}
            />
        </KledoLayout>
    );
}
