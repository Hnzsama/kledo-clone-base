import { Barcode, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export interface ProductOption {
    id: number;
    name: string;
    sku?: string | null;
    sales_price: number;
    purchase_price: number;
    unit_id?: number | null;
}

export interface TaxOption {
    id: number;
    name: string;
    rate: number;
}

export interface UnitOption {
    id: number;
    name: string;
}

export interface TagOption {
    id: number;
    name: string;
}

export interface LineItemDraft {
    product_id: number | null;
    description: string;
    qty: number;
    unit_id: number | null;
    discount_mode: 'rp' | 'percent';
    discount_value: number;
    unit_price: number;
    tax_id: number | null;
    tag_id?: number | null;
}

interface LineItemsEditorProps {
    items: LineItemDraft[];
    onChange: (items: LineItemDraft[]) => void;
    products: ProductOption[];
    units: UnitOption[];
    taxes: TaxOption[];
    tags?: TagOption[];
    taxInclusive: boolean;
    onTaxInclusiveChange: (value: boolean) => void;
    tagPerItem?: boolean;
    priceType?: 'sales' | 'purchase';
}

export function calculateLineTotal(
    item: LineItemDraft,
    taxes: TaxOption[],
    taxInclusive: boolean,
): number {
    const gross = item.qty * item.unit_price;
    const discount =
        item.discount_mode === 'percent'
            ? gross * (item.discount_value / 100)
            : item.discount_value;
    const afterDiscount = Math.max(0, gross - discount);
    const taxRate = taxes.find((t) => t.id === item.tax_id)?.rate ?? 0;

    if (taxRate <= 0 || taxInclusive) {
        return Math.round(afterDiscount * 100) / 100;
    }

    return Math.round(afterDiscount * (1 + taxRate / 100) * 100) / 100;
}

export function LineItemsEditor({
    items,
    onChange,
    products,
    units,
    taxes,
    tags = [],
    taxInclusive,
    onTaxInclusiveChange,
    tagPerItem = false,
    priceType = 'sales',
}: LineItemsEditorProps) {
    const [barcodeInput, setBarcodeInput] = useState('');
    const [autoAddRow, setAutoAddRow] = useState(true);

    const addEmptyRow = () => {
        onChange([
            ...items,
            {
                product_id: null,
                description: '',
                qty: 1,
                unit_id: units[0]?.id ?? null,
                discount_mode: 'rp',
                discount_value: 0,
                unit_price: 0,
                tax_id: null,
                tag_id: null,
            },
        ]);
    };

    const updateRow = (index: number, patch: Partial<LineItemDraft>) => {
        const next = items.map((item, idx) =>
            idx === index ? { ...item, ...patch } : item,
        );
        if (autoAddRow && index === items.length - 1 && patch.product_id) {
            next.push({
                product_id: null,
                description: '',
                qty: 1,
                unit_id: units[0]?.id ?? null,
                discount_mode: 'rp',
                discount_value: 0,
                unit_price: 0,
                tax_id: null,
                tag_id: null,
            });
        }
        onChange(next);
    };

    const removeRow = (index: number) => {
        if (items.length <= 1) {
            return;
        }
        onChange(items.filter((_, idx) => idx !== index));
    };

    const handleBarcodeScan = (sku: string) => {
        setBarcodeInput(sku);
        const found = products.find(
            (p) => p.sku && p.sku.toLowerCase() === sku.trim().toLowerCase(),
        );
        if (!found) {
            return;
        }

        const price =
            priceType === 'sales' ? found.sales_price : found.purchase_price;
        const emptyIndex = items.findIndex((i) => i.product_id === null);
        const newRow: LineItemDraft = {
            product_id: found.id,
            description: found.name,
            qty: 1,
            unit_id: found.unit_id ?? units[0]?.id ?? null,
            discount_mode: 'rp',
            discount_value: 0,
            unit_price: price,
            tax_id: null,
            tag_id: null,
        };

        if (emptyIndex >= 0) {
            updateRow(emptyIndex, newRow);
        } else {
            onChange([...items, newRow]);
        }
        setBarcodeInput('');
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-muted/30 p-2.5">
                <div className="relative w-full max-w-xs">
                    <Barcode className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                    <Input
                        value={barcodeInput}
                        onChange={(e) => handleBarcodeScan(e.target.value)}
                        placeholder="Scan Barcode/SKU..."
                        className="h-8 pl-8 text-xs"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Switch
                            id="auto-add-row"
                            checked={autoAddRow}
                            onCheckedChange={setAutoAddRow}
                        />
                        <Label
                            htmlFor="auto-add-row"
                            className="text-xs font-normal"
                        >
                            Tambah baris otomatis
                        </Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch
                            id="tax-inclusive"
                            checked={taxInclusive}
                            onCheckedChange={onTaxInclusiveChange}
                        />
                        <Label
                            htmlFor="tax-inclusive"
                            className="text-xs font-normal"
                        >
                            Harga termasuk pajak
                        </Label>
                    </div>
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="min-w-[180px]">
                                Produk
                            </TableHead>
                            <TableHead className="min-w-[150px]">
                                Deskripsi
                            </TableHead>
                            <TableHead className="w-[90px]">
                                Kuantitas
                            </TableHead>
                            <TableHead className="w-[100px]">Satuan</TableHead>
                            <TableHead className="w-[140px]">Diskon</TableHead>
                            <TableHead className="w-[130px]">Harga</TableHead>
                            <TableHead className="w-[130px]">Pajak</TableHead>
                            {tagPerItem && (
                                <TableHead className="w-[120px]">Tag</TableHead>
                            )}
                            <TableHead className="w-[130px] text-right">
                                Jumlah
                            </TableHead>
                            <TableHead className="w-[44px]" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item, idx) => (
                            <TableRow key={idx}>
                                <TableCell>
                                    <Select
                                        value={
                                            item.product_id
                                                ? String(item.product_id)
                                                : ''
                                        }
                                        onValueChange={(val) => {
                                            const prod = products.find(
                                                (p) => p.id === Number(val),
                                            );
                                            if (prod) {
                                                updateRow(idx, {
                                                    product_id: prod.id,
                                                    description: prod.name,
                                                    unit_id:
                                                        prod.unit_id ??
                                                        item.unit_id,
                                                    unit_price:
                                                        priceType === 'sales'
                                                            ? prod.sales_price
                                                            : prod.purchase_price,
                                                });
                                            }
                                        }}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Pilih produk" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {products.map((p) => (
                                                <SelectItem
                                                    key={p.id}
                                                    value={String(p.id)}
                                                >
                                                    {p.sku
                                                        ? `${p.sku} - ${p.name}`
                                                        : p.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell>
                                    <Input
                                        value={item.description}
                                        onChange={(e) =>
                                            updateRow(idx, {
                                                description: e.target.value,
                                            })
                                        }
                                        className="h-8 text-xs"
                                        placeholder="Deskripsi"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={item.qty}
                                        onChange={(e) =>
                                            updateRow(idx, {
                                                qty: Number(e.target.value),
                                            })
                                        }
                                        className="h-8 text-xs"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Select
                                        value={
                                            item.unit_id
                                                ? String(item.unit_id)
                                                : ''
                                        }
                                        onValueChange={(val) =>
                                            updateRow(idx, {
                                                unit_id: Number(val),
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Satuan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {units.map((u) => (
                                                <SelectItem
                                                    key={u.id}
                                                    value={String(u.id)}
                                                >
                                                    {u.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <Select
                                            value={item.discount_mode}
                                            onValueChange={(val) =>
                                                updateRow(idx, {
                                                    discount_mode: val as
                                                        | 'rp'
                                                        | 'percent',
                                                })
                                            }
                                        >
                                            <SelectTrigger className="h-8 w-14 px-1.5 text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="rp">
                                                    Rp
                                                </SelectItem>
                                                <SelectItem value="percent">
                                                    %
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={item.discount_value}
                                            onChange={(e) =>
                                                updateRow(idx, {
                                                    discount_value: Number(
                                                        e.target.value,
                                                    ),
                                                })
                                            }
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        min={0}
                                        value={item.unit_price}
                                        onChange={(e) =>
                                            updateRow(idx, {
                                                unit_price: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                        className="h-8 text-xs"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Select
                                        value={
                                            item.tax_id
                                                ? String(item.tax_id)
                                                : 'none'
                                        }
                                        onValueChange={(val) =>
                                            updateRow(idx, {
                                                tax_id:
                                                    val === 'none'
                                                        ? null
                                                        : Number(val),
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Tanpa Pajak" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Tanpa Pajak
                                            </SelectItem>
                                            {taxes.map((t) => (
                                                <SelectItem
                                                    key={t.id}
                                                    value={String(t.id)}
                                                >
                                                    {t.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                {tagPerItem && (
                                    <TableCell>
                                        <Select
                                            value={
                                                item.tag_id
                                                    ? String(item.tag_id)
                                                    : 'none'
                                            }
                                            onValueChange={(val) =>
                                                updateRow(idx, {
                                                    tag_id:
                                                        val === 'none'
                                                            ? null
                                                            : Number(val),
                                                })
                                            }
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Tag" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    -
                                                </SelectItem>
                                                {tags.map((tag) => (
                                                    <SelectItem
                                                        key={tag.id}
                                                        value={String(tag.id)}
                                                    >
                                                        {tag.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                )}
                                <TableCell className="text-right font-medium tabular-nums">
                                    Rp{' '}
                                    {calculateLineTotal(
                                        item,
                                        taxes,
                                        taxInclusive,
                                    ).toLocaleString('id-ID')}
                                </TableCell>
                                <TableCell>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7 text-muted-foreground hover:text-destructive"
                                        onClick={() => removeRow(idx)}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addEmptyRow}
                className="gap-1.5"
            >
                <Plus className="size-3.5" />
                Tambah baris
            </Button>
        </div>
    );
}
