import type { LucideIcon } from 'lucide-react';
import {
    BarChart3,
    Building2,
    Contact,
    CreditCard,
    HelpCircle,
    Home,
    Layers,
    Package,
    Receipt,
    Settings,
    ShoppingBag,
    ShoppingCart,
    Store,
    Truck,
    Users,
    WalletCards,
    Warehouse,
} from 'lucide-react';

export interface KledoNavChild {
    title: string;
    href: string;
    disabled?: boolean;
    badge?: string;
}

export interface KledoNavItem {
    title: string;
    group: string;
    href?: string;
    icon: LucideIcon;
    children?: KledoNavChild[];
}

export const kledoNavGroups = [
    'Utama',
    'Transaksi',
    'Operasional & Keuangan',
    'Laporan & Kanal',
    'Sistem',
] as const;

export const kledoNavItems: KledoNavItem[] = [
    {
        title: 'Beranda',
        group: 'Utama',
        href: '/dashboard',
        icon: Home,
    },
    {
        title: 'Penjualan',
        group: 'Transaksi',
        icon: ShoppingBag,
        children: [
            { title: 'Overview', href: '/sales/overview' },
            { title: 'Tagihan', href: '/sales/invoices' },
            { title: 'Pengiriman', href: '/sales/deliveries' },
            { title: 'Pemesanan', href: '/sales/orders' },
            { title: 'Penawaran', href: '/sales/quotes' },
        ],
    },
    {
        title: 'Pembelian',
        group: 'Transaksi',
        icon: ShoppingCart,
        children: [
            { title: 'Overview', href: '/purchases/overview' },
            { title: 'Tagihan Pembelian', href: '/purchases/invoices' },
            { title: 'Pengiriman Pembelian', href: '/purchases/deliveries' },
            { title: 'Pesanan Pembelian', href: '/purchases/orders' },
            { title: 'Penawaran Pembelian', href: '/purchases/quotes' },
        ],
    },
    {
        title: 'Biaya',
        group: 'Transaksi',
        href: '/expenses',
        icon: Receipt,
    },
    {
        title: 'Produk',
        group: 'Operasional & Keuangan',
        href: '/products',
        icon: Package,
    },
    {
        title: 'Inventori',
        group: 'Operasional & Keuangan',
        href: '/warehouses',
        icon: Warehouse,
    },
    {
        title: 'Kas & Bank',
        group: 'Operasional & Keuangan',
        href: '/banks',
        icon: CreditCard,
    },
    {
        title: 'Akun',
        group: 'Operasional & Keuangan',
        href: '/accounts',
        icon: Layers,
    },
    {
        title: 'Aset Tetap',
        group: 'Operasional & Keuangan',
        href: '/fixed-assets',
        icon: Building2,
    },
    {
        title: 'Kontak',
        group: 'Operasional & Keuangan',
        href: '/contacts',
        icon: Contact,
    },
    {
        title: 'Laporan',
        group: 'Laporan & Kanal',
        href: '/reports',
        icon: BarChart3,
    },
    {
        title: 'POS',
        group: 'Laporan & Kanal',
        icon: Store,
        children: [
            { title: 'Download', href: '/pos' },
            { title: 'Web Kasir', href: '/cashier' },
            { title: 'Produk Favorit', href: '/pos/product-favorites' },
            { title: 'Outlet', href: '/pos/outlets' },
            { title: 'Pengaturan', href: '/pos/settings' },
        ],
    },
    {
        title: 'Distribusi',
        group: 'Laporan & Kanal',
        icon: Truck,
        children: [
            { title: 'Zap', href: '/zap' },
            { title: 'Rekap Tagihan', href: '/zap/recap-invoices' },
            { title: 'Rekap Pengiriman', href: '/zap/recap-deliveries' },
            { title: 'Armada', href: '/zap/fleets' },
            { title: 'Rute', href: '/zap/routes' },
            { title: 'Canvassing', href: '/zap/canvassing' },
            { title: 'Pengaturan', href: '/zap/settings' },
        ],
    },
    {
        title: 'Membership',
        group: 'Laporan & Kanal',
        icon: Users,
        children: [
            { title: 'Member', href: '/membership/member' },
            { title: 'Benefit', href: '/membership/benefit' },
            { title: 'Transaksi', href: '/membership/transactions' },
            { title: 'Check In', href: '/membership/checkin' },
            { title: 'Pengaturan', href: '/membership/settings' },
        ],
    },
    {
        title: 'Payroll',
        group: 'Laporan & Kanal',
        icon: WalletCards,
        children: [
            { title: 'Overview Payroll', href: '/payroll' },
            { title: 'Dashboard HR & Payroll', href: '/payroll/dashboard' },
            { title: 'Karyawan', href: '/payroll/employees' },
            { title: 'Presensi & Cuti', href: '/payroll/presence' },
            { title: 'Penggajian', href: '/payroll/runs' },
            { title: 'Kasbon & Reimburse', href: '/payroll/finance' },
            { title: 'Pengaturan & COA', href: '/payroll/settings' },
        ],
    },
    {
        title: 'Pengaturan',
        group: 'Sistem',
        href: '/company-settings',
        icon: Settings,
    },
    {
        title: 'FAQ',
        group: 'Sistem',
        href: '/faqs',
        icon: HelpCircle,
    },
];

export const kledoQuickCreates = [
    { title: 'Jual', href: '/sales/invoices/create' },
    { title: 'Beli', href: '/purchases/invoices/create' },
    { title: 'Biaya', href: '/expenses/create' },
];
