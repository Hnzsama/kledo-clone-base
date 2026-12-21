<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\AutoNumberFormat;
use App\Models\Company;
use App\Models\FaqArticle;
use App\Models\PaymentTerm;
use App\Models\PosOutlet;
use App\Models\ProductCategory;
use App\Models\ShippingCompany;
use App\Models\Tax;
use App\Models\Unit;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class DefaultMasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::query()->firstOrFail();

        $vatOut = Account::query()->where('company_id', $company->id)->where('code', '2-20500')->first();
        $vatIn = Account::query()->where('company_id', $company->id)->where('code', '1-10500')->first();

        Tax::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'PPN 11%'],
            [
                'rate' => 11,
                'is_withholding' => false,
                'sales_tax_account_id' => $vatOut?->id,
                'purchase_tax_account_id' => $vatIn?->id,
            ],
        );

        $terms = [
            ['COD', 0, false],
            ['Net 15', 15, false],
            ['Net 30', 30, true],
            ['Net 60', 60, false],
        ];

        foreach ($terms as [$name, $days, $isDefault]) {
            PaymentTerm::query()->firstOrCreate(
                ['company_id' => $company->id, 'name' => $name],
                ['days' => $days, 'is_default' => $isDefault],
            );
        }

        $units = [
            ['Pcs', 'Pcs', true],
            ['Box', 'Box', false],
            ['Kg', 'Kg', false],
            ['Lusin', 'Lsn', false],
        ];

        foreach ($units as [$name, $shortName, $isDefault]) {
            Unit::query()->firstOrCreate(
                ['company_id' => $company->id, 'name' => $name],
                ['short_name' => $shortName, 'is_default' => $isDefault],
            );
        }

        Warehouse::query()->firstOrCreate(
            ['company_id' => $company->id, 'code' => 'UA'],
            ['name' => 'Unassigned', 'is_default' => true],
        );

        ProductCategory::query()->firstOrCreate([
            'company_id' => $company->id,
            'name' => 'Umum',
        ]);

        ShippingCompany::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Kurir Internal'],
            ['code' => 'INTERNAL'],
        );

        PosOutlet::query()->firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Default Outlet'],
            ['is_default' => true],
        );

        $formats = [
            ['sales_invoice', 'INV/'],
            ['sales_order', 'SO/'],
            ['sales_quote', 'QUO/'],
            ['sales_delivery', 'DO/'],
            ['purchase_invoice', 'BILL/'],
            ['purchase_order', 'PO/'],
            ['purchase_quote', 'PQ/'],
            ['purchase_delivery', 'PDO/'],
            ['expense', 'EXP/'],
            ['manual_journal', 'JV/'],
            ['product', 'SKU/'],
            ['fixed_asset', 'FA/'],
            ['warehouse_transfer', 'TRF/'],
            ['recap_invoice', 'RINV/'],
            ['recap_delivery', 'RDEL/'],
            ['canvassing', 'CNV/'],
        ];

        foreach ($formats as [$entityType, $prefix]) {
            AutoNumberFormat::query()->firstOrCreate(
                ['company_id' => $company->id, 'entity_type' => $entityType],
                ['prefix' => $prefix, 'padding' => 5, 'next_number' => 1],
            );
        }

        FaqArticle::query()->firstOrCreate(
            ['title' => 'Cara Membuat Tagihan Penjualan'],
            [
                'category' => 'Fitur',
                'content' => 'Buka menu Penjualan -> Tagihan, klik Tambah, pilih pelanggan, tambahkan produk, lalu klik Simpan.',
            ],
        );
    }
}
