<?php

use App\Enums\CanvassingStatus;
use App\Models\Account;
use App\Models\Canvassing;
use App\Models\Company;
use App\Models\Contact;
use App\Models\DeliveryRoute;
use App\Models\Fleet;
use App\Models\Product;
use App\Models\RecapDelivery;
use App\Models\RecapInvoice;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\Setting;
use App\Models\User;
use App\Models\Warehouse;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\KledoDemoDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
    $this->seed(KledoDemoDataSeeder::class);
    $this->user = User::query()->where('email', 'test@example.com')->firstOrFail();
    $this->actingAs($this->user);
});

it('renders all distribution zap pages and create forms', function () {
    $this->get('/zap')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/index'));
    $this->get('/zap/recap-invoices')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/recap-invoices/index'));
    $this->get('/zap/recap-invoices/create')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/recap-invoices/create'));
    $this->get('/zap/recap-deliveries')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/recap-deliveries/index'));
    $this->get('/zap/recap-deliveries/create')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/recap-deliveries/create'));
    $this->get('/zap/fleets')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/fleets/index'));
    $this->get('/zap/fleets/create')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/fleets/create'));
    $this->get('/zap/routes')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/routes/index'));
    $this->get('/zap/routes/create')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/routes/create'));
    $this->get('/zap/canvassing')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/canvassing/index'));
    $this->get('/zap/canvassing/create')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/canvassing/create'));
    $this->get('/zap/settings')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/settings/index'));
    $this->get('/zap/settings/business-flow')->assertOk()->assertInertia(fn (Assert $page) => $page->component('kledo/zap/settings/business-flow'));
});

it('supports full CRUD, soft delete, bulk delete, and business flow settings for distribution modules', function () {
    $company = Company::query()->firstOrFail();
    $contact = Contact::query()->where('company_id', $company->id)->firstOrFail();
    $warehouse = Warehouse::query()->where('company_id', $company->id)->firstOrFail();
    $product = Product::query()->where('company_id', $company->id)->firstOrFail();
    $invoice = SalesInvoice::query()->where('company_id', $company->id)->firstOrFail();
    $delivery = SalesDelivery::query()->where('company_id', $company->id)->firstOrFail();
    $account = Account::query()->where('company_id', $company->id)->firstOrFail();

    // 1. Fleet CRUD + soft delete + bulk delete
    $this->post('/zap/fleets', [
        'name' => 'Isuzu Traga 03',
        'plate_number' => 'B 4411 KLD',
        'driver_mode' => 'manual',
        'driver_contact_id' => $contact->id,
        'length_cm' => 280,
        'width_cm' => 170,
        'height_cm' => 150,
        'weight_kg' => 1500,
        'fuel_consumption' => 11.2,
    ])->assertRedirect('/zap/fleets');

    $fleet = Fleet::query()->where('plate_number', 'B 4411 KLD')->firstOrFail();
    $this->put("/zap/fleets/{$fleet->id}", [
        'name' => 'Isuzu Traga 03 Updated',
        'plate_number' => 'B 4411 KLD',
        'status' => 'archived',
    ])->assertRedirect();
    expect($fleet->fresh()->status)->toBe('archived');

    $this->delete("/zap/fleets/{$fleet->id}")->assertRedirect();
    expect($fleet->fresh()->deleted_at)->not->toBeNull();

    // 2. Route CRUD + soft delete
    $this->post('/zap/routes', [
        'name' => 'Rute Bekasi Barat',
        'customer_contact_ids' => [$contact->id],
        'driver_mode' => 'all',
        'sales_mode' => 'all',
    ])->assertRedirect('/zap/routes');

    $route = DeliveryRoute::query()->where('name', 'Rute Bekasi Barat')->firstOrFail();
    $this->put("/zap/routes/{$route->id}", [
        'name' => 'Rute Bekasi Timur',
        'status' => 'inactive',
    ])->assertRedirect();
    expect($route->fresh()->name)->toBe('Rute Bekasi Timur');

    $this->delete("/zap/routes/{$route->id}")->assertRedirect();
    expect($route->fresh()->deleted_at)->not->toBeNull();

    // 3. Recap Invoice CRUD + soft delete
    $this->post('/zap/recap-invoices', [
        'number' => 'IR/00099',
        'recap_date' => now()->toDateString(),
        'collector_contact_id' => $contact->id,
        'invoice_ids' => [$invoice->id],
    ])->assertRedirect('/zap/recap-invoices');

    $recapInv = RecapInvoice::query()->where('number', 'IR/00099')->firstOrFail();
    expect((float) $recapInv->total)->toEqual((float) $invoice->total);
    $this->put("/zap/recap-invoices/{$recapInv->id}", [
        'status' => 'completed',
        'collector_contact_id' => $contact->id,
    ])->assertRedirect();
    expect($recapInv->fresh()->status)->toBe('completed');
    $this->delete("/zap/recap-invoices/{$recapInv->id}")->assertRedirect();
    expect($recapInv->fresh()->deleted_at)->not->toBeNull();

    // 4. Recap Delivery CRUD + bulk delete
    $this->post('/zap/recap-deliveries', [
        'number' => 'DR/00099',
        'recap_date' => now()->toDateString(),
        'start_warehouse_id' => $warehouse->id,
        'end_warehouse_id' => $warehouse->id,
        'driver_contact_id' => $contact->id,
        'delivery_ids' => [$delivery->id],
    ])->assertRedirect('/zap/recap-deliveries');

    $recapDel = RecapDelivery::query()->where('number', 'DR/00099')->firstOrFail();
    $this->post('/zap/recap-deliveries/bulk-delete', ['ids' => [$recapDel->id]])->assertRedirect();
    expect($recapDel->fresh()->deleted_at)->not->toBeNull();

    // 5. Canvassing CRUD + update + soft delete
    $this->post('/zap/canvassing', [
        'number' => 'CNV/00099',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addDays(2)->toDateString(),
        'canvas_warehouse_id' => $warehouse->id,
        'sales_person_id' => $this->user->id,
        'items' => [
            ['product_id' => $product->id, 'qty_taken' => 8],
        ],
    ])->assertRedirect('/zap/canvassing');

    $canvas = Canvassing::query()->where('number', 'CNV/00099')->firstOrFail();
    expect($canvas->items()->count())->toBe(1);
    $this->put("/zap/canvassing/{$canvas->id}", [
        'status' => CanvassingStatus::Completed->value,
        'total_sales' => 920000,
        'checkin_count' => 3,
    ])->assertRedirect();
    expect($canvas->fresh()->status)->toBe(CanvassingStatus::Completed);
    $this->delete("/zap/canvassing/{$canvas->id}")->assertRedirect();
    expect($canvas->fresh()->deleted_at)->not->toBeNull();

    // 6. Business flow settings update
    $this->put('/zap/settings/business-flow', [
        'allow_end_canvassing_with_unpaid_invoice' => true,
        'require_fuel_on_delivery_recap_confirm' => false,
        'driver_account_id' => $account->id,
        'return_refund_account_id' => $account->id,
    ])->assertRedirect();

    $setting = Setting::query()
        ->where('company_id', $company->id)
        ->where('group', 'zap')
        ->where('key', 'business_flow')
        ->firstOrFail();
    expect($setting->value['allow_end_canvassing_with_unpaid_invoice'])->toBeTrue();
    expect($setting->value['driver_account_id'])->toBe($account->id);
});
