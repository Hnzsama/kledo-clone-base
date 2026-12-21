import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { BookOpen, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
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

interface AccountRow {
    id: number;
    code: string;
    name_id: string;
    name_en: string | null;
    category: string;
    category_label: string;
    is_bank: boolean;
    opening_balance: number;
    bank_balance: number;
    balance: number;
}

interface Props {
    accounts: AccountRow[];
    categories: Array<{ value: string; label: string }>;
}

export default function AccountsIndex({ accounts, categories }: Props) {
    const [openCreate, setOpenCreate] = useState(false);
    const [editingAccount, setEditingAccount] = useState<AccountRow | null>(
        null,
    );
    const [bulkEditState, setBulkEditState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);
    const [bulkCategory, setBulkCategory] = useState(
        categories[0]?.value ?? 'kas_dan_bank',
    );

    const form = useForm({
        name_id: '',
        name_en: '',
        code: '',
        category: categories[0]?.value ?? 'kas_dan_bank',
        parent_id: '',
    });

    const editForm = useForm({
        name_id: '',
        name_en: '',
        code: '',
        category: categories[0]?.value ?? 'kas_dan_bank',
        opening_balance: '0',
        bank_balance: '0',
    });

    const openEdit = (row: AccountRow) => {
        setEditingAccount(row);
        editForm.setData({
            name_id: row.name_id,
            name_en: row.name_en ?? '',
            code: row.code,
            category: row.category,
            opening_balance: String(row.opening_balance ?? 0),
            bank_balance: String(row.bank_balance ?? 0),
        });
    };

    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const filteredAccounts = useMemo(() => {
        if (selectedCategory === 'all') {
            return accounts;
        }
        return accounts.filter((a) => a.category === selectedCategory);
    }, [accounts, selectedCategory]);

    const categorySummary = useMemo(() => {
        const grouped = new Map<string, number>();
        for (const acc of filteredAccounts) {
            grouped.set(
                acc.category_label,
                (grouped.get(acc.category_label) ?? 0) + acc.balance,
            );
        }
        return Array.from(grouped.entries()).map(([label, total]) => ({
            label,
            total,
        }));
    }, [filteredAccounts]);

    const columns: ColumnDef<AccountRow>[] = [
        {
            accessorKey: 'code',
            meta: { label: 'Kode' },
            header: ({ column }) => (
                <SortableHeader
                    label="Kode"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <span className="font-mono text-xs">{row.original.code}</span>
            ),
        },
        {
            accessorKey: 'name_id',
            meta: { label: 'Nama (ID)' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nama (ID)"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() =>
                            navigator.clipboard?.writeText(row.original.name_id)
                        }
                        className="text-muted-foreground hover:text-foreground"
                        title="Salin nama akun"
                    >
                        <Copy className="size-3.5" />
                    </button>
                    <Link
                        href={`/accounts/${row.original.id}`}
                        className="font-medium text-primary hover:underline"
                    >
                        {row.original.name_id}
                    </Link>
                </div>
            ),
        },
        {
            accessorKey: 'category_label',
            meta: { label: 'Kategori' },
            header: 'Kategori',
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.category_label}</Badge>
            ),
        },
        {
            accessorKey: 'balance',
            meta: { label: 'Saldo' },
            header: () => <div className="text-right">Saldo</div>,
            cell: ({ row }) => (
                <div className="text-right font-medium tabular-nums">
                    Rp {row.original.balance.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    return (
        <KledoLayout breadcrumbs={[{ title: 'Akun', href: '/accounts' }]}>
            <Head title="Akun" />

            <div className="space-y-4">
                <KledoDataTable
                    title="Akun"
                    columns={columns}
                    data={filteredAccounts}
                    searchPlaceholder="Cari"
                    reportHref="/reports"
                    guideItems={[
                        { label: 'Struktur Chart of Accounts' },
                        { label: 'Jurnal Umum', href: '/manual-journal' },
                    ]}
                    headerExtraActions={
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-9 gap-1.5"
                        >
                            <Link href="/manual-journal">
                                <BookOpen className="size-3.5" />
                                Jurnal Umum
                            </Link>
                        </Button>
                    }
                    createLabel="Tambah Akun"
                    onCreate={() => setOpenCreate(true)}
                    importMenuItems={[
                        {
                            label: 'Ekspor CSV',
                            onClick: () => {
                                window.location.href = '/accounts/export';
                            },
                        },
                    ]}
                    onExport={() => {
                        window.location.href = '/accounts/export';
                    }}
                    onPrint={() => window.print()}
                    getRowLabel={(row) => `${row.code} - ${row.name_id}`}
                    onRowEdit={openEdit}
                    onRowDelete={(row) =>
                        router.delete(`/accounts/${row.id}`, {
                            preserveScroll: true,
                        })
                    }
                    onBulkEdit={(selectedRows, clear) => {
                        setBulkCategory(
                            selectedRows[0]?.category ??
                                categories[0]?.value ??
                                'kas_dan_bank',
                        );
                        setBulkEditState({
                            ids: selectedRows.map((r) => r.id),
                            clear,
                        });
                    }}
                    onBulkDelete={(selectedRows, clear) =>
                        router.post(
                            '/accounts/bulk-delete',
                            { ids: selectedRows.map((r) => r.id) },
                            { preserveScroll: true, onSuccess: clear },
                        )
                    }
                    filterContent={
                        <div className="space-y-3">
                            <Label className="text-xs font-semibold">
                                Kategori Akun
                            </Label>
                            <Select
                                value={selectedCategory}
                                onValueChange={setSelectedCategory}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Kategori
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem
                                            key={cat.value}
                                            value={cat.value}
                                        >
                                            {cat.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    }
                />

                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="text-sm font-semibold">
                            Saldo Per Kategori
                        </h2>
                        <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                            {categorySummary.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <span className="text-muted-foreground">
                                        {item.label}
                                    </span>
                                    <span className="font-medium tabular-nums">
                                        Rp {item.total.toLocaleString('id-ID')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="text-sm font-semibold">
                            Saldo Per Akun
                        </h2>
                        <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                            {filteredAccounts.slice(0, 12).map((acc) => (
                                <div
                                    key={acc.id}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <span className="truncate text-muted-foreground">
                                        {acc.code} - {acc.name_id}
                                    </span>
                                    <span className="shrink-0 font-medium tabular-nums">
                                        Rp {acc.balance.toLocaleString('id-ID')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Akun</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/accounts', {
                                onSuccess: () => {
                                    form.reset();
                                    setOpenCreate(false);
                                },
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="acc-name-id">Nama (ID) *</Label>
                            <Input
                                id="acc-name-id"
                                value={form.data.name_id}
                                onChange={(e) =>
                                    form.setData('name_id', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="acc-name-en">Nama (EN)</Label>
                            <Input
                                id="acc-name-en"
                                value={form.data.name_en}
                                onChange={(e) =>
                                    form.setData('name_en', e.target.value)
                                }
                            />
                            <Alert>
                                <AlertDescription className="text-xs">
                                    Jika EN kosong, sistem otomatis menggunakan
                                    ID.
                                </AlertDescription>
                            </Alert>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="acc-code">Kode *</Label>
                                <Input
                                    id="acc-code"
                                    value={form.data.code}
                                    onChange={(e) =>
                                        form.setData('code', e.target.value)
                                    }
                                    placeholder="e.g. 1-10004"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kategori *</Label>
                                <Select
                                    value={form.data.category}
                                    onValueChange={(v) =>
                                        form.setData('category', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Sub Akun dari</Label>
                            <Select
                                value={form.data.parent_id || 'none'}
                                onValueChange={(v) =>
                                    form.setData(
                                        'parent_id',
                                        v === 'none' ? '' : v,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Tidak ada (Akun Induk)
                                    </SelectItem>
                                    {accounts.map((acc) => (
                                        <SelectItem
                                            key={acc.id}
                                            value={String(acc.id)}
                                        >
                                            {acc.code} - {acc.name_id}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <DialogFooter>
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
                open={editingAccount !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingAccount(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ubah Akun</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingAccount) {
                                return;
                            }
                            editForm.put(`/accounts/${editingAccount.id}`, {
                                preserveScroll: true,
                                onSuccess: () => setEditingAccount(null),
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Nama (ID) *</Label>
                            <Input
                                value={editForm.data.name_id}
                                onChange={(e) =>
                                    editForm.setData('name_id', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nama (EN)</Label>
                            <Input
                                value={editForm.data.name_en}
                                onChange={(e) =>
                                    editForm.setData('name_en', e.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Kode *</Label>
                                <Input
                                    value={editForm.data.code}
                                    onChange={(e) =>
                                        editForm.setData('code', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kategori *</Label>
                                <Select
                                    value={editForm.data.category}
                                    onValueChange={(v) =>
                                        editForm.setData('category', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Saldo Awal</Label>
                                <Input
                                    type="number"
                                    value={editForm.data.opening_balance}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'opening_balance',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Saldo Bank</Label>
                                <Input
                                    type="number"
                                    value={editForm.data.bank_balance}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'bank_balance',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingAccount(null)}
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
                            Ubah Kategori Massal (
                            {bulkEditState?.ids.length ?? 0} akun)
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!bulkEditState) {
                                return;
                            }
                            router.post(
                                '/accounts/bulk-update',
                                {
                                    ids: bulkEditState.ids,
                                    category: bulkCategory,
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
                            <Label>Kategori Akun Baru</Label>
                            <Select
                                value={bulkCategory}
                                onValueChange={setBulkCategory}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem
                                            key={cat.value}
                                            value={cat.value}
                                        >
                                            {cat.label}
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
