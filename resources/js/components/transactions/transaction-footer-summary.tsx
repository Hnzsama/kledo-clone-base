import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

interface TransactionFooterSummaryProps {
    subtotal: number;
    extraDiscountMode: 'rp' | 'percent';
    extraDiscountValue: number;
    onExtraDiscountChange: (mode: 'rp' | 'percent', value: number) => void;
    shippingFee: number;
    onShippingFeeChange: (value: number) => void;
    downPaymentAmount?: number;
    onDownPaymentChange?: (value: number) => void;
    withholdingAmount?: number;
    onWithholdingChange?: (value: number) => void;
    showWithholding?: boolean;
    showDownPayment?: boolean;
    message: string;
    onMessageChange: (value: string) => void;
}

export function TransactionFooterSummary({
    subtotal,
    extraDiscountMode,
    extraDiscountValue,
    onExtraDiscountChange,
    shippingFee,
    onShippingFeeChange,
    downPaymentAmount = 0,
    onDownPaymentChange,
    withholdingAmount = 0,
    onWithholdingChange,
    showWithholding = false,
    showDownPayment = true,
    message,
    onMessageChange,
}: TransactionFooterSummaryProps) {
    const extraDiscountAmount =
        extraDiscountMode === 'percent'
            ? subtotal * (extraDiscountValue / 100)
            : extraDiscountValue;
    const total = Math.max(0, subtotal - extraDiscountAmount) + shippingFee;
    const remaining = Math.max(
        0,
        total - withholdingAmount - downPaymentAmount,
    );

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
                <div className="space-y-1.5">
                    <Label htmlFor="tx-message">Pesan</Label>
                    <Textarea
                        id="tx-message"
                        value={message}
                        onChange={(e) => onMessageChange(e.target.value)}
                        placeholder="Catatan atau pesan untuk pelanggan/vendor..."
                        rows={4}
                    />
                </div>
            </div>

            <div className="space-y-3 rounded-lg border bg-card p-4 text-sm">
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sub Total</span>
                    <span className="font-medium tabular-nums">
                        Rp {subtotal.toLocaleString('id-ID')}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">
                            Tambahan Diskon
                        </span>
                        <RadioGroup
                            value={extraDiscountMode}
                            onValueChange={(v) =>
                                onExtraDiscountChange(
                                    v as 'rp' | 'percent',
                                    extraDiscountValue,
                                )
                            }
                            className="flex items-center gap-2"
                        >
                            <div className="flex items-center gap-1">
                                <RadioGroupItem value="rp" id="disc-rp" />
                                <Label htmlFor="disc-rp" className="text-xs">
                                    Rp
                                </Label>
                            </div>
                            <div className="flex items-center gap-1">
                                <RadioGroupItem value="percent" id="disc-pct" />
                                <Label htmlFor="disc-pct" className="text-xs">
                                    %
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <Input
                        type="number"
                        min={0}
                        value={extraDiscountValue}
                        onChange={(e) =>
                            onExtraDiscountChange(
                                extraDiscountMode,
                                Number(e.target.value),
                            )
                        }
                        className="h-8 w-36 text-right"
                    />
                </div>

                <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">
                        Biaya Pengiriman
                    </span>
                    <Input
                        type="number"
                        min={0}
                        value={shippingFee}
                        onChange={(e) =>
                            onShippingFeeChange(Number(e.target.value))
                        }
                        className="h-8 w-36 text-right"
                    />
                </div>

                <Separator />

                <div className="flex items-center justify-between text-base font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">
                        Rp {total.toLocaleString('id-ID')}
                    </span>
                </div>

                {showWithholding && onWithholdingChange && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-muted-foreground">
                            Pemotongan (PPh)
                        </span>
                        <Input
                            type="number"
                            min={0}
                            value={withholdingAmount}
                            onChange={(e) =>
                                onWithholdingChange(Number(e.target.value))
                            }
                            className="h-8 w-36 text-right"
                        />
                    </div>
                )}

                {showDownPayment && onDownPaymentChange && (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-muted-foreground">
                                Uang Muka (DP)
                            </span>
                            <Input
                                type="number"
                                min={0}
                                value={downPaymentAmount}
                                onChange={(e) =>
                                    onDownPaymentChange(Number(e.target.value))
                                }
                                className="h-8 w-36 text-right"
                            />
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between font-semibold text-primary">
                            <span>Sisa Tagihan</span>
                            <span className="tabular-nums">
                                Rp {remaining.toLocaleString('id-ID')}
                            </span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
