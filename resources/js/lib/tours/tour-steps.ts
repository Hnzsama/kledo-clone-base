import type { DriveStep } from 'driver.js';
import type { TourId, TourMenuItem } from './types';

export const TOUR_CATALOG: TourMenuItem[] = [
    {
        id: 'app-overview',
        title: 'Pengenalan Aplikasi Utama',
        description:
            'Pelajari navigasi sidebar, pencarian menu, buat transaksi cepat, tema, dan akun.',
        targetRoute: '/dashboard',
    },
    {
        id: 'dashboard',
        title: 'Panduan Beranda & Grafik',
        description:
            'Pahami ringkasan saldo kas/bank, arus kas, piutang, hutang, dan analitik.',
        targetRoute: '/dashboard',
    },
    {
        id: 'datatable',
        title: 'Panduan Tabel, Filter & Aksi Massal',
        description:
            'Kelola daftar transaksi, filter mendalam, pengaturan kolom, dan aksi massal.',
        targetRoute: '/sales/invoices',
    },
    {
        id: 'cashier',
        title: 'Panduan Web Kasir (POS)',
        description:
            'Kelola shift, pilih produk, atur keranjang, serta terima pembayaran tunai/non-tunai.',
        targetRoute: '/cashier',
    },
    {
        id: 'payroll',
        title: 'Panduan HR & Payroll',
        description:
            'Kelola karyawan, presensi, cuti, penggajian otomatis, dan sinkronisasi jurnal.',
        targetRoute: '/payroll/dashboard',
    },
];

const TOUR_STEPS: Record<TourId, DriveStep[]> = {
    'app-overview': [
        {
            popover: {
                title: 'Selamat Datang di Aplikasi Akuntansi & Bisnis',
                description:
                    'Panduan singkat ini akan mengenalkan navigasi utama dan pintasan agar pekerjaan operasional Anda lebih cepat.',
                align: 'center',
            },
        },
        {
            element: '[data-tour="sidebar-nav"]',
            popover: {
                title: 'Menu Modul Terstruktur',
                description:
                    'Semua modul mulai dari Penjualan, Pembelian, Inventori, Kas & Bank, Laporan, POS, hingga Payroll ada di sidebar ini.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="sidebar-search"]',
            popover: {
                title: 'Pencarian Menu Cepat',
                description:
                    'Ketik nama halaman apa saja di sini untuk langsung menyaring menu tanpa harus membuka satu per satu.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="header-quick-create"]',
            popover: {
                title: 'Tombol Buat Transaksi Cepat',
                description:
                    'Buat faktur penjualan (+ Jual), tagihan pembelian (+ Beli), atau catat biaya (+ Biaya) dari halaman mana pun.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="header-utilities"]',
            popover: {
                title: 'Pengaturan Tema & Akun',
                description:
                    'Ubah tampilan terang/gelap, akses pengaturan perusahaan, atau keluar dari sesi akun Anda di pojok kanan atas.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="header-tour"]',
            popover: {
                title: 'Menu Panduan Interaktif',
                description:
                    'Kapan pun butuh bantuan, klik tombol Panduan ini untuk memulai tur halaman aktif atau berpindah ke tur modul lain.',
                side: 'bottom',
                align: 'end',
            },
        },
    ],
    dashboard: [
        {
            popover: {
                title: 'Panduan Beranda & Ringkasan Keuangan',
                description:
                    'Beranda merangkum kondisi kas, arus kas, piutang, hutang, dan performa penjualan perusahaan secara real-time.',
                align: 'center',
            },
        },
        {
            element: '[data-tour="sidebar-nav"]',
            popover: {
                title: 'Navigasi Antar Modul',
                description:
                    'Gunakan sidebar untuk membuka detail transaksi Penjualan, Pembelian, Kas & Bank, serta Laporan Keuangan.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="header-quick-create"]',
            popover: {
                title: 'Input Transaksi Instan',
                description:
                    'Catat transaksi baru langsung dari header; perubahan akan otomatis memperbarui angka dan grafik di Beranda.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="dashboard-controls"]',
            popover: {
                title: 'Cari Widget & Cetak Beranda',
                description:
                    'Saring kartu ringkasan dengan kotak pencarian widget atau cetak ringkasan Beranda lewat tombol Print.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="dashboard-accounts"]',
            popover: {
                title: 'Saldo Kas, Bank & Arus Kas',
                description:
                    'Pantau perbandingan saldo sistem dengan saldo bank, ringkasan uang masuk/keluar, dan tagihan pelanggan.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="dashboard-analytics"]',
            popover: {
                title: 'Grafik Penjualan, Hutang & Laba Rugi',
                description:
                    'Lihat tren bulanan penjualan, piutang vs hutang, biaya operasional, serta posisi aset tetap Anda.',
                side: 'left',
                align: 'start',
            },
        },
    ],
    datatable: [
        {
            popover: {
                title: 'Panduan Tabel Data & Transaksi',
                description:
                    'Semua halaman daftar (Tagihan, Pesanan, Produk, Kontak, dan lainnya) memakai standar tabel interaktif yang seragam.',
                align: 'center',
            },
        },
        {
            element: '[data-tour="datatable-header"]',
            popover: {
                title: 'Header Halaman & Akses Laporan',
                description:
                    'Lihat ringkasan modul aktif serta pintasan menuju laporan terkait, import/ekspor data, dan cetak daftar.',
                side: 'bottom',
                align: 'start',
            },
        },
        {
            element: '[data-tour="datatable-create"]',
            popover: {
                title: 'Tambah Data Baru',
                description:
                    'Klik tombol utama ini untuk membuat entri baru. Pada beberapa modul tersedia juga dropdown opsi pembuatan lanjutan.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="datatable-toolbar"]',
            popover: {
                title: 'Filter Lengkap, Kolom & Pencarian',
                description:
                    'Gunakan tombol Filter untuk menyaring tanggal, kontak, gudang, atau lokasi; ikon checklist untuk memilih kolom; serta kotak Cari dan rentang tanggal.',
                side: 'bottom',
                align: 'start',
            },
        },
        {
            element: '[data-tour="datatable-table"]',
            popover: {
                title: 'Tabel Interaktif & Aksi Massal',
                description:
                    'Klik judul baris untuk melihat detail atau gunakan tombol edit/hapus di tiap baris. Centang beberapa baris untuk memunculkan aksi ubah/hapus massal.',
                side: 'top',
                align: 'center',
            },
        },
    ],
    cashier: [
        {
            popover: {
                title: 'Panduan Web Kasir (POS)',
                description:
                    'Terminal Web Kasir dirancang agar proses transaksi kasir, pemantauan shift, dan pembayaran berlangsung cepat.',
                align: 'center',
            },
        },
        {
            element: '[data-tour="cashier-shift-status"]',
            popover: {
                title: 'Status Shift & Outlet',
                description:
                    'Pastikan shift kasir sudah dibuka sebelum memulai transaksi. Saldo kas awal dan penutupan shift tercatat otomatis.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="cashier-products"]',
            popover: {
                title: 'Katalog Produk & Scan Barcode',
                description:
                    'Cari produk lewat nama/barcode, saring kategori atau favorit, ganti tampilan grid/list, lalu klik produk untuk menambah ke keranjang.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="cashier-cart"]',
            popover: {
                title: 'Keranjang & Tipe Pesanan',
                description:
                    'Atur tipe order (Table, Bungkus, Ojek Online, dll.), pilih pelanggan, tambah Custom Produk, dan sesuaikan qty dengan tombol - / +.',
                side: 'left',
                align: 'start',
            },
        },
        {
            element: '[data-tour="cashier-payment"]',
            popover: {
                title: 'Ringkasan, Diskon & Pembayaran',
                description:
                    'Masukkan kode voucher, pilih Lunas atau Kredit, bayar Tunai maupun Non Tunai (QRIS/EDC/Transfer), atau simpan pesanan sementara (Park).',
                side: 'left',
                align: 'end',
            },
        },
        {
            element: '[data-tour="cashier-sidebar"]',
            popover: {
                title: 'Menu Transaksi, Laporan & Akuntansi',
                description:
                    'Buka riwayat transaksi kasir, laporan shift, pengaturan kasir, atau kembali ke modul Akuntansi kapan saja lewat sidebar.',
                side: 'right',
                align: 'start',
            },
        },
    ],
    payroll: [
        {
            popover: {
                title: 'Panduan Modul HR & Payroll',
                description:
                    'Modul ini mengelola data karyawan, kehadiran, pengajuan cuti, perhitungan gaji otomatis (PPh 21 & BPJS), dan kasbon.',
                align: 'center',
            },
        },
        {
            element: '[data-tour="payroll-sidebar"]',
            popover: {
                title: 'Navigasi HR & Penggajian',
                description:
                    'Akses menu Karyawan, Presensi, Izin & Cuti, Penggajian, Kasbon & Reimburse, Laporan Payroll, serta Pengaturan COA.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="payroll-search"]',
            popover: {
                title: 'Cari Menu Payroll',
                description:
                    'Temukan sub-menu HR & Payroll secara cepat lewat kotak pencarian di atas sidebar.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="payroll-quick-actions"]',
            popover: {
                title: 'Pintasan Cepat HR',
                description:
                    'Langsung lompat ke pengelolaan Karyawan, proses Payroll bulanan, atau pencatatan Kasbon dari bar atas.',
                side: 'bottom',
                align: 'end',
            },
        },
        {
            element: '[data-tour="payroll-dashboard-content"]',
            popover: {
                title: 'Ringkasan SDM & Beban Gaji',
                description:
                    'Pantau total karyawan aktif, total gaji periode berjalan, persetujuan presensi/cuti yang tertunda, serta sisa kasbon.',
                side: 'bottom',
                align: 'center',
            },
        },
        {
            element: '[data-tour="payroll-back-accounting"]',
            popover: {
                title: 'Terintegrasi dengan Akuntansi',
                description:
                    'Setiap payroll yang diposting otomatis membentuk Jurnal Umum. Klik tombol Akuntansi ini untuk kembali ke pembukuan utama.',
                side: 'bottom',
                align: 'end',
            },
        },
    ],
};

export function getTourSteps(tourId: TourId): DriveStep[] {
    return TOUR_STEPS[tourId] ?? [];
}
