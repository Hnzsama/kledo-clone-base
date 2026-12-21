<?php

namespace App\Support;

use App\Enums\AccountCategory;
use App\Enums\ContactType;
use App\Models\Account;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\PaymentTerm;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ShippingCompany;
use App\Models\Tag;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

trait FiltersKledoTransactions
{
    /**
     * @param  Builder<covariant Model>  $query
     * @return array<string, string>
     */
    protected function applyTransactionFilters(Builder $query, Request $request, string $dateColumn = 'transaction_date'): array
    {
        $filters = [
            'date_from' => $request->string('date_from')->toString(),
            'date_to' => $request->string('date_to')->toString(),
            'shipping_date_from' => $request->string('shipping_date_from')->toString(),
            'shipping_date_to' => $request->string('shipping_date_to')->toString(),
            'due_date_from' => $request->string('due_date_from')->toString(),
            'due_date_to' => $request->string('due_date_to')->toString(),
            'contact_group_id' => $request->string('contact_group_id')->toString(),
            'contact_id' => $request->string('contact_id')->toString(),
            'sales_person_id' => $request->string('sales_person_id')->toString(),
            'product_category_id' => $request->string('product_category_id')->toString(),
            'product_id' => $request->string('product_id')->toString(),
            'payment_term_id' => $request->string('payment_term_id')->toString(),
            'bank_account_id' => $request->string('bank_account_id')->toString(),
            'min_amount' => $request->string('min_amount')->toString(),
            'max_amount' => $request->string('max_amount')->toString(),
            'attachment_filter' => $request->string('attachment_filter')->toString(),
            'warehouse_id' => $request->string('warehouse_id')->toString(),
            'shipping_company_id' => $request->string('shipping_company_id')->toString(),
            'country' => $request->string('country')->toString(),
            'province' => $request->string('province')->toString(),
            'city' => $request->string('city')->toString(),
            'district' => $request->string('district')->toString(),
            'subdistrict' => $request->string('subdistrict')->toString(),
        ];

        if ($filters['date_from'] !== '') {
            $query->whereDate($dateColumn, '>=', $filters['date_from']);
        }
        if ($filters['date_to'] !== '') {
            $query->whereDate($dateColumn, '<=', $filters['date_to']);
        }
        if ($filters['shipping_date_from'] !== '') {
            $query->whereDate('shipping_date', '>=', $filters['shipping_date_from']);
        }
        if ($filters['shipping_date_to'] !== '') {
            $query->whereDate('shipping_date', '<=', $filters['shipping_date_to']);
        }
        if ($filters['due_date_from'] !== '') {
            $query->whereDate('due_date', '>=', $filters['due_date_from']);
        }
        if ($filters['due_date_to'] !== '') {
            $query->whereDate('due_date', '<=', $filters['due_date_to']);
        }
        if ($filters['contact_id'] !== '') {
            $query->where('contact_id', (int) $filters['contact_id']);
        }
        if ($filters['contact_group_id'] !== '') {
            $query->whereHas('contact', fn (Builder $q) => $q->where('group_id', (int) $filters['contact_group_id']));
        }
        if ($filters['sales_person_id'] !== '') {
            $query->where('sales_person_id', (int) $filters['sales_person_id']);
        }
        if ($filters['payment_term_id'] !== '') {
            $query->where('payment_term_id', (int) $filters['payment_term_id']);
        }
        if ($filters['warehouse_id'] !== '') {
            $query->where('warehouse_id', (int) $filters['warehouse_id']);
        }
        if ($filters['shipping_company_id'] !== '') {
            $query->where('shipping_company_id', (int) $filters['shipping_company_id']);
        }
        if ($filters['min_amount'] !== '') {
            $query->where('total', '>=', (float) $filters['min_amount']);
        }
        if ($filters['max_amount'] !== '') {
            $query->where('total', '<=', (float) $filters['max_amount']);
        }
        if ($filters['product_id'] !== '') {
            $query->whereHas('items', fn (Builder $q) => $q->where('product_id', (int) $filters['product_id']));
        }
        if ($filters['product_category_id'] !== '') {
            $query->whereHas('items.product', fn (Builder $q) => $q->where('category_id', (int) $filters['product_category_id']));
        }
        if ($filters['attachment_filter'] === 'with') {
            $query->has('attachments');
        } elseif ($filters['attachment_filter'] === 'without') {
            $query->doesntHave('attachments');
        }

        foreach (['country' => 'billing_country', 'province' => 'billing_province', 'city' => 'billing_city', 'district' => 'billing_district', 'subdistrict' => 'billing_subdistrict'] as $param => $column) {
            if ($filters[$param] !== '') {
                $val = $filters[$param];
                $query->whereHas('contact', fn (Builder $q) => $q->where($column, 'like', "%{$val}%"));
            }
        }

        return $filters;
    }

    /**
     * @return array<string, mixed>
     */
    protected function filterOptions(int $companyId, ContactType $contactType = ContactType::Customer): array
    {
        return [
            'contactGroups' => ContactGroup::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (ContactGroup $g): array => ['value' => (string) $g->id, 'label' => $g->name]),
            'contacts' => Contact::query()->where('company_id', $companyId)->where('type', $contactType)->orderBy('name')->get()->toBase()->map(fn (Contact $c): array => ['value' => (string) $c->id, 'label' => $c->name, 'sublabel' => $c->company_name]),
            'tags' => Tag::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (Tag $t): array => ['value' => (string) $t->id, 'label' => $t->name]),
            'salesPersons' => User::query()->orderBy('name')->get()->toBase()->map(fn (User $u): array => ['value' => (string) $u->id, 'label' => $u->name]),
            'productCategories' => ProductCategory::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (ProductCategory $c): array => ['value' => (string) $c->id, 'label' => $c->name]),
            'products' => Product::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (Product $p): array => ['value' => (string) $p->id, 'label' => $p->name, 'sublabel' => $p->sku]),
            'terms' => PaymentTerm::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (PaymentTerm $t): array => ['value' => (string) $t->id, 'label' => $t->name]),
            'bankAccounts' => Account::query()->where('company_id', $companyId)->where('category', AccountCategory::CashAndBank)->orderBy('code')->get()->toBase()->map(fn (Account $a): array => ['value' => (string) $a->id, 'label' => "{$a->code} - {$a->name_id}"]),
            'warehouses' => Warehouse::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (Warehouse $w): array => ['value' => (string) $w->id, 'label' => "{$w->code} - {$w->name}"]),
            'shippingCompanies' => ShippingCompany::query()->where('company_id', $companyId)->orderBy('name')->get()->toBase()->map(fn (ShippingCompany $s): array => ['value' => (string) $s->id, 'label' => $s->name]),
        ];
    }
}
