import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    BarChart3,
    ChevronDown,
    CreditCard,
    HelpCircle,
    ListChecks,
    MoreVertical,
    Plus,
    Printer,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { BankBalanceAreaChart } from '@/components/charts/kledo-charts';
import { KledoDataTable } from '@/components/data-table/kledo-data-table';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

interface BankRow {
    id: number;
    code: string;
    name_id: string;
    bank_balance: number;
    kledo_balance: number;
    history?: Array<{ label: string; balance: number }>;
}

const LINE_COLORS = ['#f43f5e', '#f59e0b', '#22d3ee', '#10b981', '#8b5cf6'];

export default function BanksIndex({ banks }: { banks: BankRow[] }) {
    const [openCreate, setOpenCreate] = useState(false);
    const [openTransfer, setOpenTransfer] = useState(false);
    const [editingBank, setEditingBank] = useState<BankRow | null>(null);
    const [deletingBank, setDeletingBank] = useState<BankRow | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

    const createForm = useForm({
        name_id: '',
        name_en: '',
        code: '',
        category: 'kas_dan_bank',
    });

    const editForm = useForm({
        name_id: '',
        code: '',
        category: 'kas_dan_bank',
        bank_balance: '0',
    });

    const openEditBank = (bank: BankRow) => {
        setEditingBank(bank);
        editForm.setData({
            name_id: bank.name_id,
            code: bank.code,
            category: 'kas_dan_bank',
            bank_balance: String(bank.bank_balance ?? 0),
        });
    };

    const transferForm = useForm({
        from_account_id: banks[0] ? String(banks[0].id) : '',
        to_account_id: banks[1] ? String(banks[1].id) : '',
        transfer_date: new Date().toISOString().slice(0, 10),
        amount: 0,
        memo: '',
    });

    const filteredBanks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) {
            return banks;
        }
        return banks.filter(
            (b) =>
                b.name_id.toLowerCase().includes(q) ||
                b.code.toLowerCase().includes(q),
        );
    }, [banks, searchQuery]);

    const columns: ColumnDef<BankRow>[] = [
        {
            accessorKey: 'code',
            meta: { label: 'Kode' },
            header: 'Kode',
            cell: ({ row }) => (
                <span className="font-mono text-xs">{row.original.code}</span>
            ),
        },
        {
            accessorKey: 'name_id',
            meta: { label: 'Nama Akun' },
            header: 'Nama Akun',
            cell: ({ row }) => (
                <Link
                    href={`/banks/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.name_id}
                </Link>
            ),
        },
        {
            accessorKey: 'bank_balance',
            meta: { label: 'Saldo di bank' },
            header: () => <div className="text-right">Saldo di bank</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.bank_balance.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'kledo_balance',
            meta: { label: 'Saldo di kledo' },
            header: () => <div className="text-right">Saldo di kledo</div>,
            cell: ({ row }) => (
                <div className="text-right font-semibold tabular-nums">
                    Rp {row.original.kledo_balance.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    const openTransferFromAccount = (accountId: number) => {
        const other = banks.find((b) => b.id !== accountId);
        transferForm.setData({
            ...transferForm.data,
            from_account_id: String(accountId),
            to_account_id: other ? String(other.id) : '',
        });
        setOpenTransfer(true);
    };

    return (
        <KledoLayout breadcrumbs={[{ title: 'Kas & Bank', href: '/banks' }]}>
            <Head title="Kas & Bank" />

            <div className="space-y-5 rounded-xl border bg-card p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Kas & Bank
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
                                        Cara Tambah Kas & Bank
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setOpenTransfer(true)}
                                    >
                                        Transfer Antar Kas & Bank
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button
                                size="sm"
                                className="h-9 gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                                onClick={() => setOpenCreate(true)}
                            >
                                <Plus className="size-3.5" />
                                Tambah Kas & Bank
                            </Button>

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
                                        Transfer Dana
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

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        type="button"
                        variant={viewMode === 'table' ? 'default' : 'outline'}
                        size="icon"
                        className="size-9"
                        title="Ubah Tampilan Daftar"
                        onClick={() =>
                            setViewMode((m) =>
                                m === 'cards' ? 'table' : 'cards',
                            )
                        }
                    >
                        <ListChecks className="size-4" />
                    </Button>

                    <div className="relative w-full sm:w-56">
                        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari"
                            className="h-9 pl-8 text-sm"
                        />
                    </div>
                </div>

                {viewMode === 'cards' ? (
                    <div className="space-y-4">
                        {filteredBanks.map((bank, idx) => {
                            const strokeColor =
                                LINE_COLORS[idx % LINE_COLORS.length];
                            return (
                                <div
                                    key={bank.id}
                                    className="rounded-xl border bg-background/40 p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <Link
                                                href={`/banks/${bank.id}`}
                                                className="text-base font-semibold text-primary hover:underline"
                                            >
                                                {bank.name_id}
                                            </Link>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                {bank.code}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                                className="h-9 text-xs"
                                            >
                                                <Link
                                                    href={`/banks/${bank.id}`}
                                                >
                                                    Lihat Transaksi
                                                </Link>
                                            </Button>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        size="sm"
                                                        className="h-9 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                                                    >
                                                        <CreditCard className="size-3.5" />
                                                        Atur Akun
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            openTransferFromAccount(
                                                                bank.id,
                                                            )
                                                        }
                                                    >
                                                        Transfer Dana
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            setOpenTransfer(
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        Catat Transaksi
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            openEditBank(bank)
                                                        }
                                                    >
                                                        Ubah Akun
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        className="text-destructive focus:text-destructive"
                                                        onClick={() =>
                                                            setDeletingBank(
                                                                bank,
                                                            )
                                                        }
                                                    >
                                                        Hapus Akun
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-[200px_1fr]">
                                        <div className="space-y-4 text-center md:text-left">
                                            <div>
                                                <p className="text-lg font-bold tabular-nums">
                                                    {bank.bank_balance.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Saldo di bank
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold tabular-nums">
                                                    {bank.kledo_balance.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Saldo di kledo
                                                </p>
                                            </div>
                                        </div>

                                        <div className="w-full">
                                            <BankBalanceAreaChart
                                                data={
                                                    bank.history &&
                                                    bank.history.length > 0
                                                        ? bank.history
                                                        : [
                                                              {
                                                                  label: 'Saat Ini',
                                                                  balance:
                                                                      bank.kledo_balance,
                                                              },
                                                          ]
                                                }
                                                color={strokeColor}
                                                heightClassName="h-[130px]"
                                                showYAxis
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredBanks.length === 0 && (
                            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                Tidak ada akun kas & bank yang sesuai.
                            </div>
                        )}
                    </div>
                ) : (
                    <KledoDataTable
                        columns={columns}
                        data={filteredBanks}
                        searchPlaceholder="Cari akun kas & bank..."
                        getRowLabel={(row) => `${row.code} - ${row.name_id}`}
                        onRowEdit={openEditBank}
                        onRowDelete={(row) =>
                            router.delete(`/accounts/${row.id}`, {
                                preserveScroll: true,
                            })
                        }
                        onBulkDelete={(selectedRows, clear) =>
                            router.post(
                                '/accounts/bulk-delete',
                                { ids: selectedRows.map((r) => r.id) },
                                { preserveScroll: true, onSuccess: clear },
                            )
                        }
                    />
                )}
            </div>

            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Kas & Bank</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            createForm.post('/accounts', {
                                onSuccess: () => {
                                    createForm.reset();
                                    setOpenCreate(false);
                                },
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Nama (ID) *</Label>
                            <Input
                                value={createForm.data.name_id}
                                onChange={(e) =>
                                    createForm.setData(
                                        'name_id',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kode Akun *</Label>
                            <Input
                                value={createForm.data.code}
                                onChange={(e) =>
                                    createForm.setData('code', e.target.value)
                                }
                                placeholder="e.g. 1-10004"
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenCreate(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={createForm.processing}
                            >
                                Tambah
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={openTransfer} onOpenChange={setOpenTransfer}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Transfer Antar Kas & Bank</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            transferForm.post('/banks/transfer', {
                                onSuccess: () => {
                                    transferForm.reset();
                                    setOpenTransfer(false);
                                },
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Dari Akun</Label>
                            <Select
                                value={transferForm.data.from_account_id}
                                onValueChange={(v) =>
                                    transferForm.setData('from_account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun asal" />
                                </SelectTrigger>
                                <SelectContent>
                                    {banks.map((b) => (
                                        <SelectItem
                                            key={b.id}
                                            value={String(b.id)}
                                        >
                                            {b.code} - {b.name_id}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Ke Akun</Label>
                            <Select
                                value={transferForm.data.to_account_id}
                                onValueChange={(v) =>
                                    transferForm.setData('to_account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun tujuan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {banks.map((b) => (
                                        <SelectItem
                                            key={b.id}
                                            value={String(b.id)}
                                        >
                                            {b.code} - {b.name_id}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Tanggal</Label>
                                <Input
                                    type="date"
                                    value={transferForm.data.transfer_date}
                                    onChange={(e) =>
                                        transferForm.setData(
                                            'transfer_date',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Nominal (Rp)</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={transferForm.data.amount}
                                    onChange={(e) =>
                                        transferForm.setData(
                                            'amount',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Catatan</Label>
                            <Input
                                value={transferForm.data.memo}
                                onChange={(e) =>
                                    transferForm.setData('memo', e.target.value)
                                }
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenTransfer(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={transferForm.processing}
                            >
                                Simpan Transfer
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={editingBank !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingBank(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ubah Akun Kas & Bank</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingBank) {
                                return;
                            }
                            editForm.put(`/accounts/${editingBank.id}`, {
                                preserveScroll: true,
                                onSuccess: () => setEditingBank(null),
                            });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Nama Akun *</Label>
                            <Input
                                value={editForm.data.name_id}
                                onChange={(e) =>
                                    editForm.setData('name_id', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Kode Akun *</Label>
                                <Input
                                    value={editForm.data.code}
                                    onChange={(e) =>
                                        editForm.setData('code', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Saldo di Bank (Rp)</Label>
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
                                onClick={() => setEditingBank(null)}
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
                open={deletingBank !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingBank(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Akun Kas & Bank?</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <span className="font-semibold text-foreground">
                                {deletingBank?.code} - {deletingBank?.name_id}
                            </span>
                            ? Akun dihapus dengan soft delete agar jurnal &
                            pembayaran lama tetap utuh.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingBank(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (deletingBank) {
                                    router.delete(
                                        `/accounts/${deletingBank.id}`,
                                        { preserveScroll: true },
                                    );
                                }
                                setDeletingBank(null);
                            }}
                        >
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
