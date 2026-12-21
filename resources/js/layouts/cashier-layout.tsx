import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    LogOut,
    Maximize2,
    Minimize2,
    Moon,
    Power,
    Store,
    Sun,
    User as UserIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { TourGuideMenu } from '@/components/kledo/tour-guide-menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import {
    type CashierPathKey,
    cashierNavGroups,
    cashierNavItems,
} from '@/config/cashier-navigation';
import { useAppearance } from '@/hooks/use-appearance';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { usePendingTour } from '@/lib/tours/run-tour';
import { logout } from '@/routes';
import type { User } from '@/types';

export interface ActiveShiftInfo {
    id: number;
    shift_number: number;
    pos_outlet_id: number;
    outlet_name: string;
    outlet_code: string;
    user_name: string;
    opened_at: string;
    opening_cash: number;
}

interface CashierLayoutProps {
    children: ReactNode;
    activePath: CashierPathKey;
    activeShift?: ActiveShiftInfo | null;
    outletCode?: string;
    onCloseShiftClick?: () => void;
}

const SECTION_LABELS: Record<CashierPathKey, string> = {
    cashier: 'Kasir',
    transactions: 'Transaksi',
    reports: 'Laporan',
    settings: 'Pengaturan',
};

export default function CashierLayout({
    children,
    activePath,
    activeShift = null,
    outletCode = 'POS',
    onCloseShiftClick,
}: CashierLayoutProps) {
    useFlashToast();
    usePendingTour();

    const page = usePage<{ auth?: { user?: User } }>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;

    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        handleFullscreenChange();
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange,
            );
        };
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            void document.documentElement.requestFullscreen?.();
        } else {
            void document.exitFullscreen?.();
        }
    };

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const handleLogout = () => {
        router.post(logout.url());
    };

    const userInitials = useMemo(() => {
        const name = user?.name?.trim() || 'Kasir';
        const parts = name.split(/\s+/).filter(Boolean);
        if (parts.length === 1) {
            return parts[0].slice(0, 2).toUpperCase();
        }
        return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
    }, [user?.name]);

    const resolvedOutletName = activeShift?.outlet_name ?? 'Default Outlet';
    const resolvedOutletCode = activeShift?.outlet_code ?? outletCode ?? 'POS';

    const groupedNav = useMemo(() => {
        return cashierNavGroups.map((group) => ({
            group,
            items: cashierNavItems.filter((item) => item.group === group),
        }));
    }, []);

    const isItemActive = (
        pathKey: CashierPathKey | undefined,
        href: string,
        exact?: boolean,
    ) => {
        if (pathKey) {
            return pathKey === activePath;
        }
        if (exact) {
            return currentUrl === href || currentUrl.startsWith(`${href}?`);
        }
        return currentUrl.startsWith(href);
    };

    return (
        <SidebarProvider defaultOpen={activePath !== 'cashier'}>
            <Sidebar collapsible="icon">
                <SidebarHeader className="border-b border-sidebar-border/80 px-3 py-3">
                    <Link
                        href="/pos/outlets"
                        title={`${resolvedOutletName} (${resolvedOutletCode})`}
                        className="flex items-center gap-2.5 rounded-md px-0.5 py-0.5 transition-colors group-data-[collapsible=icon]:justify-center hover:bg-sidebar-accent/50"
                    >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                            <Store className="size-4" />
                        </span>
                        <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                            <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                                {resolvedOutletName}
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                Web Kasir · {resolvedOutletCode}
                            </span>
                        </div>
                    </Link>
                </SidebarHeader>

                <SidebarContent
                    data-tour="cashier-sidebar"
                    className="sidebar-scroll gap-1 py-2"
                >
                    {groupedNav.map((section) => (
                        <SidebarGroup key={section.group} className="py-1">
                            <SidebarGroupLabel className="h-6 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground/75 uppercase">
                                {section.group}
                            </SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu className="gap-0.5">
                                    {section.items.map((item) => {
                                        const Icon = item.icon;
                                        const active = isItemActive(
                                            item.pathKey,
                                            item.href,
                                            item.exact,
                                        );

                                        return (
                                            <SidebarMenuItem key={item.href}>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={active}
                                                    tooltip={item.title}
                                                    className="h-8.5 gap-2.5 rounded-md text-[13px] data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary dark:data-[active=true]:bg-sidebar-accent dark:data-[active=true]:text-sidebar-accent-foreground"
                                                >
                                                    <Link href={item.href}>
                                                        <Icon className="size-4" />
                                                        <span>
                                                            {item.title}
                                                        </span>
                                                    </Link>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    ))}
                </SidebarContent>

                <SidebarFooter className="border-t border-sidebar-border/80 p-2.5">
                    <div className="mb-1.5 flex items-center gap-2.5 rounded-md px-2 py-1.5 group-data-[collapsible=icon]:hidden">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {userInitials}
                        </span>
                        <div className="grid min-w-0 flex-1 text-left leading-tight">
                            <span className="truncate text-xs font-medium text-sidebar-foreground">
                                {user?.name ?? 'Kasir'}
                            </span>
                            <span className="truncate text-[11px] text-muted-foreground">
                                {user?.email ?? resolvedOutletName}
                            </span>
                        </div>
                    </div>

                    <SidebarMenu className="gap-0.5">
                        {activeShift && onCloseShiftClick ? (
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    onClick={onCloseShiftClick}
                                    tooltip="Tutup Shift"
                                    className="h-8.5 gap-2.5 rounded-md text-[13px] text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
                                >
                                    <Power className="size-4" />
                                    <span>Tutup Shift</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ) : null}

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                tooltip="Kembali ke Akuntansi"
                                className="h-8.5 gap-2.5 rounded-md text-[13px]"
                            >
                                <Link href="/dashboard">
                                    <ArrowLeft className="size-4" />
                                    <span>Kembali ke Akuntansi</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                onClick={handleLogout}
                                tooltip="Keluar"
                                className="h-8.5 gap-2.5 rounded-md text-[13px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                                <LogOut className="size-4" />
                                <span>Keluar</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
                <SidebarRail />
            </Sidebar>

            <SidebarInset className="min-w-0 overflow-x-hidden">
                <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur">
                    <div className="flex min-w-0 items-center gap-2">
                        <SidebarTrigger className="-ml-1 shrink-0" />
                        <Separator
                            orientation="vertical"
                            className="mr-1 h-4 shrink-0"
                        />
                        <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
                            <span className="font-semibold text-foreground">
                                {SECTION_LABELS[activePath]}
                            </span>
                            <span className="hidden text-muted-foreground sm:inline">
                                ·
                            </span>
                            <span className="hidden truncate text-muted-foreground sm:inline">
                                {resolvedOutletName}
                            </span>
                            <Badge
                                variant="secondary"
                                className="hidden h-5 px-1.5 font-mono text-[10px] sm:inline-flex"
                            >
                                {resolvedOutletCode}
                            </Badge>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <div data-tour="cashier-shift-status">
                            {activeShift ? (
                                <span
                                    title={`Shift #${activeShift.shift_number} · ${activeShift.opened_at}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                                >
                                    <span className="size-1.5 rounded-full bg-emerald-500" />
                                    <span className="hidden sm:inline">
                                        Shift #{activeShift.shift_number} ·
                                    </span>
                                    <span>Shift Aktif</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                                    <span className="size-1.5 rounded-full bg-amber-500" />
                                    <span>Shift Belum Dibuka</span>
                                </span>
                            )}
                        </div>

                        {activeShift && onCloseShiftClick ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="hidden h-8 gap-1.5 text-xs md:inline-flex"
                                onClick={onCloseShiftClick}
                            >
                                <Power className="size-3.5" />
                                Tutup Shift
                            </Button>
                        ) : null}

                        <TourGuideMenu context="cashier" />

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={toggleFullscreen}
                            aria-label={
                                isFullscreen
                                    ? 'Keluar Layar Penuh'
                                    : 'Layar Penuh'
                            }
                            title={
                                isFullscreen
                                    ? 'Keluar Layar Penuh'
                                    : 'Layar Penuh'
                            }
                        >
                            {isFullscreen ? (
                                <Minimize2 className="size-4" />
                            ) : (
                                <Maximize2 className="size-4" />
                            )}
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                        >
                            {resolvedAppearance === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 gap-2"
                                >
                                    <UserIcon className="size-4" />
                                    <span className="hidden text-xs sm:inline">
                                        {user?.name ?? 'Kasir'}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel>
                                    {user?.email ?? resolvedOutletName}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/cashier/settings">
                                        Pengaturan Kasir
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/pos">Overview POS</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard">
                                        Kembali ke Akuntansi
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    className="text-destructive"
                                >
                                    Keluar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                <main
                    className={
                        activePath === 'cashier'
                            ? 'flex-1 overflow-x-hidden p-3'
                            : 'flex-1 p-4 md:p-6'
                    }
                >
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
