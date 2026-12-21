# Checklist Pembangunan `kledo-clone` (Laravel 13 + Inertia React + shadcn/ui + TanStack Table)

Checklist ini disusun **berurutan secara teknis** untuk membangun kloning Kledo yang minimal 11:12 dengan referensi spesifikasi di [kledo-docs](../kledo-docs/README.md).
Setiap UI wajib mengikuti aturan di [ui-standards.md](./.agents/rules/ui-standards.md) (`shadcn/ui` + `@tanstack/react-table` + filter standar + export + format struk/cetak).

> **Ruang Lingkup:** Fokus pada seluruh fitur internal Kledo. Fitur yang redirect ke layanan/web eksternal (**Web Pos**, **Payroll / GajiHub**, **CRM / CRM.ID**, **Marketplace / Rig.id**) ditunda di bagian akhir.

---

## Fase 0: Setup Paket, Komponen UI & Standar Proyek

- [x] Install `@tanstack/react-table` di `kledo-clone` (`npm install @tanstack/react-table`).
- [x] Pastikan seluruh komponen `shadcn/ui` yang dibutuhkan terpasang di `resources/js/components/ui/`:
    - [x] `table`, `tabs`, `badge`, `card`, `button`, `input`, `label`, `textarea`
    - [x] `select`, `command`, `popover`, `dialog`, `sheet`, `dropdown-menu`
    - [x] `switch`, `checkbox`, `radio-group`, `calendar`, `separator`, `tooltip`, `scroll-area`
- [x] Install paket backend Laravel untuk Export/Import & Cetak PDF:
    - [x] Streaming CSV UTF-8 BOM (native PHP, kompatibel Excel tanpa `ext-zip`) untuk `Ekspor` & `Import`
    - [x] `barryvdh/laravel-dompdf` (untuk cetak Faktur A4, Surat Jalan, & Laporan PDF; ditambah `@media print` untuk Struk Thermal 58mm/80mm)
- [x] Verifikasi `npm run types:check`, `npm run check`, dan `php artisan test` berjalan bersih sebelum mulai coding modul.

---

## Fase 1: Database Migrations, Models, Enums & Seeders (Berurutan)

### 1.1 Foundation, Perusahaan & Data Master Pengaturan

- [x] Migration & Model `Company` (`companies`: nama, logo, alamat, telepon, email, mata uang default, pengaturan dasar).
- [x] Migration & Model `Setting` (`settings`: key-value JSON per grup `company`, `business_flow`, `layout_template`, `account_mapping`).
- [x] Migration & Model `AutoNumberFormat` (`auto_number_formats`: entity_type, prefix, padding, next_number, reset_cycle).
- [x] Migration & Model `Tax` (`taxes`: nama, tarif %, apakah pemotongan, `sales_tax_account_id`, `purchase_tax_account_id`).
- [x] Migration & Model `PaymentTerm` (`payment_terms`: nama e.g. `Net 30`, `days`).
- [x] Migration & Model `Unit` (`units`: nama e.g. `Pcs`, `Box`, `Kg`, singkatan).
- [x] Migration & Model `Tag` (`tags`: nama, warna — untuk cabang/departemen/divisi).
- [x] Migration & Model `ShippingCompany` (`shipping_companies`: nama ekspedisi).
- [x] Migration & Model `TransactionFee` (`transaction_fees`: nama, `account_id`, tipe `%`/`Rp`, nilai).
- [x] Migration & Model `Withholding` (`withholdings`: nama PPh, `account_id`, tipe `%`/`Rp`, tarif).

### 1.2 Inti Akuntansi (_Chart of Accounts_ & Jurnal)

- [x] Enum `AccountCategory` (`Kas & Bank`, `Akun Piutang`, `Persediaan`, `Aktiva Lancar Lainnya`, `Aktiva Tetap`, `Depresiasi & Amortisasi`, `Aktiva Lainnya`, `Akun Hutang`, `Kewajiban Lancar Lainnya`, `Kewajiban Jangka Panjang`, `Ekuitas`, `Pendapatan`, `Beban Pokok Pendapatan`, `Beban`, `Pendapatan Lainnya`, `Beban Lainnya`).
- [x] Migration & Model `Account` (`accounts`: `parent_id`, `code`, `name_id`, `name_en`, `category`, `is_bank`, `is_system`, `opening_balance`).
- [x] Migration & Model `ManualJournal` (`manual_journals`: `number`, `transaction_date`, `reference`, `tag_per_item`, `total_debit`, `total_credit`).
- [x] Migration & Model `ManualJournalItem` (`manual_journal_items`: `manual_journal_id`, `account_id`, `description`, `debit`, `credit`, `tag_id`).
- [x] Migration & Model `JournalEntry` & `JournalEntryLine` (buku besar _double-entry_ polimorfik dari seluruh transaksi: Invoice, Purchase Invoice, Expense, Asset, Manual Journal, Bank Transfer).

### 1.3 Kontak, Gudang & Produk

- [x] Migration & Model `ContactGroup` (`contact_groups`).
- [x] Migration & Model `Contact` (`contacts`: `type` [pelanggan/vendor/pegawai/investor/lainnya], `group_id`, `salutation`, `name`, `number`, `company_name`, `phone`, `secondary_phone`, `fax`, `emails` JSON, `billing_address` + wilayah, `id_card_type`, `id_card_number`, `npwp`, `open_time`, `close_time`, `payable_account_id`, `max_payable`, `receivable_account_id`, `max_receivable`, `min_sales_dp`, `min_purchase_dp`, `is_taxable`, `birth_date`, `description`, `photo_path`).
- [x] Migration & Model `ContactAddress` (`contact_addresses`: `contact_id`, alamat pengiriman, kode pos, `latitude`, `longitude`, `sort_order`).
- [x] Migration & Model `ContactBank` (`contact_banks`: `contact_id`, `bank_name`, `branch`, `account_holder`, `account_number`).
- [x] Migration & Model `Warehouse` (`warehouses`: `code`, `name`, `address`, `is_default` — default `Unassigned / UA`).
- [x] Migration & Model `ProductCategory` (`product_categories`).
- [x] Migration & Model `Product` (`products`: `name`, `sku`, `category_id`, `secondary_category_id`, `unit_id`, `length_cm`, `width_cm`, `height_cm`, `description`, `image_path`, `is_purchased`, `purchase_price`, `purchase_account_id`, `purchase_tax_id`, `is_sold`, `sales_price`, `sales_account_id`, `sales_tax_id`, `track_inventory`, `inventory_account_id`, `min_stock_mode`, `min_stock_qty`, `has_serial_or_batch`, `pos_extra_group_id`).
- [x] Migration & Model `ProductWholesalePrice` (`product_wholesale_prices`: `product_id`, `min_qty`, `discount_mode` [`rp`/`percent`], `price`).
- [x] Migration & Model `ProductWarehouse` (`product_warehouses`: `product_id`, `warehouse_id`, `qty`, `avg_cost`, `is_allowed`).
- [x] Migration & Model `ProductSerial` (`product_serials`: `product_id`, `warehouse_id`, `serial_or_batch_number`, `expiry_date`, `status`).

### 1.4 Transaksi Penjualan, Pembelian & Biaya

- [x] Migration & Model bersama untuk lampiran (`attachments` polimorfik) & tag transaksi (`taggables` polimorfik).
- [x] Migration & Model Penjualan:
    - [x] `SalesQuote` & `SalesQuoteItem` (`status`: `draft`, `sent`, `rejected`, `approved`, `completed`, `partial_ordered`)
    - [x] `SalesOrder` & `SalesOrderItem` (`status`: `open`, `partial_delivered`, `completed`, `cancelled`; `down_payment`)
    - [x] `SalesDelivery` & `SalesDeliveryItem` (`status`: `open`, `shipped`, `completed`; `expedition_id`, `tracking_number`)
    - [x] `SalesInvoice` & `SalesInvoiceItem` (`status`: `unpaid`, `partial`, `paid`, `uncollectible`, `partial_uncollectible`; `sales_person_id`, `tax_inclusive`, `extra_discount`, `shipping_fee`, `transaction_fee`, `withholding`, `down_payment`, `remaining_amount`)
    - [x] `SalesInvoicePayment` (`sales_invoice_id`, `account_id`, `payment_date`, `amount`, `reference`)
- [x] Migration & Model Pembelian:
    - [x] `PurchaseQuote` & `PurchaseQuoteItem`
    - [x] `PurchaseOrder` & `PurchaseOrderItem` (`status`: `draft`, `pending_approval`, `approved`, `partial_delivered`, `completed`)
    - [x] `PurchaseDelivery` & `PurchaseDeliveryItem`
    - [x] `PurchaseInvoice` & `PurchaseInvoiceItem` (`status`: `unpaid`, `partial`, `paid`)
    - [x] `PurchaseInvoicePayment`
- [x] Migration & Model Biaya:
    - [x] `Expense` (`paid_from_account_id`, `pay_later`, `contact_id`, `transaction_date`, `number`, `reference`, `tax_inclusive`, `withholding`, `status`, `total`)
    - [x] `ExpenseItem` (`expense_id`, `account_id`, `description`, `tax_id`, `amount`, `tag_id`)

### 1.5 Inventori, Kas/Bank & Aset Tetap

- [x] Migration & Model `WarehouseTransfer` & `WarehouseTransferItem` (`from_warehouse_id`, `to_warehouse_id`, `status`).
- [x] Migration & Model `StockMovement` (`product_id`, `warehouse_id`, `type`, `qty_change`, `unit_cost`, `reference_type`, `reference_id`).
- [x] Migration & Model `FixedAsset` & `FixedAssetDepreciation` (`name`, `number`, `purchase_date`, `purchase_price`, `asset_account_id`, `credit_account_id`, `status` [`draft`, `registered`, `disposed`], `no_depreciation`, `accum_dep_account_id`, `dep_expense_account_id`, `dep_rate_per_year`, `useful_life_months`, `useful_life_end_date`, `dep_method` [`straight_line`], `dep_start_date`, `initial_accum_dep`, `cost_limit`, `residual_value`, `book_value`).

### 1.6 Distribusi (Zap), Membership, POS (Non-Redirect) & FAQ

- [x] Migration & Model Distribusi: `Fleet` (`name`, `plate_number`, `driver_contact_id`, `status`), `DeliveryRoute` (`name`, `status`), `RecapInvoice` & `RecapInvoiceItem`, `RecapDelivery` & `RecapDeliveryItem`, `Canvassing` & `CanvassingItem` (`status`: `draft`, `active`, `stock_locked`, `ongoing`, `stock_returned`, `completed`).
- [x] Migration & Model POS (Non-Redirect): `PosOutlet` (`name`, `address`, `is_default`), `PosFavoriteProduct` (`product_id`, `sort_order`).
- [x] Migration & Model Membership: `MembershipMember`, `MembershipBenefit`, `MembershipTransaction`, `MembershipCheckin`.
- [x] Migration & Model `FaqArticle` (`title`, `category`, `content`, `views_count`, `helpful_count`).

### 1.7 Seeders Default

- [x] `DefaultCoaSeeder` (1-10001 Kas, 1-10002 Rekening Bank, 1-10003 Giro, 1-10100 Piutang Usaha, 1-10200 Persediaan Barang, 1-10705 Aset Tetap, 2-20100 Hutang Usaha, 4-40000 Pendapatan, 5-50000 Beban Pokok Pendapatan, dll.).
- [x] `DefaultMasterDataSeeder` (PPN 11%, Termin `Net 30` / `COD`, Satuan `Pcs` / `Box`, Gudang `Unassigned (UA)`, Outlet `Default Outlet`, Kategori FAQ).

---

## Fase 2: Core Services & Business Logic Engine (Laravel `app/Services/`)

- [x] `AutoNumberService` — Generator nomor otomatis per tipe dokumen dengan _lock/sequence_ aman.
- [x] `TransactionCalculatorService` — Kalkulasi konsisten backend & preview frontend:
    - [x] Diskon per baris (`%` / `Rp`), Pajak baris (inklusif vs eksklusif), `Sub Total`
    - [x] Footer: `Tambahan Diskon`, `Biaya Pengiriman`, `Biaya Transaksi`, `Total`, `Pemotongan`, `Uang Muka`, `Sisa Tagihan`
- [x] `JournalPostingService` — Mesin akuntansi _double-entry_ (validasi `Debit == Kredit`, posting otomatis saat simpan Invoice/Purchase/Expense/Depresiasi, serta reversal saat edit/hapus).
- [x] `InventoryService` — Mutasi stok masuk/keluar per gudang, kalkulasi HPP rata-rata, transfer gabungan, dan validasi stok/serial.
- [x] `ExportService` — Ekspor streaming CSV UTF-8 BOM kompatibel Excel.
- [x] `PrintService` — Render PDF A4 (Faktur, Penawaran, PO, Surat Jalan) menggunakan `barryvdh/laravel-dompdf`.

---

## Fase 3: Layout Utama & Komponen UI Reusable (`shadcn/ui` + TanStack Table)

- [x] **Kledo AppShell Layout** (`resources/js/layouts/kledo-layout.tsx`):
    - [x] Sidebar kiri collapsible (`Ciutkan menu`), input `Cari menu`, navigasi grup bercabang (`Penjualan`, `Pembelian`, `POS`, `Distribusi`, `Membership`), dan `Keluar`.
    - [x] Topbar dengan pintasan cepat (`Jual`, `Beli`, `Biaya`), Company badge, Dark/Light mode toggle, Profil user.
- [x] **Reusable `DataTable` (`resources/js/components/data-table/`):**
    - [x] Berbasis `@tanstack/react-table` v8 + `shadcn/ui` `Table`.
    - [x] Status Tabs di atas tabel + badge counter.
    - [x] Search input + `Filter` Popover (tanggal, kontak, tag, gudang, status).
    - [x] Column Visibility toggle + Sortable headers + Pagination (`15`, `25`, `50`, `100`).
    - [x] Row selection checkbox + Bulk Action Bar (`Ubah Massal`).
    - [x] Slot tombol toolbar: `Tambah`, `Import`, `Ekspor`, `Print`.
- [x] **Reusable `TransactionForm` (`resources/js/components/transactions/`):**
    - [x] `ContactCombobox` (searchable `Command` + `Popover`).
    - [x] `LineItemsEditor` (`Scan Barcode/SKU`, `Tambah baris otomatis`, `Harga termasuk pajak`, `Tag Peritem`, diskon `%`/`Rp`, pajak).
    - [x] `TransactionFooterSummary` (Subtotal, Tambahan Diskon, Ongkir, Total, Pemotongan, Uang Muka, Sisa Tagihan, Pesan).
- [x] **Reusable `PrintDialog`:**
    - [x] Preview & cetak **Faktur A4**, **Surat Jalan A4**, dan **Struk Thermal 58mm / 80mm**.

---

## Fase 4: Implementasi Modul Berurutan (Routes -> Controllers -> Pages -> Feature Tests)

Urutan modul mengikuti ketergantungan data (Master & Akuntansi dulu, baru Transaksi, lalu Analitik & Ekstensi):

1. [x] **Pengaturan (`/company-settings`)**
    - [x] Route, `KledoSettingController`, halaman pengaturan (Perusahaan, Data Master Pajak/Termin/Satuan/Tag, Alur Bisnis, Layout & Template, Akun & Pengguna).
2. [x] **Akun (`/accounts` & `/manual-journal`)**
    - [x] `AccountController` (DataTable CoA, modal `Tambah Akun`, `Ekspor` CSV).
    - [x] `ManualJournalController` (DataTable + form `Tambah Jurnal Umum` dengan validasi Debit == Kredit).
3. [x] **Kas & Bank (`/banks`)**
    - [x] `BankAccountController` (DataTable Kas/Bank/Giro, perbandingan `Saldo di bank` vs `Saldo di kledo`, `Tambah Kas & Bank`, `Transfer Dana`).
4. [x] **Kontak (`/contacts`)**
    - [x] `ContactController` (DataTable dengan tab `Semua`, `Vendor`, `Pegawai`, `Pelanggan`, `Investor`, `Lainnya`, modal `Tambah Kontak`, `Ekspor` CSV).
5. [x] **Produk (`/products`) & Inventori (`/warehouses`)**
    - [x] `ProductController` (DataTable, form `/products/create` dengan harga grosir & stok awal, `Ekspor` CSV).
    - [x] `WarehouseController` (Metrik Total Stok/Nilai/HPP, stok per gudang, `Tambah Gudang`, `Transfer Gabungan`).
6. [x] **Penjualan (`/sales/*`)**
    - [x] `SalesQuoteController` (Penawaran — `Kadaluarsa`, status `Draft`..`Selesai`).
    - [x] `SalesOrderController` (Pemesanan — `DP`, status `Open`..`Selesai`).
    - [x] `SalesDeliveryController` (Pengiriman — Surat Jalan).
    - [x] `SalesInvoiceController` (Tagihan — tab status lengkap, pelunasan piutang, cetak Faktur A4 PDF & Struk Thermal, `Ekspor` CSV).
    - [x] `SalesOverviewController` (Overview Penjualan — KPI & rasio lunas).
7. [x] **Pembelian (`/purchases/*`)**
    - [x] `PurchaseQuoteController` (Penawaran Pembelian).
    - [x] `PurchaseOrderController` (Pesanan Pembelian — status `Draft`..`Selesai`).
    - [x] `PurchaseDeliveryController` (Pengiriman Pembelian).
    - [x] `PurchaseInvoiceController` (Tagihan Pembelian — 18+ kolom tabel + `Tampilkan Data`, pelunasan hutang, stok masuk, `Ekspor` CSV).
    - [x] `PurchaseOverviewController` (Overview Pembelian — `Hari`/`Bulan`/`Tahun`, Vendor teratas, Alur Belum Selesai).
8. [x] **Biaya (`/expenses`)**
    - [x] `ExpenseController` (DataTable, form langsung & `Bayar Nanti`, `Pemotongan`, `Tag Peritem`, `Ekspor` CSV).
9. [ ] **Aset Tetap (`#/fixed-assets`)**
    - [ ] `FixedAssetController` (Kartu KPI, tab `Draft`/`Terdaftar`/`Terjual/Dilepaskan`, form tambah + opsi `Penyusutan` `Straight Line`, aksi hitung penyusutan & pelepasan aset).
10. [ ] **Beranda (`#/dashboard`)**
    - [ ] `DashboardController` (Seluruh 12 widget keuangan + fitur `Ubah Dashboard` + `Print`).
11. [ ] **Laporan (`#/reports`)**
    - [ ] `ReportController` (11 kategori laporan: Neraca, Laba Rugi, Arus Kas, Buku Besar, Jurnal, Trial Balance, Umur Piutang/Hutang, Mutasi Stok, Depresiasi, dll. + Favorit + Export Excel/PDF + Print).
12. [ ] **Distribusi / Zap (`#/zap/*`)**
    - [ ] `FleetController` (Armada), `DeliveryRouteController` (Rute), `RecapInvoiceController` (Rekap Tagihan), `RecapDeliveryController` (Rekap Pengiriman), `CanvassingController` (`Stok Terkunci` -> `Berlangsung` -> `Stok Dikembalikan` -> `Selesai`), `ZapSettingController`.
13. [ ] **Membership (`#/membership/*`)**
    - [ ] `MembershipController` (Toggle aktivasi `Ya`/`Tidak`, `Member`, `Benefit`, `Transaksi`, `Check In`, `Pengaturan`).
14. [ ] **POS (Non-Redirect) & FAQ**
    - [ ] `PosController` (`Download` info, `Produk Favorit`, `Outlet`, `Pengaturan POS & Ojek Online`).
    - [ ] `FaqController` (Pencarian & kategori Pusat Bantuan).

---

## Ditunda (Fitur Redirect Eksternal — Dikerjakan Terakhir)

- [ ] `Web Pos` (`#/pos/web-pos`)
- [ ] `Payroll` (Integrasi GajiHub)
- [ ] `CRM` (Integrasi CRM.ID / WhatsApp API)
- [ ] `Marketplace` (Integrasi Rig.id)
