import { Head, router } from '@inertiajs/react';
import { Save } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PayrollLayout from '@/layouts/payroll-layout';
import type { AccountOption, PayrollCoaMapping, PayrollRules } from './types';

interface Props {
    companyName: string;
    coaMapping: PayrollCoaMapping;
    payrollRules: PayrollRules;
    accounts: AccountOption[];
}

function CoaSelect({
    label,
    hint,
    value,
    accounts,
    onChange,
}: {
    label: string;
    hint: string;
    value: string;
    accounts: AccountOption[];
    onChange: (val: string) => void;
}) {
    return (
        <div className="space-y-1.5">
            <Label>{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger>
                    <SelectValue placeholder="Pilih Akun Kledo" />
                </SelectTrigger>
                <SelectContent>
                    {accounts.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                            {acc.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">{hint}</p>
        </div>
    );
}

export default function PayrollSettings({
    companyName,
    coaMapping,
    payrollRules,
    accounts,
}: Props) {
    const [coa, setCoa] = useState(coaMapping);
    const [rules, setRules] = useState(payrollRules);
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        setSaving(true);
        router.put(
            '/payroll/settings',
            {
                coa_mapping: {
                    salary_expense_account_id: Number(
                        coa.salary_expense_account_id,
                    ),
                    bpjs_expense_account_id: Number(
                        coa.bpjs_expense_account_id,
                    ),
                    pph21_payable_account_id: Number(
                        coa.pph21_payable_account_id,
                    ),
                    bpjs_payable_account_id: Number(
                        coa.bpjs_payable_account_id,
                    ),
                    loan_receivable_account_id: Number(
                        coa.loan_receivable_account_id,
                    ),
                    reimbursement_expense_account_id: Number(
                        coa.reimbursement_expense_account_id,
                    ),
                    payment_account_id: Number(coa.payment_account_id),
                },
                payroll_rules: rules,
            },
            { onFinish: () => setSaving(false) },
        );
    };

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Pengaturan', href: '/payroll/settings' },
            ]}
        >
            <Head title="HR & Payroll - Pengaturan & Pemetaan COA" />

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Pengaturan HR &amp; Payroll &amp; Integrasi
                            Akuntansi Kledo
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Atur pemetaan Chart of Accounts (COA), pajak PPh 21,
                            BPJS, lembur, THR, dan rekening payroll perusahaan.
                        </p>
                    </div>
                    <Button
                        type="button"
                        disabled={saving}
                        className="gap-1.5"
                        onClick={handleSave}
                    >
                        <Save className="size-4" />
                        {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                    </Button>
                </div>

                <Tabs defaultValue="coa">
                    <TabsList>
                        <TabsTrigger value="coa">Pemetaan Akun COA</TabsTrigger>
                        <TabsTrigger value="tax-bpjs">
                            Pajak PPh 21 &amp; BPJS
                        </TabsTrigger>
                        <TabsTrigger value="rules">
                            Lembur, THR &amp; Rekening
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="coa" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Pemetaan Akun COA Integrasi Kledo
                                </CardTitle>
                                <CardDescription>
                                    Akun ini dipakai otomatis saat Anda
                                    memposting Payroll, Kasbon, atau Reimburse
                                    ke jurnal Kledo.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <CoaSelect
                                    label="Akun Beban Gaji & Tunjangan"
                                    hint="Didebet sebesar total gaji bruto karyawan."
                                    value={coa.salary_expense_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            salary_expense_account_id: val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Akun Beban BPJS Perusahaan"
                                    hint="Didebet sebesar kontribusi BPJS Kes & TK perusahaan."
                                    value={coa.bpjs_expense_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            bpjs_expense_account_id: val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Akun Hutang PPh 21"
                                    hint="Dikredit sebesar potongan pajak PPh 21 bulanan."
                                    value={coa.pph21_payable_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            pph21_payable_account_id: val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Akun Hutang Iuran BPJS"
                                    hint="Dikredit sebesar total iuran BPJS perusahaan + karyawan."
                                    value={coa.bpjs_payable_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            bpjs_payable_account_id: val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Akun Piutang Karyawan (Kasbon)"
                                    hint="Didebet saat kasbon cair, dikredit saat dipotong di slip gaji."
                                    value={coa.loan_receivable_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            loan_receivable_account_id: val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Akun Beban Reimburse Default"
                                    hint="Didebet saat klaim reimburse karyawan dibayarkan."
                                    value={coa.reimbursement_expense_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            reimbursement_expense_account_id:
                                                val,
                                        }))
                                    }
                                />
                                <CoaSelect
                                    label="Rekening Kas & Bank Default Payroll"
                                    hint="Dikredit sebesar Take Home Pay (THP) bersih."
                                    value={coa.payment_account_id}
                                    accounts={accounts}
                                    onChange={(val) =>
                                        setCoa((prev) => ({
                                            ...prev,
                                            payment_account_id: val,
                                        }))
                                    }
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="tax-bpjs" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Konfigurasi Pajak PPh 21 &amp; BPJS
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between rounded-lg border p-3.5">
                                    <div>
                                        <p className="text-sm font-medium">
                                            Hitung PPh 21 Otomatis (TER / PTKP)
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Potong pajak penghasilan otomatis
                                            sesuai status PTKP tiap karyawan.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={rules.pph21_enabled}
                                        onCheckedChange={(v) =>
                                            setRules((r) => ({
                                                ...r,
                                                pph21_enabled: v,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="flex items-center justify-between rounded-lg border p-3.5">
                                    <div>
                                        <p className="text-sm font-medium">
                                            BPJS Kesehatan (1% Karyawan / 4%
                                            Perusahaan)
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Batas atas upah Rp 12.000.000 per
                                            bulan.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={rules.bpjs_kes_enabled}
                                        onCheckedChange={(v) =>
                                            setRules((r) => ({
                                                ...r,
                                                bpjs_kes_enabled: v,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="flex items-center justify-between rounded-lg border p-3.5">
                                    <div>
                                        <p className="text-sm font-medium">
                                            BPJS Ketenagakerjaan (JHT, JP, JKK,
                                            JKM)
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Otomatis membagi porsi potongan
                                            karyawan dan tanggungan perusahaan.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={rules.bpjs_tk_enabled}
                                        onCheckedChange={(v) =>
                                            setRules((r) => ({
                                                ...r,
                                                bpjs_tk_enabled: v,
                                            }))
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="rules" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Lembur, THR &amp; Rekening Payroll
                                    Perusahaan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <div className="flex items-center justify-between rounded-lg border p-3.5 md:col-span-2">
                                    <div>
                                        <p className="text-sm font-medium">
                                            Aktifkan Uang Lembur Otomatis
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Menghitung uang lembur dari menit
                                            lembur di data Presensi.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={rules.overtime_enabled}
                                        onCheckedChange={(v) =>
                                            setRules((r) => ({
                                                ...r,
                                                overtime_enabled: v,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Pembagi Jam Lembur (Depnaker)</Label>
                                    <Input
                                        type="number"
                                        value={rules.overtime_hourly_divisor}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                overtime_hourly_divisor: Number(
                                                    e.target.value || 173,
                                                ),
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Tanggal Payday Bulanan (1-28)</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={28}
                                        value={rules.payday_date}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                payday_date: Number(
                                                    e.target.value || 25,
                                                ),
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Pengali THR (x Gaji Pokok)</Label>
                                    <Input
                                        type="number"
                                        step="0.5"
                                        value={rules.thr_multiplier}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                thr_multiplier: Number(
                                                    e.target.value || 1,
                                                ),
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Nama Bank Perusahaan</Label>
                                    <Input
                                        value={rules.company_bank_name}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                company_bank_name:
                                                    e.target.value,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>No. Rekening Perusahaan</Label>
                                    <Input
                                        value={rules.company_bank_account}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                company_bank_account:
                                                    e.target.value,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Atas Nama Rekening</Label>
                                    <Input
                                        value={rules.company_bank_holder}
                                        onChange={(e) =>
                                            setRules((r) => ({
                                                ...r,
                                                company_bank_holder:
                                                    e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </PayrollLayout>
    );
}
