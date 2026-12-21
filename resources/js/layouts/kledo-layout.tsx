import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    LogOut,
    Moon,
    Plus,
    Search,
    Sun,
    User as UserIcon,
    X,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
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
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import AppLogoIcon from '@/components/app-logo-icon';
import { TourGuideMenu } from '@/components/kledo/tour-guide-menu';
import { Toaster } from '@/components/ui/sonner';
import {
    kledoNavGroups,
    kledoNavItems,
    kledoQuickCreates,
} from '@/config/kledo-navigation';
import { useAppearance } from '@/hooks/use-appearance';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { usePendingTour } from '@/lib/tours/run-tour';
import { logout } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType, User } from '@/types';

interface KledoLayoutContextValue {
    isNested: boolean;
    setBreadcrumbs: (items: BreadcrumbItemType[]) => void;
}

const KledoLayoutContext = createContext<KledoLayoutContextValue>({
    isNested: false,
    setBreadcrumbs: () => {},
});

interface KledoLayoutProps extends PropsWithChildren {
    breadcrumbs?: BreadcrumbItemType[];
    companyName?: string;
}

function NestedBreadcrumbsSync({
    breadcrumbs,
}: {
    breadcrumbs: BreadcrumbItemType[];
}) {
    const { setBreadcrumbs } = useContext(KledoLayoutContext);

    useEffect(() => {
        setBreadcrumbs(breadcrumbs);
    }, [breadcrumbs, setBreadcrumbs]);

    return null;
}

export default function KledoLayout({
    children,
    breadcrumbs = [],
    companyName,
}: KledoLayoutProps) {
    const ctx = useContext(KledoLayoutContext);

    if (ctx.isNested) {
        return (
            <>
                <NestedBreadcrumbsSync breadcrumbs={breadcrumbs} />
                {children}
            </>
        );
    }

    return (
        <KledoLayoutShell
            initialBreadcrumbs={breadcrumbs}
            companyName={companyName}
        >
            {children}
        </KledoLayoutShell>
    );
}

function KledoLayoutShell({
    children,
    initialBreadcrumbs = [],
    companyName,
}: {
    children: React.ReactNode;
    initialBreadcrumbs?: BreadcrumbItemType[];
    companyName?: string;
}) {
    useFlashToast();
    usePendingTour();

    const page = usePage<{ auth?: { user?: User }; companyName?: string }>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const resolvedCompanyName =
        companyName ?? page.props.companyName ?? 'PT Nusantara Niaga Sejahtera';

    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [menuSearch, setMenuSearch] = useState('');
    const [breadcrumbs, setBreadcrumbs] =
        useState<BreadcrumbItemType[]>(initialBreadcrumbs);

    const filteredNav = useMemo(() => {
        const query = menuSearch.trim().toLowerCase();
        if (!query) {
            return kledoNavItems;
        }

        return kledoNavItems
            .map((item) => {
                if (item.title.toLowerCase().includes(query)) {
                    return item;
                }

                if (item.children) {
                    const matchedChildren = item.children.filter((child) =>
                        child.title.toLowerCase().includes(query),
                    );
                    if (matchedChildren.length > 0) {
                        return { ...item, children: matchedChildren };
                    }
                }

                return null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
    }, [menuSearch]);

    const userInitials = useMemo(() => {
        const name = user?.name?.trim() || 'Pengguna';
        const parts = name.split(/\s+/).filter(Boolean);
        if (parts.length === 1) {
            return parts[0].slice(0, 2).toUpperCase();
        }
        return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
    }, [user?.name]);

    const groupedNav = useMemo(() => {
        return kledoNavGroups
            .map((group) => ({
                group,
                items: filteredNav.filter((item) => item.group === group),
            }))
            .filter((entry) => entry.items.length > 0);
    }, [filteredNav]);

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
                        href="/dashboard"
                        title={resolvedCompanyName}
                        className="flex items-center gap-2.5 rounded-md px-0.5 py-0.5 transition-colors group-data-[collapsible=icon]:justify-center hover:bg-sidebar-accent/50"
                    >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                            <AppLogoIcon className="size-4.5" />
                        </span>
                        <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                            <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                                {resolvedCompanyName}
                            </span>
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                Test Accountant
                            </span>
                        </div>
                    </Link>
                    <div
                        data-tour="sidebar-search"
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
                    data-tour="sidebar-nav"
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

                                            if (!item.children) {
                                                const isActive =
                                                    item.href !== undefined &&
                                                    currentUrl.startsWith(
                                                        item.href,
                                                    );

                                                return (
                                                    <SidebarMenuItem
                                                        key={item.title}
                                                    >
                                                        <SidebarMenuButton
                                                            asChild
                                                            isActive={isActive}
                                                            tooltip={item.title}
                                                            className="h-8.5 gap-2.5 rounded-md text-[13px] data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary dark:data-[active=true]:bg-sidebar-accent dark:data-[active=true]:text-sidebar-accent-foreground"
                                                        >
                                                            <Link
                                                                href={
                                                                    item.href ??
                                                                    '/dashboard'
                                                                }
                                                            >
                                                                <Icon className="size-4" />
                                                                <span>
                                                                    {item.title}
                                                                </span>
                                                            </Link>
                                                        </SidebarMenuButton>
                                                    </SidebarMenuItem>
                                                );
                                            }

                                            const hasActiveChild =
                                                item.children.some((child) =>
                                                    currentUrl.startsWith(
                                                        child.href,
                                                    ),
                                                );

                                            return (
                                                <Collapsible
                                                    key={`${item.title}-${menuSearch.trim() ? 'search' : 'idle'}`}
                                                    asChild
                                                    defaultOpen={
                                                        hasActiveChild ||
                                                        menuSearch.trim()
                                                            .length > 0
                                                    }
                                                    className="group/collapsible"
                                                >
                                                    <SidebarMenuItem>
                                                        <CollapsibleTrigger
                                                            asChild
                                                        >
                                                            <SidebarMenuButton
                                                                tooltip={
                                                                    item.title
                                                                }
                                                                isActive={
                                                                    hasActiveChild
                                                                }
                                                                className="h-8.5 gap-2.5 rounded-md text-[13px] data-[active=true]:bg-primary/10 data-[active=true]:font-semibold data-[active=true]:text-primary dark:data-[active=true]:bg-sidebar-accent dark:data-[active=true]:text-sidebar-accent-foreground"
                                                            >
                                                                <Icon className="size-4" />
                                                                <span>
                                                                    {item.title}
                                                                </span>
                                                                <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                                            </SidebarMenuButton>
                                                        </CollapsibleTrigger>
                                                        <CollapsibleContent>
                                                            <SidebarMenuSub>
                                                                {item.children.map(
                                                                    (child) => (
                                                                        <SidebarMenuSubItem
                                                                            key={
                                                                                child.href
                                                                            }
                                                                        >
                                                                            <SidebarMenuSubButton
                                                                                asChild
                                                                                isActive={currentUrl.startsWith(
                                                                                    child.href,
                                                                                )}
                                                                                className="h-7.5 text-xs data-[active=true]:bg-primary/10 data-[active=true]:font-medium data-[active=true]:text-primary dark:data-[active=true]:bg-sidebar-accent dark:data-[active=true]:text-sidebar-accent-foreground"
                                                                            >
                                                                                <Link
                                                                                    href={
                                                                                        child.href
                                                                                    }
                                                                                >
                                                                                    <span>
                                                                                        {
                                                                                            child.title
                                                                                        }
                                                                                    </span>
                                                                                </Link>
                                                                            </SidebarMenuSubButton>
                                                                        </SidebarMenuSubItem>
                                                                    ),
                                                                )}
                                                            </SidebarMenuSub>
                                                        </CollapsibleContent>
                                                    </SidebarMenuItem>
                                                </Collapsible>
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
                    <SidebarMenu>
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
                                            key={crumb.title}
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
                            data-tour="header-quick-create"
                            className="hidden items-center gap-1.5 md:flex"
                        >
                            {kledoQuickCreates.map((action) => (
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

                        <TourGuideMenu context="kledo" />

                        <div
                            data-tour="header-utilities"
                            className="flex items-center gap-1"
                        >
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
                                <DropdownMenuContent
                                    align="end"
                                    className="w-48"
                                >
                                    <DropdownMenuLabel>
                                        {user?.email ?? resolvedCompanyName}
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/company-settings">
                                            Pengaturan
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="text-destructive"
                                    >
                                        Keluar
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-6">
                    <KledoLayoutContext.Provider
                        value={{ isNested: true, setBreadcrumbs }}
                    >
                        {children}
                    </KledoLayoutContext.Provider>
                </main>
                <Toaster position="top-right" />
            </SidebarInset>
        </SidebarProvider>
    );
}
