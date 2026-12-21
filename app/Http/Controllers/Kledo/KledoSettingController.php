<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\DiscountMode;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\AuditLog;
use App\Models\AutoNumberFormat;
use App\Models\CompanyRole;
use App\Models\CompanyUser;
use App\Models\ContactGroup;
use App\Models\Currency;
use App\Models\CustomField;
use App\Models\PaymentTerm;
use App\Models\ProductModifier;
use App\Models\ProductVariant;
use App\Models\SalesCommission;
use App\Models\Setting;
use App\Models\ShippingCompany;
use App\Models\Tag;
use App\Models\Tax;
use App\Models\TransactionFee;
use App\Models\Unit;
use App\Models\Withholding;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class KledoSettingController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(): Response
    {
        $company = $this->currentCompany();

        $storedSettings = Setting::query()
            ->where('company_id', $company->id)
            ->get();

        /** @var array<string, mixed> $settingValues */
        $settingValues = [];
        foreach ($storedSettings as $setting) {
            $settingValues[$setting->group.'.'.$setting->key] = $setting->value ?? [];
        }

        $transactionFees = TransactionFee::query()
            ->where('company_id', $company->id)
            ->with('account')
            ->get()
            ->toBase()
            ->map(fn (TransactionFee $fee): array => [
                'id' => $fee->id,
                'name' => $fee->name,
                'account_id' => $fee->account_id,
                'account_name' => $fee->account !== null ? $fee->account->name_id : '-',
                'mode' => $fee->mode->value,
                'value' => (float) $fee->value,
            ]);

        $withholdings = Withholding::query()
            ->where('company_id', $company->id)
            ->with('account')
            ->get()
            ->toBase()
            ->map(fn (Withholding $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'account_id' => $item->account_id,
                'account_name' => $item->account !== null ? $item->account->name_id : '-',
                'mode' => $item->mode->value,
                'rate' => (float) $item->rate,
            ]);

        $companyUsers = CompanyUser::query()
            ->where('company_id', $company->id)
            ->with('role')
            ->get()
            ->toBase()
            ->map(fn (CompanyUser $member): array => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'company_role_id' => $member->company_role_id,
                'role_name' => $member->role !== null ? $member->role->name : 'Staff',
                'status' => $member->status,
            ]);

        $auditLogs = AuditLog::query()
            ->where('company_id', $company->id)
            ->with('user')
            ->latest()
            ->limit(50)
            ->get()
            ->toBase()
            ->map(fn (AuditLog $log): array => [
                'id' => $log->id,
                'action' => $log->action,
                'entity_type' => $log->entity_type,
                'description' => $log->description,
                'user_name' => $log->user !== null ? $log->user->name : 'Sistem',
                'created_at' => $log->created_at !== null ? $log->created_at->format('d/m/Y H:i') : '-',
            ]);

        return Inertia::render('kledo/settings/index', [
            'company' => $company,
            'taxes' => Tax::query()->where('company_id', $company->id)->get(),
            'paymentTerms' => PaymentTerm::query()->where('company_id', $company->id)->get(),
            'units' => Unit::query()->where('company_id', $company->id)->get(),
            'tags' => Tag::query()->where('company_id', $company->id)->get(),
            'shippingCompanies' => ShippingCompany::query()->where('company_id', $company->id)->get(),
            'transactionFees' => $transactionFees,
            'withholdings' => $withholdings,
            'autoNumbers' => AutoNumberFormat::query()->where('company_id', $company->id)->orderBy('entity_type')->get(),
            'accounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id', 'category']),
            'contactGroups' => ContactGroup::query()->where('company_id', $company->id)->get(['id', 'name']),
            'roles' => CompanyRole::query()->where('company_id', $company->id)->get(),
            'companyUsers' => $companyUsers,
            'customFields' => CustomField::query()->where('company_id', $company->id)->get(),
            'variants' => ProductVariant::query()->where('company_id', $company->id)->get(),
            'modifiers' => ProductModifier::query()->where('company_id', $company->id)->get(),
            'currencies' => Currency::query()->where('company_id', $company->id)->get(),
            'salesCommissions' => SalesCommission::query()->where('company_id', $company->id)->get(),
            'auditLogs' => $auditLogs,
            'settingValues' => $settingValues,
        ]);
    }

    public function updateCompany(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'npwp' => ['nullable', 'string', 'max:50'],
            'currency' => ['required', 'string', 'max:10'],
        ]);

        $company->update($validated);
        $this->recordAudit($company->id, $request->user()?->id, 'update', 'company', $company->id, 'Memperbarui profil perusahaan');

        return back()->with('success', 'Profil perusahaan berhasil diperbarui.');
    }

    public function updateSetting(Request $request, string $group, string $key): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'value' => ['required', 'array'],
        ]);

        $setting = Setting::query()->updateOrCreate(
            ['company_id' => $company->id, 'group' => $group, 'key' => $key],
            ['value' => $validated['value']],
        );

        $this->recordAudit($company->id, $request->user()?->id, 'update', 'setting', $setting->id, "Memperbarui pengaturan {$group}.{$key}");

        return back()->with('success', 'Pengaturan berhasil disimpan.');
    }

    public function updateAutoNumbers(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'formats' => ['required', 'array', 'min:1'],
            'formats.*.id' => ['required', 'integer'],
            'formats.*.prefix' => ['required', 'string', 'max:30'],
            'formats.*.padding' => ['required', 'integer', 'min:1', 'max:10'],
            'formats.*.next_number' => ['required', 'integer', 'min:1'],
            'formats.*.reset_cycle' => ['required', 'in:never,monthly,yearly'],
        ]);

        DB::transaction(function () use ($company, $validated): void {
            foreach ($validated['formats'] as $row) {
                AutoNumberFormat::query()
                    ->where('company_id', $company->id)
                    ->where('id', (int) $row['id'])
                    ->update([
                        'prefix' => $row['prefix'],
                        'padding' => (int) $row['padding'],
                        'next_number' => (int) $row['next_number'],
                        'reset_cycle' => $row['reset_cycle'],
                    ]);
            }
        });

        $this->recordAudit($company->id, $request->user()?->id, 'update', 'auto_number', null, 'Memperbarui format penomoran otomatis');

        return back()->with('success', 'Penomoran otomatis berhasil diperbarui.');
    }

    public function storeTax(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'rate' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        Tax::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'rate' => $validated['rate'],
        ]);

        return back()->with('success', 'Pajak berhasil ditambahkan.');
    }

    public function destroyTax(Tax $tax): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($tax->company_id === $company->id) {
            $tax->delete();
        }

        return back()->with('success', 'Pajak berhasil dihapus.');
    }

    public function storeTerm(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'days' => ['required', 'integer', 'min:0'],
        ]);

        PaymentTerm::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'days' => $validated['days'],
        ]);

        return back()->with('success', 'Termin pembayaran berhasil ditambahkan.');
    }

    public function destroyTerm(PaymentTerm $paymentTerm): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($paymentTerm->company_id === $company->id) {
            $paymentTerm->delete();
        }

        return back()->with('success', 'Termin berhasil dihapus.');
    }

    public function storeUnit(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'short_name' => ['nullable', 'string', 'max:20'],
        ]);

        Unit::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'short_name' => $validated['short_name'] ?? $validated['name'],
        ]);

        return back()->with('success', 'Satuan berhasil ditambahkan.');
    }

    public function destroyUnit(Unit $unit): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($unit->company_id === $company->id) {
            $unit->delete();
        }

        return back()->with('success', 'Satuan berhasil dihapus.');
    }

    public function storeTag(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50'],
            'color' => ['nullable', 'string', 'max:20'],
        ]);

        Tag::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'color' => $validated['color'] ?? '#3b82f6',
        ]);

        return back()->with('success', 'Tag berhasil ditambahkan.');
    }

    public function destroyTag(Tag $tag): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($tag->company_id === $company->id) {
            $tag->delete();
        }

        return back()->with('success', 'Tag berhasil dihapus.');
    }

    public function storeShippingCompany(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['nullable', 'string', 'max:30'],
        ]);

        ShippingCompany::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'code' => $validated['code'] ?? strtoupper(substr($validated['name'], 0, 5)),
        ]);

        return back()->with('success', 'Ekspedisi berhasil ditambahkan.');
    }

    public function destroyShippingCompany(ShippingCompany $shippingCompany): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($shippingCompany->company_id === $company->id) {
            $shippingCompany->delete();
        }

        return back()->with('success', 'Ekspedisi berhasil dihapus.');
    }

    public function storeFee(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'mode' => ['required', Rule::enum(DiscountMode::class)],
            'value' => ['required', 'numeric', 'min:0'],
        ]);

        TransactionFee::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'account_id' => $validated['account_id'] ?? null,
            'mode' => DiscountMode::from($validated['mode']),
            'value' => $validated['value'],
        ]);

        return back()->with('success', 'Biaya transaksi berhasil ditambahkan.');
    }

    public function destroyFee(TransactionFee $transactionFee): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($transactionFee->company_id === $company->id) {
            $transactionFee->delete();
        }

        return back()->with('success', 'Biaya transaksi berhasil dihapus.');
    }

    public function storeWithholding(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'mode' => ['required', Rule::enum(DiscountMode::class)],
            'rate' => ['required', 'numeric', 'min:0'],
        ]);

        Withholding::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'account_id' => $validated['account_id'] ?? null,
            'mode' => DiscountMode::from($validated['mode']),
            'rate' => $validated['rate'],
        ]);

        return back()->with('success', 'Pemotongan berhasil ditambahkan.');
    }

    public function destroyWithholding(Withholding $withholding): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($withholding->company_id === $company->id) {
            $withholding->delete();
        }

        return back()->with('success', 'Pemotongan berhasil dihapus.');
    }

    public function storeVariant(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'options' => ['nullable', 'array'],
            'options.*' => ['string', 'max:50'],
        ]);

        ProductVariant::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'options' => $validated['options'] ?? [],
        ]);

        return back()->with('success', 'Varian produk berhasil ditambahkan.');
    }

    public function destroyVariant(ProductVariant $productVariant): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($productVariant->company_id === $company->id) {
            $productVariant->delete();
        }

        return back()->with('success', 'Varian produk berhasil dihapus.');
    }

    public function storeModifier(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'price' => ['required', 'numeric', 'min:0'],
        ]);

        ProductModifier::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'price' => $validated['price'],
        ]);

        return back()->with('success', 'Modifier produk berhasil ditambahkan.');
    }

    public function destroyModifier(ProductModifier $productModifier): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($productModifier->company_id === $company->id) {
            $productModifier->delete();
        }

        return back()->with('success', 'Modifier produk berhasil dihapus.');
    }

    public function storeCurrency(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:10'],
            'name' => ['required', 'string', 'max:100'],
            'symbol' => ['required', 'string', 'max:10'],
            'exchange_rate' => ['required', 'numeric', 'min:0.000001'],
        ]);

        Currency::query()->create([
            'company_id' => $company->id,
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'symbol' => $validated['symbol'],
            'exchange_rate' => $validated['exchange_rate'],
            'is_base' => false,
        ]);

        return back()->with('success', 'Mata uang berhasil ditambahkan.');
    }

    public function destroyCurrency(Currency $currency): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($currency->company_id === $company->id) {
            $currency->delete();
        }

        return back()->with('success', 'Mata uang berhasil dihapus.');
    }

    public function storeCommission(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'rate_percent' => ['required', 'numeric', 'min:0', 'max:100'],
            'applies_to' => ['required', 'string', 'max:50'],
        ]);

        SalesCommission::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'rate_percent' => $validated['rate_percent'],
            'applies_to' => $validated['applies_to'],
            'is_active' => true,
        ]);

        return back()->with('success', 'Komisi sales person berhasil ditambahkan.');
    }

    public function destroyCommission(SalesCommission $salesCommission): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($salesCommission->company_id === $company->id) {
            $salesCommission->delete();
        }

        return back()->with('success', 'Komisi berhasil dihapus.');
    }

    public function storeCustomField(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'entity_type' => ['required', 'string', 'max:50'],
            'label' => ['required', 'string', 'max:100'],
            'field_type' => ['required', 'in:text,number,date,select'],
            'is_required' => ['boolean'],
            'show_on_print' => ['boolean'],
        ]);

        CustomField::query()->create([
            'company_id' => $company->id,
            'entity_type' => $validated['entity_type'],
            'label' => $validated['label'],
            'field_type' => $validated['field_type'],
            'is_required' => (bool) ($validated['is_required'] ?? false),
            'show_on_print' => (bool) ($validated['show_on_print'] ?? true),
        ]);

        return back()->with('success', 'Custom field berhasil ditambahkan.');
    }

    public function destroyCustomField(CustomField $customField): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($customField->company_id === $company->id) {
            $customField->delete();
        }

        return back()->with('success', 'Custom field berhasil dihapus.');
    }

    public function storeRole(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'permissions' => ['nullable', 'array'],
            'transaction_age_limit_days' => ['nullable', 'integer', 'min:0'],
        ]);

        CompanyRole::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'permissions' => $validated['permissions'] ?? [],
            'transaction_age_limit_days' => $validated['transaction_age_limit_days'] ?? null,
            'is_default' => false,
        ]);

        return back()->with('success', 'Peran pengguna berhasil ditambahkan.');
    }

    public function updateRole(Request $request, CompanyRole $companyRole): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($companyRole->company_id !== $company->id) {
            abort(403);
        }

        $validated = $request->validate([
            'permissions' => ['nullable', 'array'],
            'transaction_age_limit_days' => ['nullable', 'integer', 'min:0'],
        ]);

        $companyRole->update([
            'permissions' => $validated['permissions'] ?? $companyRole->permissions,
            'transaction_age_limit_days' => $validated['transaction_age_limit_days'] ?? null,
        ]);

        return back()->with('success', 'Hak akses peran diperbarui.');
    }

    public function destroyRole(CompanyRole $companyRole): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($companyRole->company_id === $company->id) {
            $companyRole->delete();
        }

        return back()->with('success', 'Peran berhasil dihapus.');
    }

    public function storeUser(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'company_role_id' => ['nullable', 'exists:company_roles,id'],
        ]);

        CompanyUser::query()->create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'company_role_id' => $validated['company_role_id'] ?? null,
            'status' => 'invited',
        ]);

        $this->recordAudit($company->id, $request->user()?->id, 'create', 'company_user', null, "Mengundang pengguna {$validated['email']}");

        return back()->with('success', 'Undangan pengguna berhasil dikirim.');
    }

    public function destroyUser(CompanyUser $companyUser): RedirectResponse
    {
        $company = $this->currentCompany();
        if ($companyUser->company_id === $company->id) {
            $companyUser->delete();
        }

        return back()->with('success', 'Pengguna berhasil dihapus.');
    }

    public function backupDatabase(): StreamedResponse
    {
        $company = $this->currentCompany();
        $payload = [
            'exported_at' => now()->toIso8601String(),
            'company' => $company->toArray(),
            'settings' => Setting::query()->where('company_id', $company->id)->get()->toArray(),
            'taxes' => Tax::query()->where('company_id', $company->id)->get()->toArray(),
            'payment_terms' => PaymentTerm::query()->where('company_id', $company->id)->get()->toArray(),
            'units' => Unit::query()->where('company_id', $company->id)->get()->toArray(),
            'tags' => Tag::query()->where('company_id', $company->id)->get()->toArray(),
            'accounts' => Account::query()->where('company_id', $company->id)->get()->toArray(),
        ];

        $filename = 'kledo-backup-'.now()->format('Y-m-d').'.json';

        return response()->streamDownload(function () use ($payload): void {
            echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        }, $filename, ['Content-Type' => 'application/json']);
    }

    private function recordAudit(
        int $companyId,
        ?int $userId,
        string $action,
        string $entityType,
        ?int $entityId,
        string $description,
    ): void {
        AuditLog::query()->create([
            'company_id' => $companyId,
            'user_id' => $userId,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'description' => $description,
        ]);
    }
}
