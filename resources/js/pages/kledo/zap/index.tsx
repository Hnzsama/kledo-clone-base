import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    MapPin,
    Navigation,
    PackageCheck,
    Route,
    Settings,
    Smartphone,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    stats: {
        recap_invoices: number;
        recap_deliveries: number;
        fleets: number;
        routes: number;
        canvassings: number;
    };
}

const ZAP_FEATURES = [
    {
        title: 'Fitur Smart Route Untuk Manajemen Rute Optimal',
        description:
            'Atur daftar pelanggan dan rute kunjungan sales maupun driver secara terstruktur untuk memangkas waktu perjalanan.',
        href: '/zap/routes',
        icon: Route,
        cta: 'Kelola Rute',
        statKey: 'routes' as const,
        statLabel: 'Rute',
    },
    {
        title: 'Aplikasi Canvassing Dari Smartphone',
        description:
            'Pantau penugasan salesman kanvas, muatan stok awal, penjualan lapangan, hingga check-in kunjungan pelanggan.',
        href: '/zap/canvassing',
        icon: Smartphone,
        cta: 'Buka Canvassing',
        statKey: 'canvassings' as const,
        statLabel: 'Canvassing',
    },
    {
        title: 'Rekap Pengiriman Terpadu',
        description:
            'Gabungkan berbagai pengiriman ke dalam satu surat jalan armada untuk mempermudah serah terima di gudang dan lapangan.',
        href: '/zap/recap-deliveries',
        icon: MapPin,
        cta: 'Lihat Rekap Pengiriman',
        statKey: 'recap_deliveries' as const,
        statLabel: 'Rekap Kirim',
    },
    {
        title: 'Terintegrasi Dengan Sistem Akuntansi',
        description:
            'Rekap penagihan tagihan penjualan langsung menghubungkan kolektor dengan piutang pelanggan tanpa input ulang.',
        href: '/zap/recap-invoices',
        icon: PackageCheck,
        cta: 'Lihat Rekap Tagihan',
        statKey: 'recap_invoices' as const,
        statLabel: 'Rekap Tagihan',
    },
    {
        title: 'Manajemen Armada Terpusat',
        description:
            'Catat kendaraan pengiriman beserta nomor plat, kapasitas dimensi, muatan kg, konsumsi BBM, serta driver dan helper.',
        href: '/zap/fleets',
        icon: Truck,
        cta: 'Kelola Armada',
        statKey: 'fleets' as const,
        statLabel: 'Armada',
    },
    {
        title: 'Kontrol Alur & Kebijakan Gudang Kanvas',
        description:
            'Sesuaikan aturan penutupan canvassing, pengisian bahan bakar armada, serta pemetaan akun driver dan retur.',
        href: '/zap/settings',
        icon: Settings,
        cta: 'Pengaturan Zap',
        statKey: null,
        statLabel: 'Alur Bisnis',
    },
];

export default function ZapIndex({ stats }: Props) {
    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Distribusi', href: '/zap' },
                { title: 'Zap', href: '/zap' },
            ]}
        >
            <Head title="Distribusi - Zap" />

            <div className="space-y-6">
                {/* Hero Section matching Kledo #/zap */}
                <Card className="overflow-hidden border bg-gradient-to-br from-primary/8 via-card to-card">
                    <CardContent className="grid items-center gap-8 p-6 md:grid-cols-12 md:p-10">
                        <div className="space-y-4 md:col-span-7">
                            <Badge
                                variant="secondary"
                                className="gap-1.5 px-3 py-1"
                            >
                                <Navigation className="size-3.5 text-primary" />
                                Distribusi & Kanvas Terintegrasi
                            </Badge>
                            <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
                                #Jadilebihbaik kelola manajemen distribusi
                                bisnismu
                            </h1>
                            <p className="text-sm font-medium text-primary">
                                Manajemen Distribusi Lebih Optimal Hasilkan
                                Keuntungan Maksimal dengan Zap
                            </p>
                            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                                Satukan rekap penagihan kolektor, penggabungan
                                surat jalan pengiriman, pengelolaan armada,
                                pemetaan rute kunjungan, hingga stok canvassing
                                dalam satu alur kerja yang terhubung ke
                                pembukuan Kledo.
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button asChild className="gap-2">
                                    <Link href="/zap/canvassing/create">
                                        Mulai Sekarang
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/zap/recap-deliveries">
                                        Buka Rekap Pengiriman
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:col-span-5">
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <p className="text-xs text-muted-foreground">
                                    Rekap Tagihan
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.recap_invoices}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <p className="text-xs text-muted-foreground">
                                    Rekap Pengiriman
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.recap_deliveries}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <p className="text-xs text-muted-foreground">
                                    Armada Aktif
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.fleets}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <p className="text-xs text-muted-foreground">
                                    Rute & Canvassing
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.routes + stats.canvassings}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Feature Grid */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold tracking-tight">
                            Apa yang akan Anda Dapatkan Jika Menggunakan Zap?
                        </h2>
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href="/reports/ringkasan-eksekutif"
                                className="gap-1.5 text-xs"
                            >
                                <BarChart3 className="size-3.5" />
                                Laporan Eksekutif
                            </Link>
                        </Button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {ZAP_FEATURES.map((feat) => {
                            const Icon = feat.icon;
                            const countValue =
                                feat.statKey !== null
                                    ? stats[feat.statKey]
                                    : null;

                            return (
                                <Card
                                    key={feat.title}
                                    className="flex flex-col justify-between transition-colors hover:border-primary/40"
                                >
                                    <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                    <Icon className="size-5" />
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs tabular-nums"
                                                >
                                                    {countValue !== null
                                                        ? `${countValue} ${feat.statLabel}`
                                                        : feat.statLabel}
                                                </Badge>
                                            </div>
                                            <h3 className="text-sm leading-snug font-semibold">
                                                {feat.title}
                                            </h3>
                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                {feat.description}
                                            </p>
                                        </div>

                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="w-full justify-between"
                                        >
                                            <Link href={feat.href}>
                                                <span>{feat.cta}</span>
                                                <ArrowRight className="size-3.5" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom CTA */}
                <Card className="border-primary/20 bg-muted/30">
                    <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-base font-semibold">
                                Optimalkan operasional distribusi dan tingkatkan
                                produktivitas tim lapangan
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Mulai buat rekap tagihan, rekap pengiriman, atau
                                tugaskan tim canvassing sekarang juga.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button asChild size="sm" variant="outline">
                                <Link href="/zap/fleets/create">
                                    Tambah Armada
                                </Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href="/zap/recap-invoices/create">
                                    Buat Rekap Tagihan
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </KledoLayout>
    );
}
