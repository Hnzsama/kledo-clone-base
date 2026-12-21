import { usePage } from '@inertiajs/react';
import { CheckCircle2, HelpCircle, PlayCircle, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    getCompletedTours,
    launchTourWithNavigation,
    resetCompletedTours,
    startContextualTour,
} from '@/lib/tours/run-tour';
import { TOUR_CATALOG } from '@/lib/tours/tour-steps';
import type { TourContext, TourId } from '@/lib/tours/types';

export function TourGuideMenu({ context }: { context: TourContext }) {
    const page = usePage();
    const currentUrl = page.url;
    const [completed, setCompleted] = useState<TourId[]>(() =>
        getCompletedTours(),
    );

    useEffect(() => {
        const sync = () => setCompleted(getCompletedTours());
        window.addEventListener('kledo:tour-updated', sync);
        return () => window.removeEventListener('kledo:tour-updated', sync);
    }, []);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    data-tour="header-tour"
                    className="h-8 gap-1.5 text-xs"
                    aria-label="Panduan Penggunaan Aplikasi"
                >
                    <HelpCircle className="size-3.5" />
                    <span className="hidden sm:inline">Panduan</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuItem
                    onClick={() => startContextualTour(context, currentUrl)}
                    className="gap-2 font-medium text-primary focus:text-primary"
                >
                    <PlayCircle className="size-4 shrink-0" />
                    <span>Mulai Panduan Halaman Ini</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                    Daftar Panduan Aplikasi
                </DropdownMenuLabel>

                {TOUR_CATALOG.map((item) => {
                    const isDone = completed.includes(item.id);
                    return (
                        <DropdownMenuItem
                            key={item.id}
                            onClick={() =>
                                launchTourWithNavigation(item.id, currentUrl)
                            }
                            className="flex items-start justify-between gap-2 py-2"
                        >
                            <div className="min-w-0 space-y-0.5">
                                <p className="truncate text-xs font-medium text-foreground">
                                    {item.title}
                                </p>
                                <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                                    {item.description}
                                </p>
                            </div>
                            {isDone ? (
                                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                            ) : null}
                        </DropdownMenuItem>
                    );
                })}

                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onClick={() => {
                        resetCompletedTours();
                        setCompleted([]);
                    }}
                    className="gap-2 text-xs text-muted-foreground"
                >
                    <RotateCcw className="size-3.5" />
                    <span>Reset Status Panduan</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
