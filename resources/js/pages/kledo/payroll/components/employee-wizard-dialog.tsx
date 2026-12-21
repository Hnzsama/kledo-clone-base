import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { Textarea } from '@/components/ui/textarea';
import type { ContactOption, EmployeeRow } from '../types';

function makeInitialForm(employee: EmployeeRow | null, defaultCode: string) {
    if (!employee) {
        return {
            contact_id: '',
            employee_code: defaultCode,
            full_name: '',
            email: '',
            phone: '',
            department: 'Operasional',
            job_title: '',
            employment_status: 'permanent',
            join_date: new Date().toISOString().slice(0, 10),
            end_date: '',
            birth_date: '',
            gender: 'male',
            marital_status: 'TK/0',
            religion: 'Islam',
            education: 'S1',
            id_card_number: '',
            npwp: '',
            address: '',
            bank_name: 'BCA',
            bank_account_number: '',
            bank_account_holder: '',
            base_salary: '5500000',
            position_allowance: '500000',
            transport_allowance: '400000',
            meal_allowance: '400000',
            bpjs_kesehatan_active: true,
            bpjs_ketenagakerjaan_active: true,
            is_active: true,
            ess_enabled: true,
        };
    }

    return {
        contact_id: employee.contact_id,
        employee_code: employee.employee_code,
        full_name: employee.full_name,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        job_title: employee.job_title,
        employment_status: employee.employment_status,
        join_date: employee.join_date,
        end_date: employee.end_date,
        birth_date: employee.birth_date,
        gender: employee.gender,
        marital_status: employee.marital_status,
        religion: employee.religion || 'Islam',
        education: employee.education || 'S1',
        id_card_number: employee.id_card_number,
        npwp: employee.npwp,
        address: employee.address,
        bank_name: employee.bank_name || 'BCA',
        bank_account_number: employee.bank_account_number,
        bank_account_holder: employee.bank_account_holder,
        base_salary: String(employee.base_salary),
        position_allowance: String(employee.position_allowance),
        transport_allowance: String(employee.transport_allowance),
        meal_allowance: String(employee.meal_allowance),
        bpjs_kesehatan_active: employee.bpjs_kesehatan_active,
        bpjs_ketenagakerjaan_active: employee.bpjs_ketenagakerjaan_active,
        is_active: employee.is_active,
        ess_enabled: employee.ess_enabled,
    };
}

export function EmployeeWizardDialog({
    open,
    onOpenChange,
    editing,
    defaultCode,
    employeeContacts,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: EmployeeRow | null;
    defaultCode: string;
    employeeContacts: ContactOption[];
}) {
    const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
    const [form, setForm] = useState(() =>
        makeInitialForm(editing, defaultCode),
    );
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        setSaving(true);
        const payload = {
            ...form,
            contact_id: form.contact_id ? Number(form.contact_id) : null,
            end_date: form.end_date || null,
            birth_date: form.birth_date || null,
            base_salary: Number(form.base_salary || 0),
            position_allowance: Number(form.position_allowance || 0),
            transport_allowance: Number(form.transport_allowance || 0),
            meal_allowance: Number(form.meal_allowance || 0),
        };

        if (editing) {
            router.put(`/payroll/employees/${editing.id}`, payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        } else {
            router.post('/payroll/employees', payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {editing
                            ? `Edit Karyawan: ${editing.full_name}`
                            : 'Tambah Karyawan Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        Lengkapi 3 tahapan data karyawan (Personal, Kepegawaian,
                        dan Payroll).
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-3 gap-2">
                    {[
                        { step: 1 as const, label: '1. Personal' },
                        { step: 2 as const, label: '2. Kepegawaian' },
                        { step: 3 as const, label: '3. Payroll' },
                    ].map((s) => (
                        <button
                            key={s.step}
                            type="button"
                            onClick={() => setWizardStep(s.step)}
                            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                wizardStep === s.step
                                    ? 'border-primary bg-primary/10 text-primary'
                                    : 'border-border text-muted-foreground hover:bg-muted'
                            }`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>

                {wizardStep === 1 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Tautkan Kontak Kledo (Opsional)</Label>
                            <Select
                                value={form.contact_id || '__none'}
                                onValueChange={(val) => {
                                    if (val === '__none') {
                                        setForm((f) => ({
                                            ...f,
                                            contact_id: '',
                                        }));
                                        return;
                                    }
                                    const c = employeeContacts.find(
                                        (x) => x.id === val,
                                    );
                                    setForm((f) => ({
                                        ...f,
                                        contact_id: val,
                                        full_name: c?.name ?? f.full_name,
                                        email: c?.email || f.email,
                                        phone: c?.phone || f.phone,
                                    }));
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih Kontak" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none">
                                        Tidak ditautkan
                                    </SelectItem>
                                    {employeeContacts.map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>ID Karyawan *</Label>
                            <Input
                                value={form.employee_code}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        employee_code: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Nama Lengkap *</Label>
                            <Input
                                value={form.full_name}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        full_name: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={form.email}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        email: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor Ponsel</Label>
                            <Input
                                value={form.phone}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        phone: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Jenis Kelamin</Label>
                            <Select
                                value={form.gender}
                                onValueChange={(v) =>
                                    setForm((f) => ({ ...f, gender: v }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="male">
                                        Laki-laki
                                    </SelectItem>
                                    <SelectItem value="female">
                                        Perempuan
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Status PTKP / Perkawinan</Label>
                            <Select
                                value={form.marital_status}
                                onValueChange={(v) =>
                                    setForm((f) => ({
                                        ...f,
                                        marital_status: v,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TK/0">TK/0</SelectItem>
                                    <SelectItem value="TK/1">TK/1</SelectItem>
                                    <SelectItem value="K/0">K/0</SelectItem>
                                    <SelectItem value="K/1">K/1</SelectItem>
                                    <SelectItem value="K/2">K/2</SelectItem>
                                    <SelectItem value="K/3">K/3</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>No. KTP</Label>
                            <Input
                                value={form.id_card_number}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        id_card_number: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Agama</Label>
                            <Input
                                value={form.religion}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        religion: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Alamat Domisili</Label>
                            <Textarea
                                rows={2}
                                value={form.address}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        address: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>
                )}

                {wizardStep === 2 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Organisasi / Departemen *</Label>
                            <Input
                                value={form.department}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        department: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Jabatan</Label>
                            <Input
                                value={form.job_title}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        job_title: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Status Kepegawaian *</Label>
                            <Select
                                value={form.employment_status}
                                onValueChange={(v) =>
                                    setForm((f) => ({
                                        ...f,
                                        employment_status: v,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="permanent">
                                        Tetap
                                    </SelectItem>
                                    <SelectItem value="contract">
                                        Kontrak
                                    </SelectItem>
                                    <SelectItem value="probation">
                                        Percobaan
                                    </SelectItem>
                                    <SelectItem value="intern">
                                        Magang
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tanggal Bergabung *</Label>
                            <Input
                                type="date"
                                value={form.join_date}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        join_date: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Pendidikan Terakhir</Label>
                            <Input
                                value={form.education}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        education: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>NPWP</Label>
                            <Input
                                value={form.npwp}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        npwp: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <Label>Karyawan Aktif</Label>
                            <Switch
                                checked={form.is_active}
                                onCheckedChange={(v) =>
                                    setForm((f) => ({ ...f, is_active: v }))
                                }
                            />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <Label>Aktifkan Login ESS</Label>
                            <Switch
                                checked={form.ess_enabled}
                                onCheckedChange={(v) =>
                                    setForm((f) => ({ ...f, ess_enabled: v }))
                                }
                            />
                        </div>
                    </div>
                )}

                {wizardStep === 3 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Gaji Pokok (Rp) *</Label>
                            <Input
                                type="number"
                                value={form.base_salary}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        base_salary: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tunjangan Jabatan (Rp)</Label>
                            <Input
                                type="number"
                                value={form.position_allowance}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        position_allowance: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tunjangan Transport (Rp)</Label>
                            <Input
                                type="number"
                                value={form.transport_allowance}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        transport_allowance: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tunjangan Makan (Rp)</Label>
                            <Input
                                type="number"
                                value={form.meal_allowance}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        meal_allowance: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Bank Pembayaran</Label>
                            <Input
                                value={form.bank_name}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        bank_name: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor Rekening</Label>
                            <Input
                                value={form.bank_account_number}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        bank_account_number: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <Label>Ikut BPJS Kesehatan</Label>
                            <Switch
                                checked={form.bpjs_kesehatan_active}
                                onCheckedChange={(v) =>
                                    setForm((f) => ({
                                        ...f,
                                        bpjs_kesehatan_active: v,
                                    }))
                                }
                            />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <Label>Ikut BPJS Ketenagakerjaan</Label>
                            <Switch
                                checked={form.bpjs_ketenagakerjaan_active}
                                onCheckedChange={(v) =>
                                    setForm((f) => ({
                                        ...f,
                                        bpjs_ketenagakerjaan_active: v,
                                    }))
                                }
                            />
                        </div>
                    </div>
                )}

                <DialogFooter className="flex justify-between gap-2">
                    <div className="flex gap-2">
                        {wizardStep > 1 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    setWizardStep((s) => (s - 1) as 1 | 2 | 3)
                                }
                            >
                                Sebelumnya
                            </Button>
                        )}
                        {wizardStep < 3 && (
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() =>
                                    setWizardStep((s) => (s + 1) as 1 | 2 | 3)
                                }
                            >
                                Selanjutnya
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            disabled={saving}
                            onClick={handleSave}
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Karyawan'}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
