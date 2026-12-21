import type { LucideIcon } from 'lucide-react';
import {
    BarChart3,
    Building2,
    LayoutGrid,
    ReceiptText,
    Settings,
    Store,
} from 'lucide-react';

export type CashierPathKey =
    | 'cashier'
    | 'transactions'
    | 'reports'
    | 'settings';

export interface CashierNavItem {
    title: string;
    group: string;
    href: string;
    pathKey?: CashierPathKey;
    icon: LucideIcon;
    exact?: boolean;
}

export const cashierNavGroups = ['Operasional Kasir', 'Navigasi'] as const;

export const cashierNavItems: CashierNavItem[] = [
    {
        title: 'Kasir',
        group: 'Operasional Kasir',
        href: '/cashier',
        pathKey: 'cashier',
        icon: Store,
        exact: true,
    },
    {
        title: 'Transaksi',
        group: 'Operasional Kasir',
        href: '/cashier/transactions',
        pathKey: 'transactions',
        icon: ReceiptText,
    },
    {
        title: 'Laporan',
        group: 'Operasional Kasir',
        href: '/cashier/reports',
        pathKey: 'reports',
        icon: BarChart3,
    },
    {
        title: 'Pengaturan',
        group: 'Operasional Kasir',
        href: '/cashier/settings',
        pathKey: 'settings',
        icon: Settings,
    },
    {
        title: 'Outlet POS',
        group: 'Navigasi',
        href: '/pos/outlets',
        icon: Building2,
    },
    {
        title: 'Overview POS',
        group: 'Navigasi',
        href: '/pos',
        icon: LayoutGrid,
        exact: true,
    },
];
