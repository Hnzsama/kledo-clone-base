<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('populates non-empty rows and columns for all 22 report menus', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);

    $user = User::query()->firstOrFail();
    $this->actingAs($user);

    $slugs = [
        'neraca',
        'laba-rugi',
        'arus-kas',
        'perubahan-modal',
        'jurnal',
        'buku-besar',
        'neraca-saldo',
        'penjualan-per-pelanggan',
        'penjualan-per-produk',
        'umur-piutang',
        'pembelian-per-vendor',
        'umur-hutang',
        'biaya-per-kategori',
        'pajak-penjualan',
        'ringkasan-inventori',
        'pergerakan-stok',
        'daftar-aset-tetap',
        'penyusutan-aset',
        'realisasi-anggaran',
        'rekap-pos',
        'ringkasan-eksekutif',
        'aktivitas-log',
    ];

    $this->get('/reports')->assertOk();

    foreach ($slugs as $slug) {
        $this->get("/reports/{$slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('kledo/reports/show')
                ->where('slug', $slug)
                ->where('columns', fn ($cols) => count($cols) >= 2)
                ->where('rows', fn ($rows) => count($rows) >= 1)
                ->where('summary', fn ($summary) => count($summary) >= 2));
    }
});
