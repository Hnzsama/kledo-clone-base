import { Link } from '@inertiajs/react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, login } from '@/routes';

export function WelcomeNavbar({
    siteName,
    isAuthenticated,
}: {
    siteName: string;
    isAuthenticated: boolean;
}) {
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <a
                    href="#top"
                    className="flex items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                        <AppLogoIcon className="size-5" />
                    </span>
                    <div className="leading-tight">
                        <span className="block text-sm font-bold tracking-tight text-foreground">
                            {siteName}
                        </span>
                        <span className="block text-[11px] font-medium text-muted-foreground">
                            Akuntansi, POS &amp; Payroll
                        </span>
                    </div>
                </a>

                <nav
                    aria-label="Navigasi utama"
                    className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
                >
                    <a
                        href="#fitur"
                        className="transition-colors hover:text-foreground"
                    >
                        Fitur
                    </a>
                    <a
                        href="#modul"
                        className="transition-colors hover:text-foreground"
                    >
                        Modul
                    </a>
                    <a
                        href="#alur"
                        className="transition-colors hover:text-foreground"
                    >
                        Alur Kerja
                    </a>
                    <a
                        href="#faq"
                        className="transition-colors hover:text-foreground"
                    >
                        FAQ
                    </a>
                </nav>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        onClick={toggleTheme}
                        aria-label="Ganti tema tampilan"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </Button>

                    {isAuthenticated ? (
                        <Button asChild size="sm" className="gap-1.5">
                            <Link href={dashboard()}>
                                Buka Dashboard
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    ) : (
                        <Button asChild size="sm" className="gap-1.5">
                            <Link href={login()}>
                                Masuk
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
