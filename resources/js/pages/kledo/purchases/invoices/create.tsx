import { Head, useForm } from '@inertiajs/react';
import {
    ContactCombobox,
    type ContactOption,
} from '@/components/transactions/contact-combobox';
import {
    calculateLineTotal,
    LineItemsEditor,
    type LineItemDraft,
    type ProductOption,
    type TaxOption,
    type UnitOption,
} from '@/components/transactions/line-items-editor';
import { TransactionFooterSummary } from '@/components/transactions/transaction-footer-summary';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import KledoLayout from '@/layouts/kledo-layout';

interface Props {
    nextNumber: string;
    contacts: ContactOption[];
    products: ProductOption[];
    units: UnitOption[];
    taxes: TaxOption[];
    terms: Array<{ id: number; name: string; days: number }>;
    warehouses: Array<{ id: number; code: string; name: string }>;
}

export default function PurchaseInvoicesCreate({
    nextNumber,
    contacts,
    products,
    units,
    taxes,
    terms,
    warehouses,
}: Props) {
    const form = useForm<{
        contact_id: number | null;
        warehouse_id: string;
        number: string;
        transaction_date: string;
        due_date: string;
        payment_term_id: string;
        reference: string;
        tax_inclusive: boolean;
        extra_discount_mode: 'rp' | 'percent';
        extra_discount_value: number;
        shipping_fee: number;
        withholding_amount: number;
        down_payment_amount: number;
        message: string;
        items: LineItemDraft[];
    }>({
        contact_id: contacts[0]?.id ?? null,
        warehouse_id: warehouses[0] ? String(warehouses[0].id) : '',
        number: nextNumber,
        transaction_date: new Date().toISOString().slice(0, 10),
        due_date: '',
        payment_term_id: terms[0] ? String(terms[0].id) : '',
        reference: '',
        tax_inclusive: false,
        extra_discount_mode: 'rp',
        extra_discount_value: 0,
        shipping_fee: 0,
        withholding_amount: 0,
        down_payment_amount: 0,
        message: '',
        items: [
            {
                product_id: null,
                description: '',
                qty: 1,
                unit_id: units[0]?.id ?? null,
                discount_mode: 'rp',
                discount_value: 0,
                unit_price: 0,
                tax_id: null,
            },
        ],
    });

    const subtotal = form.data.items.reduce(
        (sum, item) =>
            sum + calculateLineTotal(item, taxes, form.data.tax_inclusive),
        0,
    );

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Pembelian', href: '/purchases/overview' },
                { title: 'Tagihan Pembelian', href: '/purchases/invoices' },
                { title: 'Tambah', href: '/purchases/invoices/create' },
            ]}
        >
            <Head title="Tambah Tagihan Pembelian" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/purchases/invoices');
                }}
                className="space-y-6"
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tambah Tagihan Pembelian
                    </h1>
                    <Button type="submit" disabled={form.processing}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label>Vendor *</Label>
                            <ContactCombobox
                                contacts={contacts}
                                value={form.data.contact_id}
                                onChange={(id) =>
                                    form.setData('contact_id', id)
                                }
                                placeholder="Pilih vendor"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor</Label>
                            <Input
                                value={form.data.number}
                                onChange={(e) =>
                                    form.setData('number', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tgl. Transaksi *</Label>
                            <Input
                                type="date"
                                value={form.data.transaction_date}
                                onChange={(e) =>
                                    form.setData(
                                        'transaction_date',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tgl. Jatuh Tempo</Label>
                            <Input
                                type="date"
                                value={form.data.due_date}
                                onChange={(e) =>
                                    form.setData('due_date', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Termin</Label>
                            <Select
                                value={form.data.payment_term_id}
                                onValueChange={(v) =>
                                    form.setData('payment_term_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {terms.map((t) => (
                                        <SelectItem
                                            key={t.id}
                                            value={String(t.id)}
                                        >
                                            {t.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Gudang Penerimaan</Label>
                            <Select
                                value={form.data.warehouse_id}
                                onValueChange={(v) =>
                                    form.setData('warehouse_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((w) => (
                                        <SelectItem
                                            key={w.id}
                                            value={String(w.id)}
                                        >
                                            {w.code} - {w.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <LineItemsEditor
                    items={form.data.items}
                    onChange={(items) => form.setData('items', items)}
                    products={products}
                    units={units}
                    taxes={taxes}
                    taxInclusive={form.data.tax_inclusive}
                    onTaxInclusiveChange={(v) =>
                        form.setData('tax_inclusive', v)
                    }
                    priceType="purchase"
                />

                <TransactionFooterSummary
                    subtotal={subtotal}
                    extraDiscountMode={form.data.extra_discount_mode}
                    extraDiscountValue={form.data.extra_discount_value}
                    onExtraDiscountChange={(mode, value) => {
                        form.setData('extra_discount_mode', mode);
                        form.setData('extra_discount_value', value);
                    }}
                    shippingFee={form.data.shipping_fee}
                    onShippingFeeChange={(v) => form.setData('shipping_fee', v)}
                    withholdingAmount={form.data.withholding_amount}
                    onWithholdingChange={(v) =>
                        form.setData('withholding_amount', v)
                    }
                    downPaymentAmount={form.data.down_payment_amount}
                    onDownPaymentChange={(v) =>
                        form.setData('down_payment_amount', v)
                    }
                    showWithholding
                    showDownPayment
                    message={form.data.message}
                    onMessageChange={(v) => form.setData('message', v)}
                />
            </form>
        </KledoLayout>
    );
}
