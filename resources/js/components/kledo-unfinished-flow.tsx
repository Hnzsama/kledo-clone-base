import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    ChevronRight,
    ClipboardList,
    FileText,
    Receipt,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface UnfinishedFlowStep {
    title: string;
    count: number;
    description: string;
    href: string;
    tone: 'amber' | 'rose' | 'cyan' | 'blue';
    icon: 'quote' | 'order' | 'delivery' | 'invoice';
}

const TONE_CLASSES: Record<
    UnfinishedFlowStep['tone'],
    { bar: string; iconBg: string; dot: string }
> = {
    amber: {
        bar: 'bg-amber-500',
        iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
        dot: 'bg-amber-500',
    },
    rose: {
        bar: 'bg-rose-500',
        iconBg: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
        dot: 'bg-rose-500',
    },
    cyan: {
        bar: 'bg-cyan-500',
        iconBg: 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400',
        dot: 'bg-cyan-500',
    },
    blue: {
        bar: 'bg-blue-500',
        iconBg: 'bg-blue-500/12 text-blue-600 dark:text-blue-400',
        dot: 'bg-blue-500',
    },
};

const STEP_ICONS: Record<UnfinishedFlowStep['icon'], typeof FileText> = {
    quote: FileText,
    order: ClipboardList,
    delivery: Truck,
    invoice: Receipt,
};

/**
 * Displays a 4-stage horizontal workflow pipeline card for unfinished
 * sales or purchase documents.
 */
export function KledoUnfinishedFlow({
    title,
    steps,
}: {
    title: string;
    steps: UnfinishedFlowStep[];
}) {
    const totalActive = steps.reduce((sum, step) => sum + step.count, 0);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4">
                <CardTitle className="text-sm font-semibold tracking-wide uppercase">
                    {title}
                </CardTitle>
                <Badge
                    variant={totalActive > 0 ? 'secondary' : 'outline'}
                    className="text-xs font-medium tabular-nums"
                >
                    {totalActive > 0
                        ? `${totalActive.toLocaleString('id-ID')} dokumen belum selesai`
                        : 'Semua selesai'}
                </Badge>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {steps.map((step, index) => {
                    const tone = TONE_CLASSES[step.tone];
                    const Icon = STEP_ICONS[step.icon];
                    const isActive = step.count > 0;

                    return (
                        <div key={step.href} className="relative flex">
                            <Link
                                href={step.href}
                                className="group relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl border bg-card p-4 transition-all duration-150 hover:border-foreground/20 hover:bg-accent/30 hover:shadow-sm"
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'absolute inset-x-0 top-0 h-1',
                                        tone.bar,
                                    )}
                                />

                                <div className="flex items-start justify-between gap-3 pt-1">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span
                                            className={cn(
                                                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                                                tone.iconBg,
                                            )}
                                        >
                                            <Icon className="size-4" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                                Tahap {index + 1}
                                            </p>
                                            <p className="truncate text-sm leading-snug font-semibold text-foreground">
                                                {step.title}
                                            </p>
                                        </div>
                                    </div>
                                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                                </div>

                                <div className="mt-4 border-t border-border/60 pt-3">
                                    <div className="flex items-center gap-2">
                                        <p
                                            className={cn(
                                                'text-2xl font-bold tracking-tight tabular-nums',
                                                isActive
                                                    ? 'text-foreground'
                                                    : 'text-muted-foreground',
                                            )}
                                        >
                                            {step.count.toLocaleString('id-ID')}
                                        </p>
                                        {isActive ? (
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-2 rounded-full',
                                                    tone.dot,
                                                )}
                                            />
                                        ) : null}
                                    </div>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        {step.description}
                                    </p>
                                </div>
                            </Link>

                            {index < steps.length - 1 ? (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 -right-5 z-10 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-xs xl:flex"
                                >
                                    <ChevronRight className="size-3.5" />
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
