import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckSquare,
    ChevronRight,
    Coins,
    FileCode2,
    GitBranch,
    Hash,
    History,
    Lock,
    Percent,
    Plus,
    Save,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { saveSettingSection, type SettingsPageProps } from '../types';

type SubPage =
    | null
    | 'flow'
    | 'auto-number'
    | 'currency'
    | 'approval'
    | 'lock-date'
    | 'account-mapping'
    | 'commissions'
    | 'audit'
    | 'custom-fields';

export function BusinessFlowTab({
    autoNumbers,
    accounts,
    currencies,
    salesCommissions,
    customFields,
    auditLogs,
    settingValues,
}: SettingsPageProps) {
    const [activeSub, setActiveSub] = useState<SubPage>(null);
    const [saving, setSaving] = useState(false);

    const [flowCfg, setFlowCfg] = useState<Record<string, unknown>>(() => ({
        enable_quotes: true,
        enable_orders: true,
        enable_deliveries: true,
        auto_post_journal: true,
        multi_warehouse: true,
        track_serial: false,
        ...settingValues['business_flow.general'],
    }));

    const [numberRows, setNumberRows] = useState(() => autoNumbers);
    const [approvalCfg, setApprovalCfg] = useState<Record<string, unknown>>(
        () => ({
            require_quote_approval: false,
            require_order_approval: false,
            require_expense_approval: false,
            min_amount_for_approval: 10000000,
            ...settingValues['business_flow.approval'],
        }),
    );

    const [lockCfg, setLockCfg] = useState<Record<string, unknown>>(() => ({
        lock_date_enabled: false,
        lock_until_date: '',
        ...settingValues['business_flow.lock_date'],
    }));

    const [mappingCfg, setMappingCfg] = useState<Record<string, unknown>>(
        () => ({
            receivable_account_id: '',
            payable_account_id: '',
            sales_account_id: '',
            cogs_account_id: '',
            inventory_account_id: '',
            ...settingValues['business_flow.account_mapping'],
        }),
    );

    const currencyForm = useForm({
        code: '',
        name: '',
        symbol: '',
        exchange_rate: 1,
    });
    const commissionForm = useForm({
        name: '',
        rate_percent: 5,
        applies_to: 'all',
    });
    const customFieldForm = useForm({
        entity_type: 'sales_invoice',
        label: '',
        field_type: 'text',
        is_required: false,
        show_on_print: true,
    });

    const saveSection = (key: string, value: Record<string, unknown>) => {
        setSaving(true);
        saveSettingSection('business_flow', key, value, () => setSaving(false));
    };

    const BackHeader = ({
        title,
        onSave,
    }: {
        title: string;
        onSave?: () => void;
    }) => (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveSub(null)}
                    className="gap-1.5"
                >
                    <ArrowLeft className="size-3.5" />
                    Kembali
                </Button>
                <h2 className="text-lg font-semibold">{title}</h2>
            </div>
            {onSave && (
                <Button
                    type="button"
                    size="sm"
                    disabled={saving}
                    onClick={onSave}
                    className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                >
                    <Save className="size-3.5" />
                    {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
            )}
        </div>
    );

    if (activeSub === 'flow') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Alur Bisnis"
                    onSave={() => saveSection('general', flowCfg)}
                />
                <Card>
                    <CardContent className="space-y-3 pt-6 text-xs">
                        {[
                            ['enable_quotes', 'Aktifkan Penawaran Harga'],
                            ['enable_orders', 'Aktifkan Pemesanan'],
                            ['enable_deliveries', 'Aktifkan Surat Jalan'],
                            [
                                'auto_post_journal',
                                'Posting Jurnal Otomatis saat Transaksi Disimpan',
                            ],
                            ['multi_warehouse', 'Aktifkan Multi Gudang'],
                            ['track_serial', 'Pelacakan Nomor Seri Produk'],
                        ].map(([k, label]) => (
                            <div
                                key={k}
                                className="flex items-center justify-between rounded-lg border p-3"
                            >
                                <span className="font-medium">{label}</span>
                                <Switch
                                    checked={Boolean(flowCfg[k])}
                                    onCheckedChange={(v) =>
                                        setFlowCfg({ ...flowCfg, [k]: !!v })
                                    }
                                />
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'auto-number') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Penomoran Otomatis"
                    onSave={() => {
                        setSaving(true);
                        router.put(
                            '/company-settings/auto-numbers',
                            { formats: numberRows },
                            {
                                preserveScroll: true,
                                onFinish: () => setSaving(false),
                            },
                        );
                    }}
                />
                <Card>
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Jenis Transaksi</TableHead>
                                    <TableHead>Prefix</TableHead>
                                    <TableHead>Digit</TableHead>
                                    <TableHead>Nomor Berikutnya</TableHead>
                                    <TableHead>Reset Siklus</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {numberRows.map((row, idx) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-medium">
                                            {row.entity_type}
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                className="h-8 w-28 text-xs"
                                                value={row.prefix}
                                                onChange={(e) => {
                                                    const next = [
                                                        ...numberRows,
                                                    ];
                                                    next[idx] = {
                                                        ...row,
                                                        prefix: e.target.value,
                                                    };
                                                    setNumberRows(next);
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                type="number"
                                                min={1}
                                                max={10}
                                                className="h-8 w-20 text-xs"
                                                value={row.padding}
                                                onChange={(e) => {
                                                    const next = [
                                                        ...numberRows,
                                                    ];
                                                    next[idx] = {
                                                        ...row,
                                                        padding: Number(
                                                            e.target.value,
                                                        ),
                                                    };
                                                    setNumberRows(next);
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                type="number"
                                                min={1}
                                                className="h-8 w-24 text-xs"
                                                value={row.next_number}
                                                onChange={(e) => {
                                                    const next = [
                                                        ...numberRows,
                                                    ];
                                                    next[idx] = {
                                                        ...row,
                                                        next_number: Number(
                                                            e.target.value,
                                                        ),
                                                    };
                                                    setNumberRows(next);
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                value={row.reset_cycle}
                                                onValueChange={(v) => {
                                                    const next = [
                                                        ...numberRows,
                                                    ];
                                                    next[idx] = {
                                                        ...row,
                                                        reset_cycle: v,
                                                    };
                                                    setNumberRows(next);
                                                }}
                                            >
                                                <SelectTrigger className="h-8 w-28 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="never">
                                                        Tidak
                                                    </SelectItem>
                                                    <SelectItem value="monthly">
                                                        Bulanan
                                                    </SelectItem>
                                                    <SelectItem value="yearly">
                                                        Tahunan
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'currency') {
        return (
            <div className="space-y-4">
                <BackHeader title="Multi Mata Uang" />
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Tambah Mata Uang Asing
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                currencyForm.post(
                                    '/company-settings/currencies',
                                    {
                                        onSuccess: () => currencyForm.reset(),
                                    },
                                );
                            }}
                            className="grid gap-3 sm:grid-cols-5"
                        >
                            <Input
                                placeholder="Kode (USD)"
                                value={currencyForm.data.code}
                                onChange={(e) =>
                                    currencyForm.setData('code', e.target.value)
                                }
                                required
                            />
                            <Input
                                placeholder="Nama (US Dollar)"
                                value={currencyForm.data.name}
                                onChange={(e) =>
                                    currencyForm.setData('name', e.target.value)
                                }
                                required
                            />
                            <Input
                                placeholder="Simbol ($)"
                                value={currencyForm.data.symbol}
                                onChange={(e) =>
                                    currencyForm.setData(
                                        'symbol',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="Kurs ke IDR"
                                value={currencyForm.data.exchange_rate}
                                onChange={(e) =>
                                    currencyForm.setData(
                                        'exchange_rate',
                                        Number(e.target.value),
                                    )
                                }
                                required
                            />
                            <Button
                                type="submit"
                                disabled={currencyForm.processing}
                                className="gap-1.5"
                            >
                                <Plus className="size-4" /> Tambah
                            </Button>
                        </form>
                        <div className="space-y-2">
                            {currencies.map((c) => (
                                <div
                                    key={c.id}
                                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                                >
                                    <span>
                                        <strong>
                                            {c.code} ({c.symbol})
                                        </strong>{' '}
                                        - {c.name} · Kurs:{' '}
                                        {Number(c.exchange_rate).toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7 text-rose-500"
                                        onClick={() =>
                                            router.delete(
                                                `/company-settings/currencies/${c.id}`,
                                            )
                                        }
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'approval') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Pengaturan Approval"
                    onSave={() => saveSection('approval', approvalCfg)}
                />
                <Card>
                    <CardContent className="space-y-3 pt-6 text-xs">
                        {[
                            [
                                'require_quote_approval',
                                'Wajib Approval Penawaran Penjualan',
                            ],
                            [
                                'require_order_approval',
                                'Wajib Approval Pesanan Pembelian',
                            ],
                            [
                                'require_expense_approval',
                                'Wajib Approval Biaya',
                            ],
                        ].map(([k, label]) => (
                            <div
                                key={k}
                                className="flex items-center justify-between rounded-lg border p-3"
                            >
                                <span>{label}</span>
                                <Switch
                                    checked={Boolean(approvalCfg[k])}
                                    onCheckedChange={(v) =>
                                        setApprovalCfg({
                                            ...approvalCfg,
                                            [k]: !!v,
                                        })
                                    }
                                />
                            </div>
                        ))}
                        <div className="space-y-1 pt-2">
                            <Label className="text-xs">
                                Minimal Nominal Wajib Approval (Rp)
                            </Label>
                            <Input
                                type="number"
                                className="max-w-xs"
                                value={Number(
                                    approvalCfg.min_amount_for_approval ?? 0,
                                )}
                                onChange={(e) =>
                                    setApprovalCfg({
                                        ...approvalCfg,
                                        min_amount_for_approval: Number(
                                            e.target.value,
                                        ),
                                    })
                                }
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'lock-date') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Tanggal Penguncian (Lock Date)"
                    onSave={() => saveSection('lock_date', lockCfg)}
                />
                <Card>
                    <CardContent className="space-y-4 pt-6 text-xs">
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <span>Aktifkan Penguncian Periode Transaksi</span>
                            <Switch
                                checked={Boolean(lockCfg.lock_date_enabled)}
                                onCheckedChange={(v) =>
                                    setLockCfg({
                                        ...lockCfg,
                                        lock_date_enabled: !!v,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">
                                Kunci Transaksi Sampai Tanggal
                            </Label>
                            <Input
                                type="date"
                                className="max-w-xs"
                                value={String(lockCfg.lock_until_date ?? '')}
                                onChange={(e) =>
                                    setLockCfg({
                                        ...lockCfg,
                                        lock_until_date: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'account-mapping') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Pemetaan Akun Default"
                    onSave={() => saveSection('account_mapping', mappingCfg)}
                />
                <Card>
                    <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
                        {[
                            ['receivable_account_id', 'Akun Piutang Usaha'],
                            ['payable_account_id', 'Akun Hutang Usaha'],
                            ['sales_account_id', 'Akun Pendapatan Penjualan'],
                            ['cogs_account_id', 'Akun Harga Pokok Penjualan'],
                            ['inventory_account_id', 'Akun Persediaan Barang'],
                        ].map(([k, label]) => (
                            <div key={k} className="space-y-1">
                                <Label className="text-xs">{label}</Label>
                                <Select
                                    value={String(mappingCfg[k] ?? '')}
                                    onValueChange={(v) =>
                                        setMappingCfg({ ...mappingCfg, [k]: v })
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
                                                {a.code} - {a.name_id}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'commissions') {
        return (
            <div className="space-y-4">
                <BackHeader title="Komisi Sales Person" />
                <Card>
                    <CardContent className="space-y-4 pt-6">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                commissionForm.post(
                                    '/company-settings/commissions',
                                    {
                                        onSuccess: () => commissionForm.reset(),
                                    },
                                );
                            }}
                            className="grid gap-3 sm:grid-cols-4"
                        >
                            <Input
                                placeholder="Nama Skema Komisi"
                                value={commissionForm.data.name}
                                onChange={(e) =>
                                    commissionForm.setData(
                                        'name',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <Input
                                type="number"
                                step="0.1"
                                placeholder="Persentase (%)"
                                value={commissionForm.data.rate_percent}
                                onChange={(e) =>
                                    commissionForm.setData(
                                        'rate_percent',
                                        Number(e.target.value),
                                    )
                                }
                                required
                            />
                            <Select
                                value={commissionForm.data.applies_to}
                                onValueChange={(v) =>
                                    commissionForm.setData('applies_to', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua Penjualan
                                    </SelectItem>
                                    <SelectItem value="paid_only">
                                        Faktur Lunas Saja
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                type="submit"
                                disabled={commissionForm.processing}
                                className="gap-1.5"
                            >
                                <Plus className="size-4" /> Tambah
                            </Button>
                        </form>
                        <div className="space-y-2">
                            {salesCommissions.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                                >
                                    <span>
                                        <strong>{item.name}</strong> —{' '}
                                        {item.rate_percent}% ({item.applies_to})
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7 text-rose-500"
                                        onClick={() =>
                                            router.delete(
                                                `/company-settings/commissions/${item.id}`,
                                            )
                                        }
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'audit') {
        return (
            <div className="space-y-4">
                <BackHeader title="Log Audit Aktivitas" />
                <Card>
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Waktu</TableHead>
                                    <TableHead>Pengguna</TableHead>
                                    <TableHead>Aksi</TableHead>
                                    <TableHead>Keterangan</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {auditLogs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="text-xs">
                                            {log.created_at}
                                        </TableCell>
                                        <TableCell className="text-xs font-medium">
                                            {log.user_name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {log.description}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {auditLogs.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={4}
                                            className="h-20 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada catatan audit.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'custom-fields') {
        return (
            <div className="space-y-4">
                <BackHeader title="Custom Fields" />
                <Card>
                    <CardContent className="space-y-4 pt-6">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                customFieldForm.post(
                                    '/company-settings/custom-fields',
                                    {
                                        onSuccess: () =>
                                            customFieldForm.reset(),
                                    },
                                );
                            }}
                            className="grid gap-3 sm:grid-cols-4"
                        >
                            <Select
                                value={customFieldForm.data.entity_type}
                                onValueChange={(v) =>
                                    customFieldForm.setData('entity_type', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sales_invoice">
                                        Faktur Penjualan
                                    </SelectItem>
                                    <SelectItem value="purchase_invoice">
                                        Faktur Pembelian
                                    </SelectItem>
                                    <SelectItem value="product">
                                        Produk
                                    </SelectItem>
                                    <SelectItem value="contact">
                                        Kontak
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Input
                                placeholder="Label Field (e.g. No PO Eksternal)"
                                value={customFieldForm.data.label}
                                onChange={(e) =>
                                    customFieldForm.setData(
                                        'label',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                            <Select
                                value={customFieldForm.data.field_type}
                                onValueChange={(v) =>
                                    customFieldForm.setData('field_type', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="text">Teks</SelectItem>
                                    <SelectItem value="number">
                                        Angka
                                    </SelectItem>
                                    <SelectItem value="date">
                                        Tanggal
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                type="submit"
                                disabled={customFieldForm.processing}
                                className="gap-1.5"
                            >
                                <Plus className="size-4" /> Tambah
                            </Button>
                        </form>
                        <div className="space-y-2">
                            {customFields.map((cf) => (
                                <div
                                    key={cf.id}
                                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                                >
                                    <span>
                                        <strong>{cf.label}</strong> (
                                        {cf.entity_type} · {cf.field_type})
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7 text-rose-500"
                                        onClick={() =>
                                            router.delete(
                                                `/company-settings/custom-fields/${cf.id}`,
                                            )
                                        }
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const cards = [
        {
            id: 'flow' as SubPage,
            title: 'Alur Bisnis',
            desc: 'Atur penawaran, pemesanan, surat jalan, dan jurnal otomatis.',
            icon: GitBranch,
        },
        {
            id: 'auto-number' as SubPage,
            title: 'Penomoran Otomatis',
            desc: 'Atur prefix, jumlah digit, dan reset siklus penomoran.',
            icon: Hash,
        },
        {
            id: 'currency' as SubPage,
            title: 'Multi Mata Uang',
            desc: 'Kelola mata uang asing dan kurs konversi.',
            icon: Coins,
        },
        {
            id: 'approval' as SubPage,
            title: 'Pengaturan Approval',
            desc: 'Atur persetujuan dokumen dan batas nominal.',
            icon: CheckSquare,
        },
        {
            id: 'lock-date' as SubPage,
            title: 'Tanggal Penguncian',
            desc: 'Kunci data periode lama untuk tutup buku.',
            icon: Lock,
        },
        {
            id: 'account-mapping' as SubPage,
            title: 'Pemetaan Akun',
            desc: 'Tentukan akun CoA default untuk piutang, hutang & penjualan.',
            icon: GitBranch,
        },
        {
            id: 'commissions' as SubPage,
            title: 'Komisi Sales Person',
            desc: 'Atur persentase komisi tim penjualan.',
            icon: Percent,
        },
        {
            id: 'audit' as SubPage,
            title: 'Audit',
            desc: 'Pantau log perubahan pengaturan & aktivitas sistem.',
            icon: History,
        },
        {
            id: 'custom-fields' as SubPage,
            title: 'Custom Fields',
            desc: 'Tambahkan kolom kustom pada faktur, produk, dan kontak.',
            icon: FileCode2,
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => setActiveSub(card.id)}
                        className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 text-left transition hover:border-primary/50 hover:bg-muted/30"
                    >
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Icon className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">
                                    {card.title}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {card.desc}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                    </button>
                );
            })}
            <Link
                href="/membership"
                className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 text-left transition hover:border-primary/50 hover:bg-muted/30"
            >
                <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Users className="size-4" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold">Membership</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Atur alur program loyalitas & paket membership.
                        </p>
                    </div>
                </div>
                <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
            </Link>
        </div>
    );
}
