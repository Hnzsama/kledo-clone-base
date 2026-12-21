import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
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
import { Textarea } from '@/components/ui/textarea';
import type { FinanceOptionItem, KasbonRow, ReimburseRow } from '../types';

export function KasbonFormDialog({
    open,
    onOpenChange,
    editing,
    employees,
    bankAccounts,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: KasbonRow | null;
    employees: FinanceOptionItem[];
    bankAccounts: FinanceOptionItem[];
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(() =>
        editing
            ? {
                  hr_employee_id: editing.hr_employee_id,
                  request_date: editing.request_date,
                  amount: String(editing.amount),
                  installment_months: String(editing.installment_months),
                  payment_account_id:
                      editing.payment_account_id || bankAccounts[0]?.id || '',
                  reason: editing.reason,
              }
            : {
                  hr_employee_id: employees[0]?.id ?? '',
                  request_date: new Date().toISOString().slice(0, 10),
                  amount: '1000000',
                  installment_months: '2',
                  payment_account_id: bankAccounts[0]?.id ?? '',
                  reason: '',
              },
    );

    const handleSave = () => {
        setSaving(true);
        const payload = {
            hr_employee_id: Number(form.hr_employee_id),
            request_date: form.request_date,
            amount: Number(form.amount || 0),
            installment_months: Number(form.installment_months || 1),
            payment_account_id: form.payment_account_id
                ? Number(form.payment_account_id)
                : null,
            reason: form.reason || null,
        };
        if (editing) {
            router.put(`/payroll/finance/kasbon/${editing.id}`, payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        } else {
            router.post('/payroll/finance/kasbon', payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {editing
                            ? `Edit Kasbon ${editing.number}`
                            : 'Pengajuan Kasbon Baru'}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="space-y-1.5">
                        <Label>Karyawan *</Label>
                        <Select
                            value={form.hr_employee_id}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, hr_employee_id: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Karyawan" />
                            </SelectTrigger>
                            <SelectContent>
                                {employees.map((e) => (
                                    <SelectItem key={e.id} value={e.id}>
                                        {e.employee_code} - {e.full_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Tanggal *</Label>
                            <Input
                                type="date"
                                value={form.request_date}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        request_date: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tenor Cicilan (Bulan)</Label>
                            <Input
                                type="number"
                                value={form.installment_months}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        installment_months: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Nominal Kasbon (Rp) *</Label>
                        <Input
                            type="number"
                            value={form.amount}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    amount: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Akun Sumber Kas / Bank</Label>
                        <Select
                            value={form.payment_account_id}
                            onValueChange={(v) =>
                                setForm((f) => ({
                                    ...f,
                                    payment_account_id: v,
                                }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Rekening" />
                            </SelectTrigger>
                            <SelectContent>
                                {bankAccounts.map((a) => (
                                    <SelectItem key={a.id} value={a.id}>
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Keperluan / Catatan</Label>
                        <Textarea
                            rows={2}
                            value={form.reason}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    reason: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>
                <DialogFooter>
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
                        Simpan Kasbon
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ReimburseFormDialog({
    open,
    onOpenChange,
    editing,
    employees,
    bankAccounts,
    expenseAccounts,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: ReimburseRow | null;
    employees: FinanceOptionItem[];
    bankAccounts: FinanceOptionItem[];
    expenseAccounts: FinanceOptionItem[];
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(() =>
        editing
            ? {
                  hr_employee_id: editing.hr_employee_id,
                  request_date: editing.request_date,
                  category: editing.category,
                  amount: String(editing.amount),
                  payment_account_id:
                      editing.payment_account_id || bankAccounts[0]?.id || '',
                  expense_account_id:
                      editing.expense_account_id ||
                      expenseAccounts[0]?.id ||
                      '',
                  description: editing.description,
              }
            : {
                  hr_employee_id: employees[0]?.id ?? '',
                  request_date: new Date().toISOString().slice(0, 10),
                  category: 'Transport & BBM',
                  amount: '250000',
                  payment_account_id: bankAccounts[0]?.id ?? '',
                  expense_account_id: expenseAccounts[0]?.id ?? '',
                  description: '',
              },
    );

    const handleSave = () => {
        setSaving(true);
        const payload = {
            hr_employee_id: Number(form.hr_employee_id),
            request_date: form.request_date,
            category: form.category,
            amount: Number(form.amount || 0),
            payment_account_id: form.payment_account_id
                ? Number(form.payment_account_id)
                : null,
            expense_account_id: form.expense_account_id
                ? Number(form.expense_account_id)
                : null,
            description: form.description || null,
        };
        if (editing) {
            router.put(`/payroll/finance/reimburse/${editing.id}`, payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        } else {
            router.post('/payroll/finance/reimburse', payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {editing
                            ? `Edit Reimburse ${editing.number}`
                            : 'Pengajuan Reimburse Baru'}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="space-y-1.5">
                        <Label>Karyawan *</Label>
                        <Select
                            value={form.hr_employee_id}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, hr_employee_id: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Karyawan" />
                            </SelectTrigger>
                            <SelectContent>
                                {employees.map((e) => (
                                    <SelectItem key={e.id} value={e.id}>
                                        {e.employee_code} - {e.full_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Tanggal *</Label>
                            <Input
                                type="date"
                                value={form.request_date}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        request_date: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kategori *</Label>
                            <Input
                                value={form.category}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        category: e.target.value,
                                    }))
                                }
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Jumlah Klaim (Rp) *</Label>
                        <Input
                            type="number"
                            value={form.amount}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    amount: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Akun Beban Kledo</Label>
                        <Select
                            value={form.expense_account_id}
                            onValueChange={(v) =>
                                setForm((f) => ({
                                    ...f,
                                    expense_account_id: v,
                                }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Akun Beban" />
                            </SelectTrigger>
                            <SelectContent>
                                {expenseAccounts.map((a) => (
                                    <SelectItem key={a.id} value={a.id}>
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Akun Pembayaran (Kas / Bank)</Label>
                        <Select
                            value={form.payment_account_id}
                            onValueChange={(v) =>
                                setForm((f) => ({
                                    ...f,
                                    payment_account_id: v,
                                }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Rekening" />
                            </SelectTrigger>
                            <SelectContent>
                                {bankAccounts.map((a) => (
                                    <SelectItem key={a.id} value={a.id}>
                                        {a.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Keterangan</Label>
                        <Textarea
                            rows={2}
                            value={form.description}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    description: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>
                <DialogFooter>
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
                        Simpan Reimburse
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
