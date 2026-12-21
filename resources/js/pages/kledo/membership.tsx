import { Head } from '@inertiajs/react';
import { Award, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

const PLANS = [
    {
        name: 'Free Trial',
        price: 'Rp 0 / bulan',
        badge: 'Paket Aktif',
        features: [
            '1 Pengguna',
            'Penjualan, Pembelian & Biaya',
            'Laporan Keuangan Standar',
        ],
    },
    {
        name: 'Pro',
        price: 'Rp 159.000 / bulan',
        badge: 'Populer',
        features: [
            'Hingga 5 Pengguna',
            'Multi Gudang & Inventori Lengkap',
            'Aset Tetap & Penyusutan Otomatis',
        ],
    },
    {
        name: 'Champion',
        price: 'Rp 299.000 / bulan',
        badge: 'Enterprise',
        features: [
            'Pengguna Tidak Terbatas',
            'Distribusi / Canvassing & Approval',
            'Dukungan Prioritas & Integrasi POS',
        ],
    },
];

export default function MembershipPage() {
    return (
        <KledoLayout
            breadcrumbs={[{ title: 'Membership', href: '/membership' }]}
        >
            <Head title="Membership" />

            <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border bg-card p-5">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Membership & Paket Langganan
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola paket berlangganan dan kuota pengguna
                            perusahaan Anda.
                        </p>
                    </div>
                    <Badge className="gap-1.5 px-3 py-1">
                        <Award className="size-3.5" />
                        Champion Free Trial
                    </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {PLANS.map((plan) => (
                        <Card key={plan.name}>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-lg">
                                        {plan.name}
                                    </CardTitle>
                                    <Badge variant="secondary">
                                        {plan.badge}
                                    </Badge>
                                </div>
                                <p className="text-2xl font-bold">
                                    {plan.price}
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <ul className="space-y-2 text-xs text-muted-foreground">
                                    {plan.features.map((f) => (
                                        <li
                                            key={f}
                                            className="flex items-center gap-2"
                                        >
                                            <CheckCircle2 className="size-3.5 text-emerald-500" />
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    size="sm"
                                >
                                    Pilih Paket
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </KledoLayout>
    );
}
