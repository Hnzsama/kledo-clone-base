import { Head, Link, useForm } from '@inertiajs/react';
import {
    Award,
    Building2,
    Layers,
    Plug,
    Settings2,
    Shield,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';
import { BusinessFlowTab } from './components/business-flow-tab';
import { LayoutTemplateTab } from './components/layout-template-tab';
import { MasterDataTab } from './components/master-data-tab';
import { IntegrationsTab, UsersTab } from './components/users-integrations-tab';
import type { SettingsPageProps } from './types';

export default function KledoSettingsIndex(props: SettingsPageProps) {
    const { company } = props;

    const companyForm = useForm({
        name: company.name,
        email: company.email ?? '',
        phone: company.phone ?? '',
        address: company.address ?? '',
        npwp: company.npwp ?? '',
        currency: company.currency,
    });

    const [activeGroup, setActiveGroup] = useState('perusahaan');

    return (
        <KledoLayout
            breadcrumbs={[{ title: 'Pengaturan', href: '/company-settings' }]}
            companyName={company.name}
        >
            <Head title="Pengaturan" />

            <div className="space-y-6">
                <div className="rounded-xl border bg-card p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Pengaturan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Konfigurasi perusahaan, alur bisnis, layout & template,
                        pengguna, data master, dan integrasi.
                    </p>
                </div>

                <Tabs value={activeGroup} onValueChange={setActiveGroup}>
                    <TabsList className="h-auto flex-wrap justify-start gap-1">
                        <TabsTrigger value="perusahaan" className="gap-1.5">
                            <Building2 className="size-3.5" />
                            Perusahaan
                        </TabsTrigger>
                        <TabsTrigger value="alur" className="gap-1.5">
                            <Wrench className="size-3.5" />
                            Alur Bisnis
                        </TabsTrigger>
                        <TabsTrigger value="template" className="gap-1.5">
                            <Settings2 className="size-3.5" />
                            Layout & Template
                        </TabsTrigger>
                        <TabsTrigger value="akun" className="gap-1.5">
                            <Shield className="size-3.5" />
                            Akun & Pengguna
                        </TabsTrigger>
                        <TabsTrigger value="master" className="gap-1.5">
                            <Layers className="size-3.5" />
                            Data Master
                        </TabsTrigger>
                        <TabsTrigger value="integrasi" className="gap-1.5">
                            <Plug className="size-3.5" />
                            Integrasi
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="perusahaan" className="mt-4 space-y-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between gap-3">
                                <div>
                                    <CardTitle>Profil Perusahaan</CardTitle>
                                    <CardDescription>
                                        Informasi ini tampil pada faktur,
                                        penawaran, dan laporan keuangan.
                                    </CardDescription>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="gap-1.5"
                                >
                                    <Link href="/membership">
                                        <Award className="size-3.5" />
                                        Billing & Paket
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        companyForm.put(
                                            '/company-settings/company',
                                        );
                                    }}
                                    className="grid max-w-2xl gap-4 sm:grid-cols-2"
                                >
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="comp-name">
                                            Nama Perusahaan
                                        </Label>
                                        <Input
                                            id="comp-name"
                                            value={companyForm.data.name}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="comp-email">
                                            Email
                                        </Label>
                                        <Input
                                            id="comp-email"
                                            type="email"
                                            value={companyForm.data.email}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'email',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="comp-phone">
                                            Telepon
                                        </Label>
                                        <Input
                                            id="comp-phone"
                                            value={companyForm.data.phone}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'phone',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="comp-npwp">NPWP</Label>
                                        <Input
                                            id="comp-npwp"
                                            value={companyForm.data.npwp}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'npwp',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="comp-currency">
                                            Mata Uang
                                        </Label>
                                        <Input
                                            id="comp-currency"
                                            value={companyForm.data.currency}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'currency',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="comp-address">
                                            Alamat
                                        </Label>
                                        <Textarea
                                            id="comp-address"
                                            value={companyForm.data.address}
                                            onChange={(e) =>
                                                companyForm.setData(
                                                    'address',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <Button
                                            type="submit"
                                            className="bg-blue-600 text-white hover:bg-blue-700"
                                            disabled={companyForm.processing}
                                        >
                                            Simpan Perubahan
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="alur" className="mt-4">
                        <BusinessFlowTab {...props} />
                    </TabsContent>

                    <TabsContent value="template" className="mt-4">
                        <LayoutTemplateTab {...props} />
                    </TabsContent>

                    <TabsContent value="akun" className="mt-4">
                        <UsersTab {...props} />
                    </TabsContent>

                    <TabsContent value="master" className="mt-4">
                        <MasterDataTab {...props} />
                    </TabsContent>

                    <TabsContent value="integrasi" className="mt-4">
                        <IntegrationsTab {...props} />
                    </TabsContent>
                </Tabs>
            </div>
        </KledoLayout>
    );
}
