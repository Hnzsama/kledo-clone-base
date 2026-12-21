import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { DateRangeValue } from '@/components/data-table/date-range-picker';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import { Alert, AlertDescription } from '@/components/ui/alert';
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

interface RecapDeliveryRow {
    id: number;
    number: string;
    reference: string;
    recap_date: string;
    shipping_company_name: string;
    fleet_id: string;
    fleet_name: string;
    driver_contact_id: string;
    driver_name: string;
    status: string;
    status_label: string;
    items_count: number;
    message: string;
}

interface FleetOption {
    id: number;
    name: string;
    plate_number: string;
}

interface ContactOption {
    id: number;
    name: string;
}

interface Props {
    recaps: RecapDeliveryRow[];
    filters: { status: string };
    fleets: FleetOption[];
    drivers: ContactOption[];
}

export default function ZapRecapDeliveriesIndex({
    recaps,
    filters,
    fleets,
    drivers,
}: Props) {
    const [activeStatus, setActiveStatus] = useState(filters.status || 'all');
    const [dateRange, setDateRange] = useState<DateRangeValue>({});
    const [editing, setEditing] = useState<RecapDeliveryRow | null>(null);
    const [editForm, setEditForm] = useState({
        status: 'open',
        fleet_id: '',
        driver_contact_id: '',
        reference: '',
        message: '',
    });
    const [saving, setSaving] = useState(false);

    const openEdit = (row: RecapDeliveryRow) => {
        setEditing(row);
        setEditForm({
            status: row.status,
            fleet_id: row.fleet_id,
            driver_contact_id: row.driver_contact_id,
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
            `/zap/recap-deliveries/${editing.id}`,
            {
                status: editForm.status,
                fleet_id: editForm.fleet_id ? Number(editForm.fleet_id) : null,
                driver_contact_id: editForm.driver_contact_id
                    ? Number(editForm.driver_contact_id)
                    : null,
                reference: editForm.reference || null,
                message: editForm.message || null,
            },
            {
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setEditing(null);
                    toast.success('Rekap pengiriman diperbarui.');
                },
            },
        );
    };

    const handleDelete = (row: RecapDeliveryRow) => {
        router.delete(`/zap/recap-deliveries/${row.id}`);
    };

    const handleBulkDelete = (
        rows: RecapDeliveryRow[],
        clearSelection: () => void,
    ) => {
        router.post(
            '/zap/recap-deliveries/bulk-delete',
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

    const columns: ColumnDef<RecapDeliveryRow>[] = [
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
        },
        {
            accessorKey: 'shipping_company_name',
            meta: { label: 'Ekspedisi' },
            header: 'Ekspedisi',
        },
        {
            accessorKey: 'fleet_name',
            meta: { label: 'Armada' },
            header: 'Armada',
        },
        {
            accessorKey: 'driver_name',
            meta: { label: 'Driver' },
            header: 'Driver',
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
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Rekap Pengiriman', href: '/zap/recap-deliveries' },
            ]}
        >
            <Head title="Rekap Pengiriman" />

            <div className="space-y-4">
                <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                    <Info className="size-4" />
                    <AlertDescription className="text-xs">
                        Dengan rekap pengiriman, Anda dapat menggabungkan
                        beberapa pengiriman dari Pelanggan yang berbeda ke dalam
                        satu rekap pengiriman. Rekap ini dapat dimanfaatkan
                        menjadi surat jalan gabungan bagi driver armada.
                    </AlertDescription>
                </Alert>

                <KledoDataTable
                    title="Rekap Pengiriman"
                    columns={columns}
                    data={filteredData}
                    statusTabs={[
                        { value: 'all', label: 'Semua', count: recaps.length },
                        {
                            value: 'open',
                            label: 'Open',
                            count: recaps.filter((r) => r.status === 'open')
                                .length,
                        },
                        {
                            value: 'in_delivery',
                            label: 'Dalam Pengiriman',
                            count: recaps.filter(
                                (r) => r.status === 'in_delivery',
                            ).length,
                        },
                        {
                            value: 'completed',
                            label: 'Selesai',
                            count: recaps.filter(
                                (r) => r.status === 'completed',
                            ).length,
                        },
                    ]}
                    activeStatus={activeStatus}
                    onStatusChange={setActiveStatus}
                    dateRange={dateRange}
                    onDateRangeChange={setDateRange}
                    searchPlaceholder="Cari nomor, armada, atau driver..."
                    createLabel="Tambah"
                    onCreate={() => router.get('/zap/recap-deliveries/create')}
                    onPrint={() => window.print()}
                    onRowEdit={openEdit}
                    onRowDelete={handleDelete}
                    onBulkDelete={handleBulkDelete}
                    getRowLabel={(r) => r.number}
                    emptyMessage="Belum ada data rekap pengiriman."
                />
            </div>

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
                            Ubah Rekap Pengiriman {editing?.number}
                        </DialogTitle>
                        <DialogDescription>
                            Perbarui status pengiriman, armada, atau driver.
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
                                    <SelectItem value="open">Open</SelectItem>
                                    <SelectItem value="in_delivery">
                                        Dalam Pengiriman
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Selesai
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Armada</Label>
                            <Select
                                value={editForm.fleet_id || '__none'}
                                onValueChange={(v) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        fleet_id: v === '__none' ? '' : v,
                                    }))
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Armada" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        - Tidak Ditentukan -
                                    </SelectItem>
                                    {fleets.map((f) => (
                                        <SelectItem
                                            key={f.id}
                                            value={String(f.id)}
                                        >
                                            {f.name} ({f.plate_number})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Driver</Label>
                            <Select
                                value={editForm.driver_contact_id || '__none'}
                                onValueChange={(v) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        driver_contact_id:
                                            v === '__none' ? '' : v,
                                    }))
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Driver" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        - Tidak Ditentukan -
                                    </SelectItem>
                                    {drivers.map((d) => (
                                        <SelectItem
                                            key={d.id}
                                            value={String(d.id)}
                                        >
                                            {d.name}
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
