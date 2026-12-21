import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Plus, Printer } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import KledoLayout from '@/layouts/kledo-layout';

interface TransactionDetailDoc {
    id: number;
    kind: string;
    page_title: string;
    number: string;
    status: string;
    status_label: string;
    back_href: string;
    back_label: string;
    party_label: string;
    party_id: number | null;
    party_name: string;
    warehouse_id: number | null;
    warehouse_name: string;
    warehouse_label?: string;
    transaction_date: string;
    due_date: string;
    reference: string;
    message: string;
    subtotal: number;
    tax_total: number;
    total: number;
    paid_amount: number;
    remaining_amount: number;
    payment_endpoint?: string;
    payment_title?: string;
    payment_account_label?: string;
    create_expense_href?: string;
}

interface QuickActionItem {
    label: string;
    method: 'link' | 'put';
    href: string;
    payload?: Record<string, string>;
    variant?: 'default' | 'outline';
}

interface Props {
    doc: TransactionDetailDoc;
    items: Array<{
        id: number;
        product_id: number | null;
        account_id: number | null;
        name: string;
        description: string;
        qty: number;
        unit: string;
        unit_price: number;
        tax_amount: number;
        total: number;
    }>;
    payments: Array<{
        id: number;
        date: string;
        account_name: string;
        reference: string;
        amount: number;
    }>;
    journal: Array<{
        account_code: string;
        account_name: string;
        debit: number;
        credit: number;
    }>;
    bankAccounts: Array<{ id: number; label: string }>;
    quickActions: QuickActionItem[];
}

export default function TransactionShow({
    doc,
    items,
    payments,
    journal,
    bankAccounts,
    quickActions,
}: Props) {
    const today = new Date().toISOString().slice(0, 10);
    const [journalOpen, setJournalOpen] = useState(false);
    const [accountId, setAccountId] = useState(
        bankAccounts[0] ? String(bankAccounts[0].id) : '',
    );
    const [paymentDate, setPaymentDate] = useState(today);
    const [amount, setAmount] = useState(String(doc.remaining_amount || 0));
    const [reference, setReference] = useState('');
    const [submittingPayment, setSubmittingPayment] = useState(false);

    const journalDebitTotal = journal.reduce((s, r) => s + r.debit, 0);
    const journalCreditTotal = journal.reduce((s, r) => s + r.credit, 0);

    const handlePaySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!doc.payment_endpoint || !accountId) {
            return;
        }
        setSubmittingPayment(true);
        router.post(
            doc.payment_endpoint,
            {
                account_id: Number(accountId),
                payment_date: paymentDate,
                amount: Number(amount),
                reference: reference || null,
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingPayment(false),
                onSuccess: () => {
                    toast.success('Pembayaran berhasil dicatat.');
                },
            },
        );
    };

    const runQuickAction = (action: QuickActionItem) => {
        if (action.method === 'put') {
            router.put(action.href, action.payload ?? {}, {
                preserveScroll: true,
                onSuccess: () => toast.success('Status dokumen diperbarui.'),
            });
        }
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: doc.back_label, href: doc.back_href },
                { title: doc.number, href: `${doc.back_href}/${doc.id}` },
            ]}
        >
            <Head title={doc.page_title} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href={doc.back_href}>
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {doc.page_title}
                                </h1>
                                <Badge variant="secondary">
                                    {doc.status_label}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Tanggal {doc.transaction_date} · Referensi:{' '}
                                {doc.reference}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {quickActions.map((act) =>
                            act.method === 'link' ? (
                                <Button
                                    key={act.label}
                                    size="sm"
                                    variant={act.variant ?? 'outline'}
                                    asChild
                                    className="h-9"
                                >
                                    <Link href={act.href}>{act.label}</Link>
                                </Button>
                            ) : (
                                <Button
                                    key={act.label}
                                    size="sm"
                                    variant={act.variant ?? 'outline'}
                                    className="h-9"
                                    onClick={() => runQuickAction(act)}
                                >
                                    {act.label}
                                </Button>
                            ),
                        )}
                        {doc.create_expense_href ? (
                            <Button
                                size="sm"
                                variant="outline"
                                asChild
                                className="h-9 gap-1.5"
                            >
                                <Link href={doc.create_expense_href}>
                                    <Plus className="size-3.5" />
                                    Buat Biaya
                                </Link>
                            </Button>
                        ) : null}
                        {journal.length > 0 ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-9 gap-1.5"
                                onClick={() => setJournalOpen(true)}
                            >
                                <BookOpen className="size-3.5" />
                                Lihat Entri Jurnal
                            </Button>
                        ) : null}
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-9 gap-1.5"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-3.5" />
                            Print
                        </Button>
                    </div>
                </div>

                {/* Metadata + Items Card */}
                <Card>
                    <CardContent className="space-y-6 p-6">
                        <div className="grid gap-4 border-b pb-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {doc.party_label}
                                </p>
                                {doc.party_id ? (
                                    <Link
                                        href={`/contacts/${doc.party_id}`}
                                        className="font-semibold text-primary hover:underline"
                                    >
                                        {doc.party_name}
                                    </Link>
                                ) : (
                                    <p className="font-medium">
                                        {doc.party_name}
                                    </p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    {doc.warehouse_label ?? 'Gudang'}
                                </p>
                                {doc.warehouse_id ? (
                                    <Link
                                        href={`/warehouses/${doc.warehouse_id}`}
                                        className="font-medium text-primary hover:underline"
                                    >
                                        {doc.warehouse_name}
                                    </Link>
                                ) : (
                                    <p className="font-medium">
                                        {doc.warehouse_name}
                                    </p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Tgl. Transaksi
                                </p>
                                <p className="font-medium">
                                    {doc.transaction_date}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Jatuh Tempo / Keterangan
                                </p>
                                <p className="font-medium">{doc.due_date}</p>
                            </div>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produk / Akun</TableHead>
                                    <TableHead>Deskripsi</TableHead>
                                    <TableHead className="text-right">
                                        Qty
                                    </TableHead>
                                    <TableHead>Satuan</TableHead>
                                    <TableHead className="text-right">
                                        Harga
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Pajak
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Total
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">
                                            {item.product_id ? (
                                                <Link
                                                    href={`/products/${item.product_id}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {item.name}
                                                </Link>
                                            ) : item.account_id ? (
                                                <Link
                                                    href={`/accounts/${item.account_id}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {item.name}
                                                </Link>
                                            ) : (
                                                item.name
                                            )}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {item.description}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {item.qty}
                                        </TableCell>
                                        <TableCell>{item.unit}</TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatIdr(item.unit_price)}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatIdr(item.tax_amount)}
                                        </TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {formatIdr(item.total)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <div className="flex flex-col justify-between gap-6 border-t pt-4 sm:flex-row">
                            <div className="max-w-md text-xs text-muted-foreground">
                                <p className="font-semibold text-foreground">
                                    Catatan / Pesan
                                </p>
                                <p className="mt-1">
                                    {doc.message ||
                                        'Tidak ada catatan tambahan.'}
                                </p>
                            </div>

                            <div className="w-full space-y-2 text-sm sm:w-72">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Sub Total
                                    </span>
                                    <span className="tabular-nums">
                                        {formatIdr(doc.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Total Pajak
                                    </span>
                                    <span className="tabular-nums">
                                        {formatIdr(doc.tax_total)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t pt-2 font-bold">
                                    <span>Total</span>
                                    <span className="tabular-nums">
                                        {formatIdr(doc.total)}
                                    </span>
                                </div>
                                {doc.paid_amount > 0 ? (
                                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                        <span>Sudah Dibayar</span>
                                        <span className="tabular-nums">
                                            {formatIdr(doc.paid_amount)}
                                        </span>
                                    </div>
                                ) : null}
                                {doc.remaining_amount > 0 ? (
                                    <div className="flex justify-between font-semibold text-rose-600 dark:text-rose-400">
                                        <span>Sisa Tagihan</span>
                                        <span className="tabular-nums">
                                            {formatIdr(doc.remaining_amount)}
                                        </span>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Inline Payment Card matching Kledo */}
                {doc.payment_endpoint && doc.remaining_amount > 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                {doc.payment_title ?? 'Catat Pembayaran'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handlePaySubmit}
                                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
                            >
                                <div className="space-y-1.5">
                                    <Label>Total Dibayar (Rp)</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={doc.remaining_amount}
                                        value={amount}
                                        onChange={(e) =>
                                            setAmount(e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Tgl. Pembayaran</Label>
                                    <Input
                                        type="date"
                                        value={paymentDate}
                                        onChange={(e) =>
                                            setPaymentDate(e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>
                                        {doc.payment_account_label ??
                                            'Kas & Bank'}
                                    </Label>
                                    <Select
                                        value={accountId}
                                        onValueChange={setAccountId}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {bankAccounts.map((acc) => (
                                                <SelectItem
                                                    key={acc.id}
                                                    value={String(acc.id)}
                                                >
                                                    {acc.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Referensi</Label>
                                    <Input
                                        value={reference}
                                        onChange={(e) =>
                                            setReference(e.target.value)
                                        }
                                        placeholder="No. bukti bayar"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={submittingPayment}
                                    >
                                        + Tambah Pembayaran
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                ) : null}

                {/* Linked Payments History */}
                {payments.length > 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Riwayat Pembayaran
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Akun Kas & Bank</TableHead>
                                        <TableHead>Referensi</TableHead>
                                        <TableHead className="text-right">
                                            Jumlah
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.map((p) => (
                                        <TableRow key={p.id}>
                                            <TableCell>{p.date}</TableCell>
                                            <TableCell>
                                                {p.account_name}
                                            </TableCell>
                                            <TableCell>{p.reference}</TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatIdr(p.amount)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                ) : null}
            </div>

            <Dialog open={journalOpen} onOpenChange={setJournalOpen}>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Laporan Jurnal — {doc.number}</DialogTitle>
                        <DialogDescription>
                            Entri debit dan kredit otomatis yang dihasilkan
                            dokumen ini.
                        </DialogDescription>
                    </DialogHeader>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Akun</TableHead>
                                <TableHead className="text-right">
                                    Debit
                                </TableHead>
                                <TableHead className="text-right">
                                    Kredit
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {journal.map((line, i) => (
                                <TableRow key={i}>
                                    <TableCell>
                                        {line.account_code} -{' '}
                                        {line.account_name}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {formatIdr(line.debit)}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {formatIdr(line.credit)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell className="font-semibold">
                                    Total
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                    {formatIdr(journalDebitTotal)}
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                    {formatIdr(journalCreditTotal)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
