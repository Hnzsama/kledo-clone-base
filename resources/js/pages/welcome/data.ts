import {
    BarChart3,
    BookOpenCheck,
    FileText,
    PackageCheck,
    ShoppingBag,
    Store,
    Users,
    Warehouse,
} from 'lucide-react';
import type {
    FeatureItem,
    HeroMetric,
    ModuleShowcase,
    WorkflowStep,
} from './types';

export const HERO_METRICS: HeroMetric[] = [
    { label: 'Laporan Siap Pakai', value: '40+' },
    { label: 'Posting Jurnal', value: 'Otomatis' },
    { label: 'POS & Multi-Gudang', value: 'Real-Time' },
    { label: 'Payroll BPJS & PPh 21', value: 'Terintegrasi' },
];

export const CORE_FEATURES: FeatureItem[] = [
    {
        title: 'Jurnal Otomatis & Akuntansi',
        description:
            'Setiap transaksi penjualan, pembelian, biaya, kas & bank otomatis memposting jurnal umum seimbang sesuai COA.',
        icon: BookOpenCheck,
    },
    {
        title: 'Faktur, Penawaran & Cetak PDF',
        description:
            'Kelola alur penawaran, pesanan, pengiriman, hingga faktur penjualan dan cetak PDF profesional dalam satu klik.',
        icon: FileText,
    },
    {
        title: 'Stok Multi-Gudang & HPP',
        description:
            'Pantau pergerakan persediaan per gudang, transfer stok antar cabang, dan kalkulasi HPP secara akurat.',
        icon: Warehouse,
    },
    {
        title: 'Web Kasir (POS) & Shift',
        description:
            'Terminal kasir responsif dengan kontrol buka/tutup shift, parked orders, barcode, serta pembayaran Tunai, QRIS, EDC, dan Transfer.',
        icon: Store,
    },
    {
        title: 'HR & Payroll BPJS + PPh 21',
        description:
            'Kelola data karyawan, presensi, cuti, kasbon, serta hitung gaji bulanan lengkap dengan BPJS dan PPh 21 TER.',
        icon: Users,
    },
    {
        title: '40+ Laporan Keuangan & Pajak',
        description:
            'Akses Neraca, Laba Rugi, Arus Kas, Buku Besar, Umur Piutang/Hutang, dan laporan operasional ekspor CSV.',
        icon: BarChart3,
    },
];

export const MODULE_SHOWCASES: ModuleShowcase[] = [
    {
        id: 'accounting',
        label: 'Akuntansi',
        title: 'Pembukuan & Laporan Keuangan Akurat',
        subtitle:
            'Pantau saldo Kas, Bank, Giro, Jurnal Umum, Aset Tetap, dan penyusutan bulanan tanpa entri ulang.',
        icon: BookOpenCheck,
        highlights: [
            'Daftar Akun (COA) terstruktur & saldo berjalan real-time',
            'Jurnal otomatis dari seluruh modul transaksi & kasir',
            'Penyusutan aset tetap dan pemetaan pajak/termin fleksibel',
            '40+ laporan keuangan lengkap siap ekspor CSV',
        ],
        metrics: [
            { label: 'Laporan Standar', value: '40+ Jenis' },
            { label: 'Keseimbangan Jurnal', value: 'Debit = Kredit' },
            { label: 'Audit Trail', value: 'Tercatat' },
        ],
    },
    {
        id: 'sales-purchase',
        label: 'Jual & Beli',
        title: 'Siklus Penjualan & Pembelian End-to-End',
        subtitle:
            'Hubungkan penawaran, pesanan, surat jalan, faktur, pelunasan parsial, hingga manajemen kontak pelanggan & vendor.',
        icon: ShoppingBag,
        highlights: [
            'Konversi penawaran ke pesanan dan faktur dengan satu alur',
            'Filter lanjutan (tanggal, sales person, gudang, termin, lokasi)',
            'Detail kontak lengkap dengan histori piutang dan hutang',
            'Generate dan unduh dokumen PDF faktur secara instan',
        ],
        metrics: [
            { label: 'Dokumen PDF', value: 'Siap Cetak' },
            { label: 'Pelacakan Piutang', value: 'Per Jatuh Tempo' },
            { label: 'Aksi Tabel', value: 'Edit/Hapus Massal' },
        ],
    },
    {
        id: 'pos',
        label: 'Web Kasir POS',
        title: 'Kasir Cepat untuk Outlet Ritel & F&B',
        subtitle:
            'Layout 3 kolom tanpa terpotong dengan keranjang interaktif, barcode scanner, parked orders, dan manajemen shift.',
        icon: Store,
        highlights: [
            'Kontrol buka & tutup shift kasir dengan selisih kas laci',
            'Dukungan tipe order Table, Bungkus, Delivery, hingga Ojek Online',
            'Metode bayar Tunai keypad, QRIS, EDC, Transfer Bank, dan Kredit',
            'Laporan transaksi & penjualan kasir per shift dan outlet',
        ],
        metrics: [
            { label: 'Tampilan Kasir', value: 'Grid & List' },
            { label: 'Metode Bayar', value: 'Tunai & Non-Tunai' },
            { label: 'Sinkron Stok', value: 'Real-Time' },
        ],
    },
    {
        id: 'inventory',
        label: 'Inventori',
        title: 'Kontrol Gudang, Stok & Distribusi',
        subtitle:
            'Cegah selisih stok antar gudang dan kelola proses kanvas serta pengiriman armada dengan rapi.',
        icon: PackageCheck,
        highlights: [
            'Kartu stok, penyesuaian stok masuk/keluar, dan transfer gudang',
            'Peringatan stok menipis langsung di katalog produk & kasir',
            'Modul distribusi canvassing dan rekap pengiriman',
            'Pelacakan SKU, satuan unit, dan kategori produk',
        ],
        metrics: [
            { label: 'Multi-Gudang', value: 'Tak Terbatas' },
            { label: 'Transfer Stok', value: 'Antar Cabang' },
            { label: 'Valuasi Stok', value: 'Real-Time' },
        ],
    },
    {
        id: 'payroll',
        label: 'HR & Payroll',
        title: 'Penggajian Karyawan Terhubung ke Akuntansi',
        subtitle:
            'Kelola SDM dan jalankan payroll bulanan lengkap dengan BPJS, PPh 21, kasbon, dan posting jurnal gaji otomatis.',
        icon: Users,
        highlights: [
            'Master data karyawan, kontrak, departemen, dan PTKP',
            'Rekap presensi, lembur, serta persetujuan izin dan cuti',
            'Kalkulasi otomatis gaji bersih, BPJS Kesehatan/TK, dan PPh 21',
            'Manajemen kasbon, reimburse, slip gaji, dan jurnal COA',
        ],
        metrics: [
            { label: 'Kalkulasi Pajak', value: 'PPh 21 TER' },
            { label: 'Jaminan Sosial', value: 'BPJS Kes & TK' },
            { label: 'Jurnal Gaji', value: 'Otomatis' },
        ],
    },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
    {
        step: '01',
        title: 'Atur Perusahaan, Akun & Master Data',
        description:
            'Siapkan daftar akun COA, kontak pelanggan/vendor, produk, serta gudang utama sebagai fondasi pembukuan.',
    },
    {
        step: '02',
        title: 'Jalankan Transaksi Harian & Web Kasir',
        description:
            'Catat penjualan, pembelian, biaya operasional, transaksi POS outlet, hingga presensi dan payroll karyawan.',
    },
    {
        step: '03',
        title: 'Pantau Dashboard & Laporan Keuangan',
        description:
            'Setiap transaksi langsung memperbarui posisi kas, piutang, stok gudang, dan 40+ laporan keuangan real-time.',
    },
];
