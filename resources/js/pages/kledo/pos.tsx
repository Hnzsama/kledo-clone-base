import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    CheckCircle2,
    CreditCard,
    Monitor,
    Percent,
    Smartphone,
    Sparkles,
    Star,
    Store,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    stats: {
        outlets_count: number;
        favorites_count: number;
        today_count: number;
        today_total: number;
    };
}

const FEATURES = [
    {
        title: 'Menerima berbagai jenis pembayaran',
        desc: 'Tunai, QRIS, EDC, Transfer Bank, hingga Ojek Online dalam satu kasir.',
        icon: CreditCard,
    },
    {
        title: 'Aplikasi kasir yang mudah digunakan',
        desc: 'Tampilan cepat untuk scan barcode, custom produk, dan simpan pesanan.',
        icon: Monitor,
    },
    {
        title: 'Pengaturan promo & harga Ojol',
        desc: 'Dukung markup otomatis Ojek Online, voucher, dan service charge.',
        icon: Percent,
    },
    {
        title: 'Implementasi gratis & langsung pakai',
        desc: 'Terhubung langsung ke data produk dan multi-gudang Anda.',
        icon: Sparkles,
    },
    {
        title: 'Profil pelanggan & kredit kasir',
        desc: 'Catat pelanggan setia serta transaksi tunai maupun tempo (kredit).',
        icon: Users,
    },
    {
        title: 'Integrasi dengan sistem akuntansi',
        desc: 'Setiap transaksi dan tutup shift otomatis tercatat ke jurnal Kledo.',
        icon: BookOpen,
    },
];

export default function PosOverviewPage({ stats }: Props) {
    return (
        <KledoLayout breadcrumbs={[{ title: 'POS', href: '/pos' }]}>
            <Head title="POS" />

            <div className="space-y-6">
                {/* Hero Banner matching app.kledo.com/#/pos */}
                <div className="grid items-center gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[1.3fr_1fr] lg:p-8">
                    <div className="space-y-4">
                        <Badge variant="secondary" className="text-xs">
                            #jadilebihbaik, mudah, dan praktis.
                        </Badge>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Catat, Pantau, dan Analisis Setiap Transaksi
                            Penjualan Lebih Mudah dengan Kledo POS
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kasir web & aplikasi POS terintegrasi penuh dengan
                            stok gudang, outlet cabang, dan pembukuan jurnal
                            otomatis.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button
                                asChild
                                className="gap-2 bg-blue-600 text-white hover:bg-blue-700"
                            >
                                <Link href="/cashier">
                                    <Monitor className="size-4" />
                                    Coba Versi Web POS
                                </Link>
                            </Button>
                            <Button variant="outline" asChild className="gap-2">
                                <Link href="/pos/outlets">
                                    <Smartphone className="size-4" />
                                    Download Kledo POS
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Card>
                            <CardContent className="pt-4">
                                <p className="text-xs text-muted-foreground">
                                    Penjualan POS Hari Ini
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums">
                                    Rp{' '}
                                    {stats.today_total.toLocaleString('id-ID')}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {stats.today_count} transaksi
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-4">
                                <p className="text-xs text-muted-foreground">
                                    Outlet & Favorit
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums">
                                    {stats.outlets_count} Outlet
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {stats.favorites_count} produk favorit
                                </p>
                            </CardContent>
                        </Card>
                        <Link
                            href="/pos/product-favorites"
                            className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium hover:bg-muted/40"
                        >
                            <Star className="size-4 text-amber-400" />
                            Produk Favorit
                        </Link>
                        <Link
                            href="/pos/settings"
                            className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium hover:bg-muted/40"
                        >
                            <Store className="size-4 text-blue-500" />
                            Pengaturan POS
                        </Link>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="space-y-4">
                    <h2 className="text-center text-lg font-semibold">
                        Apa yang Akan Anda Dapatkan Jika Menggunakan Kledo POS?
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {FEATURES.map((f) => {
                            const Icon = f.icon;
                            return (
                                <Card key={f.title}>
                                    <CardHeader className="flex flex-row items-start gap-3 pb-2">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500">
                                            <Icon className="size-4" />
                                        </div>
                                        <CardTitle className="text-sm leading-snug">
                                            {f.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-xs text-muted-foreground">
                                        {f.desc}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
                    <div className="flex items-center gap-2.5 text-sm font-medium">
                        <CheckCircle2 className="size-5 text-emerald-500" />
                        Siap melayani pelanggan lebih cepat dengan Kledo Web
                        POS?
                    </div>
                    <Button
                        asChild
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Link href="/cashier">Buka Kasir Web Sekarang</Link>
                    </Button>
                </div>
            </div>
        </KledoLayout>
    );
}
