<?php

use App\Models\Account;
use App\Models\Canvassing;
use App\Models\Company;
use App\Models\CompanyRole;
use App\Models\CompanyUser;
use App\Models\Contact;
use App\Models\Currency;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\FixedAssetDepreciation;
use App\Models\Fleet;
use App\Models\HrAttendance;
use App\Models\HrCashAdvance;
use App\Models\HrEmployee;
use App\Models\HrLeave;
use App\Models\HrPayrollRun;
use App\Models\HrReimbursement;
use App\Models\JournalEntry;
use App\Models\ManualJournal;
use App\Models\MembershipMember;
use App\Models\PosCashMovement;
use App\Models\PosOjolChannel;
use App\Models\PosOrder;
use App\Models\PosOutlet;
use App\Models\PosProductFavorite;
use App\Models\PosSetting;
use App\Models\PosShift;
use App\Models\Product;
use App\Models\ProductModifier;
use App\Models\ProductVariant;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\SalesCommission;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\Setting;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;

it('seeds realistic demo data idempotently for cloned menus only and uses realistic company profile', function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);
    // Run a second time to assert strict idempotency
    $this->seed(KledoDemoDataSeeder::class);

    $legacyToken = 'man'.'min'.'mun';
    expect(Company::query()->whereRaw('LOWER(name) LIKE ?', ["%{$legacyToken}%"])->count())->toBe(0);

    $company = Company::query()->firstOrFail();
    expect($company->name)->toBe('PT Nusantara Niaga Sejahtera');

    expect(Contact::query()->where('company_id', $company->id)->count())->toBe(11);
    expect(Warehouse::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(Product::query()->where('company_id', $company->id)->count())->toBe(10);
    expect(WarehouseTransfer::query()->where('company_id', $company->id)->count())->toBe(1);

    expect(SalesQuote::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(SalesOrder::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(SalesDelivery::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(SalesInvoice::query()->where('company_id', $company->id)->count())->toBe(6);
    expect(SalesInvoicePayment::query()->count())->toBe(4);

    expect(PurchaseQuote::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PurchaseOrder::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PurchaseDelivery::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PurchaseInvoice::query()->where('company_id', $company->id)->count())->toBe(4);
    expect(PurchaseInvoicePayment::query()->count())->toBe(2);

    expect(Expense::query()->where('company_id', $company->id)->count())->toBe(5);
    expect(ManualJournal::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(JournalEntry::query()->where('company_id', $company->id)->count())->toBeGreaterThanOrEqual(24);

    expect(FixedAsset::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(FixedAssetDepreciation::query()->count())->toBe(3);

    expect(PosOutlet::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PosProductFavorite::query()->where('company_id', $company->id)->count())->toBe(5);
    expect(PosSetting::query()->where('company_id', $company->id)->count())->toBe(1);
    expect(PosOjolChannel::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(PosShift::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PosCashMovement::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(PosOrder::query()->where('company_id', $company->id)->count())->toBe(5);

    expect(CompanyRole::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(CompanyUser::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(ProductVariant::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(ProductModifier::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(Currency::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(SalesCommission::query()->where('company_id', $company->id)->count())->toBe(2);

    expect(Account::query()->where('company_id', $company->id)->where('code', '1-10002')->firstOrFail()->bank_balance)
        ->toEqual(248500000);

    // Seeded distribution modules
    expect(Fleet::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(Canvassing::query()->where('company_id', $company->id)->count())->toBe(2);

    // Seeded Payroll modules
    expect(HrEmployee::query()->where('company_id', $company->id)->count())->toBe(6);
    expect(HrAttendance::query()->where('company_id', $company->id)->count())->toBe(18);
    expect(HrLeave::query()->where('company_id', $company->id)->count())->toBe(5);
    expect(HrCashAdvance::query()->where('company_id', $company->id)->count())->toBe(3);
    expect(HrReimbursement::query()->where('company_id', $company->id)->count())->toBe(4);
    expect(HrPayrollRun::query()->where('company_id', $company->id)->count())->toBe(2);
    expect(Setting::query()->where('group', 'gaj'.'ihub')->count())->toBe(0);

    // Uncloned stub modules must remain unseeded
    expect(MembershipMember::query()->count())->toBe(0);

    $user = User::query()->where('email', 'test@example.com')->firstOrFail();

    $routes = [
        '/dashboard',
        '/sales/overview',
        '/sales/invoices',
        '/purchases/overview',
        '/purchases/invoices',
        '/expenses',
        '/products',
        '/warehouses',
        '/banks',
        '/accounts',
        '/fixed-assets',
        '/contacts',
        '/reports',
        '/zap',
        '/zap/recap-invoices',
        '/zap/recap-deliveries',
        '/zap/fleets',
        '/zap/routes',
        '/zap/canvassing',
        '/zap/settings',
        '/zap/settings/business-flow',
        '/pos',
        '/cashier',
        '/company-settings',
    ];

    foreach ($routes as $route) {
        $this->actingAs($user)
            ->get($route)
            ->assertOk();
    }
});
