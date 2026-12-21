import { router } from '@inertiajs/react';
import { type Driver, type DriveStep, driver } from 'driver.js';
import { useEffect } from 'react';
import { getTourSteps, TOUR_CATALOG } from './tour-steps';
import type { TourContext, TourId } from './types';

const COMPLETED_STORAGE_KEY = 'kledo_tours_completed';
const PENDING_STORAGE_KEY = 'kledo_pending_tour';

let activeDriver: Driver | null = null;

function isElementVisible(selector: string): boolean {
    if (typeof document === 'undefined') {
        return false;
    }

    const el = document.querySelector(selector);
    if (!el) {
        return false;
    }

    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
}

function filterVisibleSteps(steps: DriveStep[]): DriveStep[] {
    return steps.filter((step) => {
        if (!step.element) {
            return true;
        }
        if (typeof step.element === 'string') {
            return isElementVisible(step.element);
        }
        return true;
    });
}

export function getCompletedTours(): TourId[] {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed.filter((id): id is TourId => typeof id === 'string');
    } catch {
        return [];
    }
}

function markTourCompleted(tourId: TourId): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        const current = getCompletedTours();
        if (!current.includes(tourId)) {
            window.localStorage.setItem(
                COMPLETED_STORAGE_KEY,
                JSON.stringify([...current, tourId]),
            );
            window.dispatchEvent(new CustomEvent('kledo:tour-updated'));
        }
    } catch {
        // Ignore storage errors in restricted environments
    }
}

export function resetCompletedTours(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.removeItem(COMPLETED_STORAGE_KEY);
        window.dispatchEvent(new CustomEvent('kledo:tour-updated'));
    } catch {
        // Ignore storage errors
    }
}

export function destroyActiveTour(): void {
    if (activeDriver) {
        try {
            activeDriver.destroy();
        } catch {
            // Ignore cleanup error if DOM already changed
        }
        activeDriver = null;
    }
}

export function startTour(tourId: TourId): void {
    if (typeof window === 'undefined') {
        return;
    }

    destroyActiveTour();

    const steps = filterVisibleSteps(getTourSteps(tourId));
    if (steps.length === 0) {
        return;
    }

    activeDriver = driver({
        popoverClass: 'kledo-driver-popover',
        showProgress: true,
        allowClose: true,
        smoothScroll: true,
        animate: true,
        stagePadding: 6,
        stageRadius: 8,
        nextBtnText: 'Lanjut →',
        prevBtnText: '← Kembali',
        doneBtnText: 'Selesai',
        progressText: '{{current}} / {{total}}',
        steps,
        onDestroyed: () => {
            markTourCompleted(tourId);
            activeDriver = null;
        },
    });

    activeDriver.drive();
}

export function resolveContextualTourId(
    context: TourContext,
    currentUrl: string,
): TourId {
    if (context === 'cashier') {
        return 'cashier';
    }
    if (context === 'payroll') {
        return 'payroll';
    }
    if (currentUrl === '/dashboard' || currentUrl.startsWith('/dashboard?')) {
        return 'dashboard';
    }
    if (isElementVisible('[data-tour="datatable-table"]')) {
        return 'datatable';
    }
    return 'app-overview';
}

export function startContextualTour(
    context: TourContext,
    currentUrl: string,
): void {
    startTour(resolveContextualTourId(context, currentUrl));
}

function canRunInPlace(tourId: TourId, currentUrl: string): boolean {
    if (tourId === 'app-overview') {
        return isElementVisible('[data-tour="sidebar-nav"]');
    }
    if (tourId === 'dashboard') {
        return (
            currentUrl === '/dashboard' || currentUrl.startsWith('/dashboard?')
        );
    }
    if (tourId === 'datatable') {
        return isElementVisible('[data-tour="datatable-table"]');
    }
    if (tourId === 'cashier') {
        return currentUrl === '/cashier' || currentUrl.startsWith('/cashier?');
    }
    if (tourId === 'payroll') {
        return (
            currentUrl === '/payroll/dashboard' ||
            currentUrl.startsWith('/payroll/dashboard?')
        );
    }
    return false;
}

export function launchTourWithNavigation(
    tourId: TourId,
    currentUrl: string,
): void {
    if (canRunInPlace(tourId, currentUrl)) {
        startTour(tourId);
        return;
    }

    const entry = TOUR_CATALOG.find((item) => item.id === tourId);
    if (!entry?.targetRoute || typeof window === 'undefined') {
        startTour(tourId);
        return;
    }

    try {
        window.sessionStorage.setItem(PENDING_STORAGE_KEY, tourId);
    } catch {
        // Ignore storage failure
    }

    router.visit(entry.targetRoute);
}

export function usePendingTour(): void {
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        let timer: number | undefined;

        try {
            const pending = window.sessionStorage.getItem(
                PENDING_STORAGE_KEY,
            ) as TourId | null;

            if (pending) {
                window.sessionStorage.removeItem(PENDING_STORAGE_KEY);
                timer = window.setTimeout(() => {
                    startTour(pending);
                }, 350);
            }
        } catch {
            // Ignore storage failure
        }

        return () => {
            if (timer !== undefined) {
                window.clearTimeout(timer);
            }
            destroyActiveTour();
        };
    }, []);
}
