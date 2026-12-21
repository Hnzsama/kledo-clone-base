import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface CollectorOption {
    id: number;
    name: string;
}

interface TagOption {
    id: number;
    name: string;
}

interface SalesInvoiceOption {
    id: number;
    number: string;
    customer_name: string;
    reference: string;
    due_date: string;
    status: string;
    status_label: string;
    remaining_amount: number;
    total: number;
}

interface Props {
    nextNumber: string;
    collectors: CollectorOption[];
    tags: TagOption[];
    salesInvoices: SalesInvoiceOption[];
}

export default function ZapRecapInvoicesCreate({
    nextNumber,
    collectors,
    tags,
    salesInvoices,
}: Props) {
    const today = new Date().toISOString().slice(0, 10);

    const [number, setNumber] = useState(nextNumber);
    const [recapDate, setRecapDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    const [collectorId, setCollectorId] = useState('');
    const [reference, setReference] = useState('');
    const [tagId, setTagId] = useState('');
    const [message, setMessage] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [pickerTab, setPickerTab] = useState<'available' | 'selected'>(
        'available',
    );
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    const visibleInvoices = useMemo(() => {
        const q = search.trim().toLowerCase();
        return salesInvoices.filter((inv) => {
            if (pickerTab === 'selected' && !selectedSet.has(inv.id)) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                inv.number.toLowerCase().includes(q) ||
                inv.customer_name.toLowerCase().includes(q) ||
                inv.reference.toLowerCase().includes(q)
            );
        });
    }, [salesInvoices, pickerTab, selectedSet, search]);

    const toggleInvoice = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const selectedTotals = useMemo(() => {
        return salesInvoices
            .filter((inv) => selectedSet.has(inv.id))
            .reduce(
                (acc, inv) => ({
                    total: acc.total + inv.total,
                    remaining: acc.remaining + inv.remaining_amount,
                }),
                { total: 0, remaining: 0 },
            );
    }, [salesInvoices, selectedSet]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/zap/recap-invoices',
            {
                number,
                recap_date: recapDate,
                end_date: endDate || null,
                collector_contact_id: collectorId ? Number(collectorId) : null,
                reference: reference || null,
                tag_id: tagId ? Number(tagId) : null,
                message: message || null,
                invoice_ids: selectedIds,
            },
            {
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Rekap Tagihan', href: '/zap/recap-invoices' },
                {
                    title: 'Tambah Rekap Tagihan',
                    href: '/zap/recap-invoices/create',
                },
            ]}
        >
            <Head title="Tambah Rekap Tagihan" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            asChild
                        >
                            <Link
                                href="/zap/recap-invoices"
                                className="gap-1.5"
                            >
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Tambah Rekap Tagihan
                        </h1>
                    </div>
                    <Button type="submit" disabled={submitting}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label>Tanggal Mulai</Label>
                            <Input
                                type="date"
                                value={recapDate}
                                onChange={(e) => setRecapDate(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tanggal Selesai</Label>
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor</Label>
                            <Input
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kolektor</Label>
                            <Select
                                value={collectorId || '__none'}
                                onValueChange={(v) =>
                                    setCollectorId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Kolektor" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Pilih Kolektor
                                    </SelectItem>
                                    {collectors.map((c) => (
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
                            <Label>Referensi</Label>
                            <Input
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Catatan referensi"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tag</Label>
                            <Select
                                value={tagId || '__none'}
                                onValueChange={(v) =>
                                    setTagId(v === '__none' ? '' : v)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih Tag" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Pilih Tag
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
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <Tabs
                            value={pickerTab}
                            onValueChange={(v) =>
                                setPickerTab(v as 'available' | 'selected')
                            }
                        >
                            <TabsList>
                                <TabsTrigger value="available">
                                    Tambahkan Tagihan ({salesInvoices.length})
                                </TabsTrigger>
                                <TabsTrigger value="selected">
                                    Tagihan Terpilih ({selectedIds.length})
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nomor atau pelanggan..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-10" />
                                    <TableHead>Nomor</TableHead>
                                    <TableHead>Pelanggan</TableHead>
                                    <TableHead>Referensi</TableHead>
                                    <TableHead>Tgl. Jatuh Tempo</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Sisa Tagihan
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Total
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visibleInvoices.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="h-20 text-center text-muted-foreground"
                                        >
                                            Tidak ada tagihan tersedia.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleInvoices.map((inv) => (
                                        <TableRow key={inv.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedSet.has(
                                                        inv.id,
                                                    )}
                                                    onCheckedChange={() =>
                                                        toggleInvoice(inv.id)
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {inv.number}
                                            </TableCell>
                                            <TableCell>
                                                {inv.customer_name}
                                            </TableCell>
                                            <TableCell>
                                                {inv.reference}
                                            </TableCell>
                                            <TableCell>
                                                {inv.due_date}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {inv.status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {inv.remaining_amount.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                Rp{' '}
                                                {inv.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        <div className="flex flex-wrap items-center justify-end gap-6 border-t px-5 py-3 text-sm">
                            <div>
                                <span className="text-muted-foreground">
                                    Sisa Tagihan Terpilih:{' '}
                                </span>
                                <span className="font-semibold tabular-nums">
                                    Rp{' '}
                                    {selectedTotals.remaining.toLocaleString(
                                        'id-ID',
                                    )}
                                </span>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Total Terpilih:{' '}
                                </span>
                                <span className="font-bold tabular-nums">
                                    Rp{' '}
                                    {selectedTotals.total.toLocaleString(
                                        'id-ID',
                                    )}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Pesan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                            rows={3}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Catatan tambahan untuk kolektor..."
                        />
                    </CardContent>
                </Card>
            </form>
        </KledoLayout>
    );
}
