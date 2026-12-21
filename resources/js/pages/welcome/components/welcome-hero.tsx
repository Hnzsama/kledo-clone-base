import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Layers,
    ShieldCheck,
    TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard, login } from '@/routes';
import { HERO_METRICS } from '../data';

export function WelcomeHero({ isAuthenticated }: { isAuthenticated: boolean }) {
    return (
        <section
            id="top"
            aria-labelledby="hero-heading"
            className="relative overflow-hidden border-b bg-gradient-to-b from-muted/50 via-background to-background"
        >
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                <div className="space-y-6">
                    <Badge
                        variant="secondary"
                        className="gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
                    >
                        <ShieldCheck className="size-3.5 text-primary" />
                        Sistem Pembukuan &amp; Operasional Terpadu
                    </Badge>

                    <div className="space-y-4">
                        <h1
                            id="hero-heading"
                            className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.12]"
                        >
                            Platform Akuntansi, Web Kasir POS &amp; Payroll
                            Terintegrasi untuk Bisnis Modern
                        </h1>
                        <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                            Kelola faktur penjualan PDF, stok multi-gudang,
                            distribusi, kasir outlet, penggajian BPJS/PPh 21,
                            hingga lebih dari 40 laporan keuangan real-time
                            dalam satu sistem yang rapi dan saling terhubung.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button asChild size="lg" className="gap-2">
                            <Link
                                href={isAuthenticated ? dashboard() : login()}
                            >
                                {isAuthenticated
                                    ? 'Buka Dashboard'
                                    : 'Masuk ke Aplikasi'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="lg">
                            <a href="#modul">Lihat Semua Modul</a>
                        </Button>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 border-t pt-6 sm:grid-cols-4">
                        {HERO_METRICS.map((metric) => (
                            <div key={metric.label} className="space-y-0.5">
                                <dt className="text-xs text-muted-foreground">
                                    {metric.label}
                                </dt>
                                <dd className="text-lg font-bold tracking-tight text-foreground">
                                    {metric.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <Card className="border bg-card/95 shadow-lg">
                    <CardContent className="space-y-4 p-5">
                        <div className="flex items-center justify-between border-b pb-3">
                            <div className="flex items-center gap-2">
                                <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Layers className="size-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-semibold text-foreground">
                                        Ringkasan Keuangan Terpadu
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        PT Nusantara Niaga Sejahtera
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className="border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-700 dark:text-emerald-400"
                            >
                                Jurnal Sinkron
                            </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg border bg-muted/35 p-3">
                                <p className="text-[11px] text-muted-foreground">
                                    Kas &amp; Bank
                                </p>
                                <p className="mt-1 text-base font-bold text-foreground tabular-nums">
                                    Rp 248.500.000
                                </p>
                                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                    <TrendingUp className="size-3" />
                                    +14,2% bulan ini
                                </p>
                            </div>
                            <div className="rounded-lg border bg-muted/35 p-3">
                                <p className="text-[11px] text-muted-foreground">
                                    Omzet Penjualan &amp; POS
                                </p>
                                <p className="mt-1 text-base font-bold text-primary tabular-nums">
                                    Rp 184.250.000
                                </p>
                                <p className="mt-1 text-[10px] text-muted-foreground">
                                    32 faktur &amp; shift kasir aktif
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2 rounded-lg border bg-background/60 p-3">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-foreground">
                                    Arus Kas 6 Bulan Terakhir
                                </span>
                                <span className="text-muted-foreground">
                                    Real-Time
                                </span>
                            </div>
                            <div
                                aria-hidden="true"
                                className="flex h-20 items-end gap-2 pt-2"
                            >
                                {[48, 62, 55, 76, 84, 96].map((h, i) => (
                                    <div
                                        key={i}
                                        className="flex flex-1 flex-col items-center gap-1"
                                    >
                                        <div
                                            className="w-full rounded-t bg-primary/80 transition-all"
                                            style={{ height: `${h}%` }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2 pt-1 text-xs">
                            {[
                                'Faktur INV/00006 — Jurnal piutang & stok otomatis',
                                'Web Kasir POS — Shift aktif · Pembayaran QRIS & Tunai',
                                'HR & Payroll — BPJS & PPh 21 terposting ke COA',
                            ].map((line) => (
                                <div
                                    key={line}
                                    className="flex items-center gap-2 rounded-md border bg-muted/25 px-2.5 py-2"
                                >
                                    <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                                    <span className="truncate text-muted-foreground">
                                        {line}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
