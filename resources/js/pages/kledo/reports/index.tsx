import { Head, Link } from '@inertiajs/react';
import { Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import KledoLayout from '@/layouts/kledo-layout';

interface ReportCategory {
    category: string;
    items: Array<{ slug: string; title: string; description: string }>;
}

const REPORT_CATEGORIES: ReportCategory[] = [
    {
        category: 'Finansial',
        items: [
            {
                slug: 'neraca',
                title: 'Neraca',
                description: 'Posisi aset, kewajiban, dan ekuitas perusahaan.',
            },
            {
                slug: 'laba-rugi',
                title: 'Laba Rugi',
                description:
                    'Ringkasan pendapatan, HPP, dan beban operasional.',
            },
            {
                slug: 'arus-kas',
                title: 'Arus Kas',
                description: 'Aliran kas masuk dan keluar perusahaan.',
            },
            {
                slug: 'perubahan-modal',
                title: 'Perubahan Modal',
                description: 'Pergerakan ekuitas pemilik dalam periode.',
            },
        ],
    },
    {
        category: 'Akuntansi',
        items: [
            {
                slug: 'jurnal',
                title: 'Jurnal',
                description: 'Semua entri jurnal transaksi.',
            },
            {
                slug: 'buku-besar',
                title: 'Buku Besar',
                description: 'Mutasi debit dan kredit per akun.',
            },
            {
                slug: 'neraca-saldo',
                title: 'Neraca Saldo',
                description: 'Saldo akhir seluruh akun CoA.',
            },
        ],
    },
    {
        category: 'Penjualan',
        items: [
            {
                slug: 'penjualan-per-pelanggan',
                title: 'Penjualan per Pelanggan',
                description: 'Rekap tagihan penjualan berdasarkan pelanggan.',
            },
            {
                slug: 'penjualan-per-produk',
                title: 'Penjualan per Produk',
                description: 'Performa penjualan tiap SKU.',
            },
            {
                slug: 'umur-piutang',
                title: 'Umur Piutang',
                description: 'Analisis piutang pelanggan jatuh tempo.',
            },
        ],
    },
    {
        category: 'Pembelian',
        items: [
            {
                slug: 'pembelian-per-vendor',
                title: 'Pembelian per Vendor',
                description: 'Rekap tagihan pembelian berdasarkan vendor.',
            },
            {
                slug: 'umur-hutang',
                title: 'Umur Hutang',
                description: 'Analisis hutang usaha jatuh tempo.',
            },
        ],
    },
    {
        category: 'Biaya',
        items: [
            {
                slug: 'biaya-per-kategori',
                title: 'Biaya per Kategori',
                description: 'Ringkasan pengeluaran operasional.',
            },
        ],
    },
    {
        category: 'Pajak',
        items: [
            {
                slug: 'pajak-penjualan',
                title: 'Pajak Penjualan & Pembelian',
                description: 'Ringkasan PPN masukan dan keluaran.',
            },
        ],
    },
    {
        category: 'Inventori',
        items: [
            {
                slug: 'ringkasan-inventori',
                title: 'Ringkasan Inventori',
                description: 'Stok dan nilai produk per gudang.',
            },
            {
                slug: 'pergerakan-stok',
                title: 'Pergerakan Stok',
                description: 'Riwayat masuk dan keluar stok.',
            },
        ],
    },
    {
        category: 'Aset Tetap',
        items: [
            {
                slug: 'daftar-aset-tetap',
                title: 'Daftar Aset Tetap',
                description: 'Nilai perolehan, akumulasi, dan nilai buku.',
            },
            {
                slug: 'penyusutan-aset',
                title: 'Penyusutan Aset',
                description: 'Jadwal depresiasi aset tetap.',
            },
        ],
    },
    {
        category: 'Anggaran',
        items: [
            {
                slug: 'realisasi-anggaran',
                title: 'Realisasi Anggaran',
                description: 'Perbandingan anggaran vs aktual.',
            },
        ],
    },
    {
        category: 'POS',
        items: [
            {
                slug: 'rekap-pos',
                title: 'Rekap Penjualan POS',
                description: 'Ringkasan transaksi kasir.',
            },
        ],
    },
    {
        category: 'Live Dashboard',
        items: [
            {
                slug: 'ringkasan-eksekutif',
                title: 'Ringkasan Eksekutif',
                description: 'Indikator kinerja keuangan utama.',
            },
        ],
    },
    {
        category: 'Lain-lain',
        items: [
            {
                slug: 'aktivitas-log',
                title: 'Log Aktivitas',
                description: 'Audit trail aktivitas pengguna.',
            },
        ],
    },
];

export default function ReportsIndex() {
    const [search, setSearch] = useState('');
    const [favorites, setFavorites] = useState<Record<string, boolean>>({});

    const toggleFavorite = (slug: string) => {
        setFavorites((prev) => ({ ...prev, [slug]: !prev[slug] }));
    };

    const filteredCategories = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return REPORT_CATEGORIES;
        }
        return REPORT_CATEGORIES.map((cat) => ({
            ...cat,
            items: cat.items.filter(
                (item) =>
                    item.title.toLowerCase().includes(q) ||
                    cat.category.toLowerCase().includes(q),
            ),
        })).filter((cat) => cat.items.length > 0);
    }, [search]);

    return (
        <KledoLayout breadcrumbs={[{ title: 'Laporan', href: '/reports' }]}>
            <Head title="Laporan" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Laporan
                    </h1>
                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari laporan..."
                            className="h-9 pl-8 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {filteredCategories.map((cat) => (
                        <div
                            key={cat.category}
                            className="rounded-xl border bg-card p-5"
                        >
                            <h2 className="text-base font-semibold">
                                {cat.category}
                            </h2>
                            <div className="mt-4 divide-y divide-border/50">
                                {cat.items.map((item) => (
                                    <div
                                        key={item.slug}
                                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                                    >
                                        <Link
                                            href={`/reports/${item.slug}`}
                                            className="group min-w-0 flex-1"
                                        >
                                            <p className="text-sm font-medium text-primary group-hover:underline">
                                                {item.title}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {item.description}
                                            </p>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleFavorite(item.slug)
                                            }
                                            className="text-muted-foreground hover:text-amber-400"
                                            title="Favoritkan laporan"
                                        >
                                            <Star
                                                className={`size-4 ${
                                                    favorites[item.slug]
                                                        ? 'fill-amber-400 text-amber-400'
                                                        : ''
                                                }`}
                                            />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </KledoLayout>
    );
}
