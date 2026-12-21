<?php

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('loads dashboard, fixed assets, reports, and secondary pages', function () {
    $this->get('/dashboard')->assertOk();
    $this->get('/fixed-assets')->assertOk();
    $this->get('/fixed-assets/create')->assertOk();
    $this->get('/reports')->assertOk();
    $this->get('/reports/neraca')->assertOk();
    $this->get('/dist')->assertOk();
    $this->get('/zap')->assertOk();
    $this->get('/zap/recap-invoices')->assertOk();
    $this->get('/membership')->assertOk();
    $this->get('/pos')->assertOk();
    $this->get('/faq')->assertOk();
    $this->get('/faqs')->assertOk();
});

it('creates a fixed asset and runs monthly depreciation', function () {
    $assetAccount = Account::query()->where('category', AccountCategory::FixedAsset)->firstOrFail();
    $creditAccount = Account::query()->where('category', AccountCategory::CashAndBank)->firstOrFail();
    $accumDepAccount = Account::query()->where('category', AccountCategory::DepreciationAndAmortization)->firstOrFail();
    $depExpenseAccount = Account::query()->where('category', AccountCategory::Expense)->firstOrFail();

    $this->post('/fixed-assets', [
        'name' => 'Laptop Operasional',
        'purchase_date' => now()->toDateString(),
        'purchase_price' => 12000000,
        'asset_account_id' => $assetAccount->id,
        'credit_account_id' => $creditAccount->id,
        'no_depreciation' => false,
        'accum_dep_account_id' => $accumDepAccount->id,
        'dep_expense_account_id' => $depExpenseAccount->id,
        'useful_life_months' => 48,
        'residual_value' => 0,
        'status' => 'registered',
    ])->assertRedirect('/fixed-assets');

    $this->post('/fixed-assets/depreciation')->assertRedirect();

    $this->assertDatabaseHas('fixed_assets', [
        'name' => 'Laptop Operasional',
        'book_value' => 11750000.00,
    ]);
});
