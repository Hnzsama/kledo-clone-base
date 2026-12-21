import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertCircle,
    ArrowDownLeft,
    ArrowUpRight,
    Clock,
    FolderPlus,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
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

interface ContactRow {
    id: number;
    number: string | null;
    name: string;
    company_name: string | null;
    type: string;
    type_label: string;
    group_id: number | null;
    group_name: string | null;
    billing_address: string | null;
    billing_city: string | null;
    phone: string | null;
    email: string | null;
    npwp: string | null;
    is_taxable: boolean;
}

interface ContactSummary {
    you_owe_total: number;
    you_owe_count: number;
    they_owe_total: number;
    they_owe_count: number;
    payment_received_total: number;
    payment_received_count: number;
    you_owe_due_total: number;
    they_owe_due_total: number;
    payment_sent_total: number;
}

interface Props {
    contacts: ContactRow[];
    activeType: string;
    groups: Array<{ id: number; name: string }>;
    types: Array<{ value: string; label: string }>;
    summary: ContactSummary;
}

export default function ContactsIndex({
    contacts,
    activeType,
    groups,
    types,
    summary,
}: Props) {
    const [openCreate, setOpenCreate] = useState(false);
    const [editingContact, setEditingContact] = useState<ContactRow | null>(
        null,
    );
    const [bulkEditState, setBulkEditState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);
    const [bulkType, setBulkType] = useState('');
    const [bulkGroupId, setBulkGroupId] = useState('');
    const [filterValues, setFilterValues] = useState<KledoFilterValues>({});

    const form = useForm({
        type: types[0]?.value ?? 'pelanggan',
        group_id: '',
        name: '',
        number: '',
        company_name: '',
        phone: '',
        email: '',
        billing_address: '',
        npwp: '',
        max_receivable: '',
        max_payable: '',
        is_taxable: true,
    });

    const editForm = useForm({
        type: types[0]?.value ?? 'pelanggan',
        group_id: '',
        name: '',
        number: '',
        company_name: '',
        phone: '',
        email: '',
        billing_address: '',
        billing_city: '',
        npwp: '',
        is_taxable: true,
    });

    const openEdit = (row: ContactRow) => {
        setEditingContact(row);
        editForm.setData({
            type: row.type,
            group_id: row.group_id ? String(row.group_id) : '',
            name: row.name,
            number: row.number ?? '',
            company_name: row.company_name ?? '',
            phone: row.phone ?? '',
            email: row.email ?? '',
            billing_address: row.billing_address ?? '',
            billing_city: row.billing_city ?? '',
            npwp: row.npwp ?? '',
            is_taxable: row.is_taxable,
        });
    };

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'vendor', label: 'Vendor' },
        { value: 'pegawai', label: 'Pegawai' },
        { value: 'pelanggan', label: 'Pelanggan' },
        { value: 'investor', label: 'Investor' },
        { value: 'lainnya', label: 'Lainnya' },
    ];

    const summaryCards: SummaryCardItem[] = [
        {
            title: 'Anda Hutang',
            value: `Rp ${summary.you_owe_total.toLocaleString('id-ID')}`,
            badge: `${summary.you_owe_count} TRANSAKSI`,
            accentColor: 'amber',
            icon: <ArrowUpRight className="size-4" />,
        },
        {
            title: 'Mereka Hutang',
            value: `Rp ${summary.they_owe_total.toLocaleString('id-ID')}`,
            badge: `${summary.they_owe_count} TRANSAKSI`,
            accentColor: 'rose',
            icon: <ArrowDownLeft className="size-4" />,
        },
        {
            title: 'Pembayaran diterima',
            value: `Rp ${summary.payment_received_total.toLocaleString('id-ID')}`,
            badge: `${summary.payment_received_count} TRANSAKSI`,
            accentColor: 'blue',
            icon: <Wallet className="size-4" />,
        },
        {
            title: 'Hutang Anda jatuh tempo',
            value: `Rp ${summary.you_owe_due_total.toLocaleString('id-ID')}`,
            accentColor: 'orange',
            icon: <Clock className="size-4" />,
        },
        {
            title: 'Hutang mereka jatuh tempo',
            value: `Rp ${summary.they_owe_due_total.toLocaleString('id-ID')}`,
            accentColor: 'rose',
            icon: <AlertCircle className="size-4" />,
        },
        {
            title: 'Pembayaran dikirim',
            value: `Rp ${summary.payment_sent_total.toLocaleString('id-ID')}`,
            accentColor: 'emerald',
            icon: <Wallet className="size-4" />,
        },
    ];

    const columns: ColumnDef<ContactRow>[] = [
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
                <Link
                    href={`/contacts/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.name}
                </Link>
            ),
        },
        {
            accessorKey: 'type_label',
            meta: { label: 'Tipe Kontak' },
            header: 'Tipe Kontak',
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.type_label}</Badge>
            ),
        },
        {
            accessorKey: 'company_name',
            meta: { label: 'Perusahaan' },
            header: 'Perusahaan',
            cell: ({ row }) => row.original.company_name ?? '-',
        },
        {
            accessorKey: 'billing_address',
            meta: { label: 'Alamat' },
            header: 'Alamat',
            cell: ({ row }) => row.original.billing_address ?? '-',
        },
        {
            accessorKey: 'email',
            meta: { label: 'Email' },
            header: 'Email',
            cell: ({ row }) => row.original.email ?? '-',
        },
        {
            accessorKey: 'phone',
            meta: { label: 'Telepon' },
            header: 'Telepon',
            cell: ({ row }) => row.original.phone ?? '-',
        },
    ];

    return (
        <KledoLayout breadcrumbs={[{ title: 'Kontak', href: '/contacts' }]}>
            <Head title="Kontak" />

            <KledoDataTable
                title="Kontak"
                summaryCards={summaryCards}
                columns={columns}
                data={contacts}
                statusTabs={statusTabs}
                activeStatus={activeType}
                onStatusChange={(status) =>
                    router.get(
                        '/contacts',
                        status === 'all' ? {} : { type: status },
                        { preserveState: true },
                    )
                }
                reportHref="/reports"
                guideItems={[
                    { label: 'Cara Tambah Kontak' },
                    { label: 'Kelola Grup Kontak' },
                ]}
                headerExtraActions={
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 gap-1.5"
                        onClick={() => setOpenCreate(true)}
                    >
                        <FolderPlus className="size-3.5" />
                        Grup
                    </Button>
                }
                importMenuItems={[
                    {
                        label: 'Ekspor CSV',
                        onClick: () => {
                            window.location.href = '/contacts/export';
                        },
                    },
                ]}
                onExport={() => {
                    window.location.href = '/contacts/export';
                }}
                onPrint={() => window.print()}
                getRowLabel={(row) => row.name}
                onRowEdit={openEdit}
                onRowDelete={(row) =>
                    router.delete(`/contacts/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) => {
                    setBulkType('');
                    setBulkGroupId('');
                    setBulkEditState({
                        ids: selectedRows.map((r) => r.id),
                        clear,
                    });
                }}
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/contacts/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                filterContent={
                    <KledoFilterPanel
                        values={filterValues}
                        onChange={setFilterValues}
                        options={{
                            contactGroups: groups.map((g) => ({
                                value: String(g.id),
                                label: g.name,
                            })),
                        }}
                        onApply={() => {}}
                        onReset={() => setFilterValues({})}
                    />
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => setOpenCreate(true)}
            />

            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Tambah Kontak</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/contacts', {
                                onSuccess: () => {
                                    form.reset();
                                    setOpenCreate(false);
                                },
                            });
                        }}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="space-y-1.5">
                            <Label>Tipe Kontak *</Label>
                            <Select
                                value={form.data.type}
                                onValueChange={(v) => form.setData('type', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {types.map((t) => (
                                        <SelectItem
                                            key={t.value}
                                            value={t.value}
                                        >
                                            {t.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Grup</Label>
                            <Select
                                value={form.data.group_id || 'none'}
                                onValueChange={(v) =>
                                    form.setData(
                                        'group_id',
                                        v === 'none' ? '' : v,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Grup" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Semua Grup
                                    </SelectItem>
                                    {groups.map((g) => (
                                        <SelectItem
                                            key={g.id}
                                            value={String(g.id)}
                                        >
                                            {g.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Nama *</Label>
                            <Input
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Perusahaan</Label>
                            <Input
                                value={form.data.company_name}
                                onChange={(e) =>
                                    form.setData('company_name', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Telepon</Label>
                            <Input
                                value={form.data.phone}
                                onChange={(e) =>
                                    form.setData('phone', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>NPWP</Label>
                            <Input
                                value={form.data.npwp}
                                onChange={(e) =>
                                    form.setData('npwp', e.target.value)
                                }
                            />
                        </div>

                        <div className="flex items-center gap-2 pt-6">
                            <Switch
                                id="contact-taxable"
                                checked={form.data.is_taxable}
                                onCheckedChange={(v) =>
                                    form.setData('is_taxable', v)
                                }
                            />
                            <Label htmlFor="contact-taxable">Kena pajak?</Label>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Alamat Penagihan</Label>
                            <Textarea
                                value={form.data.billing_address}
                                onChange={(e) =>
                                    form.setData(
                                        'billing_address',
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
                                onClick={() => setOpenCreate(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Tambah
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={editingContact !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingContact(null);
                    }
                }}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Ubah Kontak</DialogTitle>
                        <DialogDescription>
                            Perbarui detail kontak; referensi pada transaksi
                            lama tetap terjaga.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingContact) {
                                return;
                            }
                            editForm.put(`/contacts/${editingContact.id}`, {
                                preserveScroll: true,
                                onSuccess: () => setEditingContact(null),
                            });
                        }}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="space-y-1.5">
                            <Label>Tipe Kontak *</Label>
                            <Select
                                value={editForm.data.type}
                                onValueChange={(v) =>
                                    editForm.setData('type', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {types.map((t) => (
                                        <SelectItem
                                            key={t.value}
                                            value={t.value}
                                        >
                                            {t.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Grup</Label>
                            <Select
                                value={editForm.data.group_id || 'none'}
                                onValueChange={(v) =>
                                    editForm.setData(
                                        'group_id',
                                        v === 'none' ? '' : v,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Semua Grup" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Semua Grup
                                    </SelectItem>
                                    {groups.map((g) => (
                                        <SelectItem
                                            key={g.id}
                                            value={String(g.id)}
                                        >
                                            {g.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Nama *</Label>
                            <Input
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Perusahaan</Label>
                            <Input
                                value={editForm.data.company_name}
                                onChange={(e) =>
                                    editForm.setData(
                                        'company_name',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Telepon</Label>
                            <Input
                                value={editForm.data.phone}
                                onChange={(e) =>
                                    editForm.setData('phone', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={editForm.data.email}
                                onChange={(e) =>
                                    editForm.setData('email', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Kota</Label>
                            <Input
                                value={editForm.data.billing_city}
                                onChange={(e) =>
                                    editForm.setData(
                                        'billing_city',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>NPWP</Label>
                            <Input
                                value={editForm.data.npwp}
                                onChange={(e) =>
                                    editForm.setData('npwp', e.target.value)
                                }
                            />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Alamat Penagihan</Label>
                            <Textarea
                                value={editForm.data.billing_address}
                                onChange={(e) =>
                                    editForm.setData(
                                        'billing_address',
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
                                onClick={() => setEditingContact(null)}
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
                            Ubah Massal Kontak ({bulkEditState?.ids.length ?? 0}{' '}
                            kontak)
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!bulkEditState) {
                                return;
                            }
                            router.post(
                                '/contacts/bulk-update',
                                {
                                    ids: bulkEditState.ids,
                                    ...(bulkType ? { type: bulkType } : {}),
                                    ...(bulkGroupId
                                        ? { group_id: Number(bulkGroupId) }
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
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Tipe Kontak</Label>
                            <Select
                                value={bulkType || 'skip'}
                                onValueChange={(v) =>
                                    setBulkType(v === 'skip' ? '' : v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Tidak diubah" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="skip">
                                        Tidak diubah
                                    </SelectItem>
                                    {types.map((t) => (
                                        <SelectItem
                                            key={t.value}
                                            value={t.value}
                                        >
                                            {t.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Grup Kontak</Label>
                            <Select
                                value={bulkGroupId || 'skip'}
                                onValueChange={(v) =>
                                    setBulkGroupId(v === 'skip' ? '' : v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Tidak diubah" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="skip">
                                        Tidak diubah
                                    </SelectItem>
                                    {groups.map((g) => (
                                        <SelectItem
                                            key={g.id}
                                            value={String(g.id)}
                                        >
                                            {g.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setBulkEditState(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit">Terapkan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
