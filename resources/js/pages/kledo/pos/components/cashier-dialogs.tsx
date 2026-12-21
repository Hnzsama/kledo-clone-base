import { CheckCircle2, Delete, Receipt, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { Textarea } from '@/components/ui/textarea';
import type { ActiveShiftInfo } from '@/layouts/cashier-layout';
import { formatRupiah } from '@/lib/format';
import type {
    BankAccountOption,
    CartItem,
    CustomProductForm,
    OutletOption,
    ParkedOrder,
    ReceiptInfo,
} from '../types';

export function OpenShiftDialog({
    open,
    onOpenChange,
    outletId,
    onOutletIdChange,
    outlets,
    openingCash,
    onOpeningCashChange,
    onConfirm,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    outletId: string;
    onOutletIdChange: (value: string) => void;
    outlets: OutletOption[];
    openingCash: number;
    onOpeningCashChange: (value: number) => void;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Buka Shift Kasir</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>Outlet *</Label>
                        <Select
                            value={outletId}
                            onValueChange={onOutletIdChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih outlet" />
                            </SelectTrigger>
                            <SelectContent>
                                {outlets.map((o) => (
                                    <SelectItem key={o.id} value={String(o.id)}>
                                        {o.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Saldo Kas Awal (Rp)</Label>
                        <Input
                            type="number"
                            min={0}
                            value={openingCash}
                            onChange={(e) =>
                                onOpeningCashChange(Number(e.target.value))
                            }
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Nanti Saja
                    </Button>
                    <Button type="button" onClick={onConfirm}>
                        Buka Shift
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CloseShiftDialog({
    activeShift,
    open,
    onOpenChange,
    closingCash,
    onClosingCashChange,
    shiftNotes,
    onShiftNotesChange,
    onConfirm,
}: {
    activeShift: ActiveShiftInfo;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    closingCash: number;
    onClosingCashChange: (value: number) => void;
    shiftNotes: string;
    onShiftNotesChange: (value: string) => void;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Tutup Shift #{activeShift.shift_number}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-xs">
                    <div className="space-y-1 rounded-lg bg-muted/50 p-3">
                        <p>Outlet: {activeShift.outlet_name}</p>
                        <p>
                            Saldo Awal: {formatRupiah(activeShift.opening_cash)}
                        </p>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Total Kas Aktual di Laci (Rp)</Label>
                        <Input
                            type="number"
                            min={0}
                            value={closingCash}
                            onChange={(e) =>
                                onClosingCashChange(Number(e.target.value))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Catatan Tutup Shift</Label>
                        <Textarea
                            value={shiftNotes}
                            onChange={(e) => onShiftNotesChange(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                    >
                        Tutup Shift
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function CustomProductDialog({
    open,
    onOpenChange,
    form,
    onChange,
    onSave,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: CustomProductForm;
    onChange: (form: CustomProductForm) => void;
    onSave: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tambah Custom Produk</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="space-y-1">
                        <Label>Nama Produk *</Label>
                        <Input
                            value={form.name}
                            onChange={(e) =>
                                onChange({ ...form, name: e.target.value })
                            }
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label>Harga</Label>
                            <Input
                                type="number"
                                min={0}
                                value={form.price}
                                onChange={(e) =>
                                    onChange({
                                        ...form,
                                        price: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Kuantitas *</Label>
                            <Input
                                type="number"
                                min={1}
                                value={form.qty}
                                onChange={(e) =>
                                    onChange({
                                        ...form,
                                        qty: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label>Deskripsi</Label>
                        <Textarea
                            maxLength={200}
                            value={form.description}
                            onChange={(e) =>
                                onChange({
                                    ...form,
                                    description: e.target.value,
                                })
                            }
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Batal
                    </Button>
                    <Button type="button" onClick={onSave}>
                        Simpan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function EditCartItemDialog({
    item,
    onChange,
    onClose,
    onSave,
}: {
    item: CartItem | null;
    onChange: (item: CartItem) => void;
    onClose: () => void;
    onSave: () => void;
}) {
    return (
        <Dialog
            open={item !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Item: {item?.name}</DialogTitle>
                </DialogHeader>
                {item ? (
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Kuantitas</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={item.qty}
                                    onChange={(e) =>
                                        onChange({
                                            ...item,
                                            qty: Math.max(
                                                1,
                                                Number(e.target.value),
                                            ),
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Harga Satuan</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={item.unit_price}
                                    onChange={(e) =>
                                        onChange({
                                            ...item,
                                            unit_price: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Deskripsi (Catatan Item)</Label>
                            <Textarea
                                maxLength={200}
                                value={item.description ?? ''}
                                onChange={(e) =>
                                    onChange({
                                        ...item,
                                        description: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </div>
                ) : null}
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="button" onClick={onSave}>
                        Simpan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function RincianPajakDialog({
    open,
    onOpenChange,
    taxInclusive,
    onTaxInclusiveChange,
    taxRate,
    onTaxRateChange,
    shippingFee,
    onShippingFeeChange,
    discountAmount,
    onDiscountAmountChange,
    notes,
    onNotesChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    taxInclusive: boolean;
    onTaxInclusiveChange: (value: boolean) => void;
    taxRate: number;
    onTaxRateChange: (value: number) => void;
    shippingFee: number;
    onShippingFeeChange: (value: number) => void;
    discountAmount: number;
    onDiscountAmountChange: (value: number) => void;
    notes: string;
    onNotesChange: (value: string) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rincian Pesanan &amp; Pajak</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between rounded border p-3">
                        <span>Harga sudah termasuk pajak</span>
                        <Switch
                            checked={taxInclusive}
                            onCheckedChange={(v) => onTaxInclusiveChange(!!v)}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label>PPN (%)</Label>
                            <Input
                                type="number"
                                min={0}
                                value={taxRate}
                                onChange={(e) =>
                                    onTaxRateChange(Number(e.target.value))
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Biaya Pengiriman (Rp)</Label>
                            <Input
                                type="number"
                                min={0}
                                value={shippingFee}
                                onChange={(e) =>
                                    onShippingFeeChange(Number(e.target.value))
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Diskon Tambahan (Rp)</Label>
                            <Input
                                type="number"
                                min={0}
                                value={discountAmount}
                                onChange={(e) =>
                                    onDiscountAmountChange(
                                        Number(e.target.value),
                                    )
                                }
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label>Catatan Pesanan</Label>
                        <Textarea
                            value={notes}
                            onChange={(e) => onNotesChange(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        Selesai
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ManualCashKeypadDialog({
    open,
    onOpenChange,
    manualKeypad,
    onKeypadChange,
    onSave,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    manualKeypad: string;
    onKeypadChange: (updater: (prev: string) => string) => void;
    onSave: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xs">
                <DialogHeader>
                    <DialogTitle>Pembayaran Tunai Manual</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="rounded-lg border bg-muted/40 p-3 text-right text-xl font-bold tabular-nums">
                        {formatRupiah(Number(manualKeypad || 0))}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
                            (d) => (
                                <Button
                                    key={d}
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        onKeypadChange((prev) =>
                                            prev === '0' ? d : prev + d,
                                        )
                                    }
                                >
                                    {d}
                                </Button>
                            ),
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onKeypadChange(() => '0')}
                        >
                            <X className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                onKeypadChange((prev) =>
                                    prev === '0' ? '0' : prev + '0',
                                )
                            }
                        >
                            0
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                onKeypadChange((prev) =>
                                    prev.length <= 1 ? '0' : prev.slice(0, -1),
                                )
                            }
                        >
                            <Delete className="size-4" />
                        </Button>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" className="w-full" onClick={onSave}>
                        Simpan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function BankTransferDialog({
    open,
    onOpenChange,
    bankAccounts,
    transferBankId,
    onTransferBankIdChange,
    transferRef,
    onTransferRefChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bankAccounts: BankAccountOption[];
    transferBankId: string;
    onTransferBankIdChange: (value: string) => void;
    transferRef: string;
    onTransferRefChange: (value: string) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Transfer Bank</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="space-y-1">
                        <Label>Bank Tujuan *</Label>
                        <Select
                            value={transferBankId}
                            onValueChange={onTransferBankIdChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih bank" />
                            </SelectTrigger>
                            <SelectContent>
                                {bankAccounts.map((acc) => (
                                    <SelectItem
                                        key={acc.id}
                                        value={String(acc.id)}
                                    >
                                        {acc.code} - {acc.name_id}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label>Catatan / Referensi Transfer</Label>
                        <Input
                            value={transferRef}
                            onChange={(e) =>
                                onTransferRefChange(e.target.value)
                            }
                            placeholder="No. Referensi Transfer"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        Simpan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ParkedOrdersDialog({
    open,
    onOpenChange,
    parkedOrders,
    onLoadOrder,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    parkedOrders: ParkedOrder[];
    onLoadOrder: (order: ParkedOrder) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        Daftar Pesanan Tersimpan ({parkedOrders.length})
                    </DialogTitle>
                </DialogHeader>
                <div className="max-h-80 space-y-2 overflow-y-auto">
                    {parkedOrders.map((po) => (
                        <div
                            key={po.id}
                            className="flex items-center justify-between gap-2 rounded-lg border p-3 text-xs"
                        >
                            <div className="min-w-0">
                                <p className="truncate font-semibold">
                                    {po.number} · {po.contact_name}
                                </p>
                                <p className="text-muted-foreground">
                                    {po.order_date} · {po.items.length} item
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <Badge variant="outline">
                                    {formatRupiah(po.total)}
                                </Badge>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => onLoadOrder(po)}
                                >
                                    Muat ke Kasir
                                </Button>
                            </div>
                        </div>
                    ))}
                    {parkedOrders.length === 0 ? (
                        <p className="py-8 text-center text-xs text-muted-foreground">
                            Tidak ada pesanan tersimpan.
                        </p>
                    ) : null}
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function ReceiptConfirmationBanner({
    receipt,
    onPrint,
    onDismiss,
}: {
    receipt: ReceiptInfo;
    onPrint: () => void;
    onDismiss: () => void;
}) {
    return (
        <div className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border bg-card p-3.5 text-xs shadow-lg">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
            <div>
                <p className="font-semibold">
                    Transaksi Berhasil ({receipt.number})
                </p>
                <p className="text-muted-foreground tabular-nums">
                    Total: {formatRupiah(receipt.total)} · Kembali:{' '}
                    {formatRupiah(receipt.change)}
                </p>
            </div>
            <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1"
                onClick={onPrint}
            >
                <Receipt className="size-3.5" /> Struk
            </Button>
            <button
                type="button"
                aria-label="Tutup notifikasi struk"
                onClick={onDismiss}
                className="text-muted-foreground hover:text-foreground"
            >
                <X className="size-4" />
            </button>
        </div>
    );
}
