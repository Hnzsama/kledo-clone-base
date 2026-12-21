<?php

use App\Http\Controllers\Kledo\AccountController;
use App\Http\Controllers\Kledo\BankAccountController;
use App\Http\Controllers\Kledo\ContactController;
use App\Http\Controllers\Kledo\DetailController;
use App\Http\Controllers\Kledo\ExpenseController;
use App\Http\Controllers\Kledo\FixedAssetController;
use App\Http\Controllers\Kledo\KledoSettingController;
use App\Http\Controllers\Kledo\ManualJournalController;
use App\Http\Controllers\Kledo\Payroll\AttendanceController;
use App\Http\Controllers\Kledo\Payroll\EmployeeController;
use App\Http\Controllers\Kledo\Payroll\LeaveController;
use App\Http\Controllers\Kledo\Payroll\PayrollFinanceController;
use App\Http\Controllers\Kledo\Payroll\PayrollOverviewController;
use App\Http\Controllers\Kledo\Payroll\PayrollReportController;
use App\Http\Controllers\Kledo\Payroll\PayrollRunController;
use App\Http\Controllers\Kledo\Payroll\PayrollSettingController;
use App\Http\Controllers\Kledo\PosController;
use App\Http\Controllers\Kledo\ProductController;
use App\Http\Controllers\Kledo\Purchases\PurchaseDeliveryController;
use App\Http\Controllers\Kledo\Purchases\PurchaseInvoiceController;
use App\Http\Controllers\Kledo\Purchases\PurchaseOrderController;
use App\Http\Controllers\Kledo\Purchases\PurchaseOverviewController;
use App\Http\Controllers\Kledo\Purchases\PurchaseQuoteController;
use App\Http\Controllers\Kledo\ReportController;
use App\Http\Controllers\Kledo\Sales\SalesDeliveryController;
use App\Http\Controllers\Kledo\Sales\SalesInvoiceController;
use App\Http\Controllers\Kledo\Sales\SalesOrderController;
use App\Http\Controllers\Kledo\Sales\SalesOverviewController;
use App\Http\Controllers\Kledo\Sales\SalesQuoteController;
use App\Http\Controllers\Kledo\WarehouseController;
use App\Http\Controllers\Kledo\ZapController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('company-settings')->name('kledo.settings.')->group(function () {
        Route::get('/', [KledoSettingController::class, 'index'])->name('index');
        Route::put('/company', [KledoSettingController::class, 'updateCompany'])->name('company.update');
        Route::put('/section/{group}/{key}', [KledoSettingController::class, 'updateSetting'])->name('section.update');
        Route::put('/auto-numbers', [KledoSettingController::class, 'updateAutoNumbers'])->name('auto-numbers.update');
        Route::get('/backup', [KledoSettingController::class, 'backupDatabase'])->name('backup');

        Route::post('/taxes', [KledoSettingController::class, 'storeTax'])->name('taxes.store');
        Route::delete('/taxes/{tax}', [KledoSettingController::class, 'destroyTax'])->name('taxes.destroy');
        Route::post('/terms', [KledoSettingController::class, 'storeTerm'])->name('terms.store');
        Route::delete('/terms/{paymentTerm}', [KledoSettingController::class, 'destroyTerm'])->name('terms.destroy');
        Route::post('/units', [KledoSettingController::class, 'storeUnit'])->name('units.store');
        Route::delete('/units/{unit}', [KledoSettingController::class, 'destroyUnit'])->name('units.destroy');
        Route::post('/tags', [KledoSettingController::class, 'storeTag'])->name('tags.store');
        Route::delete('/tags/{tag}', [KledoSettingController::class, 'destroyTag'])->name('tags.destroy');

        Route::post('/shipping-companies', [KledoSettingController::class, 'storeShippingCompany'])->name('shipping-companies.store');
        Route::delete('/shipping-companies/{shippingCompany}', [KledoSettingController::class, 'destroyShippingCompany'])->name('shipping-companies.destroy');
        Route::post('/fees', [KledoSettingController::class, 'storeFee'])->name('fees.store');
        Route::delete('/fees/{transactionFee}', [KledoSettingController::class, 'destroyFee'])->name('fees.destroy');
        Route::post('/withholdings', [KledoSettingController::class, 'storeWithholding'])->name('withholdings.store');
        Route::delete('/withholdings/{withholding}', [KledoSettingController::class, 'destroyWithholding'])->name('withholdings.destroy');
        Route::post('/variants', [KledoSettingController::class, 'storeVariant'])->name('variants.store');
        Route::delete('/variants/{productVariant}', [KledoSettingController::class, 'destroyVariant'])->name('variants.destroy');
        Route::post('/modifiers', [KledoSettingController::class, 'storeModifier'])->name('modifiers.store');
        Route::delete('/modifiers/{productModifier}', [KledoSettingController::class, 'destroyModifier'])->name('modifiers.destroy');
        Route::post('/currencies', [KledoSettingController::class, 'storeCurrency'])->name('currencies.store');
        Route::delete('/currencies/{currency}', [KledoSettingController::class, 'destroyCurrency'])->name('currencies.destroy');
        Route::post('/commissions', [KledoSettingController::class, 'storeCommission'])->name('commissions.store');
        Route::delete('/commissions/{salesCommission}', [KledoSettingController::class, 'destroyCommission'])->name('commissions.destroy');
        Route::post('/custom-fields', [KledoSettingController::class, 'storeCustomField'])->name('custom-fields.store');
        Route::delete('/custom-fields/{customField}', [KledoSettingController::class, 'destroyCustomField'])->name('custom-fields.destroy');

        Route::post('/roles', [KledoSettingController::class, 'storeRole'])->name('roles.store');
        Route::put('/roles/{companyRole}', [KledoSettingController::class, 'updateRole'])->name('roles.update');
        Route::delete('/roles/{companyRole}', [KledoSettingController::class, 'destroyRole'])->name('roles.destroy');
        Route::post('/users', [KledoSettingController::class, 'storeUser'])->name('users.store');
        Route::delete('/users/{companyUser}', [KledoSettingController::class, 'destroyUser'])->name('users.destroy');
    });

    Route::prefix('accounts')->name('kledo.accounts.')->group(function () {
        Route::get('/', [AccountController::class, 'index'])->name('index');
        Route::post('/', [AccountController::class, 'store'])->name('store');
        Route::get('/export', [AccountController::class, 'export'])->name('export');
        Route::post('/bulk-update', [AccountController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('/bulk-delete', [AccountController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::get('/{account}', [DetailController::class, 'account'])->name('show');
        Route::put('/{account}', [AccountController::class, 'update'])->name('update');
        Route::delete('/{account}', [AccountController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('manual-journal')->name('kledo.manual-journals.')->group(function () {
        Route::get('/', [ManualJournalController::class, 'index'])->name('index');
        Route::get('/create', [ManualJournalController::class, 'create'])->name('create');
        Route::post('/', [ManualJournalController::class, 'store'])->name('store');
        Route::post('/bulk-delete', [ManualJournalController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::put('/{manualJournal}', [ManualJournalController::class, 'update'])->name('update');
        Route::delete('/{manualJournal}', [ManualJournalController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('banks')->name('kledo.banks.')->group(function () {
        Route::get('/', [BankAccountController::class, 'index'])->name('index');
        Route::post('/transfer', [BankAccountController::class, 'transfer'])->name('transfer');
        Route::get('/{account}', [DetailController::class, 'bank'])->name('show');
    });

    Route::prefix('contacts')->name('kledo.contacts.')->group(function () {
        Route::get('/', [ContactController::class, 'index'])->name('index');
        Route::post('/', [ContactController::class, 'store'])->name('store');
        Route::get('/export', [ContactController::class, 'export'])->name('export');
        Route::post('/bulk-update', [ContactController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('/bulk-delete', [ContactController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::get('/{contact}', [DetailController::class, 'contact'])->name('show');
        Route::put('/{contact}', [ContactController::class, 'update'])->name('update');
        Route::delete('/{contact}', [ContactController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('products')->name('kledo.products.')->group(function () {
        Route::get('/', [ProductController::class, 'index'])->name('index');
        Route::get('/create', [ProductController::class, 'create'])->name('create');
        Route::post('/', [ProductController::class, 'store'])->name('store');
        Route::get('/export', [ProductController::class, 'export'])->name('export');
        Route::post('/bulk-update', [ProductController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('/bulk-delete', [ProductController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::post('/{product}/adjust-stock', [DetailController::class, 'adjustProductStock'])->name('adjust-stock');
        Route::get('/{product}', [DetailController::class, 'product'])->name('show');
        Route::put('/{product}', [ProductController::class, 'update'])->name('update');
        Route::delete('/{product}', [ProductController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('warehouses')->name('kledo.warehouses.')->group(function () {
        Route::get('/', [WarehouseController::class, 'index'])->name('index');
        Route::post('/', [WarehouseController::class, 'store'])->name('store');
        Route::post('/transfer', [WarehouseController::class, 'transfer'])->name('transfer');
        Route::post('/bulk-delete', [WarehouseController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::post('/transfers/bulk-update', [WarehouseController::class, 'bulkUpdateTransfer'])->name('transfers.bulk-update');
        Route::post('/transfers/bulk-delete', [WarehouseController::class, 'bulkDestroyTransfer'])->name('transfers.bulk-delete');
        Route::put('/transfers/{warehouseTransfer}', [WarehouseController::class, 'updateTransfer'])->name('transfers.update');
        Route::delete('/transfers/{warehouseTransfer}', [WarehouseController::class, 'destroyTransfer'])->name('transfers.destroy');
        Route::get('/{warehouse}', [DetailController::class, 'warehouse'])->name('show');
        Route::put('/{warehouse}', [WarehouseController::class, 'update'])->name('update');
        Route::delete('/{warehouse}', [WarehouseController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('sales')->name('kledo.sales.')->group(function () {
        Route::get('/overview', [SalesOverviewController::class, 'index'])->name('overview');

        Route::get('/quotes', [SalesQuoteController::class, 'index'])->name('quotes.index');
        Route::get('/quotes/create', [SalesQuoteController::class, 'create'])->name('quotes.create');
        Route::post('/quotes', [SalesQuoteController::class, 'store'])->name('quotes.store');
        Route::post('/quotes/bulk-update', [SalesQuoteController::class, 'bulkUpdate'])->name('quotes.bulk-update');
        Route::post('/quotes/bulk-delete', [SalesQuoteController::class, 'bulkDestroy'])->name('quotes.bulk-delete');
        Route::get('/quotes/{salesQuote}', [DetailController::class, 'salesQuote'])->name('quotes.show');
        Route::put('/quotes/{salesQuote}', [SalesQuoteController::class, 'update'])->name('quotes.update');
        Route::delete('/quotes/{salesQuote}', [SalesQuoteController::class, 'destroy'])->name('quotes.destroy');

        Route::get('/orders', [SalesOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/create', [SalesOrderController::class, 'create'])->name('orders.create');
        Route::post('/orders', [SalesOrderController::class, 'store'])->name('orders.store');
        Route::post('/orders/bulk-update', [SalesOrderController::class, 'bulkUpdate'])->name('orders.bulk-update');
        Route::post('/orders/bulk-delete', [SalesOrderController::class, 'bulkDestroy'])->name('orders.bulk-delete');
        Route::get('/orders/{salesOrder}', [DetailController::class, 'salesOrder'])->name('orders.show');
        Route::put('/orders/{salesOrder}', [SalesOrderController::class, 'update'])->name('orders.update');
        Route::delete('/orders/{salesOrder}', [SalesOrderController::class, 'destroy'])->name('orders.destroy');

        Route::get('/deliveries', [SalesDeliveryController::class, 'index'])->name('deliveries.index');
        Route::post('/deliveries/bulk-update', [SalesDeliveryController::class, 'bulkUpdate'])->name('deliveries.bulk-update');
        Route::post('/deliveries/bulk-delete', [SalesDeliveryController::class, 'bulkDestroy'])->name('deliveries.bulk-delete');
        Route::get('/deliveries/{salesDelivery}', [DetailController::class, 'salesDelivery'])->name('deliveries.show');
        Route::put('/deliveries/{salesDelivery}', [SalesDeliveryController::class, 'update'])->name('deliveries.update');
        Route::delete('/deliveries/{salesDelivery}', [SalesDeliveryController::class, 'destroy'])->name('deliveries.destroy');

        Route::get('/invoices', [SalesInvoiceController::class, 'index'])->name('invoices.index');
        Route::get('/invoices/create', [SalesInvoiceController::class, 'create'])->name('invoices.create');
        Route::post('/invoices', [SalesInvoiceController::class, 'store'])->name('invoices.store');
        Route::get('/invoices/export', [SalesInvoiceController::class, 'export'])->name('invoices.export');
        Route::post('/invoices/bulk-update', [SalesInvoiceController::class, 'bulkUpdate'])->name('invoices.bulk-update');
        Route::post('/invoices/bulk-delete', [SalesInvoiceController::class, 'bulkDestroy'])->name('invoices.bulk-delete');
        Route::get('/invoices/{salesInvoice}/pdf', [SalesInvoiceController::class, 'pdf'])->name('invoices.pdf');
        Route::post('/invoices/{salesInvoice}/pay', [SalesInvoiceController::class, 'pay'])->name('invoices.pay');
        Route::get('/invoices/{salesInvoice}', [DetailController::class, 'salesInvoice'])->name('invoices.show');
        Route::put('/invoices/{salesInvoice}', [SalesInvoiceController::class, 'update'])->name('invoices.update');
        Route::delete('/invoices/{salesInvoice}', [SalesInvoiceController::class, 'destroy'])->name('invoices.destroy');
    });

    Route::prefix('purchases')->name('kledo.purchases.')->group(function () {
        Route::get('/overview', [PurchaseOverviewController::class, 'index'])->name('overview');

        Route::get('/quotes', [PurchaseQuoteController::class, 'index'])->name('quotes.index');
        Route::get('/quotes/create', [PurchaseQuoteController::class, 'create'])->name('quotes.create');
        Route::post('/quotes', [PurchaseQuoteController::class, 'store'])->name('quotes.store');
        Route::post('/quotes/bulk-update', [PurchaseQuoteController::class, 'bulkUpdate'])->name('quotes.bulk-update');
        Route::post('/quotes/bulk-delete', [PurchaseQuoteController::class, 'bulkDestroy'])->name('quotes.bulk-delete');
        Route::get('/quotes/{purchaseQuote}', [DetailController::class, 'purchaseQuote'])->name('quotes.show');
        Route::put('/quotes/{purchaseQuote}', [PurchaseQuoteController::class, 'update'])->name('quotes.update');
        Route::delete('/quotes/{purchaseQuote}', [PurchaseQuoteController::class, 'destroy'])->name('quotes.destroy');

        Route::get('/orders', [PurchaseOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/create', [PurchaseOrderController::class, 'create'])->name('orders.create');
        Route::post('/orders', [PurchaseOrderController::class, 'store'])->name('orders.store');
        Route::post('/orders/bulk-update', [PurchaseOrderController::class, 'bulkUpdate'])->name('orders.bulk-update');
        Route::post('/orders/bulk-delete', [PurchaseOrderController::class, 'bulkDestroy'])->name('orders.bulk-delete');
        Route::get('/orders/{purchaseOrder}', [DetailController::class, 'purchaseOrder'])->name('orders.show');
        Route::put('/orders/{purchaseOrder}', [PurchaseOrderController::class, 'update'])->name('orders.update');
        Route::delete('/orders/{purchaseOrder}', [PurchaseOrderController::class, 'destroy'])->name('orders.destroy');

        Route::get('/deliveries', [PurchaseDeliveryController::class, 'index'])->name('deliveries.index');
        Route::post('/deliveries/bulk-update', [PurchaseDeliveryController::class, 'bulkUpdate'])->name('deliveries.bulk-update');
        Route::post('/deliveries/bulk-delete', [PurchaseDeliveryController::class, 'bulkDestroy'])->name('deliveries.bulk-delete');
        Route::get('/deliveries/{purchaseDelivery}', [DetailController::class, 'purchaseDelivery'])->name('deliveries.show');
        Route::put('/deliveries/{purchaseDelivery}', [PurchaseDeliveryController::class, 'update'])->name('deliveries.update');
        Route::delete('/deliveries/{purchaseDelivery}', [PurchaseDeliveryController::class, 'destroy'])->name('deliveries.destroy');

        Route::get('/invoices', [PurchaseInvoiceController::class, 'index'])->name('invoices.index');
        Route::get('/invoices/create', [PurchaseInvoiceController::class, 'create'])->name('invoices.create');
        Route::post('/invoices', [PurchaseInvoiceController::class, 'store'])->name('invoices.store');
        Route::get('/invoices/export', [PurchaseInvoiceController::class, 'export'])->name('invoices.export');
        Route::post('/invoices/bulk-update', [PurchaseInvoiceController::class, 'bulkUpdate'])->name('invoices.bulk-update');
        Route::post('/invoices/bulk-delete', [PurchaseInvoiceController::class, 'bulkDestroy'])->name('invoices.bulk-delete');
        Route::post('/invoices/{purchaseInvoice}/pay', [PurchaseInvoiceController::class, 'pay'])->name('invoices.pay');
        Route::get('/invoices/{purchaseInvoice}', [DetailController::class, 'purchaseInvoice'])->name('invoices.show');
        Route::put('/invoices/{purchaseInvoice}', [PurchaseInvoiceController::class, 'update'])->name('invoices.update');
        Route::delete('/invoices/{purchaseInvoice}', [PurchaseInvoiceController::class, 'destroy'])->name('invoices.destroy');
    });

    Route::prefix('expenses')->name('kledo.expenses.')->group(function () {
        Route::get('/', [ExpenseController::class, 'index'])->name('index');
        Route::get('/create', [ExpenseController::class, 'create'])->name('create');
        Route::post('/', [ExpenseController::class, 'store'])->name('store');
        Route::get('/export', [ExpenseController::class, 'export'])->name('export');
        Route::post('/bulk-update', [ExpenseController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('/bulk-delete', [ExpenseController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::get('/{expense}', [DetailController::class, 'expense'])->name('show');
        Route::put('/{expense}', [ExpenseController::class, 'update'])->name('update');
        Route::delete('/{expense}', [ExpenseController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('fixed-assets')->name('kledo.fixed-assets.')->group(function () {
        Route::get('/', [FixedAssetController::class, 'index'])->name('index');
        Route::get('/create', [FixedAssetController::class, 'create'])->name('create');
        Route::post('/', [FixedAssetController::class, 'store'])->name('store');
        Route::post('/depreciation', [FixedAssetController::class, 'runDepreciation'])->name('depreciation');
        Route::get('/export', [FixedAssetController::class, 'export'])->name('export');
        Route::post('/bulk-update', [FixedAssetController::class, 'bulkUpdate'])->name('bulk-update');
        Route::post('/bulk-delete', [FixedAssetController::class, 'bulkDestroy'])->name('bulk-delete');
        Route::get('/{fixedAsset}', [DetailController::class, 'fixedAsset'])->name('show');
        Route::put('/{fixedAsset}', [FixedAssetController::class, 'update'])->name('update');
        Route::delete('/{fixedAsset}', [FixedAssetController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('reports')->name('kledo.reports.')->group(function () {
        Route::get('/', [ReportController::class, 'index'])->name('index');
        Route::get('/{slug}', [ReportController::class, 'show'])->name('show');
    });

    Route::inertia('/dist', 'kledo/dist')->name('kledo.dist');
    Route::prefix('zap')->name('kledo.zap.')->group(function () {
        Route::get('/', [ZapController::class, 'index'])->name('index');

        Route::prefix('recap-invoices')->name('recap-invoices.')->group(function () {
            Route::get('/', [ZapController::class, 'recapInvoices'])->name('index');
            Route::get('/create', [ZapController::class, 'createRecapInvoice'])->name('create');
            Route::post('/', [ZapController::class, 'storeRecapInvoice'])->name('store');
            Route::post('/bulk-delete', [ZapController::class, 'bulkDestroyRecapInvoices'])->name('bulk-delete');
            Route::put('/{recapInvoice}', [ZapController::class, 'updateRecapInvoice'])->name('update');
            Route::delete('/{recapInvoice}', [ZapController::class, 'destroyRecapInvoice'])->name('destroy');
        });

        Route::prefix('recap-deliveries')->name('recap-deliveries.')->group(function () {
            Route::get('/', [ZapController::class, 'recapDeliveries'])->name('index');
            Route::get('/create', [ZapController::class, 'createRecapDelivery'])->name('create');
            Route::post('/', [ZapController::class, 'storeRecapDelivery'])->name('store');
            Route::post('/bulk-delete', [ZapController::class, 'bulkDestroyRecapDeliveries'])->name('bulk-delete');
            Route::put('/{recapDelivery}', [ZapController::class, 'updateRecapDelivery'])->name('update');
            Route::delete('/{recapDelivery}', [ZapController::class, 'destroyRecapDelivery'])->name('destroy');
        });

        Route::prefix('fleets')->name('fleets.')->group(function () {
            Route::get('/', [ZapController::class, 'fleets'])->name('index');
            Route::get('/create', [ZapController::class, 'createFleet'])->name('create');
            Route::post('/', [ZapController::class, 'storeFleet'])->name('store');
            Route::post('/bulk-delete', [ZapController::class, 'bulkDestroyFleets'])->name('bulk-delete');
            Route::put('/{fleet}', [ZapController::class, 'updateFleet'])->name('update');
            Route::delete('/{fleet}', [ZapController::class, 'destroyFleet'])->name('destroy');
        });

        Route::prefix('routes')->name('routes.')->group(function () {
            Route::get('/', [ZapController::class, 'routes'])->name('index');
            Route::get('/create', [ZapController::class, 'createRoute'])->name('create');
            Route::post('/', [ZapController::class, 'storeRoute'])->name('store');
            Route::post('/bulk-delete', [ZapController::class, 'bulkDestroyRoutes'])->name('bulk-delete');
            Route::put('/{deliveryRoute}', [ZapController::class, 'updateRoute'])->name('update');
            Route::delete('/{deliveryRoute}', [ZapController::class, 'destroyRoute'])->name('destroy');
        });

        Route::prefix('canvassing')->name('canvassing.')->group(function () {
            Route::get('/', [ZapController::class, 'canvassing'])->name('index');
            Route::get('/create', [ZapController::class, 'createCanvassing'])->name('create');
            Route::post('/', [ZapController::class, 'storeCanvassing'])->name('store');
            Route::post('/bulk-delete', [ZapController::class, 'bulkDestroyCanvassings'])->name('bulk-delete');
            Route::put('/{canvassing}', [ZapController::class, 'updateCanvassing'])->name('update');
            Route::delete('/{canvassing}', [ZapController::class, 'destroyCanvassing'])->name('destroy');
        });

        Route::get('/settings', [ZapController::class, 'settings'])->name('settings');
        Route::get('/settings/business-flow', [ZapController::class, 'businessFlowSettings'])->name('settings.business-flow');
        Route::put('/settings/business-flow', [ZapController::class, 'updateBusinessFlowSettings'])->name('settings.business-flow.update');
    });
    Route::inertia('/membership', 'kledo/membership')->name('kledo.membership');
    Route::prefix('pos')->name('kledo.pos.')->group(function () {
        Route::get('/', [PosController::class, 'index'])->name('index');
        Route::get('/cashier', [PosController::class, 'cashier'])->name('cashier');
        Route::post('/cashier', [PosController::class, 'checkout'])->name('checkout');
        Route::get('/product-favorites', [PosController::class, 'favorites'])->name('favorites');
        Route::post('/product-favorites', [PosController::class, 'storeFavorite'])->name('favorites.store');
        Route::delete('/product-favorites/{favorite}', [PosController::class, 'destroyFavorite'])->name('favorites.destroy');
        Route::get('/outlets', [PosController::class, 'outlets'])->name('outlets');
        Route::post('/outlets', [PosController::class, 'storeOutlet'])->name('outlets.store');
        Route::put('/outlets/{posOutlet}', [PosController::class, 'updateOutlet'])->name('outlets.update');
        Route::delete('/outlets/{posOutlet}', [PosController::class, 'destroyOutlet'])->name('outlets.destroy');
        Route::get('/settings', [PosController::class, 'settings'])->name('settings');
        Route::put('/settings', [PosController::class, 'updateSettings'])->name('settings.update');
        Route::post('/ojol-channels', [PosController::class, 'storeOjolChannel'])->name('ojol-channels.store');
        Route::delete('/ojol-channels/{posOjolChannel}', [PosController::class, 'destroyOjolChannel'])->name('ojol-channels.destroy');
    });

    Route::prefix('cashier')->name('kledo.cashier.')->group(function () {
        Route::get('/', [PosController::class, 'cashier'])->name('index');
        Route::post('/shifts/open', [PosController::class, 'openShift'])->name('shifts.open');
        Route::post('/shifts/{posShift}/close', [PosController::class, 'closeShift'])->name('shifts.close');
        Route::post('/checkout', [PosController::class, 'checkout'])->name('checkout');
        Route::post('/orders/{posOrder}/void', [PosController::class, 'voidOrder'])->name('orders.void');
        Route::get('/transactions', [PosController::class, 'cashierTransactions'])->name('transactions');
        Route::post('/cash-movements', [PosController::class, 'storeCashMovement'])->name('cash-movements.store');
        Route::get('/reports', [PosController::class, 'cashierReports'])->name('reports');
        Route::get('/settings', [PosController::class, 'cashierSettings'])->name('settings');
        Route::put('/settings', [PosController::class, 'updateCashierSettings'])->name('settings.update');
    });
    Route::inertia('/faq', 'kledo/faq')->name('kledo.faq');
    Route::inertia('/faqs', 'kledo/faq')->name('kledo.faqs');

    Route::prefix('payroll')->name('kledo.payroll.')->group(function () {
        Route::get('/', [PayrollOverviewController::class, 'landing'])->name('index');
        Route::get('/dashboard', [PayrollOverviewController::class, 'dashboard'])->name('dashboard');

        Route::get('/employees', [EmployeeController::class, 'index'])->name('employees.index');
        Route::post('/employees', [EmployeeController::class, 'store'])->name('employees.store');
        Route::post('/employees/bulk-delete', [EmployeeController::class, 'bulkDestroy'])->name('employees.bulk-delete');
        Route::put('/employees/{employee}', [EmployeeController::class, 'update'])->name('employees.update');
        Route::delete('/employees/{employee}', [EmployeeController::class, 'destroy'])->name('employees.destroy');

        Route::get('/presence', [AttendanceController::class, 'index'])->name('presence.index');
        Route::post('/presence', [AttendanceController::class, 'store'])->name('presence.store');
        Route::post('/presence/bulk-delete', [AttendanceController::class, 'bulkDestroy'])->name('presence.bulk-delete');
        Route::post('/presence/{attendance}/approve', [AttendanceController::class, 'approve'])->name('presence.approve');
        Route::put('/presence/{attendance}', [AttendanceController::class, 'update'])->name('presence.update');
        Route::delete('/presence/{attendance}', [AttendanceController::class, 'destroy'])->name('presence.destroy');

        Route::get('/leaves', [LeaveController::class, 'index'])->name('leaves.index');
        Route::post('/leaves', [LeaveController::class, 'store'])->name('leaves.store');
        Route::post('/leaves/bulk-delete', [LeaveController::class, 'bulkDestroy'])->name('leaves.bulk-delete');
        Route::post('/leaves/{leave}/status', [LeaveController::class, 'updateStatus'])->name('leaves.status');
        Route::put('/leaves/{leave}', [LeaveController::class, 'update'])->name('leaves.update');
        Route::delete('/leaves/{leave}', [LeaveController::class, 'destroy'])->name('leaves.destroy');

        Route::get('/runs', [PayrollRunController::class, 'index'])->name('runs.index');
        Route::post('/runs/generate', [PayrollRunController::class, 'generate'])->name('runs.generate');
        Route::post('/runs/bulk-delete', [PayrollRunController::class, 'bulkDestroy'])->name('runs.bulk-delete');
        Route::post('/runs/{payrollRun}/post-journal', [PayrollRunController::class, 'postJournal'])->name('runs.post-journal');
        Route::post('/runs/{payrollRun}/send-ess', [PayrollRunController::class, 'sendEss'])->name('runs.send-ess');
        Route::put('/runs/{payrollRun}', [PayrollRunController::class, 'update'])->name('runs.update');
        Route::delete('/runs/{payrollRun}', [PayrollRunController::class, 'destroy'])->name('runs.destroy');

        Route::get('/finance', [PayrollFinanceController::class, 'index'])->name('finance.index');
        Route::post('/finance/kasbon', [PayrollFinanceController::class, 'storeCashAdvance'])->name('finance.kasbon.store');
        Route::post('/finance/kasbon/bulk-delete', [PayrollFinanceController::class, 'bulkDestroyCashAdvances'])->name('finance.kasbon.bulk-delete');
        Route::post('/finance/kasbon/{cashAdvance}/status', [PayrollFinanceController::class, 'updateCashAdvanceStatus'])->name('finance.kasbon.status');
        Route::put('/finance/kasbon/{cashAdvance}', [PayrollFinanceController::class, 'updateCashAdvance'])->name('finance.kasbon.update');
        Route::delete('/finance/kasbon/{cashAdvance}', [PayrollFinanceController::class, 'destroyCashAdvance'])->name('finance.kasbon.destroy');

        Route::post('/finance/reimburse', [PayrollFinanceController::class, 'storeReimbursement'])->name('finance.reimburse.store');
        Route::post('/finance/reimburse/bulk-delete', [PayrollFinanceController::class, 'bulkDestroyReimbursements'])->name('finance.reimburse.bulk-delete');
        Route::post('/finance/reimburse/{reimbursement}/status', [PayrollFinanceController::class, 'updateReimbursementStatus'])->name('finance.reimburse.status');
        Route::put('/finance/reimburse/{reimbursement}', [PayrollFinanceController::class, 'updateReimbursement'])->name('finance.reimburse.update');
        Route::delete('/finance/reimburse/{reimbursement}', [PayrollFinanceController::class, 'destroyReimbursement'])->name('finance.reimburse.destroy');

        Route::get('/reports', [PayrollReportController::class, 'index'])->name('reports.index');
        Route::get('/settings', [PayrollSettingController::class, 'index'])->name('settings.index');
        Route::put('/settings', [PayrollSettingController::class, 'update'])->name('settings.update');
    });
});
