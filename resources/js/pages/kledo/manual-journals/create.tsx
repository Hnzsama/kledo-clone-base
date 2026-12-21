import { Head, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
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
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    nextNumber: string;
    accounts: Array<{ id: number; code: string; name_id: string }>;
    tags: Array<{ id: number; name: string }>;
}

interface JournalRowDraft {
    account_id: string;
    description: string;
    debit: number;
    credit: number;
    tag_id: string;
}

export default function ManualJournalCreate({
    nextNumber,
    accounts,
    tags,
}: Props) {
    const form = useForm<{
        transaction_date: string;
        number: string;
        reference: string;
        tag_per_item: boolean;
        items: JournalRowDraft[];
    }>({
        transaction_date: new Date().toISOString().slice(0, 10),
        number: nextNumber,
        reference: '',
        tag_per_item: false,
        items: [
            {
                account_id: '',
                description: '',
                debit: 0,
                credit: 0,
                tag_id: '',
            },
            {
                account_id: '',
                description: '',
                debit: 0,
                credit: 0,
                tag_id: '',
            },
        ],
    });

    const totalDebit = form.data.items.reduce(
        (sum, item) => sum + Number(item.debit || 0),
        0,
    );
    const totalCredit = form.data.items.reduce(
        (sum, item) => sum + Number(item.credit || 0),
        0,
    );
    const isBalanced =
        Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

    const updateRow = (idx: number, patch: Partial<JournalRowDraft>) => {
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
                { title: 'Akun', href: '/accounts' },
                { title: 'Jurnal Umum', href: '/manual-journal' },
                { title: 'Tambah', href: '/manual-journal/create' },
            ]}
        >
            <Head title="Tambah Jurnal Umum" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/manual-journal');
                }}
                className="space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tambah Jurnal Umum
                    </h1>
                    <Button
                        type="submit"
                        disabled={form.processing || !isBalanced}
                    >
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 pt-6 sm:grid-cols-4">
                        <div className="space-y-1.5">
                            <Label>Tanggal Transaksi</Label>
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
                        <div className="flex items-end gap-2 pb-1">
                            <Switch
                                id="mj-tag-peritem"
                                checked={form.data.tag_per_item}
                                onCheckedChange={(v) =>
                                    form.setData('tag_per_item', v)
                                }
                            />
                            <Label htmlFor="mj-tag-peritem">Tag Peritem</Label>
                        </div>
                    </CardContent>
                </Card>

                <div className="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Akun</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                {form.data.tag_per_item && (
                                    <TableHead>Tag</TableHead>
                                )}
                                <TableHead className="text-right">
                                    Debit
                                </TableHead>
                                <TableHead className="text-right">
                                    Kredit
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
                                                {accounts.map((acc) => (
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
                                                    {tags.map((t) => (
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
                                    )}
                                    <TableCell>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={item.debit}
                                            onChange={(e) =>
                                                updateRow(idx, {
                                                    debit: Number(
                                                        e.target.value,
                                                    ),
                                                })
                                            }
                                            className="h-8 text-right text-xs"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={item.credit}
                                            onChange={(e) =>
                                                updateRow(idx, {
                                                    credit: Number(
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
                                                    form.data.items.length <= 2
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

                <div className="flex flex-wrap items-center justify-between gap-4">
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
                                    debit: 0,
                                    credit: 0,
                                    tag_id: '',
                                },
                            ])
                        }
                    >
                        <Plus className="size-3.5" />
                        Tambah baris
                    </Button>

                    <div className="flex items-center gap-6 text-sm font-medium">
                        <span>
                            Total Debit: Rp {totalDebit.toLocaleString('id-ID')}
                        </span>
                        <span>
                            Total Kredit: Rp{' '}
                            {totalCredit.toLocaleString('id-ID')}
                        </span>
                    </div>
                </div>
            </form>
        </KledoLayout>
    );
}
