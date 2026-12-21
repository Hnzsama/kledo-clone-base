import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Settings2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

export default function ZapSettingsIndex() {
    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Pengaturan', href: '/zap/settings' },
            ]}
        >
            <Head title="Pengaturan Distribusi" />

            <div className="space-y-4">
                <div className="rounded-xl border bg-card p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Pengaturan Distribusi
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Kelola aturan operasional canvassing dan rekap
                        pengiriman Zap.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Link href="/zap/settings/business-flow">
                        <Card className="h-full transition-colors hover:border-primary/40 hover:bg-accent/20">
                            <CardContent className="flex items-start justify-between gap-3 p-5">
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Settings2 className="size-5" />
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-semibold">
                                            Alur Bisnis
                                        </h2>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            Atur alur canvassing dan rekap
                                            pengiriman Zap.
                                        </p>
                                    </div>
                                </div>
                                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </div>
        </KledoLayout>
    );
}
