import { Head, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

interface Props {
    nextSku: string;
    categories: Array<{ id: number; name: string }>;
    units: Array<{ id: number; name: string }>;
    taxes: Array<{ id: number; name: string; rate: number }>;
    accounts: Array<{ id: number; code: string; name_id: string }>;
    warehouses: Array<{ id: number; code: string; name: string }>;
}

interface WholesaleTier {
    min_qty: number;
    mode: 'rp' | 'percent';
    price: number;
}

export default function ProductsCreate({
    nextSku,
    categories,
    units,
    taxes,
    accounts,
    warehouses,
}: Props) {
    const [showAccountTax, setShowAccountTax] = useState(false);

    const form = useForm<{
        name: string;
        sku: string;
        category_id: string;
        unit_id: string;
        description: string;
        is_purchased: boolean;
        purchase_price: number;
        purchase_account_id: string;
        purchase_tax_id: string;
        is_sold: boolean;
        sales_price: number;
        sales_account_id: string;
        sales_tax_id: string;
        track_inventory: boolean;
        min_stock_qty: number;
        has_serial_or_batch: boolean;
        initial_stock_qty: number;
        initial_stock_cost: number;
        initial_warehouse_id: string;
        wholesale_prices: WholesaleTier[];
    }>({
        name: '',
        sku: nextSku,
        category_id: categories[0] ? String(categories[0].id) : '',
        unit_id: units[0] ? String(units[0].id) : '',
        description: '',
        is_purchased: true,
        purchase_price: 0,
        purchase_account_id: '',
        purchase_tax_id: '',
        is_sold: true,
        sales_price: 0,
        sales_account_id: '',
        sales_tax_id: '',
        track_inventory: false,
        min_stock_qty: 0,
        has_serial_or_batch: false,
        initial_stock_qty: 0,
        initial_stock_cost: 0,
        initial_warehouse_id: warehouses[0] ? String(warehouses[0].id) : '',
        wholesale_prices: [],
    });

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Produk', href: '/products' },
                { title: 'Tambah', href: '/products/create' },
            ]}
        >
            <Head title="Tambah Produk" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/products');
                }}
                className="space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tambah Produk
                    </h1>
                    <Button type="submit" disabled={form.processing}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Informasi Umum</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Nama Produk *</Label>
                            <Input
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kode/SKU</Label>
                            <Input
                                value={form.data.sku}
                                onChange={(e) =>
                                    form.setData('sku', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kategori</Label>
                            <Select
                                value={form.data.category_id}
                                onValueChange={(v) =>
                                    form.setData('category_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((c) => (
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
                        <div className="space-y-1.5">
                            <Label>Satuan</Label>
                            <Select
                                value={form.data.unit_id}
                                onValueChange={(v) =>
                                    form.setData('unit_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih satuan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {units.map((u) => (
                                        <SelectItem
                                            key={u.id}
                                            value={String(u.id)}
                                        >
                                            {u.name}
                                        </SelectItem>
                                    ))}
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
                                rows={2}
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <Button
                                type="button"
                                variant="link"
                                className="h-auto p-0 text-xs"
                                onClick={() =>
                                    setShowAccountTax(!showAccountTax)
                                }
                            >
                                {showAccountTax
                                    ? '- Sembunyikan pengaturan akun dan pajak'
                                    : '+ Tampilkan pengaturan akun dan pajak'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-base">
                                Saya membeli item ini
                            </CardTitle>
                            <Switch
                                checked={form.data.is_purchased}
                                onCheckedChange={(v) =>
                                    form.setData('is_purchased', v)
                                }
                            />
                        </CardHeader>
                        {form.data.is_purchased && (
                            <CardContent className="space-y-3">
                                <div className="space-y-1.5">
                                    <Label>Harga Beli</Label>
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
                                    />
                                </div>
                                {showAccountTax && (
                                    <>
                                        <div className="space-y-1.5">
                                            <Label>Akun Pembelian</Label>
                                            <Select
                                                value={
                                                    form.data
                                                        .purchase_account_id
                                                }
                                                onValueChange={(v) =>
                                                    form.setData(
                                                        'purchase_account_id',
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih akun" />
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
                                        <div className="space-y-1.5">
                                            <Label>Pajak Pembelian</Label>
                                            <Select
                                                value={
                                                    form.data.purchase_tax_id
                                                }
                                                onValueChange={(v) =>
                                                    form.setData(
                                                        'purchase_tax_id',
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih pajak" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {taxes.map((t) => (
                                                        <SelectItem
                                                            key={t.id}
                                                            value={String(t.id)}
                                                        >
                                                            {t.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        )}
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-base">
                                Saya menjual item ini
                            </CardTitle>
                            <Switch
                                checked={form.data.is_sold}
                                onCheckedChange={(v) =>
                                    form.setData('is_sold', v)
                                }
                            />
                        </CardHeader>
                        {form.data.is_sold && (
                            <CardContent className="space-y-3">
                                <div className="space-y-1.5">
                                    <Label>Harga Jual</Label>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={form.data.sales_price}
                                        onChange={(e) =>
                                            form.setData(
                                                'sales_price',
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-xs">
                                            Harga Grosir
                                        </Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-7 gap-1 text-xs"
                                            onClick={() =>
                                                form.setData(
                                                    'wholesale_prices',
                                                    [
                                                        ...form.data
                                                            .wholesale_prices,
                                                        {
                                                            min_qty: 10,
                                                            mode: 'rp',
                                                            price: 0,
                                                        },
                                                    ],
                                                )
                                            }
                                        >
                                            <Plus className="size-3" />
                                            Tambah Grosir
                                        </Button>
                                    </div>
                                    {form.data.wholesale_prices.map(
                                        (tier, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2"
                                            >
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={tier.min_qty}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...form.data
                                                                .wholesale_prices,
                                                        ];
                                                        next[idx].min_qty =
                                                            Number(
                                                                e.target.value,
                                                            );
                                                        form.setData(
                                                            'wholesale_prices',
                                                            next,
                                                        );
                                                    }}
                                                    className="h-8 w-24 text-xs"
                                                    placeholder="Min Qty"
                                                />
                                                <Input
                                                    type="number"
                                                    min={0}
                                                    value={tier.price}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...form.data
                                                                .wholesale_prices,
                                                        ];
                                                        next[idx].price =
                                                            Number(
                                                                e.target.value,
                                                            );
                                                        form.setData(
                                                            'wholesale_prices',
                                                            next,
                                                        );
                                                    }}
                                                    className="h-8 text-xs"
                                                    placeholder="Harga"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    onClick={() =>
                                                        form.setData(
                                                            'wholesale_prices',
                                                            form.data.wholesale_prices.filter(
                                                                (_, i) =>
                                                                    i !== idx,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </CardContent>
                        )}
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">
                            Saya melacak inventori item ini
                        </CardTitle>
                        <Switch
                            checked={form.data.track_inventory}
                            onCheckedChange={(v) =>
                                form.setData('track_inventory', v)
                            }
                        />
                    </CardHeader>
                    {form.data.track_inventory && (
                        <CardContent className="grid gap-4 sm:grid-cols-4">
                            <div className="space-y-1.5">
                                <Label>Gudang Stok Awal</Label>
                                <Select
                                    value={form.data.initial_warehouse_id}
                                    onValueChange={(v) =>
                                        form.setData('initial_warehouse_id', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {warehouses.map((w) => (
                                            <SelectItem
                                                key={w.id}
                                                value={String(w.id)}
                                            >
                                                {w.code} - {w.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Stok Awal (Qty)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={form.data.initial_stock_qty}
                                    onChange={(e) =>
                                        form.setData(
                                            'initial_stock_qty',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>HPP Awal (Rp)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={form.data.initial_stock_cost}
                                    onChange={(e) =>
                                        form.setData(
                                            'initial_stock_cost',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Stok Minimal</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={form.data.min_stock_qty}
                                    onChange={(e) =>
                                        form.setData(
                                            'min_stock_qty',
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
