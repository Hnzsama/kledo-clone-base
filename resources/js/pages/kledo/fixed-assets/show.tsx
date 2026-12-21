import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    asset: {
        id: number;
        number: string;
        name: string;
        status: string;
        status_label: string;
        purchase_date: string;
        purchase_price: number;
        accumulated_depreciation: number;
        book_value: number;
        residual_value: number;
        useful_life_months: number;
        dep_rate_per_year: number;
        dep_method: string;
        asset_account: string;
        reference: string;
        description: string;
    };
    depreciations: Array<{
        id: number;
        period_date: string;
        amount: number;
        accumulated_amount: number;
        book_value_after: number;
    }>;
}

export default function FixedAssetShow({ asset, depreciations }: Props) {
    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Aset Tetap', href: '/fixed-assets' },
                {
                    title: `${asset.number} - ${asset.name}`,
                    href: `/fixed-assets/${asset.id}`,
                },
            ]}
        >
            <Head title={`Aset Tetap - ${asset.name}`} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/fixed-assets">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {asset.name}
                                </h1>
                                <Badge variant="outline">{asset.number}</Badge>
                                <Badge variant="secondary">
                                    {asset.status_label}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Tgl. Beli: {asset.purchase_date} · Akun:{' '}
                                {asset.asset_account}
                            </p>
                        </div>
                    </div>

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

                <div className="grid gap-3 sm:grid-cols-3">
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Harga Perolehan
                            </p>
                            <p className="mt-1 text-xl font-bold tabular-nums">
                                {formatIdr(asset.purchase_price)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Akumulasi Penyusutan
                            </p>
                            <p className="mt-1 text-xl font-bold text-rose-600 tabular-nums dark:text-rose-400">
                                {formatIdr(asset.accumulated_depreciation)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Nilai Buku Saat Ini
                            </p>
                            <p className="mt-1 text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                {formatIdr(asset.book_value)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Informasi Penyusutan Aset
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <span className="text-muted-foreground">
                                Metode Penyusutan
                            </span>
                            <p className="mt-1 font-medium">
                                {asset.dep_method}
                            </p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">
                                Masa Manfaat
                            </span>
                            <p className="mt-1 font-medium">
                                {asset.useful_life_months} bulan (
                                {asset.dep_rate_per_year}% / tahun)
                            </p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">
                                Nilai Residu
                            </span>
                            <p className="mt-1 font-medium tabular-nums">
                                {formatIdr(asset.residual_value)}
                            </p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">
                                Referensi
                            </span>
                            <p className="mt-1 font-medium">
                                {asset.reference}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Riwayat Penyusutan Periodik
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Periode</TableHead>
                                    <TableHead className="text-right">
                                        Beban Penyusutan
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Akumulasi
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Nilai Buku Akhir
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {depreciations.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={4}
                                            className="h-16 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada penyusutan tercatat.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    depreciations.map((d) => (
                                        <TableRow key={d.id}>
                                            <TableCell>
                                                {d.period_date}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatIdr(d.amount)}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatIdr(
                                                    d.accumulated_amount,
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatIdr(d.book_value_after)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </KledoLayout>
    );
}
