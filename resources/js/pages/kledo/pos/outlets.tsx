import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Store, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

interface OutletRow {
    id: number;
    code: string;
    name: string;
    warehouse_id: number | null;
    warehouse_name: string;
    cash_account_id: number | null;
    cash_account_name: string;
    address: string | null;
    phone: string | null;
    is_default: boolean;
}

interface Props {
    outlets: OutletRow[];
    warehouses: Array<{ id: number; name: string }>;
    cashAccounts: Array<{ id: number; code: string; name_id: string }>;
}

export default function PosOutletsPage({
    outlets,
    warehouses,
    cashAccounts,
}: Props) {
    const [openModal, setOpenModal] = useState(false);
    const [editingOutlet, setEditingOutlet] = useState<OutletRow | null>(null);

    const form = useForm({
        name: '',
        phone: '',
        address: '',
        warehouse_id: warehouses[0] ? String(warehouses[0].id) : '',
        cash_account_id: cashAccounts[0] ? String(cashAccounts[0].id) : '',
    });

    const openAdd = () => {
        setEditingOutlet(null);
        form.setData({
            name: '',
            phone: '',
            address: '',
            warehouse_id: warehouses[0] ? String(warehouses[0].id) : '',
            cash_account_id: cashAccounts[0] ? String(cashAccounts[0].id) : '',
        });
        setOpenModal(true);
    };

    const openEdit = (outlet: OutletRow) => {
        setEditingOutlet(outlet);
        form.setData({
            name: outlet.name,
            phone: outlet.phone ?? '',
            address: outlet.address ?? '',
            warehouse_id: outlet.warehouse_id
                ? String(outlet.warehouse_id)
                : '',
            cash_account_id: outlet.cash_account_id
                ? String(outlet.cash_account_id)
                : '',
        });
        setOpenModal(true);
    };

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingOutlet) {
            form.put(`/pos/outlets/${editingOutlet.id}`, {
                onSuccess: () => setOpenModal(false),
            });
        } else {
            form.post('/pos/outlets', {
                onSuccess: () => {
                    form.reset();
                    setOpenModal(false);
                },
            });
        }
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'POS', href: '/pos' },
                { title: 'Outlet', href: '/pos/outlets' },
            ]}
        >
            <Head title="Outlet" />

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Outlet
                    </h1>
                    <Button
                        size="sm"
                        className="h-9 gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={openAdd}
                    >
                        <Plus className="size-3.5" />
                        Tambah
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {outlets.map((outlet) => (
                        <div
                            key={outlet.id}
                            className="overflow-hidden rounded-xl border bg-card"
                        >
                            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-blue-500/15 to-indigo-500/20">
                                <Store className="size-12 text-blue-500/80" />
                            </div>
                            <div className="space-y-1 p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-semibold">
                                        {outlet.name}
                                    </p>
                                    {outlet.is_default && (
                                        <Badge variant="secondary">
                                            Default
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {outlet.phone || outlet.code}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    Gudang: {outlet.warehouse_name}
                                </p>
                            </div>
                            <div className="grid grid-cols-2 divide-x border-t">
                                <button
                                    type="button"
                                    onClick={() => openEdit(outlet)}
                                    className="flex items-center justify-center py-2.5 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                                    title="Edit Outlet"
                                >
                                    <Pencil className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    disabled={outlet.is_default}
                                    onClick={() =>
                                        router.delete(
                                            `/pos/outlets/${outlet.id}`,
                                        )
                                    }
                                    className="flex items-center justify-center py-2.5 text-muted-foreground hover:bg-muted/40 hover:text-rose-500 disabled:opacity-40"
                                    title="Hapus Outlet"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={openModal} onOpenChange={setOpenModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingOutlet ? 'Edit Outlet' : 'Tambah Outlet'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Nama *</Label>
                            <Input
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="Nama Outlet"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Telepon</Label>
                            <Input
                                value={form.data.phone}
                                onChange={(e) =>
                                    form.setData('phone', e.target.value)
                                }
                                placeholder="Telepon Outlet"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Alamat</Label>
                            <Input
                                value={form.data.address}
                                onChange={(e) =>
                                    form.setData('address', e.target.value)
                                }
                                placeholder="Alamat Outlet"
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Gudang Stok</Label>
                                <Select
                                    value={form.data.warehouse_id}
                                    onValueChange={(v) =>
                                        form.setData('warehouse_id', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih gudang" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {warehouses.map((w) => (
                                            <SelectItem
                                                key={w.id}
                                                value={String(w.id)}
                                            >
                                                {w.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Akun Kas / Bank</Label>
                                <Select
                                    value={form.data.cash_account_id}
                                    onValueChange={(v) =>
                                        form.setData('cash_account_id', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih akun kas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {cashAccounts.map((a) => (
                                            <SelectItem
                                                key={a.id}
                                                value={String(a.id)}
                                            >
                                                {a.code} - {a.name_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenModal(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
