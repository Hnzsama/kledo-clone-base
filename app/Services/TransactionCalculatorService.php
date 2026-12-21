<?php

namespace App\Services;

class TransactionCalculatorService
{
    /**
     * @param  array{
     *     qty: float|int|string,
     *     unit_price: float|int|string,
     *     discount_mode?: string,
     *     discount_value?: float|int|string,
     *     tax_rate?: float|int|string,
     *     tax_inclusive?: bool
     * }  $line
     * @return array{
     *     discount_amount: float,
     *     tax_amount: float,
     *     total: float
     * }
     */
    public function calculateLine(array $line): array
    {
        $qty = (float) $line['qty'];
        $unitPrice = (float) $line['unit_price'];
        $gross = $qty * $unitPrice;

        $discountMode = $line['discount_mode'] ?? 'rp';
        $discountValue = (float) ($line['discount_value'] ?? 0);

        $discountAmount = $discountMode === 'percent'
            ? round($gross * ($discountValue / 100), 2)
            : round($discountValue, 2);

        $afterDiscount = max(0.0, $gross - $discountAmount);
        $taxRate = (float) ($line['tax_rate'] ?? 0);
        $taxInclusive = (bool) ($line['tax_inclusive'] ?? false);

        if ($taxRate <= 0) {
            return [
                'discount_amount' => $discountAmount,
                'tax_amount' => 0.0,
                'total' => round($afterDiscount, 2),
            ];
        }

        if ($taxInclusive) {
            $taxAmount = round($afterDiscount - ($afterDiscount / (1 + ($taxRate / 100))), 2);

            return [
                'discount_amount' => $discountAmount,
                'tax_amount' => $taxAmount,
                'total' => round($afterDiscount, 2),
            ];
        }

        $taxAmount = round($afterDiscount * ($taxRate / 100), 2);

        return [
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'total' => round($afterDiscount + $taxAmount, 2),
        ];
    }

    /**
     * @param  array<int, array{
     *     qty: float|int|string,
     *     unit_price: float|int|string,
     *     discount_mode?: string,
     *     discount_value?: float|int|string,
     *     tax_rate?: float|int|string,
     *     tax_inclusive?: bool
     * }>  $lines
     * @param  array{
     *     extra_discount_mode?: string,
     *     extra_discount_value?: float|int|string,
     *     shipping_fee?: float|int|string,
     *     transaction_fee_mode?: string,
     *     transaction_fee_value?: float|int|string,
     *     withholding_mode?: string,
     *     withholding_value?: float|int|string,
     *     down_payment_amount?: float|int|string
     * }  $footer
     * @return array{
     *     lines: array<int, array{discount_amount: float, tax_amount: float, total: float}>,
     *     subtotal: float,
     *     extra_discount_amount: float,
     *     shipping_fee: float,
     *     transaction_fee_amount: float,
     *     total: float,
     *     withholding_amount: float,
     *     down_payment_amount: float,
     *     remaining_amount: float
     * }
     */
    public function calculateDocument(array $lines, array $footer = []): array
    {
        $calculatedLines = [];
        $subtotal = 0.0;

        foreach ($lines as $line) {
            $calc = $this->calculateLine($line);
            $calculatedLines[] = $calc;
            $subtotal += $calc['total'];
        }

        $subtotal = round($subtotal, 2);

        $extraDiscountMode = $footer['extra_discount_mode'] ?? 'rp';
        $extraDiscountValue = (float) ($footer['extra_discount_value'] ?? 0);
        $extraDiscountAmount = $extraDiscountMode === 'percent'
            ? round($subtotal * ($extraDiscountValue / 100), 2)
            : round($extraDiscountValue, 2);

        $shippingFee = round((float) ($footer['shipping_fee'] ?? 0), 2);
        $baseAfterDiscount = max(0.0, $subtotal - $extraDiscountAmount) + $shippingFee;

        $txFeeMode = $footer['transaction_fee_mode'] ?? 'rp';
        $txFeeValue = (float) ($footer['transaction_fee_value'] ?? 0);
        $txFeeAmount = $txFeeMode === 'percent'
            ? round($baseAfterDiscount * ($txFeeValue / 100), 2)
            : round($txFeeValue, 2);

        $total = round($baseAfterDiscount + $txFeeAmount, 2);

        $whMode = $footer['withholding_mode'] ?? 'percent';
        $whValue = (float) ($footer['withholding_value'] ?? 0);
        $whAmount = $whMode === 'percent'
            ? round($total * ($whValue / 100), 2)
            : round($whValue, 2);

        $downPayment = round((float) ($footer['down_payment_amount'] ?? 0), 2);
        $remaining = round(max(0.0, $total - $whAmount - $downPayment), 2);

        return [
            'lines' => $calculatedLines,
            'subtotal' => $subtotal,
            'extra_discount_amount' => $extraDiscountAmount,
            'shipping_fee' => $shippingFee,
            'transaction_fee_amount' => $txFeeAmount,
            'total' => $total,
            'withholding_amount' => $whAmount,
            'down_payment_amount' => $downPayment,
            'remaining_amount' => $remaining,
        ];
    }
}
