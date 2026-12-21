import { Head, Link, router } from '@inertiajs/react';
import { HelpCircle, Printer, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
    InvoicesOrdersBarChart,
    PaidRatioRadialChart,
    PaymentsAreaChart,
} from '@/components/charts/kledo-charts';
import { KledoUnfinishedFlow } from '@/components/kledo-unfinished-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    period: string;
    metrics: {
        total_purchases: number;
        total_paid: number;
        payments_sent: number;
        total_remaining: number;
        overdue_amount: number;
        overdue_count: number;
        unpaid_count: number;
        paid_ratio: number;
        invoice_count: number;
        order_count: number;
        quote_count: number;
    };
    monthlySeries: Array<{
        label: string;
        invoices: number;
        orders: number;
        payments: number;
    }>;
    purchasesByVendor: Array<{ name: string; count: number; total: number }>;
    purchasesByProduct: Array<{ name: string; qty: number; total: number }>;
    purchasesByCategory: Array<{ name: string; qty: number; total: number }>;
    unfinished: {
        quotes: number;
        orders: number;
        deliveries: number;
        invoices: number;
    };
}

export default function PurchaseOverview({
    period,
    metrics,
    monthlySeries,
    purchasesByVendor,
    purchasesByProduct,
    purchasesByCategory,
    unfinished,
}: Props) {
    const [productView, setProductView] = useState<'product' | 'category'>(
        'product',
    );
    const periodCap = period === 'tahun' ? 'Tahun Ini' : 'Bulan Ini';
    const periodLower = period === 'tahun' ? 'tahun ini' : 'bulan ini';

    const activeProductRows =
        productView === 'product' ? purchasesByProduct : purchasesByCategory;
    const totalProductQty = activeProductRows.reduce((s, r) => s + r.qty, 0);
    const totalProductVal = activeProductRows.reduce((s, r) => s + r.total, 0);

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Pembelian', href: '/purchases/overview' },
                { title: 'Overview', href: '/purchases/overview' },
            ]}
        >
            <Head title="Overview Pembelian" />

            <div className="space-y-6">
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-2xl font-semibold tracking-tight whitespace-nowrap">
                            Overview Pembelian
                        </h1>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="h-8 gap-1.5"
                            >
                                <Link href="/faqs">
                                    <HelpCircle className="size-3.5" />
                                    Panduan
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5"
                                onClick={() => window.print()}
                            >
                                <Printer className="size-3.5" />
                                Print
                            </Button>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Tabs
                            value={period}
                            onValueChange={(val) =>
                                router.get(
                                    '/purchases/overview',
                                    { period: val },
                                    { preserveState: true },
                                )
                            }
                        >
                            <TabsList className="h-8">
                                <TabsTrigger
                                    value="bulan"
                                    className="h-6 text-xs"
                                >
                                    Bulan
                                </TabsTrigger>
                                <TabsTrigger
                                    value="tahun"
                                    className="h-6 text-xs"
                                >
                                    Tahun
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                {/* Single-Column Vertical Stack matching Kledo */}
                <div className="space-y-4">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Card>
                                <CardContent className="flex items-center justify-between pt-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            PEMBELIAN
                                        </p>
                                        <p className="mt-1 text-2xl font-bold tabular-nums">
                                            Rp{' '}
                                            {metrics.total_purchases.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {metrics.invoice_count} Tagihan
                                            Pembelian {periodCap}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <TrendingUp className="ml-auto size-7 text-emerald-500" />
                                        <p className="text-xs font-medium text-emerald-500">
                                            0%
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            vs tanggal sama bulan lalu
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="flex items-center justify-between pt-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            PEMBAYARAN PEMBELIAN DIKIRIM
                                        </p>
                                        <p className="mt-1 text-2xl font-bold tabular-nums">
                                            Rp{' '}
                                            {metrics.payments_sent.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {metrics.invoice_count} Tagihan
                                            Pembelian {periodCap}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <TrendingUp className="ml-auto size-7 text-emerald-500" />
                                        <p className="text-xs font-medium text-emerald-500">
                                            0%
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            vs tanggal sama bulan lalu
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="flex items-center justify-between pt-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            MENUNGGU PEMBAYARAN PEMBELIAN
                                        </p>
                                        <p className="mt-1 text-2xl font-bold tabular-nums">
                                            Rp{' '}
                                            {metrics.total_remaining.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {metrics.unpaid_count} Tagihan
                                            Pembelian
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <TrendingUp className="ml-auto size-7 text-emerald-500" />
                                        <p className="text-xs font-medium text-emerald-500">
                                            0%
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            vs tanggal sama bulan lalu
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="flex items-center justify-between pt-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                            JATUH TEMPO TAGIHAN PEMBELIAN
                                        </p>
                                        <p className="mt-1 text-2xl font-bold tabular-nums">
                                            Rp{' '}
                                            {metrics.overdue_amount.toLocaleString(
                                                'id-ID',
                                            )}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {metrics.overdue_count} Tagihan
                                            Pembelian
                                        </p>
                                    </div>
                                    <p className="text-right text-xs text-muted-foreground">
                                        dari total Tagihan Pembelian belum
                                        dibayar
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm uppercase">
                                    Tagihan Pembelian & Pesanan Pembelian
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <InvoicesOrdersBarChart
                                    data={monthlySeries}
                                    invoiceLabel="Tagihan Pembelian"
                                    orderLabel="Pesanan Pembelian"
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm uppercase">
                                    Pembayaran
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <PaymentsAreaChart
                                    data={monthlySeries}
                                    seriesLabel="Pembayaran Pembelian"
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right/Lower Stack */}
                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm uppercase">
                                    Rasio Lunas
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <PaidRatioRadialChart
                                    ratio={metrics.paid_ratio}
                                    subtitle={`Tagihan Pembelian lunas vs total Tagihan Pembelian ${periodLower}`}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="space-y-2">
                                <CardTitle className="text-sm uppercase">
                                    Total Pembelian {periodCap}
                                </CardTitle>
                                <Tabs
                                    value={productView}
                                    onValueChange={(v) =>
                                        setProductView(
                                            v as 'product' | 'category',
                                        )
                                    }
                                >
                                    <TabsList className="h-8">
                                        <TabsTrigger
                                            value="product"
                                            className="text-xs"
                                        >
                                            Jenis Produk
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="category"
                                            className="text-xs"
                                        >
                                            Kategori
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="text-xs">
                                                Produk
                                            </TableHead>
                                            <TableHead className="text-right text-xs">
                                                Jml
                                            </TableHead>
                                            <TableHead className="text-right text-xs">
                                                Nilai
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {activeProductRows.map((row) => (
                                            <TableRow key={row.name}>
                                                <TableCell className="text-xs">
                                                    {row.name}
                                                </TableCell>
                                                <TableCell className="text-right text-xs tabular-nums">
                                                    {row.qty}
                                                </TableCell>
                                                <TableCell className="text-right text-xs tabular-nums">
                                                    Rp{' '}
                                                    {row.total.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell className="text-xs font-semibold">
                                                Total
                                            </TableCell>
                                            <TableCell className="text-right text-xs font-semibold tabular-nums">
                                                {totalProductQty.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right text-xs font-semibold tabular-nums">
                                                Rp{' '}
                                                {totalProductVal.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm uppercase">
                                    Pembelian Per Vendor {periodCap}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                {purchasesByVendor.length === 0 ? (
                                    <p className="py-6 text-center text-muted-foreground">
                                        Belum ada data pembelian per vendor.
                                    </p>
                                ) : (
                                    purchasesByVendor.map((row) => (
                                        <div
                                            key={row.name}
                                            className="flex items-center justify-between border-b pb-2 last:border-b-0"
                                        >
                                            <span>{row.name}</span>
                                            <span className="font-medium tabular-nums">
                                                Rp{' '}
                                                {row.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Alur Pembelian Belum Selesai */}
                <KledoUnfinishedFlow
                    title="Alur Pembelian Belum Selesai"
                    steps={[
                        {
                            title: 'Penawaran Pembelian',
                            count: unfinished.quotes,
                            description: `${unfinished.quotes} Penawaran Pembelian disetujui`,
                            href: '/purchases/quotes',
                            tone: 'amber',
                            icon: 'quote',
                        },
                        {
                            title: 'Pesanan Pembelian',
                            count: unfinished.orders,
                            description: `${unfinished.orders} Pesanan Pembelian belum selesai`,
                            href: '/purchases/orders',
                            tone: 'rose',
                            icon: 'order',
                        },
                        {
                            title: 'Pengiriman Pembelian',
                            count: unfinished.deliveries,
                            description: `${unfinished.deliveries} Pengiriman Pembelian belum ditagih`,
                            href: '/purchases/deliveries',
                            tone: 'cyan',
                            icon: 'delivery',
                        },
                        {
                            title: 'Tagihan Pembelian',
                            count: unfinished.invoices,
                            description: `${unfinished.invoices} Tagihan Pembelian jatuh tempo`,
                            href: '/purchases/invoices?status=unpaid',
                            tone: 'blue',
                            icon: 'invoice',
                        },
                    ]}
                />
            </div>
        </KledoLayout>
    );
}
