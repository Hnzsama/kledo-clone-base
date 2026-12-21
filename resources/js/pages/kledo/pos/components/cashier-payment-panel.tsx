import { Clock, CreditCard, Percent, Printer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRupiah } from '@/lib/format';
import { NON_CASH_METHODS, type ReceiptInfo } from '../types';

interface CashierPaymentPanelProps {
    nextOrderNumber: string;
    existingOrderId: number | null;
    parkedOrdersCount: number;
    onOpenParkedModal: () => void;
    onOpenRincianModal: () => void;
    voucherCode: string;
    onVoucherCodeChange: (value: string) => void;
    onApplyVoucher: () => void;
    subtotal: number;
    discountAmount: number;
    serviceCharge: number;
    taxRate: number;
    taxAmount: number;
    shippingFee: number;
    grandTotal: number;
    hasCartItems: boolean;
    paymentType: 'paid' | 'credit';
    onPaymentTypeChange: (value: 'paid' | 'credit') => void;
    dueDate: string;
    onDueDateChange: (value: string) => void;
    paymentTab: 'cash' | 'non_cash';
    onPaymentTabChange: (value: 'cash' | 'non_cash') => void;
    paymentMethod: string;
    onSelectCashAmount: (amount: number) => void;
    onOpenManualCash: () => void;
    onSelectNonCashMethod: (method: string) => void;
    notes: string;
    onNotesChange: (value: string) => void;
    effectivePaid: number;
    changeAmount: number;
    remainingAmount: number;
    canSubmitPrimary: boolean;
    submitting: boolean;
    onSubmitPrimary: () => void;
    onSubmitPark: () => void;
    lastReceipt: ReceiptInfo | null;
    onPrintReceipt: () => void;
}

export function CashierPaymentPanel({
    nextOrderNumber,
    existingOrderId,
    parkedOrdersCount,
    onOpenParkedModal,
    onOpenRincianModal,
    voucherCode,
    onVoucherCodeChange,
    onApplyVoucher,
    subtotal,
    discountAmount,
    serviceCharge,
    taxRate,
    taxAmount,
    shippingFee,
    grandTotal,
    hasCartItems,
    paymentType,
    onPaymentTypeChange,
    dueDate,
    onDueDateChange,
    paymentTab,
    onPaymentTabChange,
    paymentMethod,
    onSelectCashAmount,
    onOpenManualCash,
    onSelectNonCashMethod,
    notes,
    onNotesChange,
    effectivePaid,
    changeAmount,
    remainingAmount,
    canSubmitPrimary,
    submitting,
    onSubmitPrimary,
    onSubmitPark,
    lastReceipt,
    onPrintReceipt,
}: CashierPaymentPanelProps) {
    return (
        <aside
            data-tour="cashier-payment"
            className="flex min-w-0 flex-col rounded-xl border bg-card p-3.5 shadow-xs lg:h-[calc(100dvh-5.25rem)]"
        >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b pb-2.5">
                <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-foreground">
                        Order #{nextOrderNumber}
                    </span>
                    {existingOrderId !== null ? (
                        <Badge
                            variant="secondary"
                            className="h-4.5 px-1.5 text-[10px]"
                        >
                            Draft
                        </Badge>
                    ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1 px-2 text-[11px]"
                        onClick={onOpenParkedModal}
                    >
                        <Clock className="size-3" />
                        <span>{parkedOrdersCount} Pesanan</span>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-7"
                        title="Rincian Tambahan"
                        aria-label="Rincian Tambahan"
                        onClick={onOpenRincianModal}
                    >
                        <Percent className="size-3.5" />
                    </Button>
                </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto py-3 pr-0.5">
                <div className="flex gap-1.5">
                    <Input
                        value={voucherCode}
                        onChange={(e) => onVoucherCodeChange(e.target.value)}
                        placeholder="Kode voucher"
                        className="h-8 text-xs"
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 shrink-0 text-xs"
                        onClick={onApplyVoucher}
                    >
                        Pakai
                    </Button>
                </div>

                <div className="space-y-1.5 rounded-lg border bg-muted/35 p-2.5 text-xs">
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="tabular-nums">
                            {formatRupiah(subtotal)}
                        </span>
                    </div>
                    {discountAmount > 0 ? (
                        <div className="flex justify-between gap-2 text-destructive">
                            <span>Diskon</span>
                            <span className="tabular-nums">
                                -{formatRupiah(discountAmount)}
                            </span>
                        </div>
                    ) : null}
                    {serviceCharge > 0 ? (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                Service Charge
                            </span>
                            <span className="tabular-nums">
                                {formatRupiah(serviceCharge)}
                            </span>
                        </div>
                    ) : null}
                    {taxAmount > 0 ? (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                PPN ({taxRate}%)
                            </span>
                            <span className="tabular-nums">
                                {formatRupiah(taxAmount)}
                            </span>
                        </div>
                    ) : null}
                    {shippingFee > 0 ? (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                Pengiriman
                            </span>
                            <span className="tabular-nums">
                                {formatRupiah(shippingFee)}
                            </span>
                        </div>
                    ) : null}
                    <div className="flex justify-between gap-2 border-t pt-1.5 font-bold text-foreground">
                        <span>Total</span>
                        <span className="text-sm text-primary tabular-nums">
                            {formatRupiah(grandTotal)}
                        </span>
                    </div>
                </div>

                {hasCartItems ? (
                    <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-1.5">
                            <Button
                                type="button"
                                size="sm"
                                variant={
                                    paymentType === 'paid'
                                        ? 'default'
                                        : 'outline'
                                }
                                className="h-8 text-xs"
                                onClick={() => onPaymentTypeChange('paid')}
                            >
                                Lunas
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={
                                    paymentType === 'credit'
                                        ? 'default'
                                        : 'outline'
                                }
                                className="h-8 text-xs"
                                onClick={() => onPaymentTypeChange('credit')}
                            >
                                Kredit
                            </Button>
                        </div>

                        {paymentType === 'credit' ? (
                            <div className="space-y-1">
                                <Label className="text-[11px]">
                                    Tgl. Jatuh Tempo
                                </Label>
                                <Input
                                    type="date"
                                    className="h-8 text-xs"
                                    value={dueDate}
                                    onChange={(e) =>
                                        onDueDateChange(e.target.value)
                                    }
                                />
                            </div>
                        ) : null}

                        <Tabs
                            value={paymentTab}
                            onValueChange={(v) =>
                                onPaymentTabChange(v as 'cash' | 'non_cash')
                            }
                        >
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="cash" className="text-xs">
                                    Tunai
                                </TabsTrigger>
                                <TabsTrigger
                                    value="non_cash"
                                    className="text-xs"
                                >
                                    Non Tunai
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent
                                value="cash"
                                className="mt-2 space-y-2"
                            >
                                <div className="grid grid-cols-2 gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-8 text-xs"
                                        onClick={() =>
                                            onSelectCashAmount(grandTotal)
                                        }
                                    >
                                        Uang Pas
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-8 text-xs"
                                        onClick={onOpenManualCash}
                                    >
                                        Lainnya
                                    </Button>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {[20000, 50000, 100000].map((denom) => (
                                        <Button
                                            key={denom}
                                            type="button"
                                            size="sm"
                                            variant="secondary"
                                            className="h-7 text-[11px] tabular-nums"
                                            onClick={() =>
                                                onSelectCashAmount(denom)
                                            }
                                        >
                                            {denom.toLocaleString('id-ID')}
                                        </Button>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent
                                value="non_cash"
                                className="mt-2 grid grid-cols-2 gap-1.5"
                            >
                                {NON_CASH_METHODS.map((method) => (
                                    <Button
                                        key={method.key}
                                        type="button"
                                        size="sm"
                                        variant={
                                            paymentMethod === method.key
                                                ? 'default'
                                                : 'outline'
                                        }
                                        className="h-8 gap-1 text-xs"
                                        onClick={() =>
                                            onSelectNonCashMethod(method.key)
                                        }
                                    >
                                        <CreditCard className="size-3" />
                                        {method.label}
                                    </Button>
                                ))}
                            </TabsContent>
                        </Tabs>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-muted-foreground">
                                Catatan Pesanan
                            </Label>
                            <Input
                                value={notes}
                                onChange={(e) => onNotesChange(e.target.value)}
                                placeholder="Catatan opsional..."
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>
                ) : null}
            </div>

            <div className="shrink-0 space-y-2 border-t pt-3">
                <div className="space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                            Total Pembayaran
                        </span>
                        <span className="font-semibold tabular-nums">
                            {formatRupiah(effectivePaid)}
                        </span>
                    </div>
                    {changeAmount > 0 ? (
                        <div className="flex justify-between gap-2 text-emerald-600 dark:text-emerald-400">
                            <span>Kembalian</span>
                            <span className="font-bold tabular-nums">
                                {formatRupiah(changeAmount)}
                            </span>
                        </div>
                    ) : (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                Sisa Tagihan
                            </span>
                            <span className="font-semibold tabular-nums">
                                {formatRupiah(remainingAmount)}
                            </span>
                        </div>
                    )}
                </div>

                <Button
                    type="button"
                    className="w-full"
                    disabled={!canSubmitPrimary}
                    onClick={onSubmitPrimary}
                >
                    {paymentType === 'credit' ? 'Simpan Tagihan' : 'Bayar'}
                </Button>

                <div className="flex gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        className="flex-1 text-xs"
                        disabled={submitting || !hasCartItems}
                        onClick={onSubmitPark}
                    >
                        Simpan ke Pesanan
                    </Button>
                    {lastReceipt ? (
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            title="Cetak Struk Terakhir"
                            aria-label="Cetak Struk Terakhir"
                            onClick={onPrintReceipt}
                        >
                            <Printer className="size-4" />
                        </Button>
                    ) : null}
                </div>
            </div>
        </aside>
    );
}
