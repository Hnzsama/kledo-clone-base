import { Head, Link } from '@inertiajs/react';
import {
    MapPin,
    Navigation,
    PackageCheck,
    Settings,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

const MODULES = [
    {
        title: 'Rekap Tagihan',
        href: '/zap/recap-invoices',
        desc: 'Rekap penagihan kurir & kolektor di lapangan.',
        icon: PackageCheck,
        badge: 'Aktif',
    },
    {
        title: 'Rekap Pengiriman',
        href: '/zap/recap-deliveries',
        desc: 'Ringkasan surat jalan dan status pengiriman harian.',
        icon: Truck,
        badge: 'Aktif',
    },
    {
        title: 'Armada',
        href: '/zap/fleets',
        desc: 'Daftar kendaraan pengiriman dan kapasitas muatan.',
        icon: Truck,
        badge: 'Siap',
    },
    {
        title: 'Rute',
        href: '/zap/routes',
        desc: 'Pengaturan area pengiriman dan titik kunjungan.',
        icon: MapPin,
        badge: 'Siap',
    },
    {
        title: 'Canvassing',
        href: '/zap/canvassing',
        desc: 'Penugasan salesman kanvas dan pencapaian kunjungan.',
        icon: Navigation,
        badge: 'Siap',
    },
    {
        title: 'Pengaturan Distribusi',
        href: '/zap/settings',
        desc: 'Konfigurasi jadwal pengiriman dan template rekap.',
        icon: Settings,
        badge: 'Siap',
    },
];

export default function DistPage({ section }: { section?: string }) {
    const activeTitle = section
        ? section.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Distribusi & Canvassing';

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Distribusi', href: '/zap' },
                ...(section
                    ? [{ title: activeTitle, href: `/zap/${section}` }]
                    : []),
            ]}
        >
            <Head title={activeTitle} />

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {activeTitle}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manajemen distribusi armada, rute pengiriman, dan
                            canvassing lapangan.
                        </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/sales/deliveries">Lihat Pengiriman</Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {MODULES.map((mod) => {
                        const Icon = mod.icon;
                        return (
                            <Card key={mod.href}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div className="flex items-center gap-2">
                                        <Icon className="size-4 text-primary" />
                                        <CardTitle className="text-sm">
                                            {mod.title}
                                        </CardTitle>
                                    </div>
                                    <Badge variant="secondary">
                                        {mod.badge}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <p className="text-xs text-muted-foreground">
                                        {mod.desc}
                                    </p>
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="w-full"
                                    >
                                        <Link href={mod.href}>Buka Modul</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </KledoLayout>
    );
}
