<?php

use App\Enums\AccountCategory;
use App\Models\Account;
use App\Models\AutoNumberFormat;
use App\Models\Company;
use App\Models\CompanyRole;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->company = Company::query()->firstOrFail();
    $this->actingAs($this->user);
});

it('loads complete settings page and exports json backup', function () {
    $this->get('/company-settings')->assertOk();

    $response = $this->get('/company-settings/backup');
    $response->assertOk();
    expect($response->headers->get('content-disposition'))->toContain('kledo-backup-');
});

it('saves layout, template, business flow, and user settings into database with audit log', function () {
    $sections = [
        ['layout', 'invoice', ['paper_size' => 'letter', 'show_sku' => true, 'show_discount' => true]],
        ['layout', 'report', ['font_family' => 'Arial', 'margin_top' => 15]],
        ['layout', 'barcode', ['paper_size' => '48mm x 33mm', 'columns' => 3]],
        ['layout', 'email_templates', ['sender_email' => 'billing@nusantaraniaga.co.id']],
        ['layout', 'whatsapp_templates', ['body' => 'Halo [NamaCustomer]']],
        ['layout', 'due_reminders', ['days_before' => 3, 'email_customer' => true]],
        ['layout', 'customer_birthday', ['email_enabled' => true]],
        ['business_flow', 'general', ['enable_quotes' => true]],
        ['business_flow', 'lock_date', ['lock_date_enabled' => true, 'lock_until_date' => '2026-01-31']],
    ];

    foreach ($sections as [$group, $key, $value]) {
        $this->put("/company-settings/section/{$group}/{$key}", ['value' => $value])
            ->assertRedirect();

        $this->assertDatabaseHas('settings', [
            'company_id' => $this->company->id,
            'group' => $group,
            'key' => $key,
        ]);
    }

    $this->assertDatabaseHas('audit_logs', [
        'company_id' => $this->company->id,
        'entity_type' => 'setting',
        'action' => 'update',
    ]);
});

it('updates auto number formats and manages all master data and user role cruds', function () {
    $format = AutoNumberFormat::query()->where('company_id', $this->company->id)->firstOrFail();
    $this->put('/company-settings/auto-numbers', [
        'formats' => [
            [
                'id' => $format->id,
                'prefix' => 'INV-CUSTOM/',
                'padding' => 6,
                'next_number' => 10,
                'reset_cycle' => 'yearly',
            ],
        ],
    ])->assertRedirect();

    $this->assertDatabaseHas('auto_number_formats', [
        'id' => $format->id,
        'prefix' => 'INV-CUSTOM/',
        'padding' => 6,
    ]);

    $expenseAccount = Account::query()->where('category', AccountCategory::Expense)->firstOrFail();

    $this->post('/company-settings/shipping-companies', ['name' => 'JNE Express', 'code' => 'JNE'])->assertRedirect();
    $this->post('/company-settings/fees', ['name' => 'Biaya Admin', 'account_id' => $expenseAccount->id, 'mode' => 'rp', 'value' => 5000])->assertRedirect();
    $this->post('/company-settings/withholdings', ['name' => 'PPh 23', 'account_id' => $expenseAccount->id, 'mode' => 'percent', 'rate' => 2])->assertRedirect();
    $this->post('/company-settings/variants', ['name' => 'Ukuran', 'options' => ['S', 'M', 'L']])->assertRedirect();
    $this->post('/company-settings/modifiers', ['name' => 'Extra Packing', 'price' => 2500])->assertRedirect();
    $this->post('/company-settings/currencies', ['code' => 'USD', 'name' => 'US Dollar', 'symbol' => '$', 'exchange_rate' => 15800])->assertRedirect();
    $this->post('/company-settings/commissions', ['name' => 'Komisi Reguler', 'rate_percent' => 5, 'applies_to' => 'all'])->assertRedirect();
    $this->post('/company-settings/custom-fields', ['entity_type' => 'sales_invoice', 'label' => 'No PO Client', 'field_type' => 'text'])->assertRedirect();
    $this->post('/company-settings/roles', ['name' => 'Kasir Cabang', 'transaction_age_limit_days' => 14])->assertRedirect();

    $role = CompanyRole::query()->where('company_id', $this->company->id)->where('name', 'Kasir Cabang')->firstOrFail();
    $this->post('/company-settings/users', ['name' => 'Budi Staff', 'email' => 'budi@example.com', 'company_role_id' => $role->id])->assertRedirect();

    $this->assertDatabaseHas('shipping_companies', ['company_id' => $this->company->id, 'name' => 'JNE Express']);
    $this->assertDatabaseHas('transaction_fees', ['company_id' => $this->company->id, 'name' => 'Biaya Admin']);
    $this->assertDatabaseHas('withholdings', ['company_id' => $this->company->id, 'name' => 'PPh 23']);
    $this->assertDatabaseHas('product_variants', ['company_id' => $this->company->id, 'name' => 'Ukuran']);
    $this->assertDatabaseHas('product_modifiers', ['company_id' => $this->company->id, 'name' => 'Extra Packing']);
    $this->assertDatabaseHas('currencies', ['company_id' => $this->company->id, 'code' => 'USD']);
    $this->assertDatabaseHas('sales_commissions', ['company_id' => $this->company->id, 'name' => 'Komisi Reguler']);
    $this->assertDatabaseHas('custom_fields', ['company_id' => $this->company->id, 'label' => 'No PO Client']);
    $this->assertDatabaseHas('company_users', ['company_id' => $this->company->id, 'email' => 'budi@example.com']);
});
