import { router, useForm } from '@inertiajs/react';
import {
    CalendarClock,
    Download,
    Layers,
    Percent,
    Plus,
    Receipt,
    RefreshCcw,
    Ruler,
    Scissors,
    Sliders,
    Tag,
    Trash2,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { SettingsPageProps } from '../types';

export function MasterDataTab({
    taxes,
    paymentTerms,
    units,
    tags,
    shippingCompanies,
    transactionFees,
    withholdings,
    variants,
    modifiers,
    accounts,
}: SettingsPageProps) {
    const taxForm = useForm({ name: '', rate: 11 });
    const termForm = useForm({ name: '', days: 30 });
    const unitForm = useForm({ name: '', short_name: '' });
    const tagForm = useForm({ name: '', color: '#3b82f6' });
    const shippingForm = useForm({ name: '', code: '' });
    const feeForm = useForm({
        name: '',
        account_id: accounts[0] ? String(accounts[0].id) : '',
        mode: 'rp',
        value: 0,
    });
    const withholdingForm = useForm({
        name: '',
        account_id: accounts[0] ? String(accounts[0].id) : '',
        mode: 'percent',
        rate: 2,
    });
    const variantForm = useForm({ name: '', optionsText: '' });
    const modifierForm = useForm({ name: '', price: 0 });

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {/* Pajak */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Percent className="size-4" /> Pajak
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {taxes.map((t) => (
                            <Badge
                                key={t.id}
                                variant="secondary"
                                className="gap-1.5"
                            >
                                {t.name} ({t.rate}%)
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/taxes/${t.id}`,
                                        )
                                    }
                                    className="text-muted-foreground hover:text-rose-500"
                                >
                                    <Trash2 className="size-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            taxForm.post('/company-settings/taxes', {
                                onSuccess: () => taxForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama pajak"
                            value={taxForm.data.name}
                            onChange={(e) =>
                                taxForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            type="number"
                            className="w-24"
                            value={taxForm.data.rate}
                            onChange={(e) =>
                                taxForm.setData('rate', Number(e.target.value))
                            }
                            required
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Termin */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <CalendarClock className="size-4" /> Termin Pembayaran
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {paymentTerms.map((term) => (
                            <Badge
                                key={term.id}
                                variant="secondary"
                                className="gap-1.5"
                            >
                                {term.name} ({term.days} hr)
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/terms/${term.id}`,
                                        )
                                    }
                                    className="text-muted-foreground hover:text-rose-500"
                                >
                                    <Trash2 className="size-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            termForm.post('/company-settings/terms', {
                                onSuccess: () => termForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama termin"
                            value={termForm.data.name}
                            onChange={(e) =>
                                termForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            type="number"
                            className="w-24"
                            value={termForm.data.days}
                            onChange={(e) =>
                                termForm.setData('days', Number(e.target.value))
                            }
                            required
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Biaya Transaksi */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Receipt className="size-4" /> Biaya Transaksi
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {transactionFees.map((f) => (
                            <div
                                key={f.id}
                                className="flex items-center justify-between rounded border px-2.5 py-1.5 text-xs"
                            >
                                <span>
                                    <strong>{f.name}</strong> ·{' '}
                                    {f.mode === 'percent'
                                        ? `${f.value}%`
                                        : `Rp ${f.value.toLocaleString('id-ID')}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/fees/${f.id}`,
                                        )
                                    }
                                    className="text-rose-500"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            feeForm.post('/company-settings/fees', {
                                onSuccess: () => feeForm.reset('name', 'value'),
                            });
                        }}
                        className="grid grid-cols-4 gap-2"
                    >
                        <Input
                            className="col-span-2"
                            placeholder="Nama biaya"
                            value={feeForm.data.name}
                            onChange={(e) =>
                                feeForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Select
                            value={feeForm.data.mode}
                            onValueChange={(v) => feeForm.setData('mode', v)}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="rp">Rp</SelectItem>
                                <SelectItem value="percent">%</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex gap-1">
                            <Input
                                type="number"
                                value={feeForm.data.value}
                                onChange={(e) =>
                                    feeForm.setData(
                                        'value',
                                        Number(e.target.value),
                                    )
                                }
                                required
                            />
                            <Button type="submit" size="icon">
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Pemotongan */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Scissors className="size-4" /> Pemotongan (PPh /
                        Lainnya)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {withholdings.map((w) => (
                            <div
                                key={w.id}
                                className="flex items-center justify-between rounded border px-2.5 py-1.5 text-xs"
                            >
                                <span>
                                    <strong>{w.name}</strong> ·{' '}
                                    {w.mode === 'percent'
                                        ? `${w.rate}%`
                                        : `Rp ${w.rate.toLocaleString('id-ID')}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/withholdings/${w.id}`,
                                        )
                                    }
                                    className="text-rose-500"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            withholdingForm.post(
                                '/company-settings/withholdings',
                                {
                                    onSuccess: () =>
                                        withholdingForm.reset('name', 'rate'),
                                },
                            );
                        }}
                        className="grid grid-cols-4 gap-2"
                    >
                        <Input
                            className="col-span-2"
                            placeholder="Nama pemotongan (PPh 23)"
                            value={withholdingForm.data.name}
                            onChange={(e) =>
                                withholdingForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Select
                            value={withholdingForm.data.mode}
                            onValueChange={(v) =>
                                withholdingForm.setData('mode', v)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="percent">%</SelectItem>
                                <SelectItem value="rp">Rp</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex gap-1">
                            <Input
                                type="number"
                                step="0.01"
                                value={withholdingForm.data.rate}
                                onChange={(e) =>
                                    withholdingForm.setData(
                                        'rate',
                                        Number(e.target.value),
                                    )
                                }
                                required
                            />
                            <Button type="submit" size="icon">
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Satuan Produk */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Ruler className="size-4" /> Satuan Produk
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {units.map((u) => (
                            <Badge
                                key={u.id}
                                variant="secondary"
                                className="gap-1.5"
                            >
                                {u.name}
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/units/${u.id}`,
                                        )
                                    }
                                    className="text-muted-foreground hover:text-rose-500"
                                >
                                    <Trash2 className="size-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            unitForm.post('/company-settings/units', {
                                onSuccess: () => unitForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama satuan"
                            value={unitForm.data.name}
                            onChange={(e) =>
                                unitForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Ekspedisi */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Truck className="size-4" /> Ekspedisi / Pengiriman
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {shippingCompanies.map((sc) => (
                            <Badge
                                key={sc.id}
                                variant="secondary"
                                className="gap-1.5"
                            >
                                {sc.name}
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/shipping-companies/${sc.id}`,
                                        )
                                    }
                                    className="text-muted-foreground hover:text-rose-500"
                                >
                                    <Trash2 className="size-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            shippingForm.post(
                                '/company-settings/shipping-companies',
                                {
                                    onSuccess: () => shippingForm.reset(),
                                },
                            );
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama ekspedisi (JNE, SiCepat)"
                            value={shippingForm.data.name}
                            onChange={(e) =>
                                shippingForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            placeholder="Kode"
                            className="w-24"
                            value={shippingForm.data.code}
                            onChange={(e) =>
                                shippingForm.setData('code', e.target.value)
                            }
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Varian Produk */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Layers className="size-4" /> Varian Produk
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {variants.map((v) => (
                            <div
                                key={v.id}
                                className="flex items-center justify-between rounded border px-2.5 py-1.5 text-xs"
                            >
                                <span>
                                    <strong>{v.name}</strong>:{' '}
                                    {(v.options ?? []).join(', ')}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/variants/${v.id}`,
                                        )
                                    }
                                    className="text-rose-500"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const opts = variantForm.data.optionsText
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean);
                            router.post(
                                '/company-settings/variants',
                                {
                                    name: variantForm.data.name,
                                    options: opts,
                                },
                                {
                                    preserveScroll: true,
                                    onSuccess: () => variantForm.reset(),
                                },
                            );
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Varian (Ukuran)"
                            value={variantForm.data.name}
                            onChange={(e) =>
                                variantForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            placeholder="Opsi (S, M, L)"
                            value={variantForm.data.optionsText}
                            onChange={(e) =>
                                variantForm.setData(
                                    'optionsText',
                                    e.target.value,
                                )
                            }
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Modifier Produk */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Sliders className="size-4" /> Modifier Produk
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {modifiers.map((m) => (
                            <div
                                key={m.id}
                                className="flex items-center justify-between rounded border px-2.5 py-1.5 text-xs"
                            >
                                <span>
                                    <strong>{m.name}</strong> (+Rp{' '}
                                    {Number(m.price).toLocaleString('id-ID')})
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/modifiers/${m.id}`,
                                        )
                                    }
                                    className="text-rose-500"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            modifierForm.post('/company-settings/modifiers', {
                                onSuccess: () => modifierForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama modifier (Extra Keju)"
                            value={modifierForm.data.name}
                            onChange={(e) =>
                                modifierForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            type="number"
                            className="w-28"
                            placeholder="Harga"
                            value={modifierForm.data.price}
                            onChange={(e) =>
                                modifierForm.setData(
                                    'price',
                                    Number(e.target.value),
                                )
                            }
                            required
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Tags */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Tag className="size-4" /> Tag (Cabang / Divisi)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                            <Badge
                                key={tag.id}
                                variant="outline"
                                className="gap-1.5"
                            >
                                {tag.name}
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/tags/${tag.id}`,
                                        )
                                    }
                                    className="text-muted-foreground hover:text-rose-500"
                                >
                                    <Trash2 className="size-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            tagForm.post('/company-settings/tags', {
                                onSuccess: () => tagForm.reset(),
                            });
                        }}
                        className="flex gap-2"
                    >
                        <Input
                            placeholder="Nama tag"
                            value={tagForm.data.name}
                            onChange={(e) =>
                                tagForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Button type="submit" size="icon">
                            <Plus className="size-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Backup Database & Setup */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Download className="size-4" /> Backup Database & Setup
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-muted-foreground">
                    <p>
                        Unduh salinan JSON data master, CoA, dan konfigurasi
                        perusahaan Anda kapan saja.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            onClick={() => {
                                window.location.href =
                                    '/company-settings/backup';
                            }}
                        >
                            <Download className="size-3.5" />
                            Unduh Backup JSON
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="gap-1.5"
                            onClick={() => router.visit('/dashboard')}
                        >
                            <RefreshCcw className="size-3.5" />
                            Kembali ke Beranda
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
