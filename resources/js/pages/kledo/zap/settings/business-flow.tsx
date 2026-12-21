import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import KledoLayout from '@/layouts/kledo-layout';

interface AccountOption {
    id: number;
    code: string;
    name_id: string;
}

interface ZapBusinessFlowState {
    allow_end_canvassing_with_unpaid_invoice: boolean;
    require_fuel_on_delivery_recap_confirm: boolean;
    driver_account_id: number | null;
    return_refund_account_id: number | null;
}

interface Props {
    settings: ZapBusinessFlowState;
    accounts: AccountOption[];
}

export default function ZapBusinessFlowSettings({ settings, accounts }: Props) {
    const [form, setForm] = useState<ZapBusinessFlowState>(settings);

    const savePatch = (patch: Partial<ZapBusinessFlowState>) => {
        const next = { ...form, ...patch };
        setForm(next);
        router.put('/zap/settings/business-flow', next, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Pengaturan alur bisnis disimpan.');
            },
        });
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Pengaturan', href: '/zap/settings' },
                { title: 'Alur Bisnis', href: '/zap/settings/business-flow' },
            ]}
        >
            <Head title="Alur Bisnis Distribusi" />

            <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border bg-card p-5">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/zap/settings" className="gap-1.5">
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl font-semibold tracking-tight">
                                Alur Bisnis
                            </h1>
                            <p className="text-xs text-muted-foreground">
                                Atur alur canvassing dan rekap pengiriman Zap.
                            </p>
                        </div>
                    </div>
                </div>

                <Card>
                    <CardContent className="divide-y p-0">
                        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                            <div>
                                <Label
                                    htmlFor="allow-unpaid-canvas"
                                    className="text-sm font-semibold"
                                >
                                    Canvassing
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Izinkan akhiri canvassing dengan faktur
                                    belum lunas
                                </p>
                            </div>
                            <Switch
                                id="allow-unpaid-canvas"
                                checked={
                                    form.allow_end_canvassing_with_unpaid_invoice
                                }
                                onCheckedChange={(checked) =>
                                    savePatch({
                                        allow_end_canvassing_with_unpaid_invoice:
                                            Boolean(checked),
                                    })
                                }
                            />
                        </div>

                        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                            <div>
                                <Label
                                    htmlFor="require-fuel-recap"
                                    className="text-sm font-semibold"
                                >
                                    Rekap Pengiriman
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Wajib isi bahan bakar saat konfirmasi rekap
                                    pengiriman
                                </p>
                            </div>
                            <Switch
                                id="require-fuel-recap"
                                checked={
                                    form.require_fuel_on_delivery_recap_confirm
                                }
                                onCheckedChange={(checked) =>
                                    savePatch({
                                        require_fuel_on_delivery_recap_confirm:
                                            Boolean(checked),
                                    })
                                }
                            />
                        </div>

                        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                            <div>
                                <Label className="text-sm font-semibold">
                                    Akun Driver
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Akun yang ditampilkan untuk driver
                                </p>
                            </div>
                            <Select
                                value={
                                    form.driver_account_id
                                        ? String(form.driver_account_id)
                                        : '__none'
                                }
                                onValueChange={(v) =>
                                    savePatch({
                                        driver_account_id:
                                            v === '__none' ? null : Number(v),
                                    })
                                }
                            >
                                <SelectTrigger className="w-full sm:w-72">
                                    <SelectValue placeholder="Silakan pilih akun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Silakan pilih akun
                                    </SelectItem>
                                    {accounts.map((acc) => (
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

                        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                            <div>
                                <Label className="text-sm font-semibold">
                                    Retur
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Akun untuk pengembalian dana retur
                                </p>
                            </div>
                            <Select
                                value={
                                    form.return_refund_account_id
                                        ? String(form.return_refund_account_id)
                                        : '__none'
                                }
                                onValueChange={(v) =>
                                    savePatch({
                                        return_refund_account_id:
                                            v === '__none' ? null : Number(v),
                                    })
                                }
                            >
                                <SelectTrigger className="w-full sm:w-72">
                                    <SelectValue placeholder="Silakan pilih akun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Silakan pilih akun
                                    </SelectItem>
                                    {accounts.map((acc) => (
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
                    </CardContent>
                </Card>
            </div>
        </KledoLayout>
    );
}
