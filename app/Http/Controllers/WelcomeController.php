<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class WelcomeController extends Controller
{
    public function index(): InertiaResponse
    {
        $appName = (string) config('app.name', 'Test Accountant');
        $canonicalUrl = url('/');
        $ogImageUrl = url('/images/og-cover.svg');

        $faqs = [
            [
                'question' => 'Apakah semua transaksi Penjualan, Pembelian, dan POS otomatis menjadi Jurnal Umum?',
                'answer' => 'Ya. Setiap faktur penjualan, tagihan pembelian, biaya operasional, pembayaran kas & bank, penyusutan aset tetap, transaksi Web Kasir POS, hingga posting payroll otomatis membentuk jurnal akuntansi yang seimbang.',
            ],
            [
                'question' => 'Bagaimana pengelolaan stok multi-gudang dan perhitungan HPP bekerja?',
                'answer' => 'Setiap produk mendukung pelacakan inventori per gudang, penyesuaian stok, transfer antar gudang, serta perhitungan HPP otomatis saat penjualan dan pengiriman barang terjadi.',
            ],
            [
                'question' => 'Apakah Web Kasir (POS) sudah mendukung sistem shift dan pembayaran non-tunai?',
                'answer' => 'Ya. Web Kasir dilengkapi kontrol buka dan tutup shift kasir dengan pencatatan saldo kas awal/aktual, dukungan pesanan tersimpan (parked orders), diskon, PPN, serta metode bayar Tunai, Transfer Bank, QRIS, EDC, dan Ojek Online.',
            ],
            [
                'question' => 'Apakah modul HR & Payroll sudah menghitung BPJS dan PPh 21 secara otomatis?',
                'answer' => 'Modul HR & Payroll mendukung data karyawan, rekap presensi, izin dan cuti, perhitungan komponen gaji bulanan lengkap dengan potongan BPJS Kesehatan, BPJS Ketenagakerjaan, PPh 21, kasbon, serta posting jurnal penggajian.',
            ],
            [
                'question' => 'Laporan keuangan apa saja yang tersedia untuk evaluasi bisnis?',
                'answer' => 'Tersedia lebih dari 40 laporan keuangan dan operasional siap pakai seperti Neraca, Laba Rugi, Arus Kas, Buku Besar, Umur Piutang & Hutang, Ringkasan Penjualan, Pembelian, hingga Valuasi Stok.',
            ],
        ];

        $title = "{$appName} — Software Akuntansi, Web Kasir POS & Payroll Terintegrasi";
        $description = 'Kelola pembukuan akuntansi otomatis, faktur PDF, stok multi-gudang, distribusi, Web Kasir POS, hingga HR & Payroll dalam satu platform bisnis modern.';

        $seo = [
            'lang' => 'id',
            'siteName' => $appName,
            'title' => $title,
            'description' => $description,
            'keywords' => 'software akuntansi, aplikasi pembukuan, web kasir pos, manajemen stok gudang, faktur penjualan pdf, payroll bpjs pph 21, laporan keuangan bisnis',
            'robots' => 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
            'canonical' => $canonicalUrl,
            'ogImage' => $ogImageUrl,
            'ogImageAlt' => "{$appName} - Platform Akuntansi, POS Kasir & Payroll Terintegrasi",
            'jsonLd' => [
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'Organization',
                        'name' => 'PT Nusantara Niaga Sejahtera',
                        'url' => $canonicalUrl,
                        'logo' => url('/favicon.svg'),
                    ],
                    [
                        '@type' => 'SoftwareApplication',
                        'name' => $appName,
                        'applicationCategory' => 'BusinessApplication',
                        'operatingSystem' => 'Web',
                        'inLanguage' => 'id-ID',
                        'url' => $canonicalUrl,
                        'description' => $description,
                        'featureList' => [
                            'Jurnal Umum & Pembukuan Otomatis',
                            'Faktur Penjualan, Pembelian & Cetak PDF',
                            'Manajemen Stok Multi-Gudang & Distribusi',
                            'Web Kasir (POS) dengan Shift & Pembayaran Non-Tunai',
                            'HR & Payroll BPJS dan PPh 21 Terintegrasi',
                            '40+ Laporan Keuangan & Operasional',
                        ],
                    ],
                    [
                        '@type' => 'FAQPage',
                        'mainEntity' => array_map(static fn (array $faq): array => [
                            '@type' => 'Question',
                            'name' => $faq['question'],
                            'acceptedAnswer' => [
                                '@type' => 'Answer',
                                'text' => $faq['answer'],
                            ],
                        ], $faqs),
                    ],
                ],
            ],
        ];

        return Inertia::render('welcome', [
            'seo' => $seo,
            'faqs' => $faqs,
        ])->withViewData([
            'seo' => $seo,
        ]);
    }

    public function sitemap(): Response
    {
        $url = htmlspecialchars(url('/'), ENT_XML1 | ENT_QUOTES, 'UTF-8');
        $lastmod = now()->toAtomString();

        $xml = <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{$url}</loc>
        <lastmod>{$lastmod}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
</urlset>
XML;

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
