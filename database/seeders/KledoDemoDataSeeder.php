<?php

namespace Database\Seeders;

use App\Enums\AccountCategory;
use App\Enums\CanvassingStatus;
use App\Enums\ContactType;
use App\Enums\DeliveryStatus;
use App\Enums\DiscountMode;
use App\Enums\FixedAssetStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PurchaseOrderStatus;
use App\Enums\SalesOrderStatus;
use App\Enums\SalesQuoteStatus;
use App\Models\Account;
use App\Models\AuditLog;
use App\Models\AutoNumberFormat;
use App\Models\Canvassing;
use App\Models\CanvassingItem;
use App\Models\Company;
use App\Models\CompanyRole;
use App\Models\CompanyUser;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\Currency;
use App\Models\CustomField;
use App\Models\DeliveryRoute;
use App\Models\Expense;
use App\Models\FixedAsset;
use App\Models\Fleet;
use App\Models\HrAttendance;
use App\Models\HrCashAdvance;
use App\Models\HrEmployee;
use App\Models\HrLeave;
use App\Models\HrPayrollRun;
use App\Models\HrReimbursement;
use App\Models\ManualJournal;
use App\Models\PaymentTerm;
use App\Models\PosCashMovement;
use App\Models\PosOjolChannel;
use App\Models\PosOrder;
use App\Models\PosOutlet;
use App\Models\PosProductFavorite;
use App\Models\PosSetting;
use App\Models\PosShift;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductModifier;
use App\Models\ProductVariant;
use App\Models\ProductWarehouse;
use App\Models\PurchaseDelivery;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\PurchaseOrder;
use App\Models\PurchaseQuote;
use App\Models\RecapDelivery;
use App\Models\RecapDeliveryItem;
use App\Models\RecapInvoice;
use App\Models\RecapInvoiceItem;
use App\Models\SalesCommission;
use App\Models\SalesDelivery;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Models\SalesOrder;
use App\Models\SalesQuote;
use App\Models\Setting;
use App\Models\ShippingCompany;
use App\Models\Tag;
use App\Models\Tax;
use App\Models\TransactionFee;
use App\Models\Unit;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use App\Models\Withholding;
use App\Services\InventoryService;
use App\Services\JournalPostingService;
use App\Services\PayrollCalculationService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

class KledoDemoDataSeeder extends Seeder
{
    private JournalPostingService $journalService;

    private InventoryService $inventoryService;

    public function run(): void
    {
        if (Company::query()->doesntExist()) {
            $this->call(DatabaseSeeder::class);
        }

        $company = Company::query()->firstOrFail();
        if (Account::query()->where('company_id', $company->id)->doesntExist()) {
            $this->call(DefaultCoaSeeder::class);
        }
        if (Tax::query()->where('company_id', $company->id)->doesntExist()) {
            $this->call(DefaultMasterDataSeeder::class);
        }

        $this->journalService = app(JournalPostingService::class);
        $this->inventoryService = app(InventoryService::class);

        $user = User::query()->where('email', 'test@example.com')->first()
            ?? User::query()->firstOrFail();

        $accounts = Account::query()
            ->where('company_id', $company->id)
            ->get()
            ->keyBy('code');

        $now = CarbonImmutable::now();

        $master = $this->seedSettingsAndMasterData($company, $user, $accounts);
        $this->seedAccountsAndManualJournals($company, $user, $accounts, $master['tags'], $now);
        $contacts = $this->seedContacts($company, $accounts);
        $inventory = $this->seedProductsAndWarehouses($company, $accounts, $master['taxPpn']);
        $this->seedSalesFlow($company, $user, $accounts, $master, $contacts, $inventory, $now);
        $this->seedPurchaseFlow($company, $accounts, $master, $contacts, $inventory, $now);
        $this->seedExpenses($company, $accounts, $master, $contacts, $now);
        $this->seedFixedAssets($company, $accounts, $now);
        $this->seedPosAndCashier($company, $user, $accounts, $master, $contacts, $inventory, $now);
        $this->seedDistributionZap($company, $user, $accounts, $master, $contacts, $inventory, $now);
        $this->seedPayroll($company, $user, $accounts, $contacts, $now);
        $this->advanceAutoNumberFormats($company);
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @return array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }
     */
    private function seedSettingsAndMasterData(Company $company, User $user, $accounts): array
    {
        $company->update([
            'name' => 'PT Nusantara Niaga Sejahtera',
            'email' => 'finance@nusantaraniaga.co.id',
            'phone' => '021-55889900',
            'address' => 'Jl. Jenderal Sudirman Kav. 45, Jakarta Selatan 12930',
            'npwp' => '01.234.567.8-012.000',
            'currency' => 'IDR',
            'is_active' => true,
        ]);

        $taxPpn = Tax::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'PPN 11%'],
            [
                'rate' => 11,
                'is_withholding' => false,
                'sales_tax_account_id' => $accounts->get('2-20500')?->id,
                'purchase_tax_account_id' => $accounts->get('1-10500')?->id,
            ],
        );

        Tax::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'PPh 23 2%'],
            [
                'rate' => 2,
                'is_withholding' => true,
                'sales_tax_account_id' => $accounts->get('2-20600')?->id,
                'purchase_tax_account_id' => $accounts->get('2-20600')?->id,
            ],
        );

        Unit::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Pack'],
            ['short_name' => 'Pck', 'is_default' => false],
        );

        $tagRows = [
            ['Jakarta', '#2563eb'],
            ['Surabaya', '#16a34a'],
            ['Online', '#9333ea'],
            ['Operasional', '#ea580c'],
        ];
        foreach ($tagRows as [$name, $color]) {
            Tag::query()->firstOrCreate(
                ['company_id' => $company->id, 'name' => $name],
                ['color' => $color],
            );
        }

        $shipperRows = [
            ['JNE Express', 'JNE'],
            ['SiCepat Ekspres', 'SICEPAT'],
            ['J&T Cargo', 'JTCARGO'],
        ];
        foreach ($shipperRows as [$name, $code]) {
            ShippingCompany::query()->firstOrCreate(
                ['company_id' => $company->id, 'name' => $name],
                ['code' => $code],
            );
        }

        $feeAccount = $accounts->get('6-60200') ?? $accounts->get('6-60000');
        $feeAccountId = $feeAccount?->id;
        TransactionFee::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Biaya Admin Transfer'],
            ['account_id' => $feeAccountId, 'mode' => DiscountMode::Rp, 'value' => 6500],
        );
        TransactionFee::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Biaya Packing Kayu'],
            ['account_id' => $feeAccountId, 'mode' => DiscountMode::Rp, 'value' => 25000],
        );

        $whtAccount = $accounts->get('2-20600') ?? $accounts->get('2-20100');
        $whtAccountId = $whtAccount?->id;
        Withholding::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'PPh 23 Jasa 2%'],
            ['account_id' => $whtAccountId, 'mode' => DiscountMode::Percent, 'rate' => 2],
        );

        ProductVariant::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Ukuran'],
            ['options' => ['S', 'M', 'L', 'XL']],
        );
        ProductVariant::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Warna'],
            ['options' => ['Hitam', 'Putih', 'Abu-abu', 'Biru']],
        );

        ProductModifier::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Extra Bubble Wrap'],
            ['price' => 5000],
        );
        ProductModifier::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Kemasan Hadiah'],
            ['price' => 15000],
        );
        ProductModifier::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Garansi Tambahan 1 Tahun'],
            ['price' => 75000],
        );

        Currency::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'IDR'],
            ['name' => 'Rupiah Indonesia', 'symbol' => 'Rp', 'exchange_rate' => 1, 'is_base' => true],
        );
        Currency::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'USD'],
            ['name' => 'US Dollar', 'symbol' => '$', 'exchange_rate' => 15800, 'is_base' => false],
        );
        Currency::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SGD'],
            ['name' => 'Singapore Dollar', 'symbol' => 'S$', 'exchange_rate' => 11750, 'is_base' => false],
        );

        SalesCommission::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Komisi Penjualan Reguler'],
            ['rate_percent' => 5, 'applies_to' => 'all_sales', 'is_active' => true],
        );
        SalesCommission::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Komisi Target Enterprise'],
            ['rate_percent' => 8, 'applies_to' => 'corporate', 'is_active' => true],
        );

        CustomField::query()->firstOrCreate(
            ['company_id' => $company->id, 'entity_type' => 'sales_invoice', 'label' => 'No. PO Eksternal'],
            ['field_type' => 'text', 'is_required' => false, 'show_on_print' => true],
        );
        CustomField::query()->firstOrCreate(
            ['company_id' => $company->id, 'entity_type' => 'sales_delivery', 'label' => 'Catatan Kurir'],
            ['field_type' => 'text', 'is_required' => false, 'show_on_print' => true],
        );

        $ownerRole = CompanyRole::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Owner'],
            [
                'description' => 'Akses penuh seluruh modul perusahaan dan pengaturan.',
                'permissions' => ['sales', 'purchases', 'expenses', 'products', 'warehouses', 'banks', 'accounts', 'reports', 'pos', 'settings'],
                'transaction_age_limit_days' => null,
                'is_default' => true,
            ],
        );
        $financeRole = CompanyRole::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Admin Keuangan'],
            [
                'description' => 'Mengelola tagihan, pembayaran, biaya, jurnal, dan laporan.',
                'permissions' => ['sales', 'purchases', 'expenses', 'banks', 'accounts', 'reports'],
                'transaction_age_limit_days' => 30,
                'is_default' => false,
            ],
        );
        $cashierRole = CompanyRole::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Kasir Outlet'],
            [
                'description' => 'Mengoperasikan Web Kasir POS dan buka/tutup shift.',
                'permissions' => ['pos'],
                'transaction_age_limit_days' => 7,
                'is_default' => false,
            ],
        );

        CompanyUser::query()->firstOrCreate(
            ['company_id' => $company->id, 'email' => 'rina@nusantaraniaga.co.id'],
            [
                'user_id' => null,
                'name' => 'Rina Wijaya',
                'company_role_id' => $financeRole->id,
                'status' => 'active',
            ],
        );
        CompanyUser::query()->firstOrCreate(
            ['company_id' => $company->id, 'email' => 'dimas@nusantaraniaga.co.id'],
            [
                'user_id' => null,
                'name' => 'Dimas Pratama',
                'company_role_id' => $cashierRole->id,
                'status' => 'active',
            ],
        );

        $settingsData = [
            ['layout', 'invoice', [
                'paper_size' => 'a4',
                'show_sku' => true,
                'show_discount' => true,
                'show_tax' => true,
                'footer_note' => 'Pembayaran ke BCA 5220-8899-10 a.n. PT Nusantara Niaga Sejahtera.',
            ]],
            ['layout', 'report', [
                'font_family' => 'Inter',
                'margin_top' => 15,
                'show_company_header' => true,
            ]],
            ['layout', 'email_templates', [
                'sender_name' => 'PT Nusantara Niaga Sejahtera',
                'sender_email' => 'finance@nusantaraniaga.co.id',
                'invoice_subject' => 'Tagihan [NomorFaktur] dari PT Nusantara Niaga Sejahtera',
            ]],
            ['layout', 'whatsapp_templates', [
                'body' => 'Halo [NamaCustomer], berikut kami kirimkan tagihan [NomorFaktur] sebesar [TotalTagihan]. Terima kasih.',
            ]],
            ['layout', 'due_reminders', [
                'days_before' => 3,
                'email_customer' => true,
                'whatsapp_customer' => true,
            ]],
            ['business_flow', 'general', [
                'enable_quotes' => true,
                'enable_orders' => true,
                'enable_deliveries' => true,
                'require_approval' => false,
            ]],
        ];

        foreach ($settingsData as [$group, $key, $value]) {
            Setting::query()->updateOrCreate(
                ['company_id' => $company->id, 'group' => $group, 'key' => $key],
                ['value' => $value],
            );
        }

        if (AuditLog::query()->where('company_id', $company->id)->doesntExist()) {
            AuditLog::query()->create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'action' => 'updated',
                'entity_type' => 'company',
                'entity_id' => $company->id,
                'description' => 'Memperbarui profil perusahaan PT Nusantara Niaga Sejahtera',
                'changes' => ['role' => $ownerRole->name],
            ]);
            AuditLog::query()->create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'action' => 'updated',
                'entity_type' => 'setting',
                'entity_id' => null,
                'description' => 'Menyesuaikan template faktur penjualan A4 dan pengingat jatuh tempo',
                'changes' => ['section' => 'layout.invoice'],
            ]);
        }

        return [
            'taxPpn' => $taxPpn,
            'terms' => PaymentTerm::query()->where('company_id', $company->id)->get()->keyBy('name'),
            'units' => Unit::query()->where('company_id', $company->id)->get()->keyBy('name'),
            'tags' => Tag::query()->where('company_id', $company->id)->get()->keyBy('name'),
            'shippers' => ShippingCompany::query()->where('company_id', $company->id)->get()->keyBy('name'),
        ];
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  Collection<string, Tag>  $tags
     */
    private function seedAccountsAndManualJournals(
        Company $company,
        User $user,
        $accounts,
        $tags,
        CarbonImmutable $now,
    ): void {
        $cash = $accounts->get('1-10001');
        $bank = $accounts->get('1-10002');
        $giro = $accounts->get('1-10003');
        $equity = $accounts->get('3-30000');
        $jakartaTagId = $tags->get('Jakarta')?->id;

        if ($cash) {
            $cash->update([
                'opening_balance' => 35000000,
                'bank_balance' => 45000000,
            ]);
        }
        if ($bank) {
            $bank->update([
                'opening_balance' => 250000000,
                'bank_balance' => 248500000,
            ]);
        }
        if ($giro) {
            $giro->update([
                'opening_balance' => 15000000,
                'bank_balance' => 15000000,
            ]);
        }

        if ($cash && $bank && $equity) {
            $jv1 = ManualJournal::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => 'JV/00001'],
                [
                    'transaction_date' => $now->subDays(45)->toDateString(),
                    'reference' => 'AKTA-PENDIRIAN-01',
                    'tag_per_item' => false,
                    'total_debit' => 285000000,
                    'total_credit' => 285000000,
                    'created_by' => $user->id,
                ],
            );

            if ($jv1->wasRecentlyCreated) {
                $jv1Lines = [
                    ['account_id' => $bank->id, 'description' => 'Setoran modal awal ke rekening BCA operasional', 'debit' => 250000000, 'credit' => 0, 'tag_id' => $jakartaTagId],
                    ['account_id' => $cash->id, 'description' => 'Dana awal kas tunai kantor pusat', 'debit' => 35000000, 'credit' => 0, 'tag_id' => $jakartaTagId],
                    ['account_id' => $equity->id, 'description' => 'Modal disetor pemilik PT Nusantara Niaga Sejahtera', 'debit' => 0, 'credit' => 285000000, 'tag_id' => $jakartaTagId],
                ];
                foreach ($jv1Lines as $line) {
                    $jv1->items()->create($line);
                }
                $this->journalService->post(
                    $company->id,
                    $jv1,
                    $jv1->transaction_date,
                    $jv1->number,
                    'Setoran Modal Awal Perusahaan',
                    $jv1Lines,
                );
            }

            $jv2 = ManualJournal::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => 'JV/00002'],
                [
                    'transaction_date' => $now->subDays(20)->toDateString(),
                    'reference' => 'TR-KAS-02',
                    'tag_per_item' => false,
                    'total_debit' => 10000000,
                    'total_credit' => 10000000,
                    'created_by' => $user->id,
                ],
            );

            if ($jv2->wasRecentlyCreated) {
                $jv2Lines = [
                    ['account_id' => $cash->id, 'description' => 'Pengisian ulang kas operasional dari rekening bank', 'debit' => 10000000, 'credit' => 0, 'tag_id' => $jakartaTagId],
                    ['account_id' => $bank->id, 'description' => 'Penarikan tunai untuk kas operasional', 'debit' => 0, 'credit' => 10000000, 'tag_id' => $jakartaTagId],
                ];
                foreach ($jv2Lines as $line) {
                    $jv2->items()->create($line);
                }
                $this->journalService->post(
                    $company->id,
                    $jv2,
                    $jv2->transaction_date,
                    $jv2->number,
                    'Transfer Kas & Bank Operasional',
                    $jv2Lines,
                );
            }
        }
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @return Collection<string, Contact>
     */
    private function seedContacts(Company $company, $accounts): Collection
    {
        $groupNames = ['Retail', 'Grosir', 'Corporate', 'Supplier Utama'];
        $groups = collect();
        foreach ($groupNames as $name) {
            $groups->put($name, ContactGroup::query()->firstOrCreate([
                'company_id' => $company->id,
                'name' => $name,
            ]));
        }

        $arAccountId = $accounts->get('1-10100')?->id;
        $apAccountId = $accounts->get('2-20100')?->id;

        $contactRows = [
            [
                'name' => 'POS Customer',
                'type' => ContactType::Customer,
                'group' => 'Retail',
                'number' => 'CUST-POS',
                'company_name' => 'Pelanggan Walk-In POS',
                'phone' => '081200000001',
                'emails' => ['pos@nusantaraniaga.co.id'],
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'address' => 'Outlet Utama Sudirman, Jakarta Selatan',
            ],
            [
                'name' => 'PT Sinar Harapan Mandiri',
                'type' => ContactType::Customer,
                'group' => 'Corporate',
                'number' => 'CUST-0001',
                'company_name' => 'PT Sinar Harapan Mandiri',
                'phone' => '021-57901234',
                'emails' => ['procurement@sinarharapan.co.id'],
                'city' => 'Jakarta Pusat',
                'province' => 'DKI Jakarta',
                'address' => 'Jl. MH Thamrin No. 28, Jakarta Pusat',
            ],
            [
                'name' => 'CV Karya Abadi Sentosa',
                'type' => ContactType::Customer,
                'group' => 'Grosir',
                'number' => 'CUST-0002',
                'company_name' => 'CV Karya Abadi Sentosa',
                'phone' => '031-5342211',
                'emails' => ['order@karyaabadi.id'],
                'city' => 'Surabaya',
                'province' => 'Jawa Timur',
                'address' => 'Jl. Basuki Rahmat No. 112, Surabaya',
            ],
            [
                'name' => 'Toko Berkah Makmur',
                'type' => ContactType::Customer,
                'group' => 'Retail',
                'number' => 'CUST-0003',
                'company_name' => 'Toko Berkah Makmur',
                'phone' => '022-4208899',
                'emails' => ['tokoberkah@gmail.com'],
                'city' => 'Bandung',
                'province' => 'Jawa Barat',
                'address' => 'Jl. Asia Afrika No. 74, Bandung',
            ],
            [
                'name' => 'PT Maju Bersama Digital',
                'type' => ContactType::Customer,
                'group' => 'Corporate',
                'number' => 'CUST-0004',
                'company_name' => 'PT Maju Bersama Digital',
                'phone' => '021-29884500',
                'emails' => ['ap@majudigital.co.id'],
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'address' => 'Gedung Cyber 2 Lt. 9, Kuningan, Jakarta Selatan',
            ],
            [
                'name' => 'PT Sumber Elektronik Nusantara',
                'type' => ContactType::Vendor,
                'group' => 'Supplier Utama',
                'number' => 'VEND-0001',
                'company_name' => 'PT Sumber Elektronik Nusantara',
                'phone' => '021-6120987',
                'emails' => ['sales@sumberelektronik.co.id'],
                'city' => 'Jakarta Barat',
                'province' => 'DKI Jakarta',
                'address' => 'Kawasan Pergudangan Daan Mogot Km. 12, Jakarta Barat',
            ],
            [
                'name' => 'CV Indo Paper & ATK',
                'type' => ContactType::Vendor,
                'group' => 'Supplier Utama',
                'number' => 'VEND-0002',
                'company_name' => 'CV Indo Paper & ATK',
                'phone' => '021-55773322',
                'emails' => ['supply@indopaper.id'],
                'city' => 'Tangerang',
                'province' => 'Banten',
                'address' => 'Jl. Raya Serpong No. 55, Tangerang Selatan',
            ],
            [
                'name' => 'PT Kopi & Minuman Nusantara',
                'type' => ContactType::Vendor,
                'group' => 'Supplier Utama',
                'number' => 'VEND-0003',
                'company_name' => 'PT Kopi & Minuman Nusantara',
                'phone' => '022-7315544',
                'emails' => ['distribusi@kopinusantara.co.id'],
                'city' => 'Bandung',
                'province' => 'Jawa Barat',
                'address' => 'Jl. Soekarno Hatta No. 310, Bandung',
            ],
            [
                'name' => 'Budi Santoso',
                'type' => ContactType::Employee,
                'group' => null,
                'number' => 'EMP-0001',
                'company_name' => 'PT Nusantara Niaga Sejahtera',
                'phone' => '081311223344',
                'emails' => ['budi.sales@nusantaraniaga.co.id'],
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'address' => 'Jl. Tebet Barat Dalam No. 18, Jakarta Selatan',
            ],
            [
                'name' => 'Siti Rahmawati',
                'type' => ContactType::Employee,
                'group' => null,
                'number' => 'EMP-0002',
                'company_name' => 'PT Nusantara Niaga Sejahtera',
                'phone' => '081355667788',
                'emails' => ['siti.sales@nusantaraniaga.co.id'],
                'city' => 'Surabaya',
                'province' => 'Jawa Timur',
                'address' => 'Jl. Dharmahusada No. 42, Surabaya',
            ],
            [
                'name' => 'Hendra Kusuma',
                'type' => ContactType::Investor,
                'group' => null,
                'number' => 'INV-0001',
                'company_name' => 'Kusuma Capital Indonesia',
                'phone' => '081188990011',
                'emails' => ['hendra@kusumacapital.id'],
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'address' => 'Jl. Senopati No. 88, Jakarta Selatan',
            ],
        ];

        $contacts = collect();
        foreach ($contactRows as $row) {
            $groupId = $row['group'] ? $groups->get($row['group'])?->id : null;
            $contact = Contact::query()->firstOrCreate(
                ['company_id' => $company->id, 'name' => $row['name']],
                [
                    'type' => $row['type'],
                    'group_id' => $groupId,
                    'number' => $row['number'],
                    'company_name' => $row['company_name'],
                    'phone' => $row['phone'],
                    'emails' => $row['emails'],
                    'billing_address' => $row['address'],
                    'billing_country' => 'Indonesia',
                    'billing_province' => $row['province'],
                    'billing_city' => $row['city'],
                    'receivable_account_id' => $arAccountId,
                    'payable_account_id' => $apAccountId,
                    'is_taxable' => true,
                ],
            );
            $contacts->put($row['name'], $contact);
        }

        return $contacts;
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @return array{
     *     warehouses: Collection<string, Warehouse>,
     *     products: Collection<string, Product>
     * }
     */
    private function seedProductsAndWarehouses(Company $company, $accounts, Tax $taxPpn): array
    {
        $whJkt = Warehouse::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'GDG-JKT'],
            [
                'name' => 'Gudang Utama Jakarta',
                'address' => 'Jl. Raya Bekasi Km. 21, Cakung, Jakarta Timur',
                'is_default' => false,
            ],
        );
        $whSby = Warehouse::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'GDG-SBY'],
            [
                'name' => 'Gudang Cabang Surabaya',
                'address' => 'Jl. Margomulyo Permai Blok C-12, Surabaya',
                'is_default' => false,
            ],
        );

        $categoryNames = ['Elektronik', 'Perlengkapan Kantor', 'Minuman & F&B', 'Aksesoris'];
        $categories = ProductCategory::query()->where('company_id', $company->id)->get()->keyBy('name');
        foreach ($categoryNames as $catName) {
            $categories->put($catName, ProductCategory::query()->firstOrCreate([
                'company_id' => $company->id,
                'name' => $catName,
            ]));
        }

        $units = Unit::query()->where('company_id', $company->id)->get()->keyBy('name');
        $pcsUnit = $units->get('Pcs');
        $boxUnit = $units->get('Box') ?? $pcsUnit;
        $packUnit = $units->get('Pack') ?? $pcsUnit;
        $kgUnit = $units->get('Kg') ?? $pcsUnit;

        $pcsId = $pcsUnit?->id;
        $boxId = $boxUnit?->id;
        $packId = $packUnit?->id;
        $kgId = $kgUnit?->id;

        $purchaseAccountId = $accounts->get('5-50000')?->id;
        $salesAccountId = $accounts->get('4-40000')?->id;
        $inventoryAccountId = $accounts->get('1-10200')?->id;

        $productRows = [
            ['SKU/00001', 'Kopi Arabika Gayo Premium 250g', 'Minuman & F&B', $packId, 75000, 115000, 40, 15],
            ['SKU/00002', 'Matcha Latte Powder 500g', 'Minuman & F&B', $packId, 95000, 145000, 30, 10],
            ['SKU/00003', 'Teh Hijau Melati Kaleng 100g', 'Minuman & F&B', $pcsId, 38000, 62000, 55, 20],
            ['SKU/00004', 'Kertas HVS A4 80gsm (1 Rim)', 'Perlengkapan Kantor', $boxId, 46000, 68000, 60, 25],
            ['SKU/00005', 'Printer Thermal Kasir 80mm USB+BT', 'Elektronik', $pcsId, 680000, 950000, 14, 6],
            ['SKU/00006', 'Barcode Scanner Wireless 2D', 'Elektronik', $pcsId, 420000, 640000, 12, 4],
            ['SKU/00007', 'Keyboard Mechanical Wireless Office', 'Elektronik', $pcsId, 360000, 540000, 2, 1],
            ['SKU/00008', 'Biji Kopi Espresso Blend 1 Kg', 'Minuman & F&B', $kgId, 145000, 215000, 2, 0],
            ['SKU/00009', 'Mouse Ergonomic Silent Bluetooth', 'Aksesoris', $pcsId, 135000, 210000, 0, 0],
            ['SKU/00010', 'Standing Pouch Kemasan Kraft (100 Pcs)', 'Perlengkapan Kantor', $packId, 52000, 82000, 0, 0],
        ];

        $products = collect();
        foreach ($productRows as [$sku, $name, $cat, $unitId, $buyPrice, $sellPrice, $qtyJkt, $qtySby]) {
            $product = Product::query()->firstOrCreate(
                ['company_id' => $company->id, 'sku' => $sku],
                [
                    'name' => $name,
                    'category_id' => $categories->get($cat)?->id,
                    'unit_id' => $unitId,
                    'description' => $name.' — stok distribusi resmi PT Nusantara Niaga Sejahtera.',
                    'is_purchased' => true,
                    'purchase_price' => $buyPrice,
                    'purchase_account_id' => $purchaseAccountId,
                    'purchase_tax_id' => $taxPpn->id,
                    'is_sold' => true,
                    'sales_price' => $sellPrice,
                    'sales_account_id' => $salesAccountId,
                    'sales_tax_id' => $taxPpn->id,
                    'track_inventory' => true,
                    'inventory_account_id' => $inventoryAccountId,
                    'min_stock_mode' => 'fixed',
                    'min_stock_qty' => 5,
                    'has_serial_or_batch' => false,
                ],
            );

            $products->put($sku, $product);

            foreach ([[$whJkt, $qtyJkt], [$whSby, $qtySby]] as [$wh, $qty]) {
                $exists = ProductWarehouse::query()
                    ->where('product_id', $product->id)
                    ->where('warehouse_id', $wh->id)
                    ->exists();

                if (! $exists) {
                    if ($qty > 0) {
                        $this->inventoryService->adjustStock(
                            $company->id,
                            $product->id,
                            $wh->id,
                            $qty,
                            $buyPrice,
                            'opening_stock',
                        );
                    } else {
                        ProductWarehouse::query()->create([
                            'product_id' => $product->id,
                            'warehouse_id' => $wh->id,
                            'qty' => 0,
                            'avg_cost' => $buyPrice,
                            'is_allowed' => true,
                        ]);
                    }
                }
            }
        }

        if (WarehouseTransfer::query()->where('company_id', $company->id)->where('number', 'TRF/00001')->doesntExist()) {
            $p1 = $products->get('SKU/00001');
            $p4 = $products->get('SKU/00004');
            if ($p1 && $p4) {
                $this->inventoryService->transfer(
                    $company->id,
                    $whJkt->id,
                    $whSby->id,
                    CarbonImmutable::now()->subDays(9)->toDateString(),
                    [
                        ['product_id' => $p1->id, 'qty' => 5],
                        ['product_id' => $p4->id, 'qty' => 10],
                    ],
                    'TRF/00001',
                    'MUTASI-SBY-01',
                    'Pengiriman stok rutin cabang Surabaya',
                );
            }
        }

        return [
            'warehouses' => Warehouse::query()->where('company_id', $company->id)->get()->keyBy('code'),
            'products' => $products,
        ];
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }  $master
     * @param  Collection<string, Contact>  $contacts
     * @param  array{
     *     warehouses: Collection<string, Warehouse>,
     *     products: Collection<string, Product>
     * }  $inventory
     */
    private function seedSalesFlow(
        Company $company,
        User $user,
        $accounts,
        array $master,
        $contacts,
        array $inventory,
        CarbonImmutable $now,
    ): void {
        $whJkt = $inventory['warehouses']->get('GDG-JKT') ?? $inventory['warehouses']->first();
        $products = $inventory['products'];
        $taxPpn = $master['taxPpn'];
        $net30Id = $master['terms']->get('Net 30')?->id;
        $net15Id = $master['terms']->get('Net 15')?->id;
        $jneId = $master['shippers']->get('JNE Express')?->id;
        $sicepatId = $master['shippers']->get('SiCepat Ekspres')?->id;
        $salesPersonId = $user->id;
        $jakartaTagId = $master['tags']->get('Jakarta')?->id;

        $arAccount = $accounts->get('1-10100');
        $revAccount = $accounts->get('4-40000');
        $vatOutAccount = $accounts->get('2-20500');
        $cogsAccount = $accounts->get('5-50000');
        $invAccount = $accounts->get('1-10200');
        $bankAccount = $accounts->get('1-10002');
        $cashAccount = $accounts->get('1-10001');

        $custSinar = $contacts->get('PT Sinar Harapan Mandiri');
        $custKarya = $contacts->get('CV Karya Abadi Sentosa');
        $custBerkah = $contacts->get('Toko Berkah Makmur');
        $custMaju = $contacts->get('PT Maju Bersama Digital');

        if (! $custSinar || ! $custKarya || ! $custBerkah || ! $custMaju || ! $whJkt) {
            return;
        }

        // 1. Sales Quotes
        $q1 = $this->createSalesQuote($company->id, $custSinar, 'QUO/00001', $now->subDays(28), $now->subDays(14), SalesQuoteStatus::Approved, [
            [$products->get('SKU/00005'), 4],
            [$products->get('SKU/00006'), 4],
        ], $taxPpn, $net30Id, $salesPersonId, $jneId, $jakartaTagId, 'Penawaran perangkat kasir cabang baru');

        $this->createSalesQuote($company->id, $custMaju, 'QUO/00002', $now->subDays(8), $now->addDays(14), SalesQuoteStatus::Sent, [
            [$products->get('SKU/00004'), 25],
            [$products->get('SKU/00001'), 15],
        ], $taxPpn, $net30Id, $salesPersonId, $jneId, $jakartaTagId, 'Penawaran perlengkapan pantry & kantor Q4');

        $this->createSalesQuote($company->id, $custKarya, 'QUO/00003', $now->subDays(2), $now->addDays(20), SalesQuoteStatus::Draft, [
            [$products->get('SKU/00002'), 20],
            [$products->get('SKU/00003'), 30],
        ], $taxPpn, $net15Id, $salesPersonId, $sicepatId, $jakartaTagId, 'Draft penawaran grosir Surabaya');

        // 2. Sales Orders
        $so1 = $this->createSalesOrder($company->id, $custSinar, $q1->id, 'SO/00001', $now->subDays(25), $now->addDays(5), SalesOrderStatus::Completed, [
            [$products->get('SKU/00005'), 4],
            [$products->get('SKU/00006'), 4],
        ], $taxPpn, $net30Id, $salesPersonId, $jneId, 'Pesanan perangkat kasir telah diproses');

        $so2 = $this->createSalesOrder($company->id, $custKarya, null, 'SO/00002', $now->subDays(12), $now->addDays(18), SalesOrderStatus::PartialDelivered, [
            [$products->get('SKU/00001'), 20],
            [$products->get('SKU/00004'), 20],
        ], $taxPpn, $net30Id, $salesPersonId, $sicepatId, 'Pengiriman tahap 1 ke Surabaya');

        $this->createSalesOrder($company->id, $custMaju, null, 'SO/00003', $now->subDays(3), $now->addDays(27), SalesOrderStatus::Open, [
            [$products->get('SKU/00002'), 10],
            [$products->get('SKU/00003'), 20],
        ], $taxPpn, $net30Id, $salesPersonId, $jneId, 'Menunggu jadwal pengiriman dari gudang');

        // 3. Sales Deliveries
        $this->createSalesDelivery($company->id, $custSinar, $so1->id, $whJkt->id, 'DO/00001', $now->subDays(24), $jneId, 'JNE-881234001', DeliveryStatus::Completed, [
            [$products->get('SKU/00005'), 4],
            [$products->get('SKU/00006'), 4],
        ], $taxPpn);

        $this->createSalesDelivery($company->id, $custKarya, $so2->id, $whJkt->id, 'DO/00002', $now->subDays(10), $sicepatId, 'SCP-771002981', DeliveryStatus::Shipped, [
            [$products->get('SKU/00001'), 12],
            [$products->get('SKU/00004'), 10],
        ], $taxPpn);

        // 4. Sales Invoices (spread across past 2 months and current month)
        $invoiceSpecs = [
            [
                'number' => 'INV/00001',
                'contact' => $custSinar,
                'order_id' => $so1->id,
                'date' => $now->subMonths(2)->startOfMonth()->addDays(10),
                'due' => $now->subMonths(2)->startOfMonth()->addDays(40),
                'status' => InvoiceStatus::Paid,
                'paid_ratio' => 1.0,
                'pay_account' => $bankAccount,
                'items' => [[$products->get('SKU/00005'), 3], [$products->get('SKU/00006'), 2]],
                'note' => 'Pelunasan invoice perangkat POS tahap awal',
            ],
            [
                'number' => 'INV/00002',
                'contact' => $custKarya,
                'order_id' => null,
                'date' => $now->subMonth()->startOfMonth()->addDays(6),
                'due' => $now->subMonth()->startOfMonth()->addDays(21),
                'status' => InvoiceStatus::Paid,
                'paid_ratio' => 1.0,
                'pay_account' => $bankAccount,
                'items' => [[$products->get('SKU/00001'), 20], [$products->get('SKU/00003'), 25]],
                'note' => 'Order grosir Surabaya bulan lalu',
            ],
            [
                'number' => 'INV/00003',
                'contact' => $custBerkah,
                'order_id' => null,
                'date' => $now->subDays(40),
                'due' => $now->subDays(10),
                'status' => InvoiceStatus::Unpaid,
                'paid_ratio' => 0.0,
                'pay_account' => $cashAccount,
                'items' => [[$products->get('SKU/00004'), 30], [$products->get('SKU/00002'), 10]],
                'note' => 'Menunggu konfirmasi transfer pelunasan (jatuh tempo)',
            ],
            [
                'number' => 'INV/00004',
                'contact' => $custMaju,
                'order_id' => null,
                'date' => $now->subDays(14),
                'due' => $now->addDays(16),
                'status' => InvoiceStatus::Partial,
                'paid_ratio' => 0.5,
                'pay_account' => $bankAccount,
                'items' => [[$products->get('SKU/00005'), 5], [$products->get('SKU/00004'), 15]],
                'note' => 'DP 50% diterima via transfer BCA',
            ],
            [
                'number' => 'INV/00005',
                'contact' => $custSinar,
                'order_id' => $so1->id,
                'date' => $now->subDays(5),
                'due' => $now->addDays(25),
                'status' => InvoiceStatus::Unpaid,
                'paid_ratio' => 0.0,
                'pay_account' => $bankAccount,
                'items' => [[$products->get('SKU/00005'), 4], [$products->get('SKU/00006'), 4]],
                'note' => 'Tagihan resmi atas SO/00001',
            ],
            [
                'number' => 'INV/00006',
                'contact' => $custKarya,
                'order_id' => $so2->id,
                'date' => $now->subDays(1),
                'due' => $now->addDays(14),
                'status' => InvoiceStatus::Paid,
                'paid_ratio' => 1.0,
                'pay_account' => $cashAccount,
                'items' => [[$products->get('SKU/00001'), 12], [$products->get('SKU/00003'), 15]],
                'note' => 'Pembayaran tunai diterima langsung saat pengantaran',
            ],
        ];

        foreach ($invoiceSpecs as $spec) {
            [$lines, $subtotal, $taxTotal, $total] = $this->buildItemPayloads($spec['items'], $taxPpn, false, $jakartaTagId);
            $paidAmount = round($total * $spec['paid_ratio'], 2);
            $remaining = round($total - $paidAmount, 2);

            $invoice = SalesInvoice::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $spec['number']],
                [
                    'contact_id' => $spec['contact']->id,
                    'sales_order_id' => $spec['order_id'],
                    'warehouse_id' => $whJkt->id,
                    'transaction_date' => $spec['date']->toDateString(),
                    'due_date' => $spec['due']->toDateString(),
                    'payment_term_id' => $net30Id,
                    'reference' => 'REF-'.$spec['number'],
                    'sales_person_id' => $salesPersonId,
                    'shipping_date' => $spec['date']->toDateString(),
                    'shipping_company_id' => $jneId,
                    'tag_per_item' => false,
                    'tax_inclusive' => false,
                    'subtotal' => $subtotal,
                    'extra_discount_mode' => DiscountMode::Rp,
                    'extra_discount_value' => 0,
                    'extra_discount_amount' => 0,
                    'shipping_fee' => 0,
                    'transaction_fee_amount' => 0,
                    'total' => $total,
                    'withholding_amount' => 0,
                    'down_payment_amount' => 0,
                    'remaining_amount' => $remaining,
                    'message' => $spec['note'],
                    'status' => $spec['status'],
                ],
            );

            if ($invoice->wasRecentlyCreated) {
                foreach ($lines as $line) {
                    $invoice->items()->create($line);
                }

                if ($arAccount && $revAccount) {
                    $journalLines = [
                        ['account_id' => $arAccount->id, 'description' => "Piutang {$invoice->number}", 'debit' => $total, 'credit' => 0, 'tag_id' => $jakartaTagId],
                        ['account_id' => $revAccount->id, 'description' => "Pendapatan Penjualan {$invoice->number}", 'debit' => 0, 'credit' => $subtotal, 'tag_id' => $jakartaTagId],
                    ];
                    if ($taxTotal > 0 && $vatOutAccount) {
                        $journalLines[] = ['account_id' => $vatOutAccount->id, 'description' => "PPN Keluaran {$invoice->number}", 'debit' => 0, 'credit' => $taxTotal, 'tag_id' => $jakartaTagId];
                    }

                    $cogs = $this->calculateCogs($spec['items']);
                    if ($cogs > 0 && $cogsAccount && $invAccount) {
                        $journalLines[] = ['account_id' => $cogsAccount->id, 'description' => "HPP {$invoice->number}", 'debit' => $cogs, 'credit' => 0, 'tag_id' => $jakartaTagId];
                        $journalLines[] = ['account_id' => $invAccount->id, 'description' => "Persediaan Keluar {$invoice->number}", 'debit' => 0, 'credit' => $cogs, 'tag_id' => $jakartaTagId];
                    }

                    $this->journalService->post(
                        $company->id,
                        $invoice,
                        $invoice->transaction_date,
                        $invoice->number,
                        "Faktur Penjualan {$invoice->number} - {$spec['contact']->name}",
                        $journalLines,
                    );
                }

                if ($paidAmount > 0 && $spec['pay_account'] && $arAccount) {
                    $payDate = $spec['date']->addDays(2);
                    if ($payDate->greaterThan($now)) {
                        $payDate = $now;
                    }

                    $payment = SalesInvoicePayment::query()->create([
                        'sales_invoice_id' => $invoice->id,
                        'account_id' => $spec['pay_account']->id,
                        'payment_date' => $payDate->toDateString(),
                        'amount' => $paidAmount,
                        'reference' => 'PAY-'.$invoice->number,
                        'notes' => 'Pembayaran diterima untuk '.$invoice->number,
                    ]);

                    $this->journalService->post(
                        $company->id,
                        $payment,
                        $payment->payment_date,
                        'PAY-'.$invoice->number,
                        "Penerimaan Pembayaran {$invoice->number}",
                        [
                            ['account_id' => $spec['pay_account']->id, 'description' => "Penerimaan {$invoice->number}", 'debit' => $paidAmount, 'credit' => 0, 'tag_id' => $jakartaTagId],
                            ['account_id' => $arAccount->id, 'description' => "Pelunasan Piutang {$invoice->number}", 'debit' => 0, 'credit' => $paidAmount, 'tag_id' => $jakartaTagId],
                        ],
                    );
                }
            }
        }
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }  $master
     * @param  Collection<string, Contact>  $contacts
     * @param  array{
     *     warehouses: Collection<string, Warehouse>,
     *     products: Collection<string, Product>
     * }  $inventory
     */
    private function seedPurchaseFlow(
        Company $company,
        $accounts,
        array $master,
        $contacts,
        array $inventory,
        CarbonImmutable $now,
    ): void {
        $whJkt = $inventory['warehouses']->get('GDG-JKT') ?? $inventory['warehouses']->first();
        $products = $inventory['products'];
        $taxPpn = $master['taxPpn'];
        $net30Id = $master['terms']->get('Net 30')?->id;
        $jneId = $master['shippers']->get('JNE Express')?->id;
        $jakartaTagId = $master['tags']->get('Jakarta')?->id;

        $apAccount = $accounts->get('2-20100');
        $invAccount = $accounts->get('1-10200');
        $vatInAccount = $accounts->get('1-10500');
        $bankAccount = $accounts->get('1-10002');

        $vendElec = $contacts->get('PT Sumber Elektronik Nusantara');
        $vendPaper = $contacts->get('CV Indo Paper & ATK');
        $vendKopi = $contacts->get('PT Kopi & Minuman Nusantara');

        if (! $vendElec || ! $vendPaper || ! $vendKopi || ! $whJkt) {
            return;
        }

        // 1. Purchase Quotes
        [$pq1Lines, $pq1Sub, , $pq1Total] = $this->buildItemPayloads([
            [$products->get('SKU/00005'), 10],
            [$products->get('SKU/00006'), 10],
        ], $taxPpn, true, $jakartaTagId);

        $pq1 = PurchaseQuote::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PQ/00001'],
            [
                'contact_id' => $vendElec->id,
                'transaction_date' => $now->subDays(22)->toDateString(),
                'due_date' => $now->subDays(7)->toDateString(),
                'payment_term_id' => $net30Id,
                'reference' => 'RFQ-EL-001',
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $pq1Sub,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $pq1Total,
                'message' => 'Permintaan harga restok perangkat kasir',
                'status' => 'approved',
            ],
        );
        if ($pq1->wasRecentlyCreated) {
            foreach ($pq1Lines as $line) {
                $pq1->items()->create($line);
            }
        }

        [$pq2Lines, $pq2Sub, , $pq2Total] = $this->buildItemPayloads([
            [$products->get('SKU/00001'), 30],
            [$products->get('SKU/00002'), 25],
        ], $taxPpn, true, $jakartaTagId);

        $pq2 = PurchaseQuote::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PQ/00002'],
            [
                'contact_id' => $vendKopi->id,
                'transaction_date' => $now->subDays(6)->toDateString(),
                'due_date' => $now->addDays(15)->toDateString(),
                'payment_term_id' => $net30Id,
                'reference' => 'RFQ-KP-002',
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $pq2Sub,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $pq2Total,
                'message' => 'Penawaran pengadaan stok kopi & matcha bulan berjalan',
                'status' => 'pending',
            ],
        );
        if ($pq2->wasRecentlyCreated) {
            foreach ($pq2Lines as $line) {
                $pq2->items()->create($line);
            }
        }

        // 2. Purchase Orders
        [$po1Lines, $po1Sub, , $po1Total] = $this->buildItemPayloads([
            [$products->get('SKU/00005'), 10],
            [$products->get('SKU/00006'), 10],
        ], $taxPpn, true, $jakartaTagId);

        $po1 = PurchaseOrder::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PO/00001'],
            [
                'contact_id' => $vendElec->id,
                'purchase_quote_id' => $pq1->id,
                'warehouse_id' => $whJkt->id,
                'transaction_date' => $now->subDays(20)->toDateString(),
                'due_date' => $now->addDays(10)->toDateString(),
                'payment_term_id' => $net30Id,
                'reference' => 'PO-EL-2026-01',
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $po1Sub,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $po1Total,
                'down_payment_amount' => 0,
                'remaining_amount' => 0,
                'message' => 'PO pengadaan printer thermal & scanner gudang Jakarta',
                'status' => PurchaseOrderStatus::Completed,
            ],
        );
        if ($po1->wasRecentlyCreated) {
            foreach ($po1Lines as $line) {
                $po1->items()->create($line);
            }
        }

        [$po2Lines, $po2Sub, , $po2Total] = $this->buildItemPayloads([
            [$products->get('SKU/00004'), 50],
            [$products->get('SKU/00010'), 40],
        ], $taxPpn, true, $jakartaTagId);

        $po2 = PurchaseOrder::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PO/00002'],
            [
                'contact_id' => $vendPaper->id,
                'purchase_quote_id' => null,
                'warehouse_id' => $whJkt->id,
                'transaction_date' => $now->subDays(4)->toDateString(),
                'due_date' => $now->addDays(26)->toDateString(),
                'payment_term_id' => $net30Id,
                'reference' => 'PO-ATK-2026-02',
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $po2Sub,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $po2Total,
                'down_payment_amount' => 0,
                'remaining_amount' => $po2Total,
                'message' => 'PO restok HVS & kemasan pouch',
                'status' => PurchaseOrderStatus::Approved,
            ],
        );
        if ($po2->wasRecentlyCreated) {
            foreach ($po2Lines as $line) {
                $po2->items()->create($line);
            }
        }

        // 3. Purchase Deliveries
        $pdo1 = PurchaseDelivery::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PDO/00001'],
            [
                'contact_id' => $vendElec->id,
                'purchase_order_id' => $po1->id,
                'warehouse_id' => $whJkt->id,
                'delivery_date' => $now->subDays(18)->toDateString(),
                'reference' => 'SJ-ELEC-901',
                'status' => DeliveryStatus::Completed,
                'message' => 'Diterima lengkap di Gudang Utama Jakarta',
            ],
        );
        if ($pdo1->wasRecentlyCreated) {
            foreach ($po1Lines as $line) {
                $pdo1->items()->create($line);
            }
        }

        $pdo2 = PurchaseDelivery::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'PDO/00002'],
            [
                'contact_id' => $vendPaper->id,
                'purchase_order_id' => $po2->id,
                'warehouse_id' => $whJkt->id,
                'delivery_date' => $now->subDays(2)->toDateString(),
                'reference' => 'SJ-ATK-118',
                'status' => DeliveryStatus::Open,
                'message' => 'Dalam perjalanan menuju Gudang Utama Jakarta',
            ],
        );
        if ($pdo2->wasRecentlyCreated) {
            foreach ($po2Lines as $line) {
                $pdo2->items()->create($line);
            }
        }

        // 4. Purchase Invoices
        $billSpecs = [
            [
                'number' => 'BILL/00001',
                'contact' => $vendElec,
                'order_id' => $po1->id,
                'date' => $now->subMonth()->startOfMonth()->addDays(12),
                'due' => $now->subMonth()->startOfMonth()->addDays(42),
                'status' => InvoiceStatus::Paid,
                'paid_ratio' => 1.0,
                'items' => [[$products->get('SKU/00005'), 10], [$products->get('SKU/00006'), 10]],
                'note' => 'Tagihan pembelian perangkat POS & scanner',
            ],
            [
                'number' => 'BILL/00002',
                'contact' => $vendKopi,
                'order_id' => null,
                'date' => $now->subDays(37),
                'due' => $now->subDays(7),
                'status' => InvoiceStatus::Unpaid,
                'paid_ratio' => 0.0,
                'items' => [[$products->get('SKU/00001'), 35], [$products->get('SKU/00003'), 40]],
                'note' => 'Pembelian bahan minuman bulan lalu (jatuh tempo)',
            ],
            [
                'number' => 'BILL/00003',
                'contact' => $vendPaper,
                'order_id' => $po2->id,
                'date' => $now->subDays(11),
                'due' => $now->addDays(19),
                'status' => InvoiceStatus::Partial,
                'paid_ratio' => 0.4,
                'items' => [[$products->get('SKU/00004'), 50], [$products->get('SKU/00002'), 20]],
                'note' => 'Pembayaran uang muka 40% ke CV Indo Paper & ATK',
            ],
            [
                'number' => 'BILL/00004',
                'contact' => $vendKopi,
                'order_id' => null,
                'date' => $now->subDays(3),
                'due' => $now->addDays(27),
                'status' => InvoiceStatus::Unpaid,
                'paid_ratio' => 0.0,
                'items' => [[$products->get('SKU/00002'), 20], [$products->get('SKU/00001'), 15]],
                'note' => 'Restok kopi & matcha mingguan',
            ],
        ];

        foreach ($billSpecs as $spec) {
            [$lines, $subtotal, $taxTotal, $total] = $this->buildItemPayloads($spec['items'], $taxPpn, true, $jakartaTagId);
            $paidAmount = round($total * $spec['paid_ratio'], 2);
            $remaining = round($total - $paidAmount, 2);

            $bill = PurchaseInvoice::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $spec['number']],
                [
                    'contact_id' => $spec['contact']->id,
                    'purchase_order_id' => $spec['order_id'],
                    'warehouse_id' => $whJkt->id,
                    'transaction_date' => $spec['date']->toDateString(),
                    'due_date' => $spec['due']->toDateString(),
                    'payment_term_id' => $net30Id,
                    'reference' => 'SUP-'.$spec['number'],
                    'shipping_date' => $spec['date']->toDateString(),
                    'shipping_company_id' => $jneId,
                    'tag_per_item' => false,
                    'tax_inclusive' => false,
                    'subtotal' => $subtotal,
                    'extra_discount_amount' => 0,
                    'shipping_fee' => 0,
                    'transaction_fee_amount' => 0,
                    'total' => $total,
                    'withholding_amount' => 0,
                    'down_payment_amount' => 0,
                    'remaining_amount' => $remaining,
                    'message' => $spec['note'],
                    'status' => $spec['status'],
                ],
            );

            if ($bill->wasRecentlyCreated) {
                foreach ($lines as $line) {
                    $bill->items()->create($line);
                }

                if ($apAccount && $invAccount) {
                    $journalLines = [
                        ['account_id' => $invAccount->id, 'description' => "Persediaan Masuk {$bill->number}", 'debit' => $subtotal, 'credit' => 0, 'tag_id' => $jakartaTagId],
                        ['account_id' => $apAccount->id, 'description' => "Hutang Pembelian {$bill->number}", 'debit' => 0, 'credit' => $total, 'tag_id' => $jakartaTagId],
                    ];
                    if ($taxTotal > 0 && $vatInAccount) {
                        $journalLines[] = ['account_id' => $vatInAccount->id, 'description' => "PPN Masukan {$bill->number}", 'debit' => $taxTotal, 'credit' => 0, 'tag_id' => $jakartaTagId];
                    }

                    $this->journalService->post(
                        $company->id,
                        $bill,
                        $bill->transaction_date,
                        $bill->number,
                        "Tagihan Pembelian {$bill->number} - {$spec['contact']->name}",
                        $journalLines,
                    );
                }

                if ($paidAmount > 0 && $bankAccount && $apAccount) {
                    $payDate = $spec['date']->addDays(3);
                    if ($payDate->greaterThan($now)) {
                        $payDate = $now;
                    }

                    $payment = PurchaseInvoicePayment::query()->create([
                        'purchase_invoice_id' => $bill->id,
                        'account_id' => $bankAccount->id,
                        'payment_date' => $payDate->toDateString(),
                        'amount' => $paidAmount,
                        'reference' => 'BPAY-'.$bill->number,
                        'notes' => 'Pembayaran tagihan '.$bill->number,
                    ]);

                    $this->journalService->post(
                        $company->id,
                        $payment,
                        $payment->payment_date,
                        'BPAY-'.$bill->number,
                        "Pembayaran Hutang {$bill->number}",
                        [
                            ['account_id' => $apAccount->id, 'description' => "Pelunasan Hutang {$bill->number}", 'debit' => $paidAmount, 'credit' => 0, 'tag_id' => $jakartaTagId],
                            ['account_id' => $bankAccount->id, 'description' => "Keluar Bank {$bill->number}", 'debit' => 0, 'credit' => $paidAmount, 'tag_id' => $jakartaTagId],
                        ],
                    );
                }
            }
        }
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }  $master
     * @param  Collection<string, Contact>  $contacts
     */
    private function seedExpenses(
        Company $company,
        $accounts,
        array $master,
        $contacts,
        CarbonImmutable $now,
    ): void {
        $expenseAccount = $accounts->get('6-60000');
        $feeAccount = $accounts->get('6-60200') ?? $expenseAccount;
        $bankAccount = $accounts->get('1-10002');
        $cashAccount = $accounts->get('1-10001');
        $apAccount = $accounts->get('2-20100');
        $opsTagId = $master['tags']->get('Operasional')?->id;

        if (! $expenseAccount || ! $bankAccount || ! $cashAccount || ! $apAccount) {
            return;
        }

        $payeeVendor = $contacts->get('CV Indo Paper & ATK');
        $payeeEmployee = $contacts->get('Budi Santoso');

        $expenseSpecs = [
            [
                'number' => 'EXP/00001',
                'date' => $now->subMonth()->startOfMonth()->addDays(4),
                'paid_from' => $bankAccount,
                'pay_later' => false,
                'contact_id' => $payeeVendor?->id,
                'status' => 'paid',
                'account' => $expenseAccount,
                'amount' => 8500000,
                'desc' => 'Sewa kantor & gudang operasional bulan lalu',
            ],
            [
                'number' => 'EXP/00002',
                'date' => $now->subMonth()->startOfMonth()->addDays(14),
                'paid_from' => $bankAccount,
                'pay_later' => false,
                'contact_id' => null,
                'status' => 'paid',
                'account' => $expenseAccount,
                'amount' => 2150000,
                'desc' => 'Listrik PLN, air, dan internet fiber kantor',
            ],
            [
                'number' => 'EXP/00003',
                'date' => $now->subDays(12),
                'paid_from' => $bankAccount,
                'pay_later' => false,
                'contact_id' => null,
                'status' => 'paid',
                'account' => $feeAccount,
                'amount' => 3200000,
                'desc' => 'Biaya iklan digital & promosi marketplace bulan ini',
            ],
            [
                'number' => 'EXP/00004',
                'date' => $now->subDays(5),
                'paid_from' => $cashAccount,
                'pay_later' => false,
                'contact_id' => $payeeEmployee?->id,
                'status' => 'paid',
                'account' => $expenseAccount,
                'amount' => 1450000,
                'desc' => 'Reimburse BBM, tol, dan operasional kurir Jakarta',
            ],
            [
                'number' => 'EXP/00005',
                'date' => $now->subDays(2),
                'paid_from' => $bankAccount,
                'pay_later' => true,
                'contact_id' => $payeeVendor?->id,
                'status' => 'unpaid',
                'account' => $expenseAccount,
                'amount' => 1800000,
                'desc' => 'Tagihan jasa kebersihan & keamanan gudang (belum dibayar)',
            ],
        ];

        foreach ($expenseSpecs as $spec) {
            $amount = (float) $spec['amount'];
            $expense = Expense::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $spec['number']],
                [
                    'paid_from_account_id' => $spec['pay_later'] ? null : $spec['paid_from']->id,
                    'pay_later' => $spec['pay_later'],
                    'contact_id' => $spec['contact_id'],
                    'transaction_date' => $spec['date']->toDateString(),
                    'reference' => 'BIAYA-'.$spec['number'],
                    'tag_per_item' => false,
                    'tax_inclusive' => false,
                    'subtotal' => $amount,
                    'withholding_amount' => 0,
                    'total' => $amount,
                    'remaining_amount' => $spec['pay_later'] ? $amount : 0,
                    'message' => $spec['desc'],
                    'status' => $spec['status'],
                ],
            );

            if ($expense->wasRecentlyCreated) {
                $expense->items()->create([
                    'account_id' => $spec['account']->id,
                    'description' => $spec['desc'],
                    'tax_id' => null,
                    'tax_amount' => 0,
                    'amount' => $amount,
                    'tag_id' => $opsTagId,
                ]);

                $creditAccountId = $spec['pay_later'] ? $apAccount->id : $spec['paid_from']->id;
                $this->journalService->post(
                    $company->id,
                    $expense,
                    $expense->transaction_date,
                    $expense->number,
                    "Biaya {$expense->number}: {$spec['desc']}",
                    [
                        ['account_id' => $spec['account']->id, 'description' => $spec['desc'], 'debit' => $amount, 'credit' => 0, 'tag_id' => $opsTagId],
                        ['account_id' => $creditAccountId, 'description' => "Pembayaran {$expense->number}", 'debit' => 0, 'credit' => $amount, 'tag_id' => $opsTagId],
                    ],
                );
            }
        }
    }

    /**
     * @param  Collection<string, Account>  $accounts
     */
    private function seedFixedAssets(Company $company, $accounts, CarbonImmutable $now): void
    {
        $assetAcc = $accounts->get('1-10705');
        $accumAcc = $accounts->get('1-10799');
        $depExpAcc = $accounts->get('6-60100');
        $bankAcc = $accounts->get('1-10002');
        $equityAcc = $accounts->get('3-30000');

        if (! $assetAcc || ! $accumAcc || ! $depExpAcc || ! $bankAcc || ! $equityAcc) {
            return;
        }

        // FA/00001 - Registered with 2 depreciation periods
        $fa1PurchasePrice = 28000000.0;
        $fa1MonthlyDep = 500000.0;
        $fa1Accum = 1000000.0;
        $fa1 = FixedAsset::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'FA/00001'],
            [
                'name' => 'MacBook Pro 14 M3 Operasional Keuangan',
                'purchase_date' => $now->subMonths(3)->startOfMonth()->toDateString(),
                'purchase_price' => $fa1PurchasePrice,
                'asset_account_id' => $assetAcc->id,
                'credit_account_id' => $bankAcc->id,
                'description' => 'Laptop utama tim keuangan dan akuntansi',
                'reference' => 'INV-APL-2026-01',
                'no_depreciation' => false,
                'accum_dep_account_id' => $accumAcc->id,
                'dep_expense_account_id' => $depExpAcc->id,
                'dep_rate_per_year' => 25,
                'useful_life_months' => 48,
                'useful_life_end_date' => $now->addMonths(45)->toDateString(),
                'dep_method' => 'straight_line',
                'dep_start_date' => $now->subMonths(2)->startOfMonth()->toDateString(),
                'initial_accum_dep' => 0,
                'residual_value' => 4000000,
                'book_value' => $fa1PurchasePrice - $fa1Accum,
                'status' => FixedAssetStatus::Registered,
            ],
        );

        if ($fa1->wasRecentlyCreated) {
            $this->journalService->post(
                $company->id,
                $fa1,
                $fa1->purchase_date,
                $fa1->number,
                "Perolehan Aset Tetap {$fa1->number} - {$fa1->name}",
                [
                    ['account_id' => $assetAcc->id, 'description' => $fa1->name, 'debit' => $fa1PurchasePrice, 'credit' => 0],
                    ['account_id' => $bankAcc->id, 'description' => "Pembelian {$fa1->number}", 'debit' => 0, 'credit' => $fa1PurchasePrice],
                ],
            );

            $dep1 = $fa1->depreciations()->create([
                'period_date' => $now->subMonths(2)->endOfMonth()->toDateString(),
                'amount' => $fa1MonthlyDep,
                'accumulated_amount' => 500000,
                'book_value_after' => 27500000,
            ]);
            $this->journalService->post(
                $company->id,
                $dep1,
                $dep1->period_date,
                $fa1->number.'-DEP1',
                "Penyusutan {$fa1->name} Periode 1",
                [
                    ['account_id' => $depExpAcc->id, 'description' => "Beban Penyusutan {$fa1->number}", 'debit' => $fa1MonthlyDep, 'credit' => 0],
                    ['account_id' => $accumAcc->id, 'description' => "Akumulasi Penyusutan {$fa1->number}", 'debit' => 0, 'credit' => $fa1MonthlyDep],
                ],
            );

            $dep2 = $fa1->depreciations()->create([
                'period_date' => $now->subMonth()->endOfMonth()->toDateString(),
                'amount' => $fa1MonthlyDep,
                'accumulated_amount' => 1000000,
                'book_value_after' => 27000000,
            ]);
            $this->journalService->post(
                $company->id,
                $dep2,
                $dep2->period_date,
                $fa1->number.'-DEP2',
                "Penyusutan {$fa1->name} Periode 2",
                [
                    ['account_id' => $depExpAcc->id, 'description' => "Beban Penyusutan {$fa1->number}", 'debit' => $fa1MonthlyDep, 'credit' => 0],
                    ['account_id' => $accumAcc->id, 'description' => "Akumulasi Penyusutan {$fa1->number}", 'debit' => 0, 'credit' => $fa1MonthlyDep],
                ],
            );
        }

        // FA/00002 - Registered with 1 depreciation period
        $fa2 = FixedAsset::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'FA/00002'],
            [
                'name' => 'Rak Gudang Baja & Meja Operasional',
                'purchase_date' => $now->subMonths(2)->startOfMonth()->toDateString(),
                'purchase_price' => 15000000,
                'asset_account_id' => $assetAcc->id,
                'credit_account_id' => $equityAcc->id,
                'description' => 'Rak penyimpanan besi 5 tingkat untuk Gudang Utama Jakarta',
                'reference' => 'RAK-GDG-02',
                'no_depreciation' => false,
                'accum_dep_account_id' => $accumAcc->id,
                'dep_expense_account_id' => $depExpAcc->id,
                'dep_rate_per_year' => 20,
                'useful_life_months' => 60,
                'useful_life_end_date' => $now->addMonths(58)->toDateString(),
                'dep_method' => 'straight_line',
                'dep_start_date' => $now->subMonth()->startOfMonth()->toDateString(),
                'initial_accum_dep' => 0,
                'residual_value' => 0,
                'book_value' => 14750000,
                'status' => FixedAssetStatus::Registered,
            ],
        );

        if ($fa2->wasRecentlyCreated) {
            $this->journalService->post(
                $company->id,
                $fa2,
                $fa2->purchase_date,
                $fa2->number,
                "Perolehan Aset Tetap {$fa2->number} - {$fa2->name}",
                [
                    ['account_id' => $assetAcc->id, 'description' => $fa2->name, 'debit' => 15000000, 'credit' => 0],
                    ['account_id' => $equityAcc->id, 'description' => "Kontribusi Aset {$fa2->number}", 'debit' => 0, 'credit' => 15000000],
                ],
            );

            $dep = $fa2->depreciations()->create([
                'period_date' => $now->subMonth()->endOfMonth()->toDateString(),
                'amount' => 250000,
                'accumulated_amount' => 250000,
                'book_value_after' => 14750000,
            ]);
            $this->journalService->post(
                $company->id,
                $dep,
                $dep->period_date,
                $fa2->number.'-DEP1',
                "Penyusutan {$fa2->name} Periode 1",
                [
                    ['account_id' => $depExpAcc->id, 'description' => "Beban Penyusutan {$fa2->number}", 'debit' => 250000, 'credit' => 0],
                    ['account_id' => $accumAcc->id, 'description' => "Akumulasi Penyusutan {$fa2->number}", 'debit' => 0, 'credit' => 250000],
                ],
            );
        }

        // FA/00003 - Draft asset awaiting registration
        FixedAsset::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'FA/00003'],
            [
                'name' => 'Paket Komputer Kasir & Scanner Barcode',
                'purchase_date' => $now->subDays(5)->toDateString(),
                'purchase_price' => 6500000,
                'asset_account_id' => $assetAcc->id,
                'credit_account_id' => $bankAcc->id,
                'description' => 'Perangkat kasir tambahan untuk Outlet Cabang Surabaya',
                'reference' => 'DRAFT-FA-03',
                'no_depreciation' => false,
                'accum_dep_account_id' => $accumAcc->id,
                'dep_expense_account_id' => $depExpAcc->id,
                'dep_rate_per_year' => 25,
                'useful_life_months' => 48,
                'dep_method' => 'straight_line',
                'initial_accum_dep' => 0,
                'residual_value' => 500000,
                'book_value' => 6500000,
                'status' => FixedAssetStatus::Draft,
            ],
        );
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }  $master
     * @param  Collection<string, Contact>  $contacts
     * @param  array{
     *     warehouses: Collection<string, Warehouse>,
     *     products: Collection<string, Product>
     * }  $inventory
     */
    private function seedPosAndCashier(
        Company $company,
        User $user,
        $accounts,
        array $master,
        $contacts,
        array $inventory,
        CarbonImmutable $now,
    ): void {
        $whJkt = $inventory['warehouses']->get('GDG-JKT') ?? $inventory['warehouses']->first();
        $whSby = $inventory['warehouses']->get('GDG-SBY') ?? $whJkt;
        $cashAcc = $accounts->get('1-10001');
        $bankAcc = $accounts->get('1-10002');
        $expAcc = $accounts->get('6-60000');
        $revAcc = $accounts->get('4-40000');
        $feeAcc = $accounts->get('6-60200') ?? $expAcc;

        if (! $whJkt || ! $whSby || ! $cashAcc || ! $bankAcc || ! $expAcc || ! $revAcc || ! $feeAcc) {
            return;
        }

        $outletMain = PosOutlet::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Default Outlet'],
            ['is_default' => true],
        );
        $outletMain->update([
            'code' => 'OUT-JKT',
            'address' => 'Jl. Jenderal Sudirman Kav. 45, Jakarta Selatan',
            'phone' => '021-55889901',
            'warehouse_id' => $whJkt->id,
            'cash_account_id' => $cashAcc->id,
            'is_default' => true,
            'is_active' => true,
        ]);

        $outletSby = PosOutlet::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Outlet Cabang Surabaya'],
            [
                'code' => 'OUT-SBY',
                'address' => 'Jl. Basuki Rahmat No. 112, Surabaya',
                'phone' => '031-5342299',
                'warehouse_id' => $whSby->id,
                'cash_account_id' => $cashAcc->id,
                'is_default' => false,
                'is_active' => true,
            ],
        );

        $favSkus = ['SKU/00001', 'SKU/00002', 'SKU/00003', 'SKU/00004', 'SKU/00005'];
        foreach ($favSkus as $idx => $sku) {
            $product = $inventory['products']->get($sku);
            if ($product) {
                PosProductFavorite::query()->firstOrCreate(
                    ['company_id' => $company->id, 'product_id' => $product->id],
                    ['sort_order' => $idx + 1],
                );
            }
        }

        $posCustomer = $contacts->get('POS Customer');
        $tagJakartaId = $master['tags']->get('Jakarta')?->id;
        PosSetting::query()->updateOrCreate(
            ['company_id' => $company->id],
            [
                'auto_sync_journal' => true,
                'default_customer_id' => $posCustomer?->id,
                'spend_account_id' => $expAcc->id,
                'receive_account_id' => $revAcc->id,
                'open_shift_account_id' => $cashAcc->id,
                'close_shift_account_id' => $bankAcc->id,
                'payment_account_id' => $cashAcc->id,
                'sales_tag_ids' => $tagJakartaId ? [$tagJakartaId] : [],
                'service_charge_percent' => 5,
                'receipt_header' => "PT NUSANTARA NIAGA SEJAHTERA\nOutlet Utama Sudirman\nTelp: 021-55889901",
                'receipt_footer' => "Terima kasih telah berbelanja!\nBarang yang sudah dibeli tidak dapat dikembalikan kecuali cacat produksi.",
                'ojol_enabled' => true,
                'ojol_markup_percent' => 15,
                'ojol_fee_account_id' => $feeAcc->id,
                'cashier_config' => [
                    'auto_print_receipt' => true,
                    'allow_negative_stock' => false,
                    'default_order_type' => 'free_table',
                ],
            ],
        );

        PosOjolChannel::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'GoFood'],
            [
                'outlet_ids' => [$outletMain->id],
                'tax_mode' => 'all',
                'price_mode' => 'markup',
                'price_value' => 20,
                'price_unit' => 'percent',
                'apply_scope' => 'all',
                'is_active' => true,
            ],
        );
        PosOjolChannel::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'GrabFood'],
            [
                'outlet_ids' => [$outletMain->id, $outletSby->id],
                'tax_mode' => 'all',
                'price_mode' => 'markup',
                'price_value' => 15,
                'price_unit' => 'percent',
                'apply_scope' => 'all',
                'is_active' => true,
            ],
        );
        PosOjolChannel::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'ShopeeFood'],
            [
                'outlet_ids' => [$outletMain->id],
                'tax_mode' => 'partial',
                'price_mode' => 'markup',
                'price_value' => 15,
                'price_unit' => 'percent',
                'apply_scope' => 'all',
                'is_active' => false,
            ],
        );

        $shift1 = PosShift::query()->firstOrCreate(
            ['company_id' => $company->id, 'pos_outlet_id' => $outletMain->id, 'shift_number' => 1],
            [
                'user_id' => $user->id,
                'opened_at' => $now->subDay()->setTime(8, 0),
                'closed_at' => $now->subDay()->setTime(21, 0),
                'opening_cash' => 500000,
                'closing_cash' => 1192000,
                'expected_cash' => 1192000,
                'status' => 'closed',
                'notes' => 'Shift harian selesai tanpa selisih kas.',
            ],
        );

        $shift2 = PosShift::query()->firstOrCreate(
            ['company_id' => $company->id, 'pos_outlet_id' => $outletMain->id, 'shift_number' => 2],
            [
                'user_id' => $user->id,
                'opened_at' => $now->setTime(8, 30),
                'closed_at' => null,
                'opening_cash' => 500000,
                'closing_cash' => null,
                'expected_cash' => 765000,
                'status' => 'open',
                'notes' => 'Shift aktif pagi — kasir utama Sudirman',
            ],
        );

        if (PosCashMovement::query()->where('pos_shift_id', $shift2->id)->doesntExist()) {
            PosCashMovement::query()->create([
                'company_id' => $company->id,
                'pos_shift_id' => $shift2->id,
                'pos_outlet_id' => $outletMain->id,
                'type' => 'in',
                'amount' => 200000,
                'tag_id' => $tagJakartaId,
                'description' => 'Tambahan uang kembalian pecahan kecil',
                'user_id' => $user->id,
            ]);
            PosCashMovement::query()->create([
                'company_id' => $company->id,
                'pos_shift_id' => $shift2->id,
                'pos_outlet_id' => $outletMain->id,
                'type' => 'out',
                'amount' => 85000,
                'tag_id' => $tagJakartaId,
                'description' => 'Pembelian es batu dan plastik kantong mendadak',
                'user_id' => $user->id,
            ]);
        }

        $p1 = $inventory['products']->get('SKU/00001');
        $p2 = $inventory['products']->get('SKU/00002');
        $p3 = $inventory['products']->get('SKU/00003');
        $p4 = $inventory['products']->get('SKU/00004');
        $p5 = $inventory['products']->get('SKU/00005');

        if (! $p1 || ! $p2 || ! $p3 || ! $p4 || ! $p5) {
            return;
        }

        $posOrderSpecs = [
            [
                'number' => 'POS/00001',
                'shift_id' => $shift1->id,
                'date' => $now->subDay()->setTime(11, 15),
                'payment_method' => 'cash',
                'order_type' => 'free_table',
                'payment_type' => 'paid',
                'status' => 'paid',
                'discount' => 0,
                'paid_amount' => 700000,
                'notes' => 'Transaksi tunai walk-in',
                'items' => [[$p1, 2], [$p2, 2], [$p3, 2]],
            ],
            [
                'number' => 'POS/00002',
                'shift_id' => $shift1->id,
                'date' => $now->subDay()->setTime(15, 40),
                'payment_method' => 'qris',
                'order_type' => 'take_away',
                'payment_type' => 'paid',
                'status' => 'paid',
                'discount' => 10000,
                'paid_amount' => null,
                'notes' => 'Pembayaran QRIS Dinamis BCA',
                'items' => [[$p1, 1], [$p4, 3]],
            ],
            [
                'number' => 'POS/00003',
                'shift_id' => $shift2->id,
                'date' => $now->setTime(9, 45),
                'payment_method' => 'transfer',
                'order_type' => 'dine_in',
                'payment_type' => 'paid',
                'status' => 'paid',
                'discount' => 0,
                'paid_amount' => null,
                'notes' => 'Transfer langsung pembelian printer thermal + kertas',
                'items' => [[$p5, 1], [$p4, 2]],
            ],
            [
                'number' => 'POS/00004',
                'shift_id' => $shift2->id,
                'date' => $now->setTime(10, 30),
                'payment_method' => 'cash',
                'order_type' => 'dine_in',
                'payment_type' => 'unpaid',
                'status' => 'open',
                'discount' => 0,
                'paid_amount' => 0,
                'notes' => 'Meja 04 — pesanan sedang disiapkan',
                'items' => [[$p1, 1], [$p2, 1]],
            ],
            [
                'number' => 'POS/00005',
                'shift_id' => $shift2->id,
                'date' => $now->setTime(11, 5),
                'payment_method' => 'cash',
                'order_type' => 'free_table',
                'payment_type' => 'paid',
                'status' => 'void',
                'discount' => 0,
                'paid_amount' => 0,
                'notes' => 'Dibatalkan pelanggan sebelum struk dicetak',
                'items' => [[$p3, 2]],
            ],
        ];

        foreach ($posOrderSpecs as $spec) {
            $subtotal = 0.0;
            foreach ($spec['items'] as [$prod, $qty]) {
                $subtotal += ((float) $prod->sales_price) * $qty;
            }
            $taxAmount = round(max(0.0, $subtotal - $spec['discount']) * 0.11, 2);
            $total = round(max(0.0, $subtotal - $spec['discount'] + $taxAmount), 2);
            $paid = $spec['status'] === 'paid'
                ? ($spec['paid_amount'] ?? $total)
                : (float) $spec['paid_amount'];
            $change = $spec['status'] === 'paid' && $paid > $total ? round($paid - $total, 2) : 0.0;

            $order = PosOrder::query()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $spec['number']],
                [
                    'pos_outlet_id' => $outletMain->id,
                    'pos_shift_id' => $spec['shift_id'],
                    'contact_id' => $posCustomer?->id,
                    'order_date' => $spec['date'],
                    'payment_method' => $spec['payment_method'],
                    'order_type' => $spec['order_type'],
                    'payment_type' => $spec['payment_type'],
                    'status' => $spec['status'],
                    'subtotal' => $subtotal,
                    'discount_amount' => $spec['discount'],
                    'tax_amount' => $taxAmount,
                    'shipping_fee' => 0,
                    'service_charge' => 0,
                    'tax_inclusive' => false,
                    'notes' => $spec['notes'],
                    'total' => $total,
                    'paid_amount' => $paid,
                    'change_amount' => $change,
                    'payment_details' => ['method' => $spec['payment_method']],
                    'cashier_id' => $user->id,
                ],
            );

            if ($order->wasRecentlyCreated) {
                foreach ($spec['items'] as [$prod, $qty]) {
                    $unitPrice = (float) $prod->sales_price;
                    $order->items()->create([
                        'product_id' => $prod->id,
                        'custom_name' => $prod->name,
                        'qty' => $qty,
                        'unit_price' => $unitPrice,
                        'total' => round($unitPrice * $qty, 2),
                    ]);
                }
            }
        }
    }

    private function advanceAutoNumberFormats(Company $company): void
    {
        $minimumNextNumbers = [
            'sales_quote' => 4,
            'sales_order' => 4,
            'sales_delivery' => 3,
            'sales_invoice' => 7,
            'purchase_quote' => 3,
            'purchase_order' => 3,
            'purchase_delivery' => 3,
            'purchase_invoice' => 5,
            'expense' => 6,
            'manual_journal' => 3,
            'fixed_asset' => 4,
            'warehouse_transfer' => 2,
            'product' => 11,
        ];

        foreach ($minimumNextNumbers as $entityType => $minNext) {
            $format = AutoNumberFormat::query()
                ->where('company_id', $company->id)
                ->where('entity_type', $entityType)
                ->first();

            if ($format && $format->next_number < $minNext) {
                $format->update(['next_number' => $minNext]);
            }
        }
    }

    /**
     * @param  array<int, array{0: Product|null, 1: int}>  $rawItems
     * @return array{
     *     0: array<int, array<string, mixed>>,
     *     1: float,
     *     2: float,
     *     3: float
     * }
     */
    private function buildItemPayloads(array $rawItems, Tax $taxPpn, bool $isPurchase, ?int $tagId): array
    {
        $lines = [];
        $subtotal = 0.0;
        $taxTotal = 0.0;

        foreach ($rawItems as [$product, $qty]) {
            if (! $product) {
                continue;
            }
            $unitPrice = (float) ($isPurchase ? $product->purchase_price : $product->sales_price);
            $lineSub = round($unitPrice * $qty, 2);
            $taxAmount = round($lineSub * ((float) $taxPpn->rate / 100), 2);
            $lineTotal = round($lineSub + $taxAmount, 2);

            $subtotal += $lineSub;
            $taxTotal += $taxAmount;

            $lines[] = [
                'product_id' => $product->id,
                'description' => $product->name,
                'qty' => $qty,
                'unit_id' => $product->unit_id,
                'discount_mode' => DiscountMode::Rp,
                'discount_value' => 0,
                'discount_amount' => 0,
                'unit_price' => $unitPrice,
                'tax_id' => $taxPpn->id,
                'tax_amount' => $taxAmount,
                'total' => $lineTotal,
                'tag_id' => $tagId,
            ];
        }

        return [$lines, round($subtotal, 2), round($taxTotal, 2), round($subtotal + $taxTotal, 2)];
    }

    /**
     * @param  array<int, array{0: Product|null, 1: int}>  $rawItems
     */
    private function calculateCogs(array $rawItems): float
    {
        $cogs = 0.0;
        foreach ($rawItems as [$product, $qty]) {
            if ($product) {
                $cogs += round(((float) $product->purchase_price) * $qty, 2);
            }
        }

        return round($cogs, 2);
    }

    /**
     * @param  array<int, array{0: Product|null, 1: int}>  $items
     */
    private function createSalesQuote(
        int $companyId,
        Contact $contact,
        string $number,
        CarbonImmutable $date,
        CarbonImmutable $expiry,
        SalesQuoteStatus $status,
        array $items,
        Tax $taxPpn,
        ?int $termId,
        ?int $salesPersonId,
        ?int $shipperId,
        ?int $tagId,
        string $message,
    ): SalesQuote {
        [$lines, $subtotal, , $total] = $this->buildItemPayloads($items, $taxPpn, false, $tagId);

        $quote = SalesQuote::query()->firstOrCreate(
            ['company_id' => $companyId, 'number' => $number],
            [
                'contact_id' => $contact->id,
                'transaction_date' => $date->toDateString(),
                'expiry_date' => $expiry->toDateString(),
                'payment_term_id' => $termId,
                'reference' => 'REF-'.$number,
                'sales_person_id' => $salesPersonId,
                'shipping_date' => $date->addDays(2)->toDateString(),
                'shipping_company_id' => $shipperId,
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $subtotal,
                'extra_discount_mode' => DiscountMode::Rp,
                'extra_discount_value' => 0,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $total,
                'message' => $message,
                'status' => $status,
            ],
        );

        if ($quote->wasRecentlyCreated) {
            foreach ($lines as $line) {
                $quote->items()->create($line);
            }
        }

        return $quote;
    }

    /**
     * @param  array<int, array{0: Product|null, 1: int}>  $items
     */
    private function createSalesOrder(
        int $companyId,
        Contact $contact,
        ?int $quoteId,
        string $number,
        CarbonImmutable $date,
        CarbonImmutable $due,
        SalesOrderStatus $status,
        array $items,
        Tax $taxPpn,
        ?int $termId,
        ?int $salesPersonId,
        ?int $shipperId,
        string $message,
    ): SalesOrder {
        [$lines, $subtotal, , $total] = $this->buildItemPayloads($items, $taxPpn, false, null);

        $order = SalesOrder::query()->firstOrCreate(
            ['company_id' => $companyId, 'number' => $number],
            [
                'contact_id' => $contact->id,
                'sales_quote_id' => $quoteId,
                'transaction_date' => $date->toDateString(),
                'due_date' => $due->toDateString(),
                'payment_term_id' => $termId,
                'reference' => 'REF-'.$number,
                'sales_person_id' => $salesPersonId,
                'shipping_date' => $date->addDay()->toDateString(),
                'shipping_company_id' => $shipperId,
                'tag_per_item' => false,
                'tax_inclusive' => false,
                'subtotal' => $subtotal,
                'extra_discount_mode' => DiscountMode::Rp,
                'extra_discount_value' => 0,
                'extra_discount_amount' => 0,
                'shipping_fee' => 0,
                'transaction_fee_amount' => 0,
                'total' => $total,
                'down_payment_amount' => 0,
                'remaining_amount' => $status === SalesOrderStatus::Completed ? 0 : $total,
                'message' => $message,
                'status' => $status,
            ],
        );

        if ($order->wasRecentlyCreated) {
            foreach ($lines as $line) {
                $order->items()->create($line);
            }
        }

        return $order;
    }

    /**
     * @param  array<int, array{0: Product|null, 1: int}>  $items
     */
    private function createSalesDelivery(
        int $companyId,
        Contact $contact,
        ?int $orderId,
        int $warehouseId,
        string $number,
        CarbonImmutable $date,
        ?int $shipperId,
        string $trackingNumber,
        DeliveryStatus $status,
        array $items,
        Tax $taxPpn,
    ): SalesDelivery {
        [$lines] = $this->buildItemPayloads($items, $taxPpn, false, null);

        $delivery = SalesDelivery::query()->firstOrCreate(
            ['company_id' => $companyId, 'number' => $number],
            [
                'contact_id' => $contact->id,
                'sales_order_id' => $orderId,
                'warehouse_id' => $warehouseId,
                'delivery_date' => $date->toDateString(),
                'reference' => 'SJ-'.$number,
                'shipping_company_id' => $shipperId,
                'tracking_number' => $trackingNumber,
                'status' => $status,
                'message' => 'Pengiriman pesanan via ekspedisi terdaftar',
            ],
        );

        if ($delivery->wasRecentlyCreated) {
            foreach ($lines as $line) {
                $delivery->items()->create($line);
            }
        }

        return $delivery;
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  array{
     *     taxPpn: Tax,
     *     terms: Collection<string, PaymentTerm>,
     *     units: Collection<string, Unit>,
     *     tags: Collection<string, Tag>,
     *     shippers: Collection<string, ShippingCompany>
     * }  $master
     * @param  Collection<string, Contact>  $contacts
     * @param  array{
     *     warehouses: Collection<string, Warehouse>,
     *     products: Collection<string, Product>
     * }  $inventory
     */
    private function seedDistributionZap(
        Company $company,
        User $user,
        $accounts,
        array $master,
        $contacts,
        array $inventory,
        CarbonImmutable $now,
    ): void {
        $budi = $contacts->get('Budi Santoso');
        $siti = $contacts->get('Siti Rahmawati');
        $custSinar = $contacts->get('PT Sinar Harapan Mandiri');
        $custKarya = $contacts->get('CV Karya Abadi Sentosa');
        $custBerkah = $contacts->get('Toko Berkah Makmur');
        $custMaju = $contacts->get('PT Maju Bersama Digital');

        $whJkt = $inventory['warehouses']->get('GDG-JKT') ?? $inventory['warehouses']->first();
        $whSby = $inventory['warehouses']->get('GDG-SBY') ?? $whJkt;
        $jakartaTagId = $master['tags']->get('Jakarta')?->id;
        $jneId = $master['shippers']->get('JNE Express')?->id;

        $fleet1 = Fleet::query()->firstOrCreate(
            ['company_id' => $company->id, 'plate_number' => 'B 9142 TXU'],
            [
                'name' => 'Box Engkel Hino 01',
                'driver_contact_id' => $budi?->id,
                'length_cm' => 420,
                'width_cm' => 200,
                'height_cm' => 190,
                'weight_kg' => 3500,
                'fuel_consumption' => 14.5,
                'notes' => 'Armada pengiriman utama area Jabodetabek',
                'driver_mode' => 'manual',
                'helper_mode' => 'all',
                'customer_mode' => 'all',
                'status' => 'active',
            ],
        );

        $fleet2 = Fleet::query()->firstOrCreate(
            ['company_id' => $company->id, 'plate_number' => 'L 8821 KPA'],
            [
                'name' => 'Grand Max Blind Van 02',
                'driver_contact_id' => $siti?->id,
                'length_cm' => 240,
                'width_cm' => 145,
                'height_cm' => 125,
                'weight_kg' => 1200,
                'fuel_consumption' => 9.8,
                'notes' => 'Armada kanvas cepat area Surabaya',
                'driver_mode' => 'manual',
                'helper_mode' => 'all',
                'customer_mode' => 'all',
                'status' => 'active',
            ],
        );

        $route1CustomerIds = collect([$custSinar?->id, $custBerkah?->id, $custMaju?->id])->filter()->values()->all();
        $route2CustomerIds = $custKarya ? [$custKarya->id] : [];

        $route1 = DeliveryRoute::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Rute Jabodetabek Selatan'],
            [
                'customer_contact_ids' => $route1CustomerIds,
                'driver_mode' => 'manual',
                'driver_contact_ids' => $budi ? [$budi->id] : [],
                'sales_mode' => 'all',
                'status' => 'active',
            ],
        );

        $route2 = DeliveryRoute::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Rute Surabaya Pusat & Timur'],
            [
                'customer_contact_ids' => $route2CustomerIds,
                'driver_mode' => 'manual',
                'driver_contact_ids' => $siti ? [$siti->id] : [],
                'sales_mode' => 'all',
                'status' => 'active',
            ],
        );

        $unpaidInvoices = SalesInvoice::query()
            ->where('company_id', $company->id)
            ->orderBy('id')
            ->take(2)
            ->get();

        $recapInv1 = RecapInvoice::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'IR/00001'],
            [
                'reference' => 'TAGIH-JKT-01',
                'recap_date' => $now->subDays(4)->toDateString(),
                'end_date' => $now->addDays(3)->toDateString(),
                'collector_contact_id' => $budi?->id,
                'tag_id' => $jakartaTagId,
                'status' => 'active',
                'remaining_amount' => (float) $unpaidInvoices->sum('remaining_amount'),
                'total' => (float) $unpaidInvoices->sum('total'),
                'message' => 'Jadwal penagihan pelanggan area Jakarta Selatan',
            ],
        );

        if ($recapInv1->wasRecentlyCreated) {
            foreach ($unpaidInvoices as $inv) {
                RecapInvoiceItem::query()->create([
                    'recap_invoice_id' => $recapInv1->id,
                    'sales_invoice_id' => $inv->id,
                ]);
            }
        }

        RecapInvoice::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'IR/00002'],
            [
                'reference' => 'TAGIH-SBY-01',
                'recap_date' => $now->subDays(12)->toDateString(),
                'end_date' => $now->subDays(10)->toDateString(),
                'collector_contact_id' => $siti?->id,
                'status' => 'completed',
                'remaining_amount' => 0,
                'total' => 4273500,
                'message' => 'Penagihan selesai untuk wilayah Surabaya',
            ],
        );

        $deliveries = SalesDelivery::query()->where('company_id', $company->id)->orderBy('id')->get();
        $recapDel1 = RecapDelivery::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'DR/00001'],
            [
                'reference' => 'SJ-GAB-001',
                'recap_date' => $now->subDays(3)->toDateString(),
                'shipping_company_id' => $jneId,
                'start_warehouse_id' => $whJkt?->id,
                'end_warehouse_id' => $whSby?->id,
                'fleet_id' => $fleet1->id,
                'driver_contact_id' => $budi?->id,
                'helper_contact_id' => $siti?->id,
                'tag_id' => $jakartaTagId,
                'status' => 'in_delivery',
                'message' => 'Pengiriman gabungan batch mingguan',
            ],
        );

        if ($recapDel1->wasRecentlyCreated) {
            foreach ($deliveries as $delivery) {
                RecapDeliveryItem::query()->create([
                    'recap_delivery_id' => $recapDel1->id,
                    'sales_delivery_id' => $delivery->id,
                ]);
            }
        }

        RecapDelivery::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'DR/00002'],
            [
                'reference' => 'SJ-GAB-002',
                'recap_date' => $now->subDays(14)->toDateString(),
                'start_warehouse_id' => $whJkt?->id,
                'end_warehouse_id' => $whJkt?->id,
                'fleet_id' => $fleet2->id,
                'driver_contact_id' => $siti?->id,
                'status' => 'completed',
                'message' => 'Surat jalan pengiriman lokal telah selesai',
            ],
        );

        $p1 = $inventory['products']->get('SKU/00001');
        $p2 = $inventory['products']->get('SKU/00002');
        $p3 = $inventory['products']->get('SKU/00003');

        $cnv1 = Canvassing::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'CNV/00001'],
            [
                'reference' => 'KANVAS-JKT-01',
                'start_date' => $now->subDays(2)->toDateString(),
                'end_date' => $now->addDays(4)->toDateString(),
                'sales_person_id' => $user->id,
                'helper_contact_id' => $budi?->id,
                'route_id' => $route1->id,
                'canvas_warehouse_id' => $whJkt?->id,
                'tag_id' => $jakartaTagId,
                'status' => CanvassingStatus::Ongoing,
                'total_sales' => 2875000,
                'checkin_count' => 6,
                'notes' => 'Canvassing minuman & kebutuhan kafe area Jakarta Selatan',
            ],
        );

        if ($cnv1->wasRecentlyCreated) {
            foreach ([[$p1, 20, 12, 0], [$p2, 15, 8, 0]] as [$prod, $taken, $sold, $ret]) {
                if ($prod) {
                    CanvassingItem::query()->create([
                        'canvassing_id' => $cnv1->id,
                        'product_id' => $prod->id,
                        'qty_taken' => $taken,
                        'qty_sold' => $sold,
                        'qty_returned' => $ret,
                    ]);
                }
            }
        }

        $cnv2 = Canvassing::query()->firstOrCreate(
            ['company_id' => $company->id, 'number' => 'CNV/00002'],
            [
                'reference' => 'KANVAS-SBY-01',
                'start_date' => $now->subDays(10)->toDateString(),
                'end_date' => $now->subDays(6)->toDateString(),
                'sales_person_id' => $user->id,
                'helper_contact_id' => $siti?->id,
                'route_id' => $route2->id,
                'canvas_warehouse_id' => $whSby?->id,
                'status' => CanvassingStatus::Completed,
                'total_sales' => 3100000,
                'checkin_count' => 9,
                'notes' => 'Canvassing Surabaya selesai dan stok sisa dikembalikan',
            ],
        );

        if ($cnv2->wasRecentlyCreated && $p3) {
            CanvassingItem::query()->create([
                'canvassing_id' => $cnv2->id,
                'product_id' => $p3->id,
                'qty_taken' => 60,
                'qty_sold' => 50,
                'qty_returned' => 10,
            ]);
        }

        Setting::query()->updateOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'zap',
                'key' => 'business_flow',
            ],
            [
                'value' => [
                    'allow_end_canvassing_with_unpaid_invoice' => false,
                    'require_fuel_on_delivery_recap_confirm' => true,
                    'driver_account_id' => $accounts->get('1-10001')?->id,
                    'return_refund_account_id' => $accounts->get('1-10001')?->id,
                ],
            ],
        );
    }

    /**
     * @param  Collection<string, Account>  $accounts
     * @param  Collection<string, Contact>  $contacts
     */
    private function seedPayroll(
        Company $company,
        User $user,
        Collection $accounts,
        Collection $contacts,
        CarbonImmutable $now,
    ): void {
        $payrollAccountsSpec = [
            ['1-10150', 'Piutang Karyawan (Kasbon)', 'Employee Receivables', AccountCategory::AccountsReceivable],
            ['2-20650', 'Hutang Iuran BPJS', 'BPJS Payable', AccountCategory::OtherCurrentLiability],
            ['6-60300', 'Beban Gaji & Tunjangan', 'Salaries & Allowances Expense', AccountCategory::Expense],
            ['6-60310', 'Beban BPJS Perusahaan', 'Employer BPJS Expense', AccountCategory::Expense],
        ];

        foreach ($payrollAccountsSpec as [$code, $nameId, $nameEn, $category]) {
            $acc = Account::query()->firstOrCreate(
                ['company_id' => $company->id, 'code' => $code],
                [
                    'name_id' => $nameId,
                    'name_en' => $nameEn,
                    'category' => $category,
                    'is_bank' => false,
                    'is_system' => true,
                ],
            );
            $accounts->put($code, $acc);
        }

        $payrollService = app(PayrollCalculationService::class);
        $bankAccount = $accounts->get('1-10002') ?? $accounts->get('1-10001');
        $expenseAccount = $accounts->get('6-60000') ?? $accounts->get('6-60300');

        Setting::query()->firstOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'payroll',
                'key' => 'coa_mapping',
            ],
            [
                'value' => [
                    'salary_expense_account_id' => $accounts->get('6-60300')->id ?? $expenseAccount?->id,
                    'bpjs_expense_account_id' => $accounts->get('6-60310')->id ?? $expenseAccount?->id,
                    'pph21_payable_account_id' => $accounts->get('2-20600')?->id,
                    'bpjs_payable_account_id' => $accounts->get('2-20650')?->id,
                    'loan_receivable_account_id' => $accounts->get('1-10150')?->id,
                    'reimbursement_expense_account_id' => $expenseAccount?->id,
                    'payment_account_id' => $bankAccount?->id,
                ],
            ],
        );

        Setting::query()->firstOrCreate(
            [
                'company_id' => $company->id,
                'group' => 'payroll',
                'key' => 'payroll_rules',
            ],
            [
                'value' => [
                    'overtime_enabled' => true,
                    'overtime_hourly_divisor' => 173,
                    'pph21_enabled' => true,
                    'bpjs_kes_enabled' => true,
                    'bpjs_tk_enabled' => true,
                    'thr_multiplier' => 1.0,
                    'prorate_basis' => 'working_days',
                    'rounding_mode' => 'none',
                    'company_bank_name' => 'BCA',
                    'company_bank_account' => '5210-8899-1122',
                    'company_bank_holder' => 'PT Nusantara Niaga Sejahtera',
                    'payday_date' => 25,
                ],
            ],
        );

        $budiContact = $contacts->firstWhere('name', 'Budi Santoso');
        $sitiContact = $contacts->firstWhere('name', 'Siti Rahmawati');

        $employeeSpecs = [
            [
                'code' => 'EMP-001',
                'contact_id' => $budiContact?->id,
                'full_name' => 'Budi Santoso',
                'email' => 'budi.santoso@nusantaraniaga.co.id',
                'phone' => '081234560001',
                'department' => 'Operasional',
                'job_title' => 'Supervisor Gudang',
                'status' => 'permanent',
                'join_date' => '2023-03-01',
                'gender' => 'male',
                'marital_status' => 'K/1',
                'religion' => 'Islam',
                'education' => 'S1',
                'npwp' => '09.123.456.7-001.000',
                'bank_name' => 'BCA',
                'bank_account_number' => '5210001122',
                'base_salary' => 7500000,
                'position_allowance' => 1250000,
                'transport_allowance' => 600000,
                'meal_allowance' => 550000,
            ],
            [
                'code' => 'EMP-002',
                'contact_id' => $sitiContact?->id,
                'full_name' => 'Siti Rahmawati',
                'email' => 'siti.rahmawati@nusantaraniaga.co.id',
                'phone' => '081234560002',
                'department' => 'Keuangan',
                'job_title' => 'Staff Akuntansi & Pajak',
                'status' => 'permanent',
                'join_date' => '2023-07-15',
                'gender' => 'female',
                'marital_status' => 'TK/0',
                'religion' => 'Islam',
                'education' => 'S1',
                'npwp' => '09.234.567.8-002.000',
                'bank_name' => 'Mandiri',
                'bank_account_number' => '1330009988',
                'base_salary' => 6800000,
                'position_allowance' => 800000,
                'transport_allowance' => 500000,
                'meal_allowance' => 500000,
            ],
            [
                'code' => 'EMP-003',
                'contact_id' => null,
                'full_name' => 'Andi Wijaya',
                'email' => 'andi.wijaya@nusantaraniaga.co.id',
                'phone' => '081234560003',
                'department' => 'Penjualan',
                'job_title' => 'Sales Executive',
                'status' => 'permanent',
                'join_date' => '2024-01-10',
                'gender' => 'male',
                'marital_status' => 'K/0',
                'religion' => 'Kristen',
                'education' => 'S1',
                'npwp' => '09.345.678.9-003.000',
                'bank_name' => 'BCA',
                'bank_account_number' => '5210003344',
                'base_salary' => 6200000,
                'position_allowance' => 900000,
                'transport_allowance' => 750000,
                'meal_allowance' => 500000,
            ],
            [
                'code' => 'EMP-004',
                'contact_id' => null,
                'full_name' => 'Dewi Lestari',
                'email' => 'dewi.lestari@nusantaraniaga.co.id',
                'phone' => '081234560004',
                'department' => 'Penjualan',
                'job_title' => 'Admin Penjualan',
                'status' => 'contract',
                'join_date' => '2025-02-01',
                'gender' => 'female',
                'marital_status' => 'TK/0',
                'religion' => 'Islam',
                'education' => 'D3',
                'npwp' => '09.456.789.0-004.000',
                'bank_name' => 'BNI',
                'bank_account_number' => '0244556677',
                'base_salary' => 5400000,
                'position_allowance' => 450000,
                'transport_allowance' => 400000,
                'meal_allowance' => 450000,
            ],
            [
                'code' => 'EMP-005',
                'contact_id' => null,
                'full_name' => 'Rizky Pratama',
                'email' => 'rizky.pratama@nusantaraniaga.co.id',
                'phone' => '081234560005',
                'department' => 'Teknologi',
                'job_title' => 'IT & Sistem Support',
                'status' => 'permanent',
                'join_date' => '2024-06-01',
                'gender' => 'male',
                'marital_status' => 'K/2',
                'religion' => 'Islam',
                'education' => 'S1',
                'npwp' => '09.567.890.1-005.000',
                'bank_name' => 'BCA',
                'bank_account_number' => '5210005566',
                'base_salary' => 8800000,
                'position_allowance' => 1500000,
                'transport_allowance' => 600000,
                'meal_allowance' => 600000,
            ],
            [
                'code' => 'EMP-006',
                'contact_id' => null,
                'full_name' => 'Nadia Kusuma',
                'email' => 'nadia.kusuma@nusantaraniaga.co.id',
                'phone' => '081234560006',
                'department' => 'HR & GA',
                'job_title' => 'HR Generalist',
                'status' => 'probation',
                'join_date' => $now->subMonths(2)->toDateString(),
                'gender' => 'female',
                'marital_status' => 'TK/0',
                'religion' => 'Katolik',
                'education' => 'S1',
                'npwp' => '09.678.901.2-006.000',
                'bank_name' => 'Mandiri',
                'bank_account_number' => '1330007788',
                'base_salary' => 5800000,
                'position_allowance' => 600000,
                'transport_allowance' => 450000,
                'meal_allowance' => 450000,
            ],
        ];

        $employees = collect();
        foreach ($employeeSpecs as $spec) {
            $emp = HrEmployee::query()->firstOrCreate(
                ['company_id' => $company->id, 'employee_code' => $spec['code']],
                [
                    'contact_id' => $spec['contact_id'],
                    'full_name' => $spec['full_name'],
                    'email' => $spec['email'],
                    'phone' => $spec['phone'],
                    'department' => $spec['department'],
                    'job_title' => $spec['job_title'],
                    'employment_status' => $spec['status'],
                    'join_date' => $spec['join_date'],
                    'gender' => $spec['gender'],
                    'marital_status' => $spec['marital_status'],
                    'religion' => $spec['religion'],
                    'education' => $spec['education'],
                    'npwp' => $spec['npwp'],
                    'address' => 'Jakarta Selatan, DKI Jakarta',
                    'bank_name' => $spec['bank_name'],
                    'bank_account_number' => $spec['bank_account_number'],
                    'bank_account_holder' => $spec['full_name'],
                    'base_salary' => $spec['base_salary'],
                    'position_allowance' => $spec['position_allowance'],
                    'transport_allowance' => $spec['transport_allowance'],
                    'meal_allowance' => $spec['meal_allowance'],
                    'bpjs_kesehatan_active' => true,
                    'bpjs_ketenagakerjaan_active' => true,
                    'is_active' => true,
                    'ess_enabled' => true,
                ],
            );
            $employees->put($spec['code'], $emp);
        }

        // Seed 18 Attendance records (3 days x 6 employees) if empty
        if (HrAttendance::withTrashed()->where('company_id', $company->id)->doesntExist()) {
            $days = [$now->subDays(2), $now->subDays(1), $now];
            foreach ($days as $dayIdx => $attDate) {
                foreach ($employees->values() as $empIdx => $emp) {
                    $isLate = ($dayIdx === 1 && $empIdx === 2);
                    $loc = match ($empIdx) {
                        2 => 'outside',
                        4 => 'wfh',
                        default => 'office',
                    };
                    HrAttendance::query()->create([
                        'company_id' => $company->id,
                        'hr_employee_id' => $emp->id,
                        'attendance_date' => $attDate->toDateString(),
                        'clock_in' => $isLate ? '08:25' : '07:55',
                        'clock_out' => $empIdx === 0 ? '18:30' : '17:05',
                        'work_location' => $loc,
                        'status' => $isLate ? 'late' : 'present',
                        'approval_status' => ($dayIdx === 2 && $empIdx === 5) ? 'waiting' : 'approved',
                        'late_minutes' => $isLate ? 25 : 0,
                        'overtime_minutes' => $empIdx === 0 ? 90 : 0,
                        'notes' => $loc === 'outside' ? 'Kunjungan klien lapangan' : 'Presensi ESS mobile',
                    ]);
                }
            }
        }

        // Seed 5 Leaves if empty
        if (HrLeave::withTrashed()->where('company_id', $company->id)->doesntExist()) {
            $leaveSpecs = [
                ['EMP-001', 'annual', $now->subDays(12), 2, 'Cuti keluarga', 'approved'],
                ['EMP-002', 'sick', $now->subDays(7), 1, 'Kontrol dokter', 'approved'],
                ['EMP-003', 'permission', $now->addDays(2), 1, 'Urus perpanjangan SIM', 'waiting'],
                ['EMP-004', 'annual', $now->addDays(5), 2, 'Acara keluarga di Bandung', 'waiting'],
                ['EMP-005', 'special', $now->subDays(20), 1, 'Cuti khusus pernikahan kerabat', 'approved'],
            ];

            foreach ($leaveSpecs as [$empCode, $type, $start, $daysCount, $reason, $status]) {
                $emp = $employees->get($empCode);
                if ($emp instanceof HrEmployee) {
                    HrLeave::query()->create([
                        'company_id' => $company->id,
                        'hr_employee_id' => $emp->id,
                        'leave_type' => $type,
                        'start_date' => $start->toDateString(),
                        'end_date' => $start->addDays($daysCount - 1)->toDateString(),
                        'days' => $daysCount,
                        'reason' => $reason,
                        'status' => $status,
                        'approved_by' => $status === 'approved' ? $user->id : null,
                    ]);
                }
            }
        }

        // Seed 3 Cash Advances (Kasbon) idempotently
        $kasbonSpecs = [
            ['KSB/00001', 'EMP-001', $now->subDays(35)->toDateString(), 3000000, 3, 'disbursed', 'Biaya renovasi rumah'],
            ['KSB/00002', 'EMP-003', $now->subDays(5)->toDateString(), 1500000, 3, 'approved', 'Keperluan keluarga mendadak'],
            ['KSB/00003', 'EMP-004', $now->subDays(1)->toDateString(), 1000000, 2, 'waiting', 'Biaya servis kendaraan'],
        ];

        foreach ($kasbonSpecs as [$num, $empCode, $reqDate, $amt, $months, $status, $reason]) {
            $emp = $employees->get($empCode);
            if (! $emp instanceof HrEmployee) {
                continue;
            }
            $adv = HrCashAdvance::withTrashed()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $num],
                [
                    'hr_employee_id' => $emp->id,
                    'request_date' => $reqDate,
                    'amount' => $amt,
                    'remaining_amount' => $amt,
                    'installment_months' => $months,
                    'monthly_deduction' => round($amt / $months, 2),
                    'status' => $status,
                    'payment_account_id' => $bankAccount?->id,
                    'reason' => $reason,
                    'posted_to_accounting' => false,
                ],
            );

            if ($adv->wasRecentlyCreated && $status === 'disbursed') {
                $payrollService->postCashAdvanceToAccounting($adv);
            }
        }

        // Seed 4 Reimbursements idempotently
        $reimburseSpecs = [
            ['RMB/00001', 'EMP-003', $now->subDays(20)->toDateString(), 'Transport & BBM', 450000, 'paid', 'BBM & tol kunjungan klien Tangerang'],
            ['RMB/00002', 'EMP-001', $now->subDays(4)->toDateString(), 'Perlengkapan Gudang', 325000, 'approved', 'Lakban & label barcode tambahan'],
            ['RMB/00003', 'EMP-005', $now->subDays(2)->toDateString(), 'Internet & Cloud', 275000, 'waiting', 'Kuota backup tim support'],
            ['RMB/00004', 'EMP-002', $now->subDays(1)->toDateString(), 'Makan Lembur', 180000, 'waiting', 'Makan malam tutup buku bulanan'],
        ];

        foreach ($reimburseSpecs as [$num, $empCode, $reqDate, $cat, $amt, $status, $desc]) {
            $emp = $employees->get($empCode);
            if (! $emp instanceof HrEmployee) {
                continue;
            }
            $reimb = HrReimbursement::withTrashed()->firstOrCreate(
                ['company_id' => $company->id, 'number' => $num],
                [
                    'hr_employee_id' => $emp->id,
                    'request_date' => $reqDate,
                    'category' => $cat,
                    'amount' => $amt,
                    'status' => $status,
                    'payment_account_id' => $bankAccount?->id,
                    'expense_account_id' => $expenseAccount?->id,
                    'description' => $desc,
                    'posted_to_accounting' => false,
                ],
            );

            if ($reimb->wasRecentlyCreated && $status === 'paid') {
                $payrollService->postReimbursementToAccounting($reimb);
            }
        }

        // Seed 2 Payroll Runs (Previous month paid + journal posted, Current month approved)
        $prevMonth = $now->subMonthNoOverflow();
        $prevExists = HrPayrollRun::withTrashed()
            ->where('company_id', $company->id)
            ->where('period_year', $prevMonth->year)
            ->where('period_month', $prevMonth->month)
            ->exists();

        if (! $prevExists) {
            $prevRun = $payrollService->generatePayrollRun(
                companyId: $company->id,
                year: $prevMonth->year,
                month: $prevMonth->month,
                paymentAccountId: $bankAccount?->id,
                userId: $user->id,
                notes: 'Payroll periode bulan lalu (otomatis terposting ke Kledo)',
                status: 'approved',
            );
            $payrollService->postPayrollRunToAccounting($prevRun);
            $prevRun->items()->update(['sent_to_ess' => true]);
        }

        $currExists = HrPayrollRun::withTrashed()
            ->where('company_id', $company->id)
            ->where('period_year', $now->year)
            ->where('period_month', $now->month)
            ->exists();

        if (! $currExists) {
            $payrollService->generatePayrollRun(
                companyId: $company->id,
                year: $now->year,
                month: $now->month,
                paymentAccountId: $bankAccount?->id,
                userId: $user->id,
                notes: 'Draft payroll bulan berjalan siap ditinjau & diposting',
                status: 'approved',
            );
        }
    }
}
