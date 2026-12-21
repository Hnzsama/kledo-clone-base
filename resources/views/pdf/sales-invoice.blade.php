@php
    $layout = $layout ?? [];
    $showDiscount = $layout['show_discount'] ?? true;
    $showTax = $layout['show_tax'] ?? true;
    $showSku = $layout['show_sku'] ?? false;
    $showSignature = $layout['show_signature'] ?? true;
    $showDueDate = $layout['show_due_date'] ?? true;
    $showReference = $layout['show_reference'] ?? true;
    $showMessage = $layout['show_message'] ?? true;
    $fontFamily = $layout['font_family'] ?? 'DejaVu Sans, sans-serif';
    $defaultMessage = $layout['default_message'] ?? null;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Faktur {{ $invoice->number }}</title>
    <style>
        body { font-family: {{ $fontFamily }}, DejaVu Sans, sans-serif; font-size: 12px; color: #111; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #222; padding-bottom: 12px; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border-bottom: 1px solid #ddd; padding: 8px 6px; text-align: left; }
        .right { text-align: right; }
        .totals { margin-top: 16px; width: 280px; margin-left: auto; }
        .totals td { border: none; padding: 4px 6px; }
        .signature { margin-top: 40px; text-align: right; width: 200px; margin-left: auto; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h2 style="margin:0;">{{ $company->name }}</h2>
            @if ($company->address)
                <p style="margin:2px 0 0; font-size: 11px;">{{ $company->address }}</p>
            @endif
            <p style="margin:6px 0 0;">Kepada: <strong>{{ $invoice->contact !== null ? $invoice->contact->name : '-' }}</strong></p>
        </div>
        <div class="right">
            <h3 style="margin:0;">FAKTUR PENJUALAN</h3>
            <p style="margin:4px 0 0;">No: {{ $invoice->number }}</p>
            <p style="margin:2px 0 0;">Tanggal: {{ $invoice->transaction_date->format('d/m/Y') }}</p>
            @if ($showDueDate && $invoice->due_date)
                <p style="margin:2px 0 0;">Jatuh Tempo: {{ $invoice->due_date->format('d/m/Y') }}</p>
            @endif
            @if ($showReference && $invoice->reference)
                <p style="margin:2px 0 0;">Referensi: {{ $invoice->reference }}</p>
            @endif
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Produk</th>
                @if ($showSku)
                    <th>SKU</th>
                @endif
                <th class="right">Qty</th>
                <th class="right">Harga</th>
                <th class="right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($invoice->items as $item)
                <tr>
                    <td>{{ $item->product !== null ? $item->product->name : ($item->description ?? '-') }}</td>
                    @if ($showSku)
                        <td>{{ $item->product !== null ? ($item->product->sku ?? '-') : '-' }}</td>
                    @endif
                    <td class="right">{{ number_format((float) $item->qty, 0, ',', '.') }} {{ $item->unit !== null ? $item->unit->name : '' }}</td>
                    <td class="right">Rp {{ number_format((float) $item->unit_price, 0, ',', '.') }}</td>
                    <td class="right">Rp {{ number_format((float) $item->total, 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr>
            <td>Sub Total</td>
            <td class="right">Rp {{ number_format((float) $invoice->subtotal, 0, ',', '.') }}</td>
        </tr>
        @if ($showDiscount && (float) $invoice->discount_amount > 0)
            <tr>
                <td>Diskon</td>
                <td class="right">-Rp {{ number_format((float) $invoice->discount_amount, 0, ',', '.') }}</td>
            </tr>
        @endif
        @if ($showTax && (float) $invoice->tax_amount > 0)
            <tr>
                <td>Pajak</td>
                <td class="right">Rp {{ number_format((float) $invoice->tax_amount, 0, ',', '.') }}</td>
            </tr>
        @endif
        <tr>
            <td><strong>Total</strong></td>
            <td class="right"><strong>Rp {{ number_format((float) $invoice->total, 0, ',', '.') }}</strong></td>
        </tr>
        <tr>
            <td>Sisa Tagihan</td>
            <td class="right">Rp {{ number_format((float) $invoice->remaining_amount, 0, ',', '.') }}</td>
        </tr>
    </table>

    @if ($showMessage && ($invoice->message || $defaultMessage))
        <p style="margin-top: 20px; font-size: 11px; color: #444;">{{ $invoice->message ?? $defaultMessage }}</p>
    @endif

    @if ($showSignature)
        <div class="signature">
            <p style="margin:0 0 48px;">Dengan Hormat,</p>
            <p style="margin:0; border-top: 1px solid #333; padding-top: 4px;">{{ $company->name }}</p>
        </div>
    @endif
</body>
</html>
