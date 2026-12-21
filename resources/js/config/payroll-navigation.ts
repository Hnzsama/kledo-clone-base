import type { LucideIcon } from 'lucide-react';
import {
    BarChart3,
    CalendarCheck2,
    ClipboardCheck,
    CreditCard,
    LayoutDashboard,
    LayoutGrid,
    Settings,
    Users,
    Wallet,
} from 'lucide-react';

export interface PayrollNavItem {
    title: string;
    group: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
}

export const payrollNavGroups = [
    'Utama',
    'SDM & Kehadiran',
    'Penggajian & Keuangan',
    'Sistem',
] as const;

export const payrollNavItems: PayrollNavItem[] = [
    {
        title: 'Beranda',
        group: 'Utama',
        href: '/payroll/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Karyawan',
        group: 'SDM & Kehadiran',
        href: '/payroll/employees',
        icon: Users,
    },
    {
        title: 'Presensi',
        group: 'SDM & Kehadiran',
        href: '/payroll/presence',
        icon: CalendarCheck2,
    },
    {
        title: 'Izin & Cuti',
        group: 'SDM & Kehadiran',
        href: '/payroll/leaves',
        icon: ClipboardCheck,
    },
    {
        title: 'Penggajian',
        group: 'Penggajian & Keuangan',
        href: '/payroll/runs',
        icon: Wallet,
    },
    {
        title: 'Kasbon & Reimburse',
        group: 'Penggajian & Keuangan',
        href: '/payroll/finance',
        icon: CreditCard,
    },
    {
        title: 'Laporan',
        group: 'Penggajian & Keuangan',
        href: '/payroll/reports',
        icon: BarChart3,
    },
    {
        title: 'Pengaturan',
        group: 'Sistem',
        href: '/payroll/settings',
        icon: Settings,
    },
    {
        title: 'Overview Payroll',
        group: 'Sistem',
        href: '/payroll',
        icon: LayoutGrid,
        exact: true,
    },
];

export const payrollQuickActions = [
    { title: 'Karyawan', href: '/payroll/employees' },
    { title: 'Payroll', href: '/payroll/runs' },
    { title: 'Kasbon', href: '/payroll/finance' },
];
