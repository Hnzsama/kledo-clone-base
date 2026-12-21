import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CashierLayout, { type ActiveShiftInfo } from '@/layouts/cashier-layout';

interface Props {
    period: string;
    activeShift: ActiveShiftInfo | null;
    summary: {
        total_sales: number;
        total_transactions: number;
        total_products: number;
        payments_received: number;
        refund: number;
    };
    topProducts: Array<{ name: string; qty: number; total: number }>;
    orders: Array<{
        id: number;
        number: string;
        order_date: string;
        outlet_name: string;
        payment_method: string;
        status: string;
        total: number;
    }>;
}

export default function CashierReportsPage({
    period,
    activeShift,
    summary,
    topProducts,
    orders,
}: Props) {
    return (
        <CashierLayout
            activePath="reports"
            activeShift={activeShift}
            outletCode={activeShift?.outlet_code ?? 'DO'}
        >
            <Head title="Laporan Penjualan Kasir" />

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">
                        Ringkasan Penjualan Kasir
                    </h1>
                    <Tabs
                        value={period}
                        onValueChange={(v) =>
                            router.get(
                                '/cashier/reports',
                                { period: v },
                                { preserveState: true },
                            )
                        }
                    >
                        <TabsList>
                            <TabsTrigger value="today">Hari ini</TabsTrigger>
                            <TabsTrigger value="yesterday">Kemarin</TabsTrigger>
                            <TabsTrigger value="7days">7 Hari</TabsTrigger>
                            <TabsTrigger value="month">Bulan Ini</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                <div className="grid gap-3 sm:grid-cols-5">
                    {[
                        [
                            'Total Penjualan',
                            `Rp ${summary.total_sales.toLocaleString('id-ID')}`,
                        ],
                        ['Total Transaksi', summary.total_transactions],
                        ['Total Produk', summary.total_products],
                        [
                            'Terima Pembayaran',
                            `Rp ${summary.payments_received.toLocaleString('id-ID')}`,
                        ],
                        [
                            'Refund',
                            `Rp ${summary.refund.toLocaleString('id-ID')}`,
                        ],
                    ].map(([label, val]) => (
                        <Card key={String(label)}>
                            <CardContent className="pt-4">
                                <p className="text-xs text-muted-foreground">
                                    {label}
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums">
                                    {val}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Peringkat Produk
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Produk</TableHead>
                                        <TableHead className="text-right">
                                            Qty
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Nilai
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topProducts.map((p) => (
                                        <TableRow key={p.name}>
                                            <TableCell>{p.name}</TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {p.qty}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {p.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Rincian Order & Invoice
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nomor</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Outlet</TableHead>
                                        <TableHead className="text-right">
                                            Total
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.map((o) => (
                                        <TableRow key={o.id}>
                                            <TableCell>{o.number}</TableCell>
                                            <TableCell>
                                                {o.order_date}
                                            </TableCell>
                                            <TableCell>
                                                {o.outlet_name}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {o.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </CashierLayout>
    );
}
