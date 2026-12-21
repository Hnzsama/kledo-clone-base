import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Plus,
    Printer,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
} from 'recharts';
import { formatCompactIdr, formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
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
    contact: {
        id: number;
        name: string;
        type: string;
        type_label: string;
        company_name: string;
        email: string;
        phone: string;
        address: string;
        city: string;
        province: string;
        npwp: string;
        is_taxable: boolean;
        description: string;
        receivable_account: string;
        payable_account: string;
    };
    prevId: number | null;
    nextId: number | null;
    kpis: {
        anda_hutang: number;
        anda_hutang_count: number;
        mereka_hutang: number;
        mereka_hutang_count: number;
        pembayaran_diterima: number;
        pembayaran_diterima_count: number;
        net_hutang: number;
        net_hutang_count: number;
        hutang_jatuh_tempo: number;
        hutang_jatuh_tempo_count: number;
        piutang_jatuh_tempo: number;
        piutang_jatuh_tempo_count: number;
        pembayaran_dikirim: number;
        pembayaran_dikirim_count: number;
    };
    cashFlowSeries: Array<{ month: string; masuk: number; keluar: number }>;
    salesSeries: Array<{ month: string; total: number }>;
    receivables: Array<{
        id: number;
        date: string;
        due_date: string;
        number: string;
        reference: string;
        total: number;
        href: string;
    }>;
    payables: Array<{
        id: number;
        date: string;
        due_date: string;
        number: string;
        reference: string;
        total: number;
        href: string;
    }>;
    transactions: Array<{
        date: string;
        type: string;
        number: string;
        description: string;
        total: number;
        href: string;
    }>;
}

const cashFlowConfig = {
    masuk: { label: 'Uang Masuk', color: '#06b6d4' },
    keluar: { label: 'Uang Keluar', color: '#f59e0b' },
} satisfies ChartConfig;

const salesConfig = {
    total: { label: 'Penjualan', color: '#3b82f6' },
} satisfies ChartConfig;

export default function ContactShow({
    contact,
    prevId,
    nextId,
    kpis,
    cashFlowSeries,
    salesSeries,
    receivables,
    payables,
    transactions,
}: Props) {
    const [txSearch, setTxSearch] = useState('');

    const filteredTransactions = useMemo(() => {
        const q = txSearch.trim().toLowerCase();
        if (!q) {
            return transactions;
        }
        return transactions.filter(
            (t) =>
                t.number.toLowerCase().includes(q) ||
                t.type.toLowerCase().includes(q) ||
                t.description.toLowerCase().includes(q),
        );
    }, [transactions, txSearch]);

    const primaryCards = [
        {
            label: 'Anda Hutang',
            count: kpis.anda_hutang_count,
            value: kpis.anda_hutang,
            border: 'border-l-amber-500',
        },
        {
            label: 'Mereka Hutang',
            count: kpis.mereka_hutang_count,
            value: kpis.mereka_hutang,
            border: 'border-l-rose-500',
        },
        {
            label: 'Pembayaran diterima',
            count: kpis.pembayaran_diterima_count,
            value: kpis.pembayaran_diterima,
            border: 'border-l-emerald-500',
        },
        {
            label: 'Net Hutang Anda',
            count: kpis.net_hutang_count,
            value: kpis.net_hutang,
            border: 'border-l-blue-500',
        },
    ];

    const secondaryCards = [
        {
            label: 'Hutang Anda jatuh tempo',
            count: kpis.hutang_jatuh_tempo_count,
            value: kpis.hutang_jatuh_tempo,
        },
        {
            label: 'Hutang mereka jatuh tempo',
            count: kpis.piutang_jatuh_tempo_count,
            value: kpis.piutang_jatuh_tempo,
        },
        {
            label: 'Pembayaran dikirim',
            count: kpis.pembayaran_dikirim_count,
            value: kpis.pembayaran_dikirim,
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Kontak', href: '/contacts' },
                { title: contact.name, href: `/contacts/${contact.id}` },
            ]}
        >
            <Head title={`Kontak - ${contact.name}`} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/contacts">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                disabled={prevId === null}
                                asChild={prevId !== null}
                            >
                                {prevId !== null ? (
                                    <Link href={`/contacts/${prevId}`}>
                                        <ChevronLeft className="size-4" />
                                    </Link>
                                ) : (
                                    <ChevronLeft className="size-4" />
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                disabled={nextId === null}
                                asChild={nextId !== null}
                            >
                                {nextId !== null ? (
                                    <Link href={`/contacts/${nextId}`}>
                                        <ChevronRight className="size-4" />
                                    </Link>
                                ) : (
                                    <ChevronRight className="size-4" />
                                )}
                            </Button>
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {contact.name}
                                </h1>
                                <Badge variant="secondary">
                                    {contact.type_label}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {contact.company_name}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button size="sm" className="h-9 gap-1.5">
                                    <Plus className="size-3.5" />
                                    Tambah Transaksi
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link href="/sales/invoices/create">
                                        Tagihan Penjualan
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/purchases/invoices/create">
                                        Tagihan Pembelian
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/expenses/create">Biaya</Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-1.5"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-3.5" />
                            Print
                        </Button>
                    </div>
                </div>

                {/* Primary & Secondary KPIs */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {primaryCards.map((c) => (
                        <Card
                            key={c.label}
                            className={`border-l-4 ${c.border}`}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{c.label}</span>
                                    <span className="font-semibold tabular-nums">
                                        {c.count} TRANSAKSI
                                    </span>
                                </div>
                                <p className="mt-2 text-lg font-bold tabular-nums">
                                    {formatIdr(c.value)}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    {secondaryCards.map((c) => (
                        <Card key={c.label}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        {c.label}
                                    </p>
                                    <p className="mt-1 text-base font-bold tabular-nums">
                                        {formatIdr(c.value)}
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="tabular-nums"
                                >
                                    {c.count} transaksi
                                </Badge>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                        {/* Charts */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">
                                        Keluar Masuk Uang
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer
                                        config={cashFlowConfig}
                                        className="h-52 w-full"
                                    >
                                        <BarChart data={cashFlowSeries}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey="month"
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                            />
                                            <YAxis
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                tickFormatter={(v) =>
                                                    formatCompactIdr(Number(v))
                                                }
                                            />
                                            <ChartTooltip
                                                content={
                                                    <ChartTooltipContent />
                                                }
                                            />
                                            <ChartLegend
                                                content={<ChartLegendContent />}
                                            />
                                            <Bar
                                                dataKey="masuk"
                                                fill="var(--color-masuk)"
                                                radius={[4, 4, 0, 0]}
                                            />
                                            <Bar
                                                dataKey="keluar"
                                                fill="var(--color-keluar)"
                                                radius={[4, 4, 0, 0]}
                                            />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">
                                        Penjualan
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer
                                        config={salesConfig}
                                        className="h-52 w-full"
                                    >
                                        <AreaChart data={salesSeries}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey="month"
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                            />
                                            <YAxis
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                tickFormatter={(v) =>
                                                    formatCompactIdr(Number(v))
                                                }
                                            />
                                            <ChartTooltip
                                                content={
                                                    <ChartTooltipContent />
                                                }
                                            />
                                            <Area
                                                dataKey="total"
                                                type="monotone"
                                                fill="var(--color-total)"
                                                fillOpacity={0.2}
                                                stroke="var(--color-total)"
                                                strokeWidth={2}
                                            />
                                        </AreaChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Piutang & Hutang Terbuka */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Piutang menunggu pembayaran
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Transaksi</TableHead>
                                            <TableHead>Referensi</TableHead>
                                            <TableHead className="text-right">
                                                Sisa
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {receivables.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={4}
                                                    className="h-16 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada piutang terbuka.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            receivables.map((r) => (
                                                <TableRow key={r.id}>
                                                    <TableCell>
                                                        {r.date}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={r.href}
                                                            className="font-medium text-primary hover:underline"
                                                        >
                                                            {r.number}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell>
                                                        {r.reference}
                                                    </TableCell>
                                                    <TableCell className="text-right tabular-nums">
                                                        {formatIdr(r.total)}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Hutang yang perlu Anda bayar
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Transaksi</TableHead>
                                            <TableHead>Referensi</TableHead>
                                            <TableHead className="text-right">
                                                Sisa
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {payables.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={4}
                                                    className="h-16 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada hutang terbuka.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            payables.map((p) => (
                                                <TableRow key={p.id}>
                                                    <TableCell>
                                                        {p.date}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={p.href}
                                                            className="font-medium text-primary hover:underline"
                                                        >
                                                            {p.number}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell>
                                                        {p.reference}
                                                    </TableCell>
                                                    <TableCell className="text-right tabular-nums">
                                                        {formatIdr(p.total)}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-col gap-2 border-b pb-3 sm:flex-row sm:items-center sm:justify-between">
                                <CardTitle className="text-sm">
                                    Semua Transaksi ({transactions.length})
                                </CardTitle>
                                <div className="relative w-full sm:w-60">
                                    <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                                    <Input
                                        value={txSearch}
                                        onChange={(e) =>
                                            setTxSearch(e.target.value)
                                        }
                                        placeholder="Cari nomor atau jenis..."
                                        className="h-8 pl-8 text-xs"
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Transaksi</TableHead>
                                            <TableHead>Keterangan</TableHead>
                                            <TableHead className="text-right">
                                                Total
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredTransactions.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={4}
                                                    className="h-20 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada transaksi.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredTransactions.map(
                                                (tx, idx) => (
                                                    <TableRow
                                                        key={`${tx.number}-${idx}`}
                                                    >
                                                        <TableCell className="whitespace-nowrap">
                                                            {tx.date}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Link
                                                                href={tx.href}
                                                                className="font-medium text-primary hover:underline"
                                                            >
                                                                {tx.number}
                                                            </Link>
                                                            <p className="text-[11px] text-muted-foreground">
                                                                {tx.type}
                                                            </p>
                                                        </TableCell>
                                                        <TableCell className="max-w-xs truncate text-xs">
                                                            {tx.description}
                                                        </TableCell>
                                                        <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                                                            {formatIdr(
                                                                tx.total,
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Sidebar: Detil Kontak & Pemetaan Akun */}
                    <div className="space-y-4 lg:col-span-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Detil Kontak
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Nama
                                    </span>
                                    <span className="text-right font-medium">
                                        {contact.name}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Perusahaan
                                    </span>
                                    <span className="text-right">
                                        {contact.company_name}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Email
                                    </span>
                                    <span className="text-right">
                                        {contact.email}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Telepon
                                    </span>
                                    <span className="text-right">
                                        {contact.phone}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Kota / Provinsi
                                    </span>
                                    <span className="text-right">
                                        {contact.city}, {contact.province}
                                    </span>
                                </div>
                                <div className="border-t pt-2">
                                    <span className="text-muted-foreground">
                                        Alamat
                                    </span>
                                    <p className="mt-1 leading-relaxed">
                                        {contact.address}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Pemetaan Akun
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Akun Piutang
                                    </span>
                                    <span className="text-right font-medium">
                                        {contact.receivable_account}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Akun Hutang
                                    </span>
                                    <span className="text-right font-medium">
                                        {contact.payable_account}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        NPWP
                                    </span>
                                    <span className="text-right">
                                        {contact.npwp}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        Kena Pajak
                                    </span>
                                    <Badge variant="outline">
                                        {contact.is_taxable ? 'Ya' : 'Tidak'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </KledoLayout>
    );
}
