import { Head, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Bike,
    ChevronRight,
    Plus,
    Settings,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import KledoLayout from '@/layouts/kledo-layout';

interface OjolChannelRow {
    id: number;
    name: string;
    tax_mode: string;
    price_mode: string;
    price_value: number | string;
    price_unit: string;
    apply_scope: string;
}

interface Props {
    setting: {
        auto_sync_journal: boolean;
        default_customer_id: string;
        custom_product_id: string;
        spend_account_id: string;
        receive_account_id: string;
        open_shift_account_id: string;
        close_shift_account_id: string;
        payment_account_id: string;
        sales_tag_ids: number[];
        service_charge_percent: number;
        receipt_header: string;
        receipt_footer: string;
        ojol_enabled: boolean;
        ojol_markup_percent: number;
        ojol_fee_account_id: string;
    };
    ojolChannels: OjolChannelRow[];
    products: Array<{ id: number; name: string }>;
    customers: Array<{ id: number; name: string }>;
    accounts: Array<{ id: number; code: string; name_id: string }>;
    outlets: Array<{ id: number; name: string }>;
}

export default function PosSettingsPage({
    setting,
    ojolChannels,
    products,
    customers,
    accounts,
    outlets,
}: Props) {
    const [activeSection, setActiveSection] = useState<
        null | 'pos-settings' | 'driver-online'
    >(null);
    const [openOjolModal, setOpenOjolModal] = useState(false);

    const form = useForm(setting);
    const ojolForm = useForm({
        name: '',
        outlet_ids: outlets[0] ? [outlets[0].id] : [],
        tax_mode: 'all',
        price_mode: 'markup',
        price_value: 0,
        price_unit: 'percent',
        apply_scope: 'all',
    });

    const savePosSettings = (e: React.FormEvent) => {
        e.preventDefault();
        form.put('/pos/settings', { preserveScroll: true });
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'POS', href: '/pos' },
                { title: 'Pengaturan', href: '/pos/settings' },
            ]}
        >
            <Head title="Pengaturan POS" />

            <div className="space-y-4">
                {activeSection === null && (
                    <>
                        <div className="rounded-xl border bg-card p-5">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Pengaturan
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Konfigurasi umum kasir POS dan layanan Ojek
                                Online.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <button
                                type="button"
                                onClick={() => setActiveSection('pos-settings')}
                                className="flex items-center justify-between rounded-xl border bg-card p-5 text-left transition hover:border-primary/50 hover:bg-muted/30"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500">
                                        <Settings className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-semibold">
                                            Pengaturan POS
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Custom produk, default pelanggan,
                                            mapping akun & service charge.
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className="size-4 text-muted-foreground" />
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setActiveSection('driver-online')
                                }
                                className="flex items-center justify-between rounded-xl border bg-card p-5 text-left transition hover:border-primary/50 hover:bg-muted/30"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                                        <Bike className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-semibold">
                                            Ojek Online
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Pengaturan channel ojek online,
                                            pajak, dan markup harga.
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className="size-4 text-muted-foreground" />
                            </button>
                        </div>
                    </>
                )}

                {activeSection === 'pos-settings' && (
                    <form onSubmit={savePosSettings} className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5"
                                    onClick={() => setActiveSection(null)}
                                >
                                    <ArrowLeft className="size-3.5" /> Kembali
                                </Button>
                                <h2 className="text-lg font-semibold">
                                    Pengaturan POS
                                </h2>
                            </div>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="bg-blue-600 text-white hover:bg-blue-700"
                            >
                                Simpan Pengaturan
                            </Button>
                        </div>

                        <Card>
                            <CardContent className="space-y-4 pt-6">
                                <div className="flex items-center justify-between rounded-lg border p-3">
                                    <div>
                                        <p className="text-sm font-medium">
                                            Sinkronisasi Jurnal Otomatis
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Otomatis buat jurnal Kas & Penjualan
                                            saat transaksi POS selesai.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={form.data.auto_sync_journal}
                                        onCheckedChange={(v) =>
                                            form.setData(
                                                'auto_sync_journal',
                                                !!v,
                                            )
                                        }
                                    />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Custom Produk
                                        </Label>
                                        <Select
                                            value={form.data.custom_product_id}
                                            onValueChange={(v) =>
                                                form.setData(
                                                    'custom_product_id',
                                                    v,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue placeholder="Pilih Custom Product" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {products.map((p) => (
                                                    <SelectItem
                                                        key={p.id}
                                                        value={String(p.id)}
                                                    >
                                                        {p.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Default Pelanggan
                                        </Label>
                                        <Select
                                            value={
                                                form.data.default_customer_id
                                            }
                                            onValueChange={(v) =>
                                                form.setData(
                                                    'default_customer_id',
                                                    v,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue placeholder="Pilih POS Customer" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {customers.map((c) => (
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

                                    {(
                                        [
                                            [
                                                'spend_account_id',
                                                'Default Akun Kirim Dana',
                                            ],
                                            [
                                                'receive_account_id',
                                                'Default Akun Terima Dana',
                                            ],
                                            [
                                                'open_shift_account_id',
                                                'Default Akun Buka Kasir',
                                            ],
                                            [
                                                'close_shift_account_id',
                                                'Default Akun Tutup Kasir',
                                            ],
                                            [
                                                'payment_account_id',
                                                'Default Akun Terima Pembayaran',
                                            ],
                                        ] as const
                                    ).map(([field, label]) => (
                                        <div
                                            key={field}
                                            className="space-y-1.5"
                                        >
                                            <Label className="text-xs">
                                                {label}
                                            </Label>
                                            <Select
                                                value={String(form.data[field])}
                                                onValueChange={(v) =>
                                                    form.setData(field, v)
                                                }
                                            >
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue placeholder="Pilih akun CoA" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {accounts.map((a) => (
                                                        <SelectItem
                                                            key={a.id}
                                                            value={String(a.id)}
                                                        >
                                                            {a.code} -{' '}
                                                            {a.name_id}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Service Charge (%)
                                        </Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step="0.01"
                                            value={
                                                form.data.service_charge_percent
                                            }
                                            onChange={(e) =>
                                                form.setData(
                                                    'service_charge_percent',
                                                    Number(e.target.value),
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Header Struk
                                        </Label>
                                        <Input
                                            value={form.data.receipt_header}
                                            onChange={(e) =>
                                                form.setData(
                                                    'receipt_header',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Footer Struk
                                        </Label>
                                        <Input
                                            value={form.data.receipt_footer}
                                            onChange={(e) =>
                                                form.setData(
                                                    'receipt_footer',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                )}

                {activeSection === 'driver-online' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5"
                                    onClick={() => setActiveSection(null)}
                                >
                                    <ArrowLeft className="size-3.5" /> Kembali
                                </Button>
                                <h2 className="text-lg font-semibold">
                                    Ojek Online
                                </h2>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                                onClick={() => setOpenOjolModal(true)}
                            >
                                <Plus className="size-3.5" /> Tambah Ojek Online
                            </Button>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Daftar Channel Ojek Online
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nama</TableHead>
                                            <TableHead>Kena Pajak</TableHead>
                                            <TableHead>Harga</TableHead>
                                            <TableHead>
                                                Cakupan Produk
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Aksi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {ojolChannels.map((ch) => (
                                            <TableRow key={ch.id}>
                                                <TableCell className="font-medium">
                                                    {ch.name}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {ch.tax_mode}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {ch.price_mode}{' '}
                                                    {ch.price_value}
                                                    {ch.price_unit === 'percent'
                                                        ? '%'
                                                        : ' Rp'}
                                                </TableCell>
                                                <TableCell>
                                                    {ch.apply_scope}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7 text-rose-500"
                                                        onClick={() =>
                                                            router.delete(
                                                                `/pos/ojol-channels/${ch.id}`,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {ojolChannels.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={5}
                                                    className="h-24 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada data di sini.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>

            <Dialog open={openOjolModal} onOpenChange={setOpenOjolModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Ojek Online</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            ojolForm.post('/pos/ojol-channels', {
                                onSuccess: () => {
                                    ojolForm.reset('name', 'price_value');
                                    setOpenOjolModal(false);
                                },
                            });
                        }}
                        className="space-y-4 text-xs"
                    >
                        <div className="space-y-1">
                            <Label>Nama *</Label>
                            <Input
                                value={ojolForm.data.name}
                                onChange={(e) =>
                                    ojolForm.setData('name', e.target.value)
                                }
                                placeholder="Nama Ojek Online (GoFood, GrabFood)"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Kena Pajak</Label>
                            <RadioGroup
                                value={ojolForm.data.tax_mode}
                                onValueChange={(v) =>
                                    ojolForm.setData('tax_mode', v)
                                }
                                className="flex flex-wrap gap-4"
                            >
                                <label className="flex items-center gap-1.5">
                                    <RadioGroupItem value="all" /> Ya, semua
                                    outlet
                                </label>
                                <label className="flex items-center gap-1.5">
                                    <RadioGroupItem value="partial" /> Ya,
                                    sebagian outlet
                                </label>
                                <label className="flex items-center gap-1.5">
                                    <RadioGroupItem value="none" /> Tidak
                                </label>
                            </RadioGroup>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label>Mode Harga</Label>
                                <Select
                                    value={ojolForm.data.price_mode}
                                    onValueChange={(v) =>
                                        ojolForm.setData('price_mode', v)
                                    }
                                >
                                    <SelectTrigger className="h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="markup">
                                            Markup
                                        </SelectItem>
                                        <SelectItem value="discount">
                                            Diskon
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label>Nilai</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={ojolForm.data.price_value}
                                    onChange={(e) =>
                                        ojolForm.setData(
                                            'price_value',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Satuan</Label>
                                <Select
                                    value={ojolForm.data.price_unit}
                                    onValueChange={(v) =>
                                        ojolForm.setData('price_unit', v)
                                    }
                                >
                                    <SelectTrigger className="h-8 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percent">
                                            %
                                        </SelectItem>
                                        <SelectItem value="rp">Rp</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Berlaku Pada Produk Berikut *</Label>
                            <RadioGroup
                                value={ojolForm.data.apply_scope}
                                onValueChange={(v) =>
                                    ojolForm.setData('apply_scope', v)
                                }
                                className="flex gap-4"
                            >
                                <label className="flex items-center gap-1.5">
                                    <RadioGroupItem value="all" /> Semua Produk
                                </label>
                                <label className="flex items-center gap-1.5">
                                    <RadioGroupItem value="per_product" /> Per
                                    Produk
                                </label>
                            </RadioGroup>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenOjolModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="bg-blue-600 text-white hover:bg-blue-700"
                                disabled={ojolForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
