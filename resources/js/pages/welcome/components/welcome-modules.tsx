import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CORE_FEATURES, MODULE_SHOWCASES } from '../data';

export function WelcomeModules() {
    return (
        <>
            <section
                id="fitur"
                aria-labelledby="features-heading"
                className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
            >
                <div className="mx-auto max-w-2xl text-center">
                    <Badge variant="outline" className="mb-3">
                        Kemampuan Inti
                    </Badge>
                    <h2
                        id="features-heading"
                        className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                    >
                        Semua Kebutuhan Keuangan &amp; Operasional dalam Satu
                        Alur
                    </h2>
                    <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
                        Dibangun untuk memudahkan pencatatan transaksi harian
                        sekaligus menghasilkan laporan akuntansi yang siap
                        diaudit.
                    </p>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {CORE_FEATURES.map((feature) => {
                        const Icon = feature.icon;
                        return (
                            <Card
                                key={feature.title}
                                className="border bg-card/80 transition-colors hover:border-primary/40"
                            >
                                <CardHeader className="pb-2">
                                    <span className="mb-2 inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Icon className="size-4.5" />
                                    </span>
                                    <CardTitle className="text-base">
                                        <h3>{feature.title}</h3>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                                    {feature.description}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </section>

            <section
                id="modul"
                aria-labelledby="modules-heading"
                className="border-y bg-muted/30"
            >
                <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                    <div className="mx-auto max-w-2xl text-center">
                        <Badge variant="outline" className="mb-3">
                            Modul Terintegrasi
                        </Badge>
                        <h2
                            id="modules-heading"
                            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                        >
                            Jelajahi Modul Kerja untuk Setiap Divisi Bisnis
                        </h2>
                        <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
                            Pilih modul di bawah untuk melihat bagaimana setiap
                            tim bekerja di atas data yang selalu sinkron.
                        </p>
                    </div>

                    <Tabs
                        defaultValue={MODULE_SHOWCASES[0].id}
                        className="mt-10 space-y-6"
                    >
                        <div className="flex justify-center">
                            <TabsList className="h-auto flex-wrap justify-center gap-1 p-1">
                                {MODULE_SHOWCASES.map((mod) => (
                                    <TabsTrigger
                                        key={mod.id}
                                        value={mod.id}
                                        className="px-3.5 py-1.5 text-xs sm:text-sm"
                                    >
                                        {mod.label}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </div>

                        {MODULE_SHOWCASES.map((mod) => {
                            const Icon = mod.icon;
                            return (
                                <TabsContent key={mod.id} value={mod.id}>
                                    <Card className="border bg-card shadow-xs">
                                        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-8">
                                            <div className="space-y-4">
                                                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                                    <Icon className="size-3.5" />
                                                    <span>{mod.label}</span>
                                                </div>
                                                <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                                    {mod.title}
                                                </h3>
                                                <p className="text-sm leading-relaxed text-muted-foreground">
                                                    {mod.subtitle}
                                                </p>
                                                <ul className="space-y-2.5 pt-1 text-sm">
                                                    {mod.highlights.map(
                                                        (item) => (
                                                            <li
                                                                key={item}
                                                                className="flex items-start gap-2.5"
                                                            >
                                                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                                                                <span className="text-foreground/90">
                                                                    {item}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </div>

                                            <div className="grid gap-3">
                                                {mod.metrics.map((metric) => (
                                                    <div
                                                        key={metric.label}
                                                        className="flex items-center justify-between rounded-xl border bg-muted/40 p-4"
                                                    >
                                                        <span className="text-xs font-medium text-muted-foreground">
                                                            {metric.label}
                                                        </span>
                                                        <span className="text-sm font-bold text-foreground">
                                                            {metric.value}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            );
                        })}
                    </Tabs>
                </div>
            </section>
        </>
    );
}
