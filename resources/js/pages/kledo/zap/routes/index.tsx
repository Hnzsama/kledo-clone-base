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
import KledoLayout from '@/layouts/kledo-layout';

interface RouteRow {
    id: number;
    name: string;
    customer_count: number;
    driver_mode: string;
    sales_mode: string;
    status: string;
    status_label: string;
}

interface Props {
    routes: RouteRow[];
}

export default function ZapRoutesIndex({ routes }: Props) {
    const [editing, setEditing] = useState<RouteRow | null>(null);
    const [editForm, setEditForm] = useState({ name: '', status: 'active' });
    const [saving, setSaving] = useState(false);

    const openEdit = (row: RouteRow) => {
        setEditing(row);
        setEditForm({ name: row.name, status: row.status });
    };

    const handleSaveEdit = () => {
        if (!editing) {
            return;
        }
        setSaving(true);
        router.put(
            `/zap/routes/${editing.id}`,
            { name: editForm.name, status: editForm.status },
            {
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setEditing(null);
                    toast.success('Rute diperbarui.');
                },
            },
        );
    };

    const handleDelete = (row: RouteRow) => {
        router.delete(`/zap/routes/${row.id}`);
    };

    const handleBulkDelete = (rows: RouteRow[], clearSelection: () => void) => {
        router.post(
            '/zap/routes/bulk-delete',
            { ids: rows.map((r) => r.id) },
            { onSuccess: () => clearSelection() },
        );
    };

    const columns: ColumnDef<RouteRow>[] = [
        {
            accessorKey: 'name',
            meta: { label: 'Nama Rute' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nama Rute"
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
            accessorKey: 'customer_count',
            meta: { label: 'Pelanggan' },
            header: 'Pelanggan Terdaftar',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {row.original.customer_count} pelanggan
                </span>
            ),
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
                { title: 'Rute', href: '/zap/routes' },
            ]}
        >
            <Head title="Rute" />

            <KledoDataTable
                title="Rute"
                columns={columns}
                data={routes}
                searchPlaceholder="Cari berdasarkan nama rute"
                createLabel="Tambah Rute"
                onCreate={() => router.get('/zap/routes/create')}
                onRowEdit={openEdit}
                onRowDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
                getRowLabel={(r) => r.name}
                emptyMessage="Belum ada data rute pengiriman."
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
                        <DialogTitle>Ubah Rute</DialogTitle>
                        <DialogDescription>
                            Perbarui nama rute dan status aktif.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="space-y-1.5">
                            <Label>Nama Rute</Label>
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
                                    <SelectItem value="inactive">
                                        Nonaktif
                                    </SelectItem>
                                </SelectContent>
                            </Select>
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
