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

interface RecapInvoiceRow {
    id: number;
    number: string;
    reference: string;
    recap_date: string;
    end_date: string | null;
    collector_contact_id: string;
    collector_name: string;
    tag_name: string | null;
    status: string;
    status_label: string;
    remaining_amount: number;
    total: number;
    items_count: number;
    message: string;
}

interface ContactOption {
    id: number;
    name: string;
}

interface Props {
    recaps: RecapInvoiceRow[];
    filters: { status: string };
    collectors: ContactOption[];
}

export default function ZapRecapInvoicesIndex({
    recaps,
    filters,
    collectors,
}: Props) {
    const [activeStatus, setActiveStatus] = useState(filters.status || 'all');
    const [dateRange, setDateRange] = useState<DateRangeValue>({});
    const [editing, setEditing] = useState<RecapInvoiceRow | null>(null);
    const [editForm, setEditForm] = useState({
        status: 'active',
        collector_contact_id: '',
        reference: '',
        message: '',
    });
    const [saving, setSaving] = useState(false);

    const openEdit = (row: RecapInvoiceRow) => {
        setEditing(row);
        setEditForm({
            status: row.status,
            collector_contact_id: row.collector_contact_id,
            reference: row.reference === '-' ? '' : row.reference,
            message: row.message || '',
        });
    };

    const handleSaveEdit = () => {
        if (!editing) {
            return;
        }
        setSaving(true);
        router.put(
            `/zap/recap-invoices/${editing.id}`,
            {
                status: editForm.status,
                collector_contact_id: editForm.collector_contact_id
                    ? Number(editForm.collector_contact_id)
                    : null,
                reference: editForm.reference || null,
                message: editForm.message || null,
            },
            {
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setEditing(null);
                    toast.success('Rekap tagihan diperbarui.');
                },
            },
        );
    };

    const handleDelete = (row: RecapInvoiceRow) => {
        router.delete(`/zap/recap-invoices/${row.id}`);
    };

    const handleBulkDelete = (
        rows: RecapInvoiceRow[],
        clearSelection: () => void,
    ) => {
        router.post(
            '/zap/recap-invoices/bulk-delete',
            { ids: rows.map((r) => r.id) },
            { onSuccess: () => clearSelection() },
        );
    };

    const filteredData = useMemo(() => {
        return recaps.filter((row) => {
            if (activeStatus !== 'all' && row.status !== activeStatus) {
                return false;
            }
            if (dateRange.from && row.recap_date < dateRange.from) {
                return false;
            }
            if (dateRange.to && row.recap_date > dateRange.to) {
                return false;
            }
            return true;
        });
    }, [recaps, activeStatus, dateRange]);

    const columns: ColumnDef<RecapInvoiceRow>[] = [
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
            accessorKey: 'recap_date',
            meta: { label: 'Tanggal' },
            header: ({ column }) => (
                <SortableHeader
                    label="Tanggal"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <span>
                    {row.original.recap_date}
                    {row.original.end_date
                        ? ` s/d ${row.original.end_date}`
                        : ''}
                </span>
            ),
        },
        {
            accessorKey: 'collector_name',
            meta: { label: 'Penagih' },
            header: 'Penagih',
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
            accessorKey: 'remaining_amount',
            meta: { label: 'Sisa Tagihan' },
            header: () => <div className="text-right">Sisa Tagihan</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.remaining_amount.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'total',
            meta: { label: 'Total' },
            header: () => <div className="text-right">Total</div>,
            cell: ({ row }) => (
                <div className="text-right font-medium tabular-nums">
                    Rp {row.original.total.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Rekap Tagihan', href: '/zap/recap-invoices' },
            ]}
        >
            <Head title="Rekap Tagihan" />

            <KledoDataTable
                title="Rekap Tagihan"
                columns={columns}
                data={filteredData}
                statusTabs={[
                    { value: 'all', label: 'Semua', count: recaps.length },
                    {
                        value: 'active',
                        label: 'Aktif',
                        count: recaps.filter((r) => r.status === 'active')
                            .length,
                    },
                    {
                        value: 'completed',
                        label: 'Selesai',
                        count: recaps.filter((r) => r.status === 'completed')
                            .length,
                    },
                ]}
                activeStatus={activeStatus}
                onStatusChange={setActiveStatus}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
                searchPlaceholder="Cari nomor, referensi, atau penagih..."
                createLabel="Tambah"
                onCreate={() => router.get('/zap/recap-invoices/create')}
                onPrint={() => window.print()}
                onRowEdit={openEdit}
                onRowDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
                getRowLabel={(r) => r.number}
                emptyMessage="Belum ada data rekap tagihan."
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
                            Ubah Rekap Tagihan {editing?.number}
                        </DialogTitle>
                        <DialogDescription>
                            Perbarui status penagihan, penagih, atau referensi.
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
                                    <SelectItem value="active">
                                        Aktif
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Selesai
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Penagih / Kolektor</Label>
                            <Select
                                value={
                                    editForm.collector_contact_id || '__none'
                                }
                                onValueChange={(v) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        collector_contact_id:
                                            v === '__none' ? '' : v,
                                    }))
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Kolektor" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        - Tidak Ditentukan -
                                    </SelectItem>
                                    {collectors.map((c) => (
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
                            <Label>Pesan</Label>
                            <Textarea
                                rows={2}
                                value={editForm.message}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        message: e.target.value,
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
