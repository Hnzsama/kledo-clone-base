import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const { name } = usePage<{ name?: string }>().props;

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ml-2 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold tracking-tight">
                    {name || 'Test Accountant'}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                    Akuntansi &amp; Bisnis
                </span>
            </div>
        </>
    );
}
