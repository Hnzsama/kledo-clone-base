<?php

namespace App\Http\Controllers\Kledo;

use App\Enums\ContactType;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoicePayment;
use App\Models\SalesInvoice;
use App\Models\SalesInvoicePayment;
use App\Services\ExportService;
use App\Support\ResolvesCurrentCompany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ContactController extends Controller
{
    use ResolvesCurrentCompany;

    public function index(Request $request): Response
    {
        $company = $this->currentCompany();
        $activeType = $request->string('type')->toString() ?: 'all';

        $query = Contact::query()
            ->where('company_id', $company->id)
            ->with('group');

        if ($activeType !== 'all') {
            $query->where('type', $activeType);
        }

        $contacts = $query->latest()->get()->toBase()->map(fn (Contact $c): array => [
            'id' => $c->id,
            'number' => $c->number,
            'name' => $c->name,
            'company_name' => $c->company_name,
            'type' => $c->type->value,
            'type_label' => $c->type->label(),
            'group_id' => $c->group_id,
            'group_name' => $c->group?->name,
            'billing_address' => $c->billing_address,
            'billing_city' => $c->billing_city,
            'phone' => $c->phone,
            'email' => $c->emails[0] ?? null,
            'npwp' => $c->npwp,
            'is_taxable' => $c->is_taxable,
        ]);

        $youOweQuery = PurchaseInvoice::query()->where('company_id', $company->id)->where('remaining_amount', '>', 0);
        $theyOweQuery = SalesInvoice::query()->where('company_id', $company->id)->where('remaining_amount', '>', 0);
        $today = now()->toDateString();

        $receivedQuery = SalesInvoicePayment::query()->whereHas('salesInvoice', fn ($q) => $q->where('company_id', $company->id));
        $sentQuery = PurchaseInvoicePayment::query()->whereHas('purchaseInvoice', fn ($q) => $q->where('company_id', $company->id));

        return Inertia::render('kledo/contacts/index', [
            'contacts' => $contacts,
            'activeType' => $activeType,
            'groups' => ContactGroup::query()->where('company_id', $company->id)->get(['id', 'name']),
            'accounts' => Account::query()->where('company_id', $company->id)->orderBy('code')->get(['id', 'code', 'name_id']),
            'types' => collect(ContactType::cases())->map(fn (ContactType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ]),
            'summary' => [
                'you_owe_total' => (float) (clone $youOweQuery)->sum('remaining_amount'),
                'you_owe_count' => (clone $youOweQuery)->count(),
                'they_owe_total' => (float) (clone $theyOweQuery)->sum('remaining_amount'),
                'they_owe_count' => (clone $theyOweQuery)->count(),
                'payment_received_total' => (float) (clone $receivedQuery)->sum('amount'),
                'payment_received_count' => (clone $receivedQuery)->count(),
                'you_owe_due_total' => (float) (clone $youOweQuery)->whereDate('due_date', '<', $today)->sum('remaining_amount'),
                'they_owe_due_total' => (float) (clone $theyOweQuery)->whereDate('due_date', '<', $today)->sum('remaining_amount'),
                'payment_sent_total' => (float) $sentQuery->sum('amount'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'type' => ['required', Rule::enum(ContactType::class)],
            'group_id' => ['nullable', 'exists:contact_groups,id'],
            'salutation' => ['nullable', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:255'],
            'number' => ['nullable', 'string', 'max:50'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'billing_address' => ['nullable', 'string'],
            'npwp' => ['nullable', 'string', 'max:50'],
            'max_receivable' => ['nullable', 'numeric', 'min:0'],
            'max_payable' => ['nullable', 'numeric', 'min:0'],
            'is_taxable' => ['boolean'],
        ]);

        Contact::query()->create([
            'company_id' => $company->id,
            'type' => ContactType::from($validated['type']),
            'group_id' => $validated['group_id'] ?? null,
            'salutation' => $validated['salutation'] ?? null,
            'name' => $validated['name'],
            'number' => $validated['number'] ?? null,
            'company_name' => $validated['company_name'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'emails' => ! empty($validated['email']) ? [$validated['email']] : [],
            'billing_address' => $validated['billing_address'] ?? null,
            'npwp' => $validated['npwp'] ?? null,
            'max_receivable' => $validated['max_receivable'] ?? null,
            'max_payable' => $validated['max_payable'] ?? null,
            'is_taxable' => (bool) ($validated['is_taxable'] ?? true),
        ]);

        return back()->with('success', 'Kontak berhasil ditambahkan.');
    }

    public function update(Request $request, Contact $contact): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($contact->company_id !== $company->id, 404);

        $validated = $request->validate([
            'type' => ['required', Rule::enum(ContactType::class)],
            'group_id' => ['nullable', 'exists:contact_groups,id'],
            'name' => ['required', 'string', 'max:255'],
            'number' => ['nullable', 'string', 'max:50'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'billing_address' => ['nullable', 'string'],
            'billing_city' => ['nullable', 'string', 'max:100'],
            'npwp' => ['nullable', 'string', 'max:50'],
            'is_taxable' => ['boolean'],
        ]);

        $contact->update([
            'type' => ContactType::from($validated['type']),
            'group_id' => $validated['group_id'] ?? null,
            'name' => $validated['name'],
            'number' => $validated['number'] ?? null,
            'company_name' => $validated['company_name'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'emails' => ! empty($validated['email']) ? [$validated['email']] : [],
            'billing_address' => $validated['billing_address'] ?? null,
            'billing_city' => $validated['billing_city'] ?? null,
            'npwp' => $validated['npwp'] ?? null,
            'is_taxable' => (bool) ($validated['is_taxable'] ?? true),
        ]);

        return back()->with('success', 'Kontak berhasil diperbarui.');
    }

    public function destroy(Contact $contact): RedirectResponse
    {
        $company = $this->currentCompany();
        abort_if($contact->company_id !== $company->id, 404);

        $contact->delete();

        return back()->with('success', 'Kontak berhasil dihapus (soft delete).');
    }

    public function bulkUpdate(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'type' => ['nullable', Rule::enum(ContactType::class)],
            'group_id' => ['nullable', 'exists:contact_groups,id'],
        ]);

        /** @var array<string, mixed> $updates */
        $updates = [];
        if (! empty($validated['type'])) {
            $updates['type'] = $validated['type'];
        }
        if (array_key_exists('group_id', $validated) && $validated['group_id'] !== null) {
            $updates['group_id'] = $validated['group_id'];
        }

        if ($updates !== []) {
            Contact::query()
                ->where('company_id', $company->id)
                ->whereIn('id', $validated['ids'])
                ->update($updates);
        }

        return back()->with('success', 'Kontak terpilih berhasil diperbarui.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        $company = $this->currentCompany();

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        Contact::query()
            ->where('company_id', $company->id)
            ->whereIn('id', $validated['ids'])
            ->delete();

        return back()->with('success', 'Kontak terpilih berhasil dihapus (soft delete).');
    }

    public function export(ExportService $exportService): StreamedResponse
    {
        $company = $this->currentCompany();

        $rows = Contact::query()
            ->where('company_id', $company->id)
            ->orderBy('name')
            ->get()
            ->toBase()
            ->map(fn (Contact $c): array => [
                $c->number,
                $c->name,
                $c->company_name,
                $c->type->label(),
                $c->phone,
                $c->emails[0] ?? '',
                $c->npwp,
            ]);

        return $exportService->streamCsv(
            'kontak.csv',
            ['Nomor', 'Nama', 'Perusahaan', 'Tipe', 'Telepon', 'Email', 'NPWP'],
            $rows,
        );
    }
}
