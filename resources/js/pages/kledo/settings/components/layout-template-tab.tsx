import {
    ArrowLeft,
    Barcode,
    BellRing,
    Cake,
    ChevronDown,
    ChevronRight,
    ChevronUp,
    FileSpreadsheet,
    FileText,
    Languages,
    Mail,
    MessageCircle,
    RotateCcw,
    Save,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { saveSettingSection, type SettingsPageProps } from '../types';

type SubPage =
    | null
    | 'layout-invoice'
    | 'layout-report'
    | 'layout-barcode'
    | 'translation'
    | 'email-template'
    | 'whatsapp-template'
    | 'due-reminder'
    | 'customer-birthday';

const DOC_TYPES = [
    'Faktur Penjualan',
    'Faktur Penjualan Alternatif',
    'Gabungan Faktur Penjualan',
    'Proforma',
    'Surat Jalan',
    'Pemesanan',
    'Penawaran',
    'Retur',
    'Faktur Pembelian',
    'Pesanan Pembelian',
    'Penawaran Pembelian',
    'Kuitansi',
    'Biaya',
    'Jurnal Umum',
    'Transfer Gudang',
    'Penyesuaian Stok',
    'Label Aset Tetap',
];

const INVOICE_TOGGLES: Array<{ key: string; label: string }> = [
    { key: 'show_discount', label: 'Tampilkan Diskon' },
    { key: 'show_discount_detail', label: 'Tampilkan Persen & Nominal Diskon' },
    { key: 'show_extra_discount', label: 'Tampilkan Detil Tambahan Diskon' },
    { key: 'show_tax', label: 'Tampilkan Pajak' },
    { key: 'show_product', label: 'Tampilkan Produk' },
    { key: 'show_sku', label: 'Tampilkan SKU Produk' },
    { key: 'show_qty', label: 'Tampilkan Kuantitas' },
    { key: 'show_unit', label: 'Tampilkan Satuan' },
    { key: 'show_description', label: 'Tampilkan Deskripsi' },
    { key: 'show_tag', label: 'Tampilkan Tag' },
    { key: 'show_term', label: 'Tampilkan Termin' },
    { key: 'show_due_date', label: 'Tampilkan Tanggal Jatuh Tempo' },
    { key: 'show_reference', label: 'Tampilkan Referensi' },
    { key: 'show_price', label: 'Tampilkan Harga' },
    { key: 'show_subtotal', label: 'Tampilkan Subtotal' },
    { key: 'show_total', label: 'Tampilkan Total' },
    { key: 'show_paid', label: 'Tampilkan Pembayaran Diterima' },
    { key: 'show_remaining', label: 'Tampilkan Sisa Tagihan' },
    { key: 'show_shipping', label: 'Tampilkan Ekspedisi' },
    { key: 'show_message', label: 'Tampilkan Pesan' },
    { key: 'show_signature', label: 'Tampilkan Tanda Tangan' },
    { key: 'show_sales_person', label: 'Tampilkan Sales Person' },
    { key: 'show_paid_stamp', label: 'Tampilkan Status Lunas' },
    { key: 'show_warehouse', label: 'Tampilkan Gudang' },
    { key: 'show_terbilang', label: 'Tampilkan Jumlah dalam Kata' },
    { key: 'show_npwp', label: 'Tampilkan NPWP Perusahaan' },
    { key: 'show_barcode', label: 'Tampilkan Barcode' },
    { key: 'show_qr', label: 'Tampilkan QR Code Pembayaran' },
];

const EMAIL_TX_TYPES = [
    'Tagihan',
    'Pemesanan',
    'Penawaran',
    'Pengiriman',
    'Tagihan Pembelian',
    'Pesanan Pembelian',
    'Penawaran Pembelian',
    'Pengiriman Pembelian',
    'Pembayaran Tagihan',
    'Pembayaran Pemesanan',
    'Pembayaran Pembelian',
    'Pembayaran Biaya',
    'Kirim Dana',
    'Terima Dana',
    'Rekap Pembayaran',
    'Pembayaran Pesanan Pembelian',
];

const WA_TX_TYPES = [
    ...EMAIL_TX_TYPES,
    'Tagihan Gabungan',
    'Tagihan Pembelian Gabungan',
];

const DEFAULT_INVOICE_LAYOUT: Record<string, unknown> = {
    document_type: 'Faktur Penjualan',
    template: '1',
    font_family: 'Default',
    font_size_offset: '0',
    related_label_case: 'Default',
    paper_size: 'a4',
    default_message: '',
    show_discount: true,
    show_tax: true,
    show_product: true,
    show_sku: false,
    show_qty: true,
    show_unit: true,
    show_description: true,
    show_due_date: true,
    show_reference: true,
    show_price: true,
    show_subtotal: true,
    show_total: true,
    show_paid: true,
    show_remaining: true,
    show_message: true,
    show_signature: true,
    show_terbilang: true,
    show_qr: true,
};

export function LayoutTemplateTab({
    company,
    contactGroups,
    settingValues,
}: SettingsPageProps) {
    const [activeSub, setActiveSub] = useState<SubPage>(null);
    const [saving, setSaving] = useState(false);

    // 1. Layout Invoice State
    const [invoiceLayout, setInvoiceLayout] = useState<Record<string, unknown>>(
        () => ({
            ...DEFAULT_INVOICE_LAYOUT,
            ...settingValues['layout.invoice'],
        }),
    );
    const [showMoreToggles, setShowMoreToggles] = useState(false);

    // 2. Layout Report State
    const [reportLayout, setReportLayout] = useState<Record<string, unknown>>(
        () => ({
            show_logo: true,
            logo_position: 'center',
            show_company_name: true,
            show_signature: true,
            show_currency: true,
            font_family: 'Arial',
            text_size: 10,
            company_size: 25,
            title_size: 20,
            date_size: 15,
            margin_top: 20,
            margin_right: 20,
            margin_bottom: 20,
            margin_left: 20,
            header_gap: 0,
            ...settingValues['layout.report'],
        }),
    );

    // 3. Layout Barcode State
    const [barcodeLayout, setBarcodeLayout] = useState<Record<string, unknown>>(
        () => ({
            paper_size: '48mm x 33mm',
            columns: 2,
            show_name: true,
            show_number: true,
            show_price: true,
            ...settingValues['layout.barcode'],
        }),
    );

    // 4. Translation State
    const [translations, setTranslations] = useState<Record<string, string>>(
        () => ({
            Beranda: 'Beranda',
            Penjualan: 'Penjualan',
            Pembelian: 'Pembelian',
            Biaya: 'Biaya',
            Produk: 'Produk',
            Inventori: 'Inventori',
            Neraca: 'Neraca',
            'Laba Rugi': 'Laba Rugi',
            'Arus Kas': 'Arus Kas',
            ...((settingValues['layout.translations'] as Record<
                string,
                string
            >) ?? {}),
        }),
    );

    // 5. Email Template State
    const [emailTx, setEmailTx] = useState('Tagihan');
    const [emailCfg, setEmailCfg] = useState<Record<string, unknown>>(() => ({
        sender_email: company.email ?? '',
        cc_email: '',
        subject: 'Faktur [NomorTransaksi] - [NamaPerusahaan]',
        body: 'Yth [NamaCustomer],\n\nBerikut adalah faktur [NomorTransaksi] sebesar [SisaTagihan].\n\nTerima kasih atas kerja samanya.\n\n[NamaPerusahaan]',
        ...settingValues['layout.email_templates'],
    }));

    // 6. WA Template State
    const [waTx, setWaTx] = useState('Tagihan');
    const [waCfg, setWaCfg] = useState<Record<string, unknown>>(() => ({
        body: 'Yth. [NamaCustomer],\n\nBerikut adalah faktur [NomorTransaksi]\n[DetailProduk]\n\n[TotalDiskon]\n[TotalTagihan]\n[Pembayaran]\n[SisaTagihan]\n[PesanTagihan]\n\nTerima kasih atas kerja samanya.\n\n[NamaPerusahaan]\nSilakan lihat detailnya di sini [LinkTransaksi]',
        ...settingValues['layout.whatsapp_templates'],
    }));

    // 7. Due Reminder State
    const [dueTab, setDueTab] = useState('Tagihan');
    const [dueCfg, setDueCfg] = useState<Record<string, unknown>>(() => ({
        days_before: 1,
        days_after: 0,
        daily_repeat: false,
        email_customer: true,
        email_admin: true,
        whatsapp_customer: false,
        ...settingValues['layout.due_reminders'],
    }));

    // 8. Customer Birthday State
    const [birthdayCfg, setBirthdayCfg] = useState<Record<string, unknown>>(
        () => ({
            email_enabled: false,
            whatsapp_enabled: false,
            target: 'all',
            group_id: '',
            subject: 'Selamat Ulang Tahun dari [NamaPerusahaan]!',
            body: 'Semoga di usia yang baru ini Anda diberikan kesuksesan dan kelancaran untuk setiap hal yang Anda upayakan.\n\nKami segenap [NamaPerusahaan] senantiasa mendoakan yang terbaik untuk Anda.',
            ...settingValues['layout.customer_birthday'],
        }),
    );

    const saveSection = (key: string, value: Record<string, unknown>) => {
        setSaving(true);
        saveSettingSection('layout', key, value, () => setSaving(false));
    };

    const BackHeader = ({
        title,
        onSave,
        onReset,
    }: {
        title: string;
        onSave?: () => void;
        onReset?: () => void;
    }) => (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveSub(null)}
                    className="gap-1.5"
                >
                    <ArrowLeft className="size-3.5" />
                    Kembali
                </Button>
                <h2 className="text-lg font-semibold">{title}</h2>
            </div>
            <div className="flex items-center gap-2">
                {onReset && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onReset}
                        className="gap-1.5"
                    >
                        <RotateCcw className="size-3.5" />
                        Kembalikan ke Default
                    </Button>
                )}
                {onSave && (
                    <Button
                        type="button"
                        size="sm"
                        disabled={saving}
                        onClick={onSave}
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Save className="size-3.5" />
                        {saving ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                )}
            </div>
        </div>
    );

    if (activeSub === 'layout-invoice') {
        const visibleToggles = showMoreToggles
            ? INVOICE_TOGGLES
            : INVOICE_TOGGLES.slice(0, 8);
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Layout Invoice"
                    onReset={() => setInvoiceLayout(DEFAULT_INVOICE_LAYOUT)}
                    onSave={() => saveSection('invoice', invoiceLayout)}
                />

                <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
                    <div className="space-y-4 rounded-xl border bg-card p-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Tipe Dokumen</Label>
                            <Select
                                value={String(
                                    invoiceLayout.document_type ??
                                        'Faktur Penjualan',
                                )}
                                onValueChange={(v) =>
                                    setInvoiceLayout({
                                        ...invoiceLayout,
                                        document_type: v,
                                    })
                                }
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {DOC_TYPES.map((d) => (
                                        <SelectItem key={d} value={d}>
                                            {d}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs">Template</Label>
                                <Select
                                    value={String(
                                        invoiceLayout.template ?? '1',
                                    )}
                                    onValueChange={(v) =>
                                        setInvoiceLayout({
                                            ...invoiceLayout,
                                            template: v,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[
                                            '1',
                                            '2',
                                            '3',
                                            '4',
                                            '5',
                                            '6',
                                            '7',
                                        ].map((t) => (
                                            <SelectItem key={t} value={t}>
                                                Template {t}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Ukuran Kertas</Label>
                                <Select
                                    value={String(
                                        invoiceLayout.paper_size ?? 'a4',
                                    )}
                                    onValueChange={(v) =>
                                        setInvoiceLayout({
                                            ...invoiceLayout,
                                            paper_size: v,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="a4">
                                            A4 - 21cm x 29.7cm
                                        </SelectItem>
                                        <SelectItem value="letter">
                                            Letter - 22cm x 28cm
                                        </SelectItem>
                                        <SelectItem value="legal">
                                            Legal - 22cm x 36cm
                                        </SelectItem>
                                        <SelectItem value="folio">
                                            Folio - 21cm x 33cm
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Font Family</Label>
                                <Select
                                    value={String(
                                        invoiceLayout.font_family ?? 'Default',
                                    )}
                                    onValueChange={(v) =>
                                        setInvoiceLayout({
                                            ...invoiceLayout,
                                            font_family: v,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[
                                            'Default',
                                            'DM Sans',
                                            'Crimson Pro',
                                            'Courier Prime',
                                        ].map((f) => (
                                            <SelectItem key={f} value={f}>
                                                {f}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Ukuran Font</Label>
                                <Select
                                    value={String(
                                        invoiceLayout.font_size_offset ?? '0',
                                    )}
                                    onValueChange={(v) =>
                                        setInvoiceLayout({
                                            ...invoiceLayout,
                                            font_size_offset: v,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['-2', '-1', '0', '1', '2', '3'].map(
                                            (sz) => (
                                                <SelectItem key={sz} value={sz}>
                                                    {sz}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2 border-t pt-3">
                            <p className="text-xs font-semibold">
                                Opsi Tampilan Dokumen
                            </p>
                            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                                {visibleToggles.map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-2 text-xs"
                                    >
                                        <span>{item.label}</span>
                                        <Switch
                                            checked={Boolean(
                                                invoiceLayout[item.key],
                                            )}
                                            onCheckedChange={(v) =>
                                                setInvoiceLayout({
                                                    ...invoiceLayout,
                                                    [item.key]: !!v,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setShowMoreToggles((prev) => !prev)
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                                {showMoreToggles ? (
                                    <>
                                        Sembunyikan{' '}
                                        <ChevronUp className="size-3.5" />
                                    </>
                                ) : (
                                    <>
                                        Tampilkan selengkapnya (
                                        {INVOICE_TOGGLES.length}){' '}
                                        <ChevronDown className="size-3.5" />
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="space-y-1.5 border-t pt-3">
                            <Label className="text-xs">Pesan Default</Label>
                            <Textarea
                                rows={2}
                                value={String(
                                    invoiceLayout.default_message ?? '',
                                )}
                                onChange={(e) =>
                                    setInvoiceLayout({
                                        ...invoiceLayout,
                                        default_message: e.target.value,
                                    })
                                }
                                placeholder="Catatan kaki default di bagian bawah faktur..."
                            />
                        </div>
                    </div>

                    {/* Live Preview */}
                    <div className="rounded-xl border bg-white p-6 text-slate-900 shadow-xs">
                        <div className="flex items-start justify-between border-b-2 border-slate-800 pb-4">
                            <div>
                                <h3 className="text-lg font-bold">
                                    {company.name}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {company.address ??
                                        'Jl. Contoh Alamat Perusahaan No. 1'}
                                </p>
                                {Boolean(invoiceLayout.show_npwp) && (
                                    <p className="text-xs text-slate-500">
                                        NPWP: {company.npwp ?? '-'}
                                    </p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-base font-bold uppercase">
                                    {String(
                                        invoiceLayout.document_type ??
                                            'Faktur Penjualan',
                                    )}
                                </p>
                                <p className="text-xs text-slate-600">
                                    Nomor: INV/00002
                                </p>
                                {Boolean(invoiceLayout.show_due_date) && (
                                    <p className="text-xs text-slate-600">
                                        Jatuh Tempo: 30/12/2026
                                    </p>
                                )}
                                {Boolean(invoiceLayout.show_paid_stamp) && (
                                    <span className="mt-1 inline-block rounded border border-emerald-600 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                        LUNAS
                                    </span>
                                )}
                            </div>
                        </div>

                        <table className="mt-4 w-full text-xs">
                            <thead>
                                <tr className="border-b bg-slate-100 text-left">
                                    <th className="p-2">Produk</th>
                                    {Boolean(invoiceLayout.show_sku) && (
                                        <th className="p-2">SKU</th>
                                    )}
                                    {Boolean(invoiceLayout.show_qty) && (
                                        <th className="p-2 text-right">Qty</th>
                                    )}
                                    {Boolean(invoiceLayout.show_price) && (
                                        <th className="p-2 text-right">
                                            Harga
                                        </th>
                                    )}
                                    <th className="p-2 text-right">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b">
                                    <td className="p-2">
                                        <p className="font-medium">
                                            Contoh Produk A
                                        </p>
                                        {Boolean(
                                            invoiceLayout.show_description,
                                        ) && (
                                            <p className="text-[11px] text-slate-500">
                                                Deskripsi item contoh
                                            </p>
                                        )}
                                    </td>
                                    {Boolean(invoiceLayout.show_sku) && (
                                        <td className="p-2">PRD-001</td>
                                    )}
                                    {Boolean(invoiceLayout.show_qty) && (
                                        <td className="p-2 text-right">
                                            2{' '}
                                            {invoiceLayout.show_unit
                                                ? 'Pcs'
                                                : ''}
                                        </td>
                                    )}
                                    {Boolean(invoiceLayout.show_price) && (
                                        <td className="p-2 text-right">
                                            210.000
                                        </td>
                                    )}
                                    <td className="p-2 text-right">420.000</td>
                                </tr>
                            </tbody>
                        </table>

                        <div className="mt-4 ml-auto w-60 space-y-1 text-xs">
                            {Boolean(invoiceLayout.show_subtotal) && (
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>Rp 420.000</span>
                                </div>
                            )}
                            {Boolean(invoiceLayout.show_discount) && (
                                <div className="flex justify-between text-rose-600">
                                    <span>Diskon</span>
                                    <span>(Rp 20.000)</span>
                                </div>
                            )}
                            {Boolean(invoiceLayout.show_tax) && (
                                <div className="flex justify-between">
                                    <span>PPN 11%</span>
                                    <span>Rp 44.000</span>
                                </div>
                            )}
                            {Boolean(invoiceLayout.show_total) && (
                                <div className="flex justify-between border-t pt-1 font-bold">
                                    <span>Total</span>
                                    <span>Rp 444.000</span>
                                </div>
                            )}
                        </div>

                        {Boolean(invoiceLayout.show_terbilang) && (
                            <p className="mt-4 text-xs text-slate-600 italic">
                                Terbilang: Empat Ratus Empat Puluh Empat Ribu
                                Rupiah
                            </p>
                        )}
                        {Boolean(invoiceLayout.show_message) &&
                            Boolean(invoiceLayout.default_message) && (
                                <p className="mt-2 text-xs text-slate-600">
                                    {String(invoiceLayout.default_message)}
                                </p>
                            )}
                        {Boolean(invoiceLayout.show_signature) && (
                            <div className="mt-8 ml-auto w-40 text-center text-xs">
                                <p className="mb-10">Dengan Hormat,</p>
                                <p className="border-t pt-1 font-medium">
                                    {company.name}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (activeSub === 'layout-report') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Layout Laporan"
                    onSave={() => saveSection('report', reportLayout)}
                />
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Pengaturan Tampilan Laporan PDF
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs">
                            {[
                                ['show_logo', 'Tampilkan Logo'],
                                [
                                    'show_company_name',
                                    'Tampilkan Nama Perusahaan',
                                ],
                                ['show_signature', 'Tampilkan Tanda Tangan'],
                                ['show_currency', 'Tampilkan Simbol Mata Uang'],
                            ].map(([k, label]) => (
                                <div
                                    key={k}
                                    className="flex items-center justify-between"
                                >
                                    <span>{label}</span>
                                    <Switch
                                        checked={Boolean(reportLayout[k])}
                                        onCheckedChange={(v) =>
                                            setReportLayout({
                                                ...reportLayout,
                                                [k]: !!v,
                                            })
                                        }
                                    />
                                </div>
                            ))}
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Posisi Logo
                                    </Label>
                                    <Select
                                        value={String(
                                            reportLayout.logo_position ??
                                                'center',
                                        )}
                                        onValueChange={(v) =>
                                            setReportLayout({
                                                ...reportLayout,
                                                logo_position: v,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="left">
                                                Kiri
                                            </SelectItem>
                                            <SelectItem value="center">
                                                Tengah
                                            </SelectItem>
                                            <SelectItem value="right">
                                                Kanan
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Font Family
                                    </Label>
                                    <Select
                                        value={String(
                                            reportLayout.font_family ?? 'Arial',
                                        )}
                                        onValueChange={(v) =>
                                            setReportLayout({
                                                ...reportLayout,
                                                font_family: v,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {[
                                                'Arial',
                                                'DejaVu Sans',
                                                'Times',
                                            ].map((f) => (
                                                <SelectItem key={f} value={f}>
                                                    {f}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Ukuran Font & Margin (mm)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-3">
                            {[
                                ['text_size', 'Teks Laporan'],
                                ['company_size', 'Nama Perusahaan'],
                                ['title_size', 'Judul Laporan'],
                                ['date_size', 'Tanggal Laporan'],
                                ['margin_top', 'Margin Atas'],
                                ['margin_right', 'Margin Kanan'],
                                ['margin_bottom', 'Margin Bawah'],
                                ['margin_left', 'Margin Kiri'],
                            ].map(([k, label]) => (
                                <div key={k} className="space-y-1">
                                    <Label className="text-xs">{label}</Label>
                                    <Input
                                        type="number"
                                        className="h-8 text-xs"
                                        value={Number(reportLayout[k] ?? 10)}
                                        onChange={(e) =>
                                            setReportLayout({
                                                ...reportLayout,
                                                [k]: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (activeSub === 'layout-barcode') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Layout Barcode"
                    onSave={() => saveSection('barcode', barcodeLayout)}
                />
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Konfigurasi Label Barcode
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Ukuran Kertas
                                    </Label>
                                    <Select
                                        value={String(
                                            barcodeLayout.paper_size ??
                                                '48mm x 33mm',
                                        )}
                                        onValueChange={(v) =>
                                            setBarcodeLayout({
                                                ...barcodeLayout,
                                                paper_size: v,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-9 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="48mm x 33mm">
                                                48mm x 33mm
                                            </SelectItem>
                                            <SelectItem value="50mm x 30mm">
                                                50mm x 30mm
                                            </SelectItem>
                                            <SelectItem value="33mm x 15mm">
                                                33mm x 15mm
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Jumlah Kolom
                                    </Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={5}
                                        value={Number(
                                            barcodeLayout.columns ?? 2,
                                        )}
                                        onChange={(e) =>
                                            setBarcodeLayout({
                                                ...barcodeLayout,
                                                columns: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                            </div>
                            {[
                                ['show_name', 'Tampilkan nama produk'],
                                ['show_number', 'Tampilkan angka barcode'],
                                ['show_price', 'Tampilkan harga'],
                            ].map(([k, label]) => (
                                <div
                                    key={k}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <span>{label}</span>
                                    <Switch
                                        checked={Boolean(barcodeLayout[k])}
                                        onCheckedChange={(v) =>
                                            setBarcodeLayout({
                                                ...barcodeLayout,
                                                [k]: !!v,
                                            })
                                        }
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Preview Label
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center justify-center p-8">
                            <div className="w-52 rounded-lg border bg-white p-4 text-center text-slate-900">
                                {Boolean(barcodeLayout.show_name) && (
                                    <p className="text-xs font-semibold">
                                        Baju Rompi
                                    </p>
                                )}
                                {Boolean(barcodeLayout.show_price) && (
                                    <p className="text-xs">Rp 20.000</p>
                                )}
                                <div className="my-2 flex h-10 items-center justify-center gap-0.5">
                                    {[2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2].map(
                                        (w, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-block h-full bg-slate-900"
                                                style={{ width: `${w * 2}px` }}
                                            />
                                        ),
                                    )}
                                </div>
                                {Boolean(barcodeLayout.show_number) && (
                                    <p className="font-mono text-[11px]">
                                        12322423232
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (activeSub === 'translation') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Translasi Menu & Istilah"
                    onSave={() => saveSection('translations', translations)}
                />
                <Card>
                    <CardContent className="pt-6">
                        <Tabs defaultValue="main">
                            <TabsList>
                                <TabsTrigger value="main">
                                    Main Menu
                                </TabsTrigger>
                                <TabsTrigger value="report">
                                    Report Menu
                                </TabsTrigger>
                                <TabsTrigger value="terms">Istilah</TabsTrigger>
                            </TabsList>
                            <TabsContent
                                value="main"
                                className="mt-4 grid gap-3 sm:grid-cols-2"
                            >
                                {[
                                    'Beranda',
                                    'Penjualan',
                                    'Pembelian',
                                    'Biaya',
                                    'Produk',
                                    'Inventori',
                                ].map((k) => (
                                    <div key={k} className="space-y-1">
                                        <Label className="text-xs">{k}</Label>
                                        <Input
                                            value={translations[k] ?? k}
                                            onChange={(e) =>
                                                setTranslations({
                                                    ...translations,
                                                    [k]: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                            </TabsContent>
                            <TabsContent
                                value="report"
                                className="mt-4 grid gap-3 sm:grid-cols-2"
                            >
                                {['Neraca', 'Laba Rugi', 'Arus Kas'].map(
                                    (k) => (
                                        <div key={k} className="space-y-1">
                                            <Label className="text-xs">
                                                {k}
                                            </Label>
                                            <Input
                                                value={translations[k] ?? k}
                                                onChange={(e) =>
                                                    setTranslations({
                                                        ...translations,
                                                        [k]: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    ),
                                )}
                            </TabsContent>
                            <TabsContent
                                value="terms"
                                className="mt-4 text-xs text-muted-foreground"
                            >
                                Gunakan label khusus di atas untuk menyesuaikan
                                istilah menu di aplikasi.
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'email-template') {
        const tags = [
            '[NamaCustomer]',
            '[NomorTransaksi]',
            '[SisaTagihan]',
            '[NamaPerusahaan]',
        ];
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Template Email"
                    onSave={() =>
                        saveSection('email_templates', {
                            ...emailCfg,
                            last_type: emailTx,
                        })
                    }
                />
                <div className="flex flex-wrap gap-2">
                    {EMAIL_TX_TYPES.map((t) => (
                        <Button
                            key={t}
                            type="button"
                            size="sm"
                            variant={emailTx === t ? 'default' : 'outline'}
                            className="h-8 text-xs"
                            onClick={() => setEmailTx(t)}
                        >
                            {t}
                        </Button>
                    ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Editor Template Email ({emailTx})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">Judul Email</Label>
                                <Input
                                    value={String(emailCfg.subject ?? '')}
                                    onChange={(e) =>
                                        setEmailCfg({
                                            ...emailCfg,
                                            subject: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {tags.map((tg) => (
                                    <Badge
                                        key={tg}
                                        variant="secondary"
                                        className="cursor-pointer"
                                        onClick={() =>
                                            setEmailCfg({
                                                ...emailCfg,
                                                body: `${String(emailCfg.body ?? '')} ${tg}`,
                                            })
                                        }
                                    >
                                        + {tg}
                                    </Badge>
                                ))}
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Pesan Email</Label>
                                <Textarea
                                    rows={6}
                                    value={String(emailCfg.body ?? '')}
                                    onChange={(e) =>
                                        setEmailCfg({
                                            ...emailCfg,
                                            body: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Alamat Email Pengirim & CC
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Alamat Email Pengirim
                                </Label>
                                <Input
                                    type="email"
                                    value={String(emailCfg.sender_email ?? '')}
                                    onChange={(e) =>
                                        setEmailCfg({
                                            ...emailCfg,
                                            sender_email: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Alamat Email CC Otomatis
                                </Label>
                                <Input
                                    type="email"
                                    value={String(emailCfg.cc_email ?? '')}
                                    onChange={(e) =>
                                        setEmailCfg({
                                            ...emailCfg,
                                            cc_email: e.target.value,
                                        })
                                    }
                                    placeholder="finance@perusahaan.com"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (activeSub === 'whatsapp-template') {
        const waTags = [
            '[NamaCustomer]',
            '[NomorTransaksi]',
            '[DetailProduk]',
            '[TotalTagihan]',
            '[SisaTagihan]',
            '[LinkTransaksi]',
        ];
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Template Whatsapp"
                    onSave={() =>
                        saveSection('whatsapp_templates', {
                            ...waCfg,
                            last_type: waTx,
                        })
                    }
                />
                <div className="flex flex-wrap gap-2">
                    {WA_TX_TYPES.map((t) => (
                        <Button
                            key={t}
                            type="button"
                            size="sm"
                            variant={waTx === t ? 'default' : 'outline'}
                            className="h-8 text-xs"
                            onClick={() => setWaTx(t)}
                        >
                            {t}
                        </Button>
                    ))}
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Template Pesan WhatsApp ({waTx})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                            {waTags.map((tg) => (
                                <Badge
                                    key={tg}
                                    variant="secondary"
                                    className="cursor-pointer"
                                    onClick={() =>
                                        setWaCfg({
                                            ...waCfg,
                                            body: `${String(waCfg.body ?? '')}\n${tg}`,
                                        })
                                    }
                                >
                                    + {tg}
                                </Badge>
                            ))}
                        </div>
                        <Textarea
                            rows={9}
                            value={String(waCfg.body ?? '')}
                            onChange={(e) =>
                                setWaCfg({ ...waCfg, body: e.target.value })
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (activeSub === 'due-reminder') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Pengingat Jatuh Tempo"
                    onSave={() =>
                        saveSection('due_reminders', {
                            ...dueCfg,
                            last_tab: dueTab,
                        })
                    }
                />
                <Tabs value={dueTab} onValueChange={setDueTab}>
                    <TabsList>
                        {[
                            'Tagihan',
                            'Pemesanan',
                            'Tagihan Pembelian',
                            'Pesanan Pembelian',
                        ].map((t) => (
                            <TabsTrigger key={t} value={t}>
                                {t}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                1. Jadwal Pengiriman ({dueTab})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Kirim sebelum jatuh tempo (hari)
                                </Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={Number(dueCfg.days_before ?? 1)}
                                    onChange={(e) =>
                                        setDueCfg({
                                            ...dueCfg,
                                            days_before: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Kirim setelah jatuh tempo (hari)
                                </Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={Number(dueCfg.days_after ?? 0)}
                                    onChange={(e) =>
                                        setDueCfg({
                                            ...dueCfg,
                                            days_after: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>
                            <div className="flex items-center justify-between pt-2 text-xs">
                                <span>Kirim beruntun tiap hari</span>
                                <Switch
                                    checked={Boolean(dueCfg.daily_repeat)}
                                    onCheckedChange={(v) =>
                                        setDueCfg({
                                            ...dueCfg,
                                            daily_repeat: !!v,
                                        })
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                2. Saluran Pengiriman
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs">
                            {[
                                ['email_customer', 'Email ke Pelanggan'],
                                ['email_admin', 'Email ke Admin (Arsip)'],
                                ['whatsapp_customer', 'WhatsApp ke Pelanggan'],
                            ].map(([k, label]) => (
                                <div
                                    key={k}
                                    className="flex items-center justify-between"
                                >
                                    <span>{label}</span>
                                    <Switch
                                        checked={Boolean(dueCfg[k])}
                                        onCheckedChange={(v) =>
                                            setDueCfg({ ...dueCfg, [k]: !!v })
                                        }
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (activeSub === 'customer-birthday') {
        return (
            <div className="space-y-4">
                <BackHeader
                    title="Ulang Tahun Pelanggan"
                    onSave={() => saveSection('customer_birthday', birthdayCfg)}
                />
                <Card>
                    <CardContent className="space-y-4 pt-6">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center justify-between rounded-lg border p-3 text-xs">
                                <span>Kirim Ucapan via Email</span>
                                <Switch
                                    checked={Boolean(birthdayCfg.email_enabled)}
                                    onCheckedChange={(v) =>
                                        setBirthdayCfg({
                                            ...birthdayCfg,
                                            email_enabled: !!v,
                                        })
                                    }
                                />
                            </div>
                            <div className="flex items-center justify-between rounded-lg border p-3 text-xs">
                                <span>Kirim Ucapan via WhatsApp</span>
                                <Switch
                                    checked={Boolean(
                                        birthdayCfg.whatsapp_enabled,
                                    )}
                                    onCheckedChange={(v) =>
                                        setBirthdayCfg({
                                            ...birthdayCfg,
                                            whatsapp_enabled: !!v,
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs">
                                    Penerima Ucapan
                                </Label>
                                <Select
                                    value={String(birthdayCfg.target ?? 'all')}
                                    onValueChange={(v) =>
                                        setBirthdayCfg({
                                            ...birthdayCfg,
                                            target: v,
                                        })
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Pelanggan
                                        </SelectItem>
                                        <SelectItem value="group">
                                            Grup Tertentu
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {birthdayCfg.target === 'group' && (
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Pilih Grup Kontak
                                    </Label>
                                    <Select
                                        value={String(
                                            birthdayCfg.group_id ?? '',
                                        )}
                                        onValueChange={(v) =>
                                            setBirthdayCfg({
                                                ...birthdayCfg,
                                                group_id: v,
                                            })
                                        }
                                    >
                                        <SelectTrigger className="h-9 text-xs">
                                            <SelectValue placeholder="Pilih grup" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {contactGroups.map((g) => (
                                                <SelectItem
                                                    key={g.id}
                                                    value={String(g.id)}
                                                >
                                                    {g.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Judul</Label>
                            <Input
                                value={String(birthdayCfg.subject ?? '')}
                                onChange={(e) =>
                                    setBirthdayCfg({
                                        ...birthdayCfg,
                                        subject: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Isi Pesan</Label>
                            <Textarea
                                rows={5}
                                value={String(birthdayCfg.body ?? '')}
                                onChange={(e) =>
                                    setBirthdayCfg({
                                        ...birthdayCfg,
                                        body: e.target.value,
                                    })
                                }
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const cards: Array<{
        id: SubPage;
        title: string;
        desc: string;
        icon: typeof FileText;
        group: string;
    }> = [
        {
            id: 'layout-invoice',
            title: 'Layout Invoice',
            desc: 'Atur tampilan print invoice, ukuran kertas, font & kolom.',
            icon: FileText,
            group: 'Dokumen',
        },
        {
            id: 'layout-report',
            title: 'Layout Laporan',
            desc: 'Atur tampilan print PDF keuangan dan margin halaman.',
            icon: FileSpreadsheet,
            group: 'Dokumen',
        },
        {
            id: 'layout-barcode',
            title: 'Layout Barcode',
            desc: 'Atur ukuran kertas dan label barcode produk.',
            icon: Barcode,
            group: 'Dokumen',
        },
        {
            id: 'translation',
            title: 'Translasi',
            desc: 'Ubah bahasa dan istilah pada menu aplikasi.',
            icon: Languages,
            group: 'Komunikasi',
        },
        {
            id: 'email-template',
            title: 'Template Email',
            desc: 'Atur subjek, isi pesan, alamat pengirim, dan CC email.',
            icon: Mail,
            group: 'Komunikasi',
        },
        {
            id: 'whatsapp-template',
            title: 'Template Whatsapp',
            desc: 'Atur template default pengiriman transaksi via WhatsApp.',
            icon: MessageCircle,
            group: 'Komunikasi',
        },
        {
            id: 'due-reminder',
            title: 'Pengingat Jatuh Tempo',
            desc: 'Kirim email & WhatsApp otomatis saat tagihan jatuh tempo.',
            icon: BellRing,
            group: 'Email Otomatis',
        },
        {
            id: 'customer-birthday',
            title: 'Ulang Tahun Pelanggan',
            desc: 'Kirim ucapan ulang tahun otomatis ke pelanggan.',
            icon: Cake,
            group: 'Email Otomatis',
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => setActiveSub(card.id)}
                        className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 text-left transition hover:border-primary/50 hover:bg-muted/30"
                    >
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Icon className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">
                                    {card.title}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {card.desc}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                    </button>
                );
            })}
        </div>
    );
}
