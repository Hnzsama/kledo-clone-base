import { Head, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import {
    ContactCombobox,
    type ContactOption,
} from '@/components/transactions/contact-combobox';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    nextNumber: string;
    bankAccounts: Array<{ id: number; code: string; name_id: string }>;
    expenseAccounts: Array<{ id: number; code: string; name_id: string }>;
    contacts: ContactOption[];
    taxes: Array<{ id: number; name: string; rate: number }>;
    tags: Array<{ id: number; name: string }>;
}

interface ExpenseRowDraft {
    account_id: string;
    description: string;
    tax_id: string;
    amount: number;
    tag_id: string;
}

export default function ExpensesCreate({
    nextNumber,
    bankAccounts,
    expenseAccounts,
    contacts,
    taxes,
    tags,
}: Props) {
    const form = useForm<{
        paid_from_account_id: string;
        pay_later: boolean;
        contact_id: number | null;
        transaction_date: string;
        number: string;
        reference: string;
        tag_per_item: boolean;
        tax_inclusive: boolean;
        withholding_amount: number;
        message: string;
        items: ExpenseRowDraft[];
    }>({
        paid_from_account_id: bankAccounts[0] ? String(bankAccounts[0].id) : '',
        pay_later: false,
        contact_id: null,
        transaction_date: new Date().toISOString().slice(0, 10),
        number: nextNumber,
        reference: '',
        tag_per_item: false,
        tax_inclusive: false,
        withholding_amount: 0,
        message: '',
        items: [
            {
                account_id: '',
                description: '',
                tax_id: '',
                amount: 0,
                tag_id: '',
            },
        ],
    });

    const total = form.data.items.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0,
    );

    const updateRow = (idx: number, patch: Partial<ExpenseRowDraft>) => {
        form.setData(
            'items',
            form.data.items.map((row, i) =>
                i === idx ? { ...row, ...patch } : row,
            ),
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Biaya', href: '/expenses' },
                { title: 'Tambah', href: '/expenses/create' },
            ]}
        >
            <Head title="Tambah Biaya" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/expenses');
                }}
                className="space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tambah Biaya
                    </h1>
                    <Button type="submit" disabled={form.processing}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label>Dibayar Dari</Label>
                                <div className="flex items-center gap-1.5">
                                    <Switch
                                        id="exp-pay-later"
                                        checked={form.data.pay_later}
                                        onCheckedChange={(v) =>
                                            form.setData('pay_later', v)
                                        }
                                    />
                                    <Label
                                        htmlFor="exp-pay-later"
                                        className="text-xs font-normal"
                                    >
                                        Bayar Nanti
                                    </Label>
                                </div>
                            </div>
                            <Select
                                disabled={form.data.pay_later}
                                value={form.data.paid_from_account_id}
                                onValueChange={(v) =>
                                    form.setData('paid_from_account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih akun" />
                                </SelectTrigger>
                                <SelectContent>
                                    {bankAccounts.map((b) => (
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
                            <Label>Penerima</Label>
                            <ContactCombobox
                                contacts={contacts}
                                value={form.data.contact_id}
                                onChange={(id) =>
                                    form.setData('contact_id', id)
                                }
                                placeholder="Pilih penerima"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Tgl. Transaksi *</Label>
                            <Input
                                type="date"
                                value={form.data.transaction_date}
                                onChange={(e) =>
                                    form.setData(
                                        'transaction_date',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Nomor</Label>
                            <Input
                                value={form.data.number}
                                onChange={(e) =>
                                    form.setData('number', e.target.value)
                                }
                            />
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

                        <div className="flex items-end gap-4 pb-1">
                            <div className="flex items-center gap-2">
                                <Switch
                                    id="exp-tax-inc"
                                    checked={form.data.tax_inclusive}
                                    onCheckedChange={(v) =>
                                        form.setData('tax_inclusive', v)
                                    }
                                />
                                <Label
                                    htmlFor="exp-tax-inc"
                                    className="text-xs font-normal"
                                >
                                    Harga termasuk pajak
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch
                                    id="exp-tag-item"
                                    checked={form.data.tag_per_item}
                                    onCheckedChange={(v) =>
                                        form.setData('tag_per_item', v)
                                    }
                                />
                                <Label
                                    htmlFor="exp-tag-item"
                                    className="text-xs font-normal"
                                >
                                    Tag Peritem
                                </Label>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Akun Biaya</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead>Pajak</TableHead>
                                {form.data.tag_per_item && (
                                    <TableHead>Tag</TableHead>
                                )}
                                <TableHead className="text-right">
                                    Total
                                </TableHead>
                                <TableHead className="w-12" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {form.data.items.map((item, idx) => (
                                <TableRow key={idx}>
                                    <TableCell className="min-w-[220px]">
                                        <Select
                                            value={item.account_id}
                                            onValueChange={(v) =>
                                                updateRow(idx, {
                                                    account_id: v,
                                                })
                                            }
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Pilih akun" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {expenseAccounts.map((acc) => (
                                                    <SelectItem
                                                        key={acc.id}
                                                        value={String(acc.id)}
                                                    >
                                                        {acc.code} -{' '}
                                                        {acc.name_id}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            value={item.description}
                                            onChange={(e) =>
                                                updateRow(idx, {
                                                    description: e.target.value,
                                                })
                                            }
                                            className="h-8 text-xs"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            value={item.tax_id || 'none'}
                                            onValueChange={(v) =>
                                                updateRow(idx, {
                                                    tax_id:
                                                        v === 'none' ? '' : v,
                                                })
                                            }
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Tanpa Pajak
                                                </SelectItem>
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
                                    </TableCell>
                                    {form.data.tag_per_item && (
                                        <TableCell>
                                            <Select
                                                value={item.tag_id || 'none'}
                                                onValueChange={(v) =>
                                                    updateRow(idx, {
                                                        tag_id:
                                                            v === 'none'
                                                                ? ''
                                                                : v,
                                                    })
                                                }
                                            >
                                                <SelectTrigger className="h-8 text-xs">
                                                    <SelectValue placeholder="Tag" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">
                                                        -
                                                    </SelectItem>
                                                    {tags.map((tag) => (
                                                        <SelectItem
                                                            key={tag.id}
                                                            value={String(
                                                                tag.id,
                                                            )}
                                                        >
                                                            {tag.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    )}
                                    <TableCell>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={item.amount}
                                            onChange={(e) =>
                                                updateRow(idx, {
                                                    amount: Number(
                                                        e.target.value,
                                                    ),
                                                })
                                            }
                                            className="h-8 text-right text-xs"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-7"
                                            onClick={() => {
                                                if (
                                                    form.data.items.length <= 1
                                                ) {
                                                    return;
                                                }
                                                form.setData(
                                                    'items',
                                                    form.data.items.filter(
                                                        (_, i) => i !== idx,
                                                    ),
                                                );
                                            }}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() =>
                                form.setData('items', [
                                    ...form.data.items,
                                    {
                                        account_id: '',
                                        description: '',
                                        tax_id: '',
                                        amount: 0,
                                        tag_id: '',
                                    },
                                ])
                            }
                        >
                            <Plus className="size-3.5" />
                            Tambah baris
                        </Button>
                        <div className="space-y-1.5">
                            <Label>Pesan</Label>
                            <Textarea
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                                rows={3}
                            />
                        </div>
                    </div>

                    <Card>
                        <CardContent className="space-y-3 pt-6 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">
                                    Sub Total
                                </span>
                                <span className="font-medium tabular-nums">
                                    Rp {total.toLocaleString('id-ID')}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-muted-foreground">
                                    Pemotongan (PPh)
                                </span>
                                <Input
                                    type="number"
                                    min={0}
                                    value={form.data.withholding_amount}
                                    onChange={(e) =>
                                        form.setData(
                                            'withholding_amount',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="h-8 w-36 text-right"
                                />
                            </div>
                            <div className="flex items-center justify-between border-t pt-2 text-base font-semibold">
                                <span>Total</span>
                                <span className="tabular-nums">
                                    Rp {total.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </KledoLayout>
    );
}
