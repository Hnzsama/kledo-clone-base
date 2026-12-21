import { Head, router, useForm } from '@inertiajs/react';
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
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface AccountOption {
    id: number;
    code: string;
    name_id: string;
}

interface Props {
    nextNumber: string;
    assetAccounts: AccountOption[];
    creditAccounts: AccountOption[];
    accumDepAccounts: AccountOption[];
    depExpenseAccounts: AccountOption[];
}

export default function FixedAssetsCreate({
    nextNumber,
    assetAccounts,
    creditAccounts,
    accumDepAccounts,
    depExpenseAccounts,
}: Props) {
    const form = useForm({
        name: '',
        number: nextNumber,
        purchase_date: new Date().toISOString().slice(0, 10),
        purchase_price: 0,
        asset_account_id: assetAccounts[0] ? String(assetAccounts[0].id) : '',
        credit_account_id: creditAccounts[0]
            ? String(creditAccounts[0].id)
            : '',
        reference: '',
        description: '',
        no_depreciation: false,
        accum_dep_account_id: accumDepAccounts[0]
            ? String(accumDepAccounts[0].id)
            : '',
        dep_expense_account_id: depExpenseAccounts[0]
            ? String(depExpenseAccounts[0].id)
            : '',
        useful_life_months: 48,
        dep_method: 'straight_line',
        dep_start_date: new Date().toISOString().slice(0, 10),
        initial_accum_dep: 0,
        residual_value: 0,
        status: 'registered',
    });

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Aset Tetap', href: '/fixed-assets' },
                { title: 'Tambah Aset Tetap', href: '/fixed-assets/create' },
            ]}
        >
            <Head title="Tambah Aset Tetap" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/fixed-assets');
                }}
                className="space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tambah Aset Tetap
                    </h1>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.visit('/fixed-assets')}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Simpan
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Detail Aset</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Nama Aset *</Label>
                            <Input
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor Aset *</Label>
                            <Input
                                value={form.data.number}
                                onChange={(e) =>
                                    form.setData('number', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tanggal Pembelian *</Label>
                            <Input
                                type="date"
                                value={form.data.purchase_date}
                                onChange={(e) =>
                                    form.setData(
                                        'purchase_date',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Harga Beli (Rp) *</Label>
                            <Input
                                type="number"
                                min={0}
                                value={form.data.purchase_price}
                                onChange={(e) =>
                                    form.setData(
                                        'purchase_price',
                                        Number(e.target.value),
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Akun Aset Tetap *</Label>
                            <Select
                                value={form.data.asset_account_id}
                                onValueChange={(v) =>
                                    form.setData('asset_account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun aset" />
                                </SelectTrigger>
                                <SelectContent>
                                    {assetAccounts.map((acc) => (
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
                        <div className="space-y-1.5">
                            <Label>Dikreditkan Dari Akun *</Label>
                            <Select
                                value={form.data.credit_account_id}
                                onValueChange={(v) =>
                                    form.setData('credit_account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun kredit" />
                                </SelectTrigger>
                                <SelectContent>
                                    {creditAccounts.map((acc) => (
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
                        <div className="space-y-1.5">
                            <Label>Referensi</Label>
                            <Input
                                value={form.data.reference}
                                onChange={(e) =>
                                    form.setData('reference', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Status</Label>
                            <Select
                                value={form.data.status}
                                onValueChange={(v) => form.setData('status', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="registered">
                                        Terdaftar
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Deskripsi</Label>
                            <Textarea
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Penyusutan</CardTitle>
                        <div className="flex items-center gap-2">
                            <Switch
                                id="no-depreciation"
                                checked={form.data.no_depreciation}
                                onCheckedChange={(v) =>
                                    form.setData('no_depreciation', !!v)
                                }
                            />
                            <Label
                                htmlFor="no-depreciation"
                                className="text-xs font-normal"
                            >
                                Tanpa Penyusutan
                            </Label>
                        </div>
                    </CardHeader>
                    {!form.data.no_depreciation && (
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Akun Akumulasi Penyusutan</Label>
                                <Select
                                    value={form.data.accum_dep_account_id}
                                    onValueChange={(v) =>
                                        form.setData('accum_dep_account_id', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih akun akumulasi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accumDepAccounts.map((acc) => (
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
                            <div className="space-y-1.5">
                                <Label>Akun Beban Penyusutan</Label>
                                <Select
                                    value={form.data.dep_expense_account_id}
                                    onValueChange={(v) =>
                                        form.setData(
                                            'dep_expense_account_id',
                                            v,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih akun beban" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {depExpenseAccounts.map((acc) => (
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
                            <div className="space-y-1.5">
                                <Label>Masa Manfaat (Bulan)</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={form.data.useful_life_months}
                                    onChange={(e) =>
                                        form.setData(
                                            'useful_life_months',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Nilai Residu (Rp)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={form.data.residual_value}
                                    onChange={(e) =>
                                        form.setData(
                                            'residual_value',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                        </CardContent>
                    )}
                </Card>
            </form>
        </KledoLayout>
    );
}
