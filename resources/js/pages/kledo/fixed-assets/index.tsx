import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    Building2,
    Play,
    PlusCircle,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { BulkStatusEditDialog } from '@/components/data-table/kledo-crud-dialogs';
import {
    KledoDataTable,
    SortableHeader,
    type SummaryCardItem,
} from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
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

interface FixedAssetRow {
    id: number;
    name: string;
    number: string;
    reference: string | null;
    description: string | null;
    purchase_date: string;
    purchase_date_raw: string;
    purchase_price: number;
    residual_value: number;
    book_value: number;
    status: string;
    status_label: string;
    no_depreciation: boolean;
}

interface Props {
    assets: FixedAssetRow[];
    activeStatus: string;
    summary: {
        asset_value: number;
        depreciation_total: number;
        disposal_gain_loss: number;
        new_assets_value: number;
    };
}

const ASSET_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'registered', label: 'Terdaftar' },
    { value: 'disposed', label: 'Terjual/Dilepaskan' },
];

export default function FixedAssetsIndex({
    assets,
    activeStatus,
    summary,
}: Props) {
    const [editingAsset, setEditingAsset] = useState<FixedAssetRow | null>(
        null,
    );
    const editForm = useForm({
        name: '',
        purchase_date: '',
        reference: '',
        description: '',
        status: 'registered',
        residual_value: '0',
    });

    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const openEdit = (row: FixedAssetRow) => {
        setEditingAsset(row);
        editForm.setData({
            name: row.name,
            purchase_date: row.purchase_date_raw ?? '',
            reference: row.reference ?? '',
            description: row.description ?? '',
            status: row.status,
            residual_value: String(row.residual_value ?? 0),
        });
    };

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'draft', label: 'Draft' },
        { value: 'registered', label: 'Terdaftar' },
        { value: 'disposed', label: 'Terjual/Dilepaskan' },
    ];

    const summaryCards: SummaryCardItem[] = [
        {
            title: 'NILAI ASET',
            value: `Rp ${summary.asset_value.toLocaleString('id-ID')}`,
            subtitle: 'Hari ini vs 365 hari lalu',
            accentColor: 'blue',
            icon: <Building2 className="size-4" />,
        },
        {
            title: 'DEPRESIASI ASET',
            value: `Rp ${summary.depreciation_total.toLocaleString('id-ID')}`,
            subtitle: 'Akumulasi penyusutan',
            accentColor: 'amber',
            icon: <TrendingDown className="size-4" />,
        },
        {
            title: 'LABA/RUGI PELEPASAN ASET',
            value: `Rp ${summary.disposal_gain_loss.toLocaleString('id-ID')}`,
            subtitle: 'Tahun ini',
            accentColor: 'rose',
            icon: <TrendingUp className="size-4" />,
        },
        {
            title: 'ASET BARU',
            value: `Rp ${summary.new_assets_value.toLocaleString('id-ID')}`,
            subtitle: 'Tahun ini vs tanggal sama tahun lalu',
            accentColor: 'emerald',
            icon: <PlusCircle className="size-4" />,
        },
    ];

    const columns: ColumnDef<FixedAssetRow>[] = [
        {
            accessorKey: 'name',
            meta: { label: 'Nama Aset' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nama Aset"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <Link
                    href={`/fixed-assets/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.name}
                </Link>
            ),
        },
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
        },
        {
            accessorKey: 'reference',
            meta: { label: 'Referensi' },
            header: 'Referensi',
            cell: ({ row }) => row.original.reference ?? '-',
        },
        {
            id: 'tag',
            meta: { label: 'Tag' },
            header: 'Tag',
            cell: () => '-',
        },
        {
            accessorKey: 'purchase_date',
            meta: { label: 'Tanggal Pembelian' },
            header: 'Tanggal Pembelian',
        },
        {
            accessorKey: 'status_label',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge
                    variant={
                        row.original.status === 'registered'
                            ? 'default'
                            : 'secondary'
                    }
                >
                    {row.original.status_label}
                </Badge>
            ),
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
            accessorKey: 'book_value',
            meta: { label: 'Nilai Buku' },
            header: () => <div className="text-right">Nilai Buku</div>,
            cell: ({ row }) => (
                <div className="text-right font-semibold tabular-nums">
                    Rp {row.original.book_value.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[{ title: 'Aset Tetap', href: '/fixed-assets' }]}
        >
            <Head title="Aset Tetap" />

            <KledoDataTable
                title="Aset Tetap"
                summaryCards={summaryCards}
                columns={columns}
                data={assets}
                statusTabs={statusTabs}
                activeStatus={activeStatus}
                onStatusChange={(status) =>
                    router.get(
                        '/fixed-assets',
                        status === 'all' ? {} : { status },
                        { preserveState: true },
                    )
                }
                reportHref="/reports"
                guideItems={[
                    { label: 'Cara Tambah Aset Tetap' },
                    { label: 'Menjalankan Penyusutan Bulanan' },
                ]}
                headerExtraActions={
                    <Button
                        size="sm"
                        className="h-9 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={() =>
                            router.post('/fixed-assets/depreciation')
                        }
                    >
                        <Play className="size-3.5" />
                        Penyusutan
                    </Button>
                }
                importMenuItems={[
                    {
                        label: 'Ekspor CSV',
                        onClick: () => {
                            window.location.href = '/fixed-assets/export';
                        },
                    },
                ]}
                onExport={() => {
                    window.location.href = '/fixed-assets/export';
                }}
                onPrint={() => window.print()}
                getRowLabel={(row) => `${row.number} - ${row.name}`}
                onRowEdit={openEdit}
                onRowDelete={(row) =>
                    router.delete(`/fixed-assets/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/fixed-assets/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/fixed-assets/create')}
            />

            <Dialog
                open={editingAsset !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingAsset(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Aset Tetap ({editingAsset?.number})
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingAsset) {
                                return;
                            }
                            editForm.put(`/fixed-assets/${editingAsset.id}`, {
                                preserveScroll: true,
                                onSuccess: () => setEditingAsset(null),
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Nama Aset *</Label>
                            <Input
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Tanggal Pembelian *</Label>
                                <Input
                                    type="date"
                                    value={editForm.data.purchase_date}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'purchase_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Status</Label>
                                <Select
                                    value={editForm.data.status}
                                    onValueChange={(v) =>
                                        editForm.setData('status', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ASSET_STATUS_OPTIONS.map((opt) => (
                                            <SelectItem
                                                key={opt.value}
                                                value={opt.value}
                                            >
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Referensi</Label>
                                <Input
                                    value={editForm.data.reference}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'reference',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Nilai Residu</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={editForm.data.residual_value}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'residual_value',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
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
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingAsset(null)}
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

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Aset Tetap"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/fixed-assets/bulk-update"
                statusOptions={ASSET_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
