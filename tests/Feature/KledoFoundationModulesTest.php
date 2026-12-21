<?php

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\Company;
use App\Models\User;
use Database\Seeders\DefaultCoaSeeder;
use Database\Seeders\DefaultMasterDataSeeder;

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->company = Company::query()->create([
        'name' => 'PT Nusantara Niaga Sejahtera',
        'currency' => 'IDR',
        'is_active' => true,
    ]);
    $this->seed(DefaultCoaSeeder::class);
    $this->seed(DefaultMasterDataSeeder::class);
});

it('can view and update company settings and master data', function () {
    $this->actingAs($this->user)
        ->get('/company-settings')
        ->assertOk();

    $this->actingAs($this->user)
        ->put('/company-settings/company', [
            'name' => 'PT Nusantara Niaga Mandiri',
            'currency' => 'IDR',
        ])
        ->assertRedirect();

    expect($this->company->fresh()->name)->toBe('PT Nusantara Niaga Mandiri');

    $this->actingAs($this->user)
        ->post('/company-settings/taxes', ['name' => 'PPh 23', 'rate' => 2])
        ->assertRedirect();

    $this->assertDatabaseHas('taxes', ['name' => 'PPh 23', 'rate' => 2]);
});

it('can view, create, and export accounts and manual journals', function () {
    $this->actingAs($this->user)
        ->get('/accounts')
        ->assertOk();

    $this->actingAs($this->user)
        ->post('/accounts', [
            'name_id' => 'Bank BCA',
            'code' => '1-10009',
            'category' => AccountCategory::CashAndBank->value,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('accounts', ['code' => '1-10009', 'is_bank' => true]);

    $this->actingAs($this->user)
        ->get('/accounts/export')
        ->assertOk();

    $cash = Account::query()->where('code', '1-10001')->firstOrFail();
    $bca = Account::query()->where('code', '1-10009')->firstOrFail();

    $this->actingAs($this->user)
        ->post('/manual-journal', [
            'transaction_date' => '2026-12-04',
            'items' => [
                ['account_id' => $bca->id, 'debit' => 100000, 'credit' => 0],
                ['account_id' => $cash->id, 'debit' => 0, 'credit' => 100000],
            ],
        ])
        ->assertRedirect('/manual-journal');

    $this->assertDatabaseHas('manual_journals', ['total_debit' => 100000]);
});

it('can transfer funds between bank accounts and manage contacts', function () {
    $cash = Account::query()->where('code', '1-10001')->firstOrFail();
    $bank = Account::query()->where('code', '1-10002')->firstOrFail();

    $this->actingAs($this->user)
        ->get('/banks')
        ->assertOk();

    $this->actingAs($this->user)
        ->post('/banks/transfer', [
            'from_account_id' => $cash->id,
            'to_account_id' => $bank->id,
            'transfer_date' => '2026-12-04',
            'amount' => 250000,
            'memo' => 'Setor tunai',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('manual_journals', ['reference' => 'Setor tunai']);

    $this->actingAs($this->user)
        ->post('/contacts', [
            'type' => 'pelanggan',
            'name' => 'PT Pelanggan Jaya',
            'email' => 'pelanggan@example.com',
            'is_taxable' => true,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('contacts', ['name' => 'PT Pelanggan Jaya']);

    $this->actingAs($this->user)
        ->get('/contacts?type=pelanggan')
        ->assertOk();
});
