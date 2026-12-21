import { Head, Link, router } from '@inertiajs/react';
import { HelpCircle, Plus, Printer, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
    InvoicesOrdersBarChart,
    PaidRatioRadialChart,
    PaymentsAreaChart,
} from '@/components/charts/kledo-charts';
import { KledoUnfinishedFlow } from '@/components/kledo-unfinished-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    period: string;
    metrics: {
        total_sales: number;
        total_paid: number;
        payments_received: number;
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
    salesByCustomer: Array<{ name: string; count: number; total: number }>;
    salesBySalesPerson: Array<{ name: string; count: number; total: number }>;
    salesByProduct: Array<{ name: string; qty: number; total: number }>;
    salesByCategory: Array<{ name: string; qty: number; total: number }>;
    unfinished: {
        quotes: number;
        orders: number;
        deliveries: number;
        invoices: number;
    };
}

export default function SalesOverview({
    period,
    metrics,
    monthlySeries,
    salesByCustomer,
    salesBySalesPerson,
    salesByProduct,
    salesByCategory,
    unfinished,
}: Props) {
    const [productView, setProductView] = useState<'product' | 'category'>(
        'product',
    );

    const activeProductRows =
        productView === 'product' ? salesByProduct : salesByCategory;

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Penjualan', href: '/sales/overview' },
                { title: 'Overview', href: '/sales/overview' },
            ]}
        >
            <Head title="Overview Penjualan" />

            <div className="space-y-6">
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-2xl font-semibold tracking-tight whitespace-nowrap">
                            Overview Penjualan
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

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Tabs
                            value={period}
                            onValueChange={(val) =>
                                router.get(
                                    '/sales/overview',
                                    { period: val },
                                    { preserveState: true },
                                )
                            }
                        >
                            <TabsList className="h-8">
                                <TabsTrigger
                                    value="hari"
                                    className="h-6 text-xs"
                                >
                                    Hari
                                </TabsTrigger>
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
                        <Button size="sm" asChild className="h-8 gap-1.5">
                            <Link href="/sales/invoices/create">
                                <Plus className="size-3.5" />
                                Tambah Tagihan
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Top 4 Kledo KPI Cards */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardContent className="flex items-center justify-between pt-6">
                            <div>
                                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    PENJUALAN
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    Rp{' '}
                                    {metrics.total_sales.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {metrics.invoice_count} Tagihan Bulan Ini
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
                                    PEMBAYARAN DITERIMA
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    Rp{' '}
                                    {metrics.payments_received.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {metrics.invoice_count} Tagihan Bulan Ini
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
                                    MENUNGGU PEMBAYARAN
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    Rp{' '}
                                    {metrics.total_remaining.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {metrics.unpaid_count} Tagihan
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
                                    JATUH TEMPO
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    Rp{' '}
                                    {metrics.overdue_amount.toLocaleString(
                                        'id-ID',
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {metrics.overdue_count} Tagihan
                                </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                dari total Tagihan belum dibayar
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tagihan & Pemesanan + Pembayaran Diterima Charts */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase">
                                Tagihan & Pemesanan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <InvoicesOrdersBarChart
                                data={monthlySeries}
                                invoiceLabel="Tagihan"
                                orderLabel="Pemesanan"
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase">
                                Pembayaran Diterima
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <PaymentsAreaChart
                                data={monthlySeries}
                                seriesLabel="Pembayaran Diterima"
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Sales Person & Rasio Lunas Gauge */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase">
                                Penjualan per Sales Person
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs">
                            {salesBySalesPerson.length === 0 ? (
                                <p className="py-8 text-center text-muted-foreground">
                                    Belum ada data penjualan per sales person.
                                </p>
                            ) : (
                                salesBySalesPerson.map((row) => (
                                    <div
                                        key={row.name}
                                        className="flex items-center justify-between border-b pb-2 last:border-b-0"
                                    >
                                        <span className="font-medium">
                                            {row.name}
                                        </span>
                                        <span className="tabular-nums">
                                            Rp{' '}
                                            {row.total.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase">
                                Rasio Lunas
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <PaidRatioRadialChart
                                ratio={metrics.paid_ratio}
                                subtitle="Tagihan lunas vs total Tagihan bulan ini"
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Produk & Pelanggan */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-sm uppercase">
                                Penjualan Per Produk Bulan Ini
                            </CardTitle>
                            <Tabs
                                value={productView}
                                onValueChange={(v) =>
                                    setProductView(v as 'product' | 'category')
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
                        <CardContent className="space-y-2 text-xs">
                            {activeProductRows.length === 0 ? (
                                <p className="py-6 text-center text-muted-foreground">
                                    Belum ada data produk terjual.
                                </p>
                            ) : (
                                activeProductRows.map((row) => (
                                    <div
                                        key={row.name}
                                        className="flex items-center justify-between border-b pb-2 last:border-b-0"
                                    >
                                        <span>
                                            {row.name} ({row.qty})
                                        </span>
                                        <span className="font-medium tabular-nums">
                                            Rp{' '}
                                            {row.total.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase">
                                Penjualan Per Pelanggan Bulan Ini
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-xs">
                            {salesByCustomer.length === 0 ? (
                                <p className="py-6 text-center text-muted-foreground">
                                    Belum ada data pelanggan.
                                </p>
                            ) : (
                                salesByCustomer.map((row) => (
                                    <div
                                        key={row.name}
                                        className="flex items-center justify-between border-b pb-2 last:border-b-0"
                                    >
                                        <span>{row.name}</span>
                                        <span className="font-medium tabular-nums">
                                            Rp{' '}
                                            {row.total.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Alur Penjualan Belum Selesai */}
                <KledoUnfinishedFlow
                    title="Alur Penjualan Belum Selesai"
                    steps={[
                        {
                            title: 'Penawaran',
                            count: unfinished.quotes,
                            description: `${unfinished.quotes} Penawaran disetujui`,
                            href: '/sales/quotes',
                            tone: 'amber',
                            icon: 'quote',
                        },
                        {
                            title: 'Pemesanan',
                            count: unfinished.orders,
                            description: `${unfinished.orders} Pemesanan belum selesai`,
                            href: '/sales/orders',
                            tone: 'rose',
                            icon: 'order',
                        },
                        {
                            title: 'Pengiriman',
                            count: unfinished.deliveries,
                            description: `${unfinished.deliveries} Pengiriman belum ditagih`,
                            href: '/sales/deliveries',
                            tone: 'cyan',
                            icon: 'delivery',
                        },
                        {
                            title: 'Tagihan',
                            count: unfinished.invoices,
                            description: `${unfinished.invoices} Tagihan jatuh tempo`,
                            href: '/sales/invoices?status=unpaid',
                            tone: 'blue',
                            icon: 'invoice',
                        },
                    ]}
                />
            </div>
        </KledoLayout>
    );
}
