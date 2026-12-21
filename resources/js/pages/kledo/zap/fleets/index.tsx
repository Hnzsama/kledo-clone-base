import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import { toast } from 'sonner';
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

interface FleetRow {
    id: number;
    name: string;
    plate_number: string;
    driver_contact_id: string;
    driver_name: string;
    weight_kg: number | null;
    notes: string;
    status: string;
    status_label: string;
}

interface DriverOption {
    id: number;
    name: string;
}

interface Props {
    fleets: FleetRow[];
    drivers: DriverOption[];
}

export default function ZapFleetsIndex({ fleets, drivers }: Props) {
    const [editing, setEditing] = useState<FleetRow | null>(null);
    const [editForm, setEditForm] = useState({
        name: '',
        plate_number: '',
        driver_contact_id: '',
        weight_kg: '',
        status: 'active',
        notes: '',
    });
    const [saving, setSaving] = useState(false);

    const openEdit = (row: FleetRow) => {
        setEditing(row);
        setEditForm({
            name: row.name,
            plate_number: row.plate_number,
            driver_contact_id: row.driver_contact_id,
            weight_kg: row.weight_kg !== null ? String(row.weight_kg) : '',
            status: row.status,
            notes: row.notes || '',
        });
    };

    const handleSaveEdit = () => {
        if (!editing) {
            return;
        }
        setSaving(true);
        router.put(
            `/zap/fleets/${editing.id}`,
            {
                name: editForm.name,
                plate_number: editForm.plate_number,
                driver_contact_id: editForm.driver_contact_id
                    ? Number(editForm.driver_contact_id)
                    : null,
                weight_kg: editForm.weight_kg
                    ? Number(editForm.weight_kg)
                    : null,
                status: editForm.status,
                notes: editForm.notes || null,
            },
            {
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setEditing(null);
                    toast.success('Data armada diperbarui.');
                },
            },
        );
    };

    const handleDelete = (row: FleetRow) => {
        router.delete(`/zap/fleets/${row.id}`);
    };

    const handleBulkDelete = (rows: FleetRow[], clearSelection: () => void) => {
        router.post(
            '/zap/fleets/bulk-delete',
            { ids: rows.map((r) => r.id) },
            { onSuccess: () => clearSelection() },
        );
    };

    const columns: ColumnDef<FleetRow>[] = [
        {
            accessorKey: 'name',
            meta: { label: 'Nama Armada' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nama Armada"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <span className="font-medium text-primary">
                    {row.original.name}
                </span>
            ),
        },
        {
            accessorKey: 'plate_number',
            meta: { label: 'Nomor Plat' },
            header: 'Nomor Plat',
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.plate_number}
                </span>
            ),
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
                        row.original.status === 'active'
                            ? 'default'
                            : 'secondary'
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
                { title: 'Armada', href: '/zap/fleets' },
            ]}
        >
            <Head title="Armada" />

            <KledoDataTable
                title="Armada"
                columns={columns}
                data={fleets}
                searchPlaceholder="Cari nama armada atau nomor plat..."
                createLabel="Tambah Armada"
                onCreate={() => router.get('/zap/fleets/create')}
                onRowEdit={openEdit}
                onRowDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
                getRowLabel={(r) => `${r.name} (${r.plate_number})`}
                emptyMessage="Belum ada data armada."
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
                        <DialogTitle>Ubah Armada</DialogTitle>
                        <DialogDescription>
                            Perbarui informasi kendaraan, kapasitas muat, dan
                            driver.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="space-y-1.5">
                            <Label>Nama Armada</Label>
                            <Input
                                value={editForm.name}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        name: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor Plat</Label>
                            <Input
                                value={editForm.plate_number}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        plate_number: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Driver</Label>
                                <Select
                                    value={
                                        editForm.driver_contact_id || '__none'
                                    }
                                    onValueChange={(v) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            driver_contact_id:
                                                v === '__none' ? '' : v,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Semua Driver" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Semua Driver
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
                                        <SelectItem value="archived">
                                            Diarsipkan
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Berat Maks (kg)</Label>
                            <Input
                                type="number"
                                value={editForm.weight_kg}
                                onChange={(e) =>
                                    setEditForm((prev) => ({
                                        ...prev,
                                        weight_kg: e.target.value,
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
