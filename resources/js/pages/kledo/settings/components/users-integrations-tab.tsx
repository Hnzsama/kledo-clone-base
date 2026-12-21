import { router, useForm } from '@inertiajs/react';
import {
    Bell,
    Clock,
    CreditCard,
    KeyRound,
    MessageSquare,
    Plus,
    Save,
    ShieldCheck,
    Trash2,
    UserPlus,
    Webhook,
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
import { saveSettingSection, type SettingsPageProps } from '../types';

export function UsersTab({
    roles,
    companyUsers,
    settingValues,
}: SettingsPageProps) {
    const [ageLimitCfg, setAgeLimitCfg] = useState<Record<string, unknown>>(
        () => ({
            enabled: false,
            max_days: 30,
            ...settingValues['users.age_limit'],
        }),
    );

    const [notifCfg, setNotifCfg] = useState<Record<string, unknown>>(() => ({
        notify_invoice_paid: true,
        notify_due_soon: true,
        notify_low_stock: true,
        ...settingValues['users.notifications'],
    }));

    const roleForm = useForm({
        name: '',
        description: '',
        transaction_age_limit_days: 30,
    });

    const userForm = useForm({
        name: '',
        email: '',
        company_role_id: roles[0] ? String(roles[0].id) : '',
    });

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {/* Pengguna */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <UserPlus className="size-4" /> Pengguna & Staff
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {companyUsers.map((u) => (
                            <div
                                key={u.id}
                                className="flex items-center justify-between rounded border px-3 py-2 text-xs"
                            >
                                <div>
                                    <p className="font-medium">{u.name}</p>
                                    <p className="text-muted-foreground">
                                        {u.email} · {u.role_name}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="secondary">
                                        {u.status}
                                    </Badge>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/company-settings/users/${u.id}`,
                                            )
                                        }
                                        className="text-rose-500"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            userForm.post('/company-settings/users', {
                                onSuccess: () =>
                                    userForm.reset('name', 'email'),
                            });
                        }}
                        className="grid gap-2 sm:grid-cols-3"
                    >
                        <Input
                            placeholder="Nama Staff"
                            value={userForm.data.name}
                            onChange={(e) =>
                                userForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            type="email"
                            placeholder="Email Staff"
                            value={userForm.data.email}
                            onChange={(e) =>
                                userForm.setData('email', e.target.value)
                            }
                            required
                        />
                        <div className="flex gap-1">
                            <Select
                                value={userForm.data.company_role_id}
                                onValueChange={(v) =>
                                    userForm.setData('company_role_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Peran" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((r) => (
                                        <SelectItem
                                            key={r.id}
                                            value={String(r.id)}
                                        >
                                            {r.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                type="submit"
                                size="icon"
                                disabled={userForm.processing}
                            >
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Peran */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <ShieldCheck className="size-4" /> Peran & Hak Akses
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1.5">
                        {roles.map((r) => (
                            <div
                                key={r.id}
                                className="flex items-center justify-between rounded border px-3 py-2 text-xs"
                            >
                                <div>
                                    <p className="font-medium">{r.name}</p>
                                    <p className="text-muted-foreground">
                                        {r.description ?? 'Akses standar'} ·
                                        Batas:{' '}
                                        {r.transaction_age_limit_days ??
                                            'Tanpa batas'}{' '}
                                        hari
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/company-settings/roles/${r.id}`,
                                        )
                                    }
                                    className="text-rose-500"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            roleForm.post('/company-settings/roles', {
                                onSuccess: () => roleForm.reset(),
                            });
                        }}
                        className="grid gap-2 sm:grid-cols-3"
                    >
                        <Input
                            placeholder="Nama Peran (Kasir)"
                            value={roleForm.data.name}
                            onChange={(e) =>
                                roleForm.setData('name', e.target.value)
                            }
                            required
                        />
                        <Input
                            placeholder="Deskripsi"
                            value={roleForm.data.description}
                            onChange={(e) =>
                                roleForm.setData('description', e.target.value)
                            }
                        />
                        <Button
                            type="submit"
                            disabled={roleForm.processing}
                            className="gap-1.5"
                        >
                            <Plus className="size-4" /> Tambah Peran
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Pembatasan Usia Transaksi */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Clock className="size-4" /> Pembatasan Usia Transaksi
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                    <div className="flex items-center justify-between rounded border p-3">
                        <span>Aktifkan Batas Usia Edit Transaksi</span>
                        <Switch
                            checked={Boolean(ageLimitCfg.enabled)}
                            onCheckedChange={(v) =>
                                setAgeLimitCfg({ ...ageLimitCfg, enabled: !!v })
                            }
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">
                            Maksimal Umur Transaksi (Hari)
                        </Label>
                        <Input
                            type="number"
                            min={1}
                            value={Number(ageLimitCfg.max_days ?? 30)}
                            onChange={(e) =>
                                setAgeLimitCfg({
                                    ...ageLimitCfg,
                                    max_days: Number(e.target.value),
                                })
                            }
                        />
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() =>
                            saveSettingSection(
                                'users',
                                'age_limit',
                                ageLimitCfg,
                            )
                        }
                    >
                        <Save className="size-3.5" /> Simpan Batas Usia
                    </Button>
                </CardContent>
            </Card>

            {/* Notifikasi Email */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Bell className="size-4" /> Notifikasi Email
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                    {[
                        [
                            'notify_invoice_paid',
                            'Notifikasi saat Faktur Dibayar',
                        ],
                        [
                            'notify_due_soon',
                            'Notifikasi Tagihan Mendekati Jatuh Tempo',
                        ],
                        ['notify_low_stock', 'Notifikasi Produk Stok Menipis'],
                    ].map(([k, label]) => (
                        <div
                            key={k}
                            className="flex items-center justify-between rounded border p-3"
                        >
                            <span>{label}</span>
                            <Switch
                                checked={Boolean(notifCfg[k])}
                                onCheckedChange={(v) =>
                                    setNotifCfg({ ...notifCfg, [k]: !!v })
                                }
                            />
                        </div>
                    ))}
                    <Button
                        type="button"
                        size="sm"
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() =>
                            saveSettingSection(
                                'users',
                                'notifications',
                                notifCfg,
                            )
                        }
                    >
                        <Save className="size-3.5" /> Simpan Notifikasi
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

export function IntegrationsTab({ settingValues }: SettingsPageProps) {
    const [apiCfg, setApiCfg] = useState<Record<string, unknown>>(() => ({
        api_key: '',
        webhook_url: '',
        slack_webhook: '',
        discord_webhook: '',
        payment_gateway_enabled: false,
        ...settingValues['integrations.general'],
    }));

    return (
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <KeyRound className="size-4" /> API Key & Webhook
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1">
                        <Label className="text-xs">API Key Perusahaan</Label>
                        <Input
                            value={String(apiCfg.api_key ?? '')}
                            onChange={(e) =>
                                setApiCfg({
                                    ...apiCfg,
                                    api_key: e.target.value,
                                })
                            }
                            placeholder="kld_live_xxxxxxxx"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="flex items-center gap-1 text-xs">
                            <Webhook className="size-3.5" /> Webhook Endpoint
                            URL
                        </Label>
                        <Input
                            value={String(apiCfg.webhook_url ?? '')}
                            onChange={(e) =>
                                setApiCfg({
                                    ...apiCfg,
                                    webhook_url: e.target.value,
                                })
                            }
                            placeholder="https://example.com/webhooks/kledo"
                        />
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() =>
                            saveSettingSection(
                                'integrations',
                                'general',
                                apiCfg,
                            )
                        }
                    >
                        <Save className="size-3.5" /> Simpan Konfigurasi API
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <MessageSquare className="size-4" /> Kolaborasi &
                        Payment Connect
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="space-y-1">
                        <Label className="text-xs">Slack Webhook URL</Label>
                        <Input
                            value={String(apiCfg.slack_webhook ?? '')}
                            onChange={(e) =>
                                setApiCfg({
                                    ...apiCfg,
                                    slack_webhook: e.target.value,
                                })
                            }
                            placeholder="https://hooks.slack.com/services/..."
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">Discord Webhook URL</Label>
                        <Input
                            value={String(apiCfg.discord_webhook ?? '')}
                            onChange={(e) =>
                                setApiCfg({
                                    ...apiCfg,
                                    discord_webhook: e.target.value,
                                })
                            }
                            placeholder="https://discord.com/api/webhooks/..."
                        />
                    </div>
                    <div className="flex items-center justify-between rounded border p-3 text-xs">
                        <span className="flex items-center gap-1.5">
                            <CreditCard className="size-3.5" /> Payment Connect
                            (VA / QRIS / E-Wallet)
                        </span>
                        <Switch
                            checked={Boolean(apiCfg.payment_gateway_enabled)}
                            onCheckedChange={(v) =>
                                setApiCfg({
                                    ...apiCfg,
                                    payment_gateway_enabled: !!v,
                                })
                            }
                        />
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() =>
                            saveSettingSection(
                                'integrations',
                                'general',
                                apiCfg,
                            )
                        }
                    >
                        <Save className="size-3.5" /> Simpan Integrasi
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
