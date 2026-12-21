import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { DateRangeValue } from '@/components/data-table/date-range-picker';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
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
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface CanvassingRow {
    id: number;
    number: string;
    reference: string;
    start_date: string;
    end_date: string;
    days_count: number;
    sales_name: string;
    status: string;
    status_label: string;
    tag_name: string;
    product_types_count: number;
    qty_items: number;
    total_sales: number;
    checkin_count: number;
    notes: string;
}

interface Props {
    canvassings: CanvassingRow[];
    filters: { status: string };
}

export default function ZapCanvassingIndex({ canvassings, filters }: Props) {
    const [activeStatus, setActiveStatus] = useState(filters.status || 'all');
    const [dateRange, setDateRange] = useState<DateRangeValue>({});
    const [editing, setEditing] = useState<CanvassingRow | null>(null);
    const [editForm, setEditForm] = useState({
        status: 'active',
        reference: '',
        total_sales: '0',
        checkin_count: '0',
        notes: '',
    });
    const [saving, setSaving] = useState(false);

    const openEdit = (row: CanvassingRow) => {
        setEditing(row);
        setEditForm({
            status: row.status,
            reference: row.reference === '-' ? '' : row.reference,
            total_sales: String(row.total_sales),
            checkin_count: String(row.checkin_count),
            notes: row.notes || '',
        });
    };

    const handleSaveEdit = () => {
        if (!editing) {
            return;
        }
        setSaving(true);
        router.put(
            `/zap/canvassing/${editing.id}`,
            {
                status: editForm.status,
                reference: editForm.reference || null,
                total_sales: Number(editForm.total_sales || 0),
                checkin_count: Number(editForm.checkin_count || 0),
                notes: editForm.notes || null,
            },
            {
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setEditing(null);
                    toast.success('Data canvassing diperbarui.');
                },
            },
        );
    };

    const handleDelete = (row: CanvassingRow) => {
        router.delete(`/zap/canvassing/${row.id}`);
    };

    const handleBulkDelete = (
        rows: CanvassingRow[],
        clearSelection: () => void,
    ) => {
        router.post(
            '/zap/canvassing/bulk-delete',
            { ids: rows.map((r) => r.id) },
            { onSuccess: () => clearSelection() },
        );
    };

    const filteredData = useMemo(() => {
        return canvassings.filter((row) => {
            if (activeStatus !== 'all' && row.status !== activeStatus) {
                return false;
            }
            if (dateRange.from && row.start_date < dateRange.from) {
                return false;
            }
            if (dateRange.to && row.start_date > dateRange.to) {
                return false;
            }
            return true;
        });
    }, [canvassings, activeStatus, dateRange]);

    const columns: ColumnDef<CanvassingRow>[] = [
        {
            accessorKey: 'number',
            meta: { label: 'Nomor' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nomor"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <span className="font-medium text-primary">
                    {row.original.number}
                </span>
            ),
        },
        {
            accessorKey: 'reference',
            meta: { label: 'Referensi' },
            header: 'Referensi',
        },
        {
            accessorKey: 'start_date',
            meta: { label: 'Tanggal Mulai' },
            header: 'Tanggal Mulai',
        },
        {
            accessorKey: 'end_date',
            meta: { label: 'Tanggal Akhir' },
            header: 'Tanggal Akhir',
        },
        {
            accessorKey: 'days_count',
            meta: { label: 'Jumlah Hari' },
            header: 'Jumlah Hari',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {row.original.days_count} hari
                </span>
            ),
        },
        {
            accessorKey: 'sales_name',
            meta: { label: 'Sales' },
            header: 'Sales',
        },
        {
            accessorKey: 'status_label',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge
                    variant={
                        row.original.status === 'completed'
                            ? 'secondary'
                            : 'default'
                    }
                >
                    {row.original.status_label}
                </Badge>
            ),
        },
        {
            accessorKey: 'tag_name',
            meta: { label: 'Tag' },
            header: 'Tag',
        },
        {
            accessorKey: 'product_types_count',
            meta: { label: 'Jenis Produk' },
            header: () => <div className="text-right">Jenis Produk</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    {row.original.product_types_count}
                </div>
            ),
        },
        {
            accessorKey: 'qty_items',
            meta: { label: 'Qty Item' },
            header: () => <div className="text-right">Qty Item</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    {row.original.qty_items.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'total_sales',
            meta: { label: 'Penjualan' },
            header: () => <div className="text-right">Penjualan</div>,
            cell: ({ row }) => (
                <div className="text-right font-medium tabular-nums">
                    Rp {row.original.total_sales.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'checkin_count',
            meta: { label: 'Checkin' },
            header: () => <div className="text-right">Checkin</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    {row.original.checkin_count}
                </div>
            ),
        },
    ];

    const countBy = (st: string) =>
        canvassings.filter((c) => c.status === st).length;

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Canvassing', href: '/zap/canvassing' },
            ]}
        >
            <Head title="Canvassing" />

            <KledoDataTable
                title="Canvassing"
                columns={columns}
                data={filteredData}
                statusTabs={[
                    { value: 'all', label: 'Semua', count: canvassings.length },
                    { value: 'draft', label: 'Draft', count: countBy('draft') },
                    {
                        value: 'active',
                        label: 'Aktif',
                        count: countBy('active'),
                    },
                    {
                        value: 'stock_locked',
                        label: 'Stok Terkunci',
                        count: countBy('stock_locked'),
                    },
                    {
                        value: 'ongoing',
                        label: 'Berlangsung',
                        count: countBy('ongoing'),
                    },
                    {
                        value: 'stock_returned',
                        label: 'Stok Dikembalikan',
                        count: countBy('stock_returned'),
                    },
                    {
                        value: 'completed',
                        label: 'Selesai',
                        count: countBy('completed'),
                    },
                ]}
                activeStatus={activeStatus}
                onStatusChange={setActiveStatus}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                searchPlaceholder="Cari nomor, referensi, atau sales..."
                createLabel="Tambah"
                onCreate={() => router.get('/zap/canvassing/create')}
                onPrint={() => window.print()}
                onRowEdit={openEdit}
                onRowDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
                getRowLabel={(r) => r.number}
                emptyMessage="Belum ada data canvassing."
            />

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditing(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Canvassing {editing?.number}
                        </DialogTitle>
                        <DialogDescription>
                            Perbarui status canvassing, total penjualan, dan
                            jumlah check-in.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="space-y-1.5">
                            <Label>Status</Label>
                            <Select
                                value={editForm.status}
                                onValueChange={(v) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        status: v,
                                    }))
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="active">
                                        Aktif
                                    </SelectItem>
                                    <SelectItem value="stock_locked">
                                        Stok Terkunci
                                    </SelectItem>
                                    <SelectItem value="ongoing">
                                        Berlangsung
                                    </SelectItem>
                                    <SelectItem value="stock_returned">
                                        Stok Dikembalikan
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Selesai
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Total Penjualan (Rp)</Label>
                                <Input
                                    type="number"
                                    value={editForm.total_sales}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            total_sales: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Jumlah Checkin</Label>
                                <Input
                                    type="number"
                                    value={editForm.checkin_count}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            checkin_count: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Referensi</Label>
                            <Input
                                value={editForm.reference}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        reference: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Catatan</Label>
                            <Textarea
                                rows={2}
                                value={editForm.notes}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        notes: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditing(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            disabled={saving}
                            onClick={handleSaveEdit}
                        >
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
