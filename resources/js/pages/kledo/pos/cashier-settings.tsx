import { Head, router } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CashierLayout, { type ActiveShiftInfo } from '@/layouts/cashier-layout';

interface Props {
    activeShift: ActiveShiftInfo | null;
    cashierConfig: Record<string, unknown>;
}

export default function CashierSettingsPage({
    activeShift,
    cashierConfig,
}: Props) {
    const [config, setConfig] = useState<Record<string, unknown>>(() => ({
        auto_print_receipt: false,
        show_stock_warning: true,
        require_customer: false,
        enable_qris: true,
        enable_edc: true,
        enable_transfer: true,
        default_tax_rate: 11,
        printer_paper: '80mm',
        cashier_pin: '',
        ...cashierConfig,
    }));
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        setSaving(true);
        router.put(
            '/cashier/settings',
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            { config: config as any },
            { preserveScroll: true, onFinish: () => setSaving(false) },
        );
    };

    return (
        <CashierLayout
            activePath="settings"
            activeShift={activeShift}
            outletCode={activeShift?.outlet_code ?? 'DO'}
        >
            <Head title="Pengaturan Kasir" />

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Pengaturan Kasir</h1>
                    <Button
                        type="button"
                        size="sm"
                        disabled={saving}
                        onClick={handleSave}
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Save className="size-3.5" />
                        Simpan
                    </Button>
                </div>

                <Tabs defaultValue="kasir" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="kasir">Kasir</TabsTrigger>
                        <TabsTrigger value="non-tunai">Non Tunai</TabsTrigger>
                        <TabsTrigger value="printer">Printer</TabsTrigger>
                        <TabsTrigger value="pin">Keamanan PIN</TabsTrigger>
                    </TabsList>

                    <TabsContent value="kasir">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Perilaku Layar Kasir
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                {[
                                    [
                                        'auto_print_receipt',
                                        'Cetak Struk Otomatis setelah Bayar',
                                    ],
                                    [
                                        'show_stock_warning',
                                        'Tampilkan Peringatan Stok Kosong',
                                    ],
                                    [
                                        'require_customer',
                                        'Wajib Pilih Pelanggan sebelum Bayar',
                                    ],
                                ].map(([k, label]) => (
                                    <div
                                        key={k}
                                        className="flex items-center justify-between rounded border p-3"
                                    >
                                        <span>{label}</span>
                                        <Switch
                                            checked={Boolean(config[k])}
                                            onCheckedChange={(v) =>
                                                setConfig({
                                                    ...config,
                                                    [k]: !!v,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="non-tunai">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Metode Pembayaran Non Tunai
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                {[
                                    ['enable_qris', 'Aktifkan QRIS'],
                                    ['enable_edc', 'Aktifkan Mesin EDC'],
                                    [
                                        'enable_transfer',
                                        'Aktifkan Transfer Bank',
                                    ],
                                ].map(([k, label]) => (
                                    <div
                                        key={k}
                                        className="flex items-center justify-between rounded border p-3"
                                    >
                                        <span>{label}</span>
                                        <Switch
                                            checked={Boolean(config[k])}
                                            onCheckedChange={(v) =>
                                                setConfig({
                                                    ...config,
                                                    [k]: !!v,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="printer">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Pengaturan Printer Struk
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        Lebar Kertas Thermal
                                    </Label>
                                    <Input
                                        className="max-w-xs"
                                        value={String(
                                            config.printer_paper ?? '80mm',
                                        )}
                                        onChange={(e) =>
                                            setConfig({
                                                ...config,
                                                printer_paper: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="pin">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    PIN Keamanan Kasir
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">
                                        PIN 6 Digit (Opsional)
                                    </Label>
                                    <Input
                                        type="password"
                                        maxLength={6}
                                        className="max-w-xs"
                                        value={String(config.cashier_pin ?? '')}
                                        onChange={(e) =>
                                            setConfig({
                                                ...config,
                                                cashier_pin: e.target.value,
                                            })
                                        }
                                        placeholder="******"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </CashierLayout>
    );
}
