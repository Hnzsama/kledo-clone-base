import { KledoDateRangePicker } from '@/components/data-table/date-range-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    SearchableCombobox,
    type ComboboxOption,
} from '@/components/ui/searchable-combobox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export interface KledoFilterValues {
    shipping_date_from?: string;
    shipping_date_to?: string;
    payment_date_from?: string;
    payment_date_to?: string;
    paid_date_from?: string;
    paid_date_to?: string;
    due_date_from?: string;
    due_date_to?: string;
    contact_group_id?: string;
    contact_id?: string;
    tag_id?: string;
    sales_person_id?: string;
    product_category_id?: string;
    product_id?: string;
    payment_term_id?: string;
    bank_account_id?: string;
    min_amount?: string;
    max_amount?: string;
    has_return?: string;
    print_status?: string;
    production_plan_status?: string;
    attachment_filter?: string;
    e_meterai?: string;
    warehouse_id?: string;
    shipping_company_id?: string;
    country?: string;
    province?: string;
    city?: string;
    district?: string;
    subdistrict?: string;
}

export interface KledoFilterOptions {
    contactGroups?: ComboboxOption[];
    contacts?: ComboboxOption[];
    tags?: ComboboxOption[];
    salesPersons?: ComboboxOption[];
    productCategories?: ComboboxOption[];
    products?: ComboboxOption[];
    terms?: ComboboxOption[];
    bankAccounts?: ComboboxOption[];
    warehouses?: ComboboxOption[];
    shippingCompanies?: ComboboxOption[];
}

interface KledoFilterPanelProps {
    values: KledoFilterValues;
    onChange: (next: KledoFilterValues) => void;
    onApply: () => void;
    onReset: () => void;
    options?: KledoFilterOptions;
    contactLabel?: string;
}

export function KledoFilterPanel({
    values,
    onChange,
    onApply,
    onReset,
    options = {},
    contactLabel = 'Pelanggan',
}: KledoFilterPanelProps) {
    const set = (key: keyof KledoFilterValues, value: string) => {
        onChange({ ...values, [key]: value });
    };

    return (
        <div className="space-y-3">
            <ScrollArea className="h-[420px] pr-3">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="space-y-4 sm:border-r sm:pr-4">
                        <div className="space-y-3">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Tanggal
                            </p>
                            <div className="grid gap-1.5">
                                <Label className="text-xs">
                                    Tanggal Pengiriman
                                </Label>
                                <KledoDateRangePicker
                                    value={{
                                        from: values.shipping_date_from,
                                        to: values.shipping_date_to,
                                    }}
                                    onChange={(range) =>
                                        onChange({
                                            ...values,
                                            shipping_date_from:
                                                range.from ?? '',
                                            shipping_date_to: range.to ?? '',
                                        })
                                    }
                                    placeholder="Tanggal → Tanggal"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs">
                                    Tanggal Pembayaran
                                </Label>
                                <KledoDateRangePicker
                                    value={{
                                        from: values.payment_date_from,
                                        to: values.payment_date_to,
                                    }}
                                    onChange={(range) =>
                                        onChange({
                                            ...values,
                                            payment_date_from: range.from ?? '',
                                            payment_date_to: range.to ?? '',
                                        })
                                    }
                                    placeholder="Tanggal → Tanggal"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs">
                                    Tanggal Pelunasan
                                </Label>
                                <KledoDateRangePicker
                                    value={{
                                        from: values.paid_date_from,
                                        to: values.paid_date_to,
                                    }}
                                    onChange={(range) =>
                                        onChange({
                                            ...values,
                                            paid_date_from: range.from ?? '',
                                            paid_date_to: range.to ?? '',
                                        })
                                    }
                                    placeholder="Tanggal → Tanggal"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label className="text-xs">
                                    Tgl. Jatuh Tempo
                                </Label>
                                <KledoDateRangePicker
                                    value={{
                                        from: values.due_date_from,
                                        to: values.due_date_to,
                                    }}
                                    onChange={(range) =>
                                        onChange({
                                            ...values,
                                            due_date_from: range.from ?? '',
                                            due_date_to: range.to ?? '',
                                        })
                                    }
                                    placeholder="Tanggal → Tanggal"
                                />
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Detail Penjualan
                            </p>
                            <div className="grid gap-1">
                                <Label className="text-xs">Sales Person</Label>
                                <SearchableCombobox
                                    options={options.salesPersons ?? []}
                                    value={values.sales_person_id ?? ''}
                                    onChange={(v) => set('sales_person_id', v)}
                                    placeholder="Pilih Sales Person"
                                    clearLabel="Semua Sales Person"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">
                                    Kategori Produk
                                </Label>
                                <SearchableCombobox
                                    options={options.productCategories ?? []}
                                    value={values.product_category_id ?? ''}
                                    onChange={(v) =>
                                        set('product_category_id', v)
                                    }
                                    placeholder="Pilih Kategori"
                                    clearLabel="Semua Kategori"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">Produk</Label>
                                <SearchableCombobox
                                    options={options.products ?? []}
                                    value={values.product_id ?? ''}
                                    onChange={(v) => set('product_id', v)}
                                    placeholder="Pilih Produk"
                                    clearLabel="Semua Produk"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">Termin</Label>
                                <SearchableCombobox
                                    options={options.terms ?? []}
                                    value={values.payment_term_id ?? ''}
                                    onChange={(v) => set('payment_term_id', v)}
                                    placeholder="Pilih Termin"
                                    clearLabel="Semua Termin"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">
                                    Pembayaran Kas & Bank
                                </Label>
                                <SearchableCombobox
                                    options={options.bankAccounts ?? []}
                                    value={values.bank_account_id ?? ''}
                                    onChange={(v) => set('bank_account_id', v)}
                                    placeholder="Pembayaran Kas & Bank"
                                    clearLabel="Semua Kas & Bank"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">Jumlah</Label>
                                <div className="grid grid-cols-2 gap-1.5">
                                    <Input
                                        type="number"
                                        placeholder="Min"
                                        value={values.min_amount ?? ''}
                                        onChange={(e) =>
                                            set('min_amount', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Max"
                                        value={values.max_amount ?? ''}
                                        onChange={(e) =>
                                            set('max_amount', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="grid gap-1">
                                    <Label className="text-xs">Retur</Label>
                                    <Select
                                        value={values.has_return || 'all'}
                                        onValueChange={(v) =>
                                            set(
                                                'has_return',
                                                v === 'all' ? '' : v,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua
                                            </SelectItem>
                                            <SelectItem value="yes">
                                                Ada Retur
                                            </SelectItem>
                                            <SelectItem value="no">
                                                Tanpa Retur
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-xs">
                                        Status Print
                                    </Label>
                                    <Select
                                        value={values.print_status || 'all'}
                                        onValueChange={(v) =>
                                            set(
                                                'print_status',
                                                v === 'all' ? '' : v,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua
                                            </SelectItem>
                                            <SelectItem value="printed">
                                                Sudah Print
                                            </SelectItem>
                                            <SelectItem value="unprinted">
                                                Belum Print
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="grid gap-1">
                                    <Label className="text-xs">
                                        Attachment
                                    </Label>
                                    <Select
                                        value={
                                            values.attachment_filter || 'all'
                                        }
                                        onValueChange={(v) =>
                                            set(
                                                'attachment_filter',
                                                v === 'all' ? '' : v,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua
                                            </SelectItem>
                                            <SelectItem value="with">
                                                Punya Attachment
                                            </SelectItem>
                                            <SelectItem value="without">
                                                Tanpa Attachment
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-xs">E-Meterai</Label>
                                    <Select
                                        value={values.e_meterai || 'all'}
                                        onValueChange={(v) =>
                                            set(
                                                'e_meterai',
                                                v === 'all' ? '' : v,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Semua
                                            </SelectItem>
                                            <SelectItem value="yes">
                                                Sudah E-Meterai
                                            </SelectItem>
                                            <SelectItem value="no">
                                                Belum E-Meterai
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2.5">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Detail {contactLabel}
                            </p>
                            <div className="grid gap-1">
                                <Label className="text-xs">Grup Kontak</Label>
                                <SearchableCombobox
                                    options={options.contactGroups ?? []}
                                    value={values.contact_group_id ?? ''}
                                    onChange={(v) => set('contact_group_id', v)}
                                    placeholder="Semua Grup"
                                    clearLabel="Semua Grup"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">
                                    {contactLabel}
                                </Label>
                                <SearchableCombobox
                                    options={options.contacts ?? []}
                                    value={values.contact_id ?? ''}
                                    onChange={(v) => set('contact_id', v)}
                                    placeholder="Semua kontak"
                                    clearLabel="Semua kontak"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">Tag</Label>
                                <SearchableCombobox
                                    options={options.tags ?? []}
                                    value={values.tag_id ?? ''}
                                    onChange={(v) => set('tag_id', v)}
                                    placeholder="Pilih Tag"
                                    clearLabel="Semua Tag"
                                />
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Logistik
                            </p>
                            <div className="grid gap-1">
                                <Label className="text-xs">Gudang</Label>
                                <SearchableCombobox
                                    options={options.warehouses ?? []}
                                    value={values.warehouse_id ?? ''}
                                    onChange={(v) => set('warehouse_id', v)}
                                    placeholder="Pilih gudang"
                                    clearLabel="Semua gudang"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label className="text-xs">Ekspedisi</Label>
                                <SearchableCombobox
                                    options={options.shippingCompanies ?? []}
                                    value={values.shipping_company_id ?? ''}
                                    onChange={(v) =>
                                        set('shipping_company_id', v)
                                    }
                                    placeholder="Pilih ekspedisi"
                                    clearLabel="Semua ekspedisi"
                                />
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <p className="text-xs font-semibold text-muted-foreground">
                                Lokasi
                            </p>
                            <div className="grid gap-1">
                                <Label className="text-xs">Negara</Label>
                                <Input
                                    placeholder="Negara"
                                    value={values.country ?? ''}
                                    onChange={(e) =>
                                        set('country', e.target.value)
                                    }
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="grid gap-1">
                                    <Label className="text-xs">Provinsi</Label>
                                    <Input
                                        placeholder="Provinsi"
                                        value={values.province ?? ''}
                                        onChange={(e) =>
                                            set('province', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-xs">Kota</Label>
                                    <Input
                                        placeholder="Kota"
                                        value={values.city ?? ''}
                                        onChange={(e) =>
                                            set('city', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="grid gap-1">
                                    <Label className="text-xs">Kecamatan</Label>
                                    <Input
                                        placeholder="Kecamatan"
                                        value={values.district ?? ''}
                                        onChange={(e) =>
                                            set('district', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-xs">Kelurahan</Label>
                                    <Input
                                        placeholder="Kelurahan"
                                        value={values.subdistrict ?? ''}
                                        onChange={(e) =>
                                            set('subdistrict', e.target.value)
                                        }
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ScrollArea>

            <div className="flex justify-end gap-2 border-t pt-2.5">
                <Button variant="ghost" size="sm" onClick={onReset}>
                    Reset
                </Button>
                <Button size="sm" onClick={onApply}>
                    Terapkan
                </Button>
            </div>
        </div>
    );
}
