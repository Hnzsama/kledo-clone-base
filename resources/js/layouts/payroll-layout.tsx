import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    LogOut,
    Moon,
    Plus,
    Search,
    Sun,
    User as UserIcon,
    X,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useMemo, useState } from 'react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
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
import { TourGuideMenu } from '@/components/kledo/tour-guide-menu';
import {
    payrollNavGroups,
    payrollNavItems,
    payrollQuickActions,
} from '@/config/payroll-navigation';
import { useAppearance } from '@/hooks/use-appearance';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { usePendingTour } from '@/lib/tours/run-tour';
import { logout } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType, User } from '@/types';

interface PayrollLayoutProps extends PropsWithChildren {
    breadcrumbs?: BreadcrumbItemType[];
    companyName?: string;
}

export default function PayrollLayout({
    children,
    breadcrumbs = [],
    companyName,
}: PayrollLayoutProps) {
    useFlashToast();
    usePendingTour();

    const page = usePage<{ auth?: { user?: User }; companyName?: string }>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const resolvedCompanyName =
        companyName ?? page.props.companyName ?? 'PT Nusantara Niaga Sejahtera';

    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [menuSearch, setMenuSearch] = useState('');

    const filteredNav = useMemo(() => {
        const query = menuSearch.trim().toLowerCase();
        if (!query) {
            return payrollNavItems;
        }
        return payrollNavItems.filter(
            (item) =>
                item.title.toLowerCase().includes(query) ||
                item.group.toLowerCase().includes(query),
        );
    }, [menuSearch]);

    const groupedNav = useMemo(() => {
        return payrollNavGroups
            .map((group) => ({
                group,
                items: filteredNav.filter((item) => item.group === group),
            }))
            .filter((entry) => entry.items.length > 0);
    }, [filteredNav]);

    const userInitials = useMemo(() => {
        const name = user?.name?.trim() || 'Pengguna';
        const parts = name.split(/\s+/).filter(Boolean);
        if (parts.length === 1) {
            return parts[0].slice(0, 2).toUpperCase();
        }
        return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
    }, [user?.name]);

    const isItemActive = (href: string, exact?: boolean) => {
        if (exact) {
            return currentUrl === href || currentUrl.startsWith(`${href}?`);
        }
        return currentUrl.startsWith(href);
    };

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const handleLogout = () => {
        router.post(logout.url());
    };

    return (
        <SidebarProvider>
            <Sidebar collapsible="icon">
                <SidebarHeader className="border-b border-sidebar-border/80 px-3 py-3">
                    <Link
                        href="/payroll/dashboard"
                        title={resolvedCompanyName}
                        className="flex items-center gap-2.5 rounded-md px-0.5 py-0.5 transition-colors group-data-[collapsible=icon]:justify-center hover:bg-sidebar-accent/50"
                    >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
                            HR
                        </span>
                        <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                            <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                                {resolvedCompanyName}
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                HR &amp; Payroll
                            </span>
                        </div>
                    </Link>

                    <div
                        data-tour="payroll-search"
                        className="relative mt-2.5 group-data-[collapsible=icon]:hidden"
                    >
                        <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                        <Input
                            value={menuSearch}
                            onChange={(e) => setMenuSearch(e.target.value)}
                            placeholder="Cari menu..."
                            className="h-8 bg-background/60 pr-7 pl-8 text-xs shadow-none"
                        />
                        {menuSearch.length > 0 ? (
                            <button
                                type="button"
                                aria-label="Hapus pencarian menu"
                                onClick={() => setMenuSearch('')}
                                className="absolute top-2 right-2 rounded-sm text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </button>
                        ) : null}
                    </div>
                </SidebarHeader>

                <SidebarContent
                    data-tour="payroll-sidebar"
                    className="sidebar-scroll gap-1 py-2"
                >
                    {groupedNav.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                            Menu tidak ditemukan.
                        </div>
                    ) : (
                        groupedNav.map((section) => (
                            <SidebarGroup key={section.group} className="py-1">
                                <SidebarGroupLabel className="h-6 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground/75 uppercase">
                                    {section.group}
                                </SidebarGroupLabel>
                                <SidebarGroupContent>
                                    <SidebarMenu className="gap-0.5">
                                        {section.items.map((item) => {
                                            const Icon = item.icon;
                                            const active = isItemActive(
                                                item.href,
                                                item.exact,
                                            );

                                            return (
                                                <SidebarMenuItem
                                                    key={item.href}
                                                >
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
                        ))
                    )}
                </SidebarContent>

                <SidebarFooter className="border-t border-sidebar-border/80 p-2.5">
                    <div className="mb-1.5 flex items-center gap-2.5 rounded-md px-2 py-1.5 group-data-[collapsible=icon]:hidden">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {userInitials}
                        </span>
                        <div className="grid min-w-0 flex-1 text-left leading-tight">
                            <span className="truncate text-xs font-medium text-sidebar-foreground">
                                {user?.name ?? 'Pengguna'}
                            </span>
                            <span className="truncate text-[11px] text-muted-foreground">
                                {user?.email ?? resolvedCompanyName}
                            </span>
                        </div>
                    </div>
                    <SidebarMenu className="gap-0.5">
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

            <SidebarInset className="min-w-0">
                <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mr-1 h-4"
                        />
                        {breadcrumbs.length > 0 && (
                            <Breadcrumb>
                                <BreadcrumbList>
                                    {breadcrumbs.map((crumb, idx) => (
                                        <div
                                            key={`${crumb.title}-${idx}`}
                                            className="flex items-center gap-1.5"
                                        >
                                            {idx > 0 && <BreadcrumbSeparator />}
                                            <BreadcrumbItem>
                                                {idx ===
                                                breadcrumbs.length - 1 ? (
                                                    <BreadcrumbPage>
                                                        {crumb.title}
                                                    </BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink asChild>
                                                        <Link href={crumb.href}>
                                                            {crumb.title}
                                                        </Link>
                                                    </BreadcrumbLink>
                                                )}
                                            </BreadcrumbItem>
                                        </div>
                                    ))}
                                </BreadcrumbList>
                            </Breadcrumb>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <div
                            data-tour="payroll-quick-actions"
                            className="hidden items-center gap-1.5 md:flex"
                        >
                            {payrollQuickActions.map((action) => (
                                <Button
                                    key={action.href}
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="h-8 gap-1 text-xs"
                                >
                                    <Link href={action.href}>
                                        <Plus className="size-3.5" />
                                        {action.title}
                                    </Link>
                                </Button>
                            ))}
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            data-tour="payroll-back-accounting"
                            className="hidden h-8 gap-1.5 text-xs sm:inline-flex"
                        >
                            <Link href="/dashboard">
                                <ArrowLeft className="size-3.5" />
                                Akuntansi
                            </Link>
                        </Button>

                        <TourGuideMenu context="payroll" />

                        <Button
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
                                        {user?.name ?? 'Pengguna'}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel>
                                    {user?.email ?? resolvedCompanyName}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/payroll/settings">
                                        Pengaturan Payroll
                                    </Link>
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

                <main className="flex-1 p-4 md:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
