import { router } from '@inertiajs/react';
import { Printer } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/format';
import type {
    BankOption,
    MonthSlot,
    PayrollRunSummary,
    SlipRow,
} from '../types';

export function GeneratePayrollDialog({
    open,
    onOpenChange,
    selectedYear,
    selectedMonth,
    months,
    bankAccounts,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedYear: number;
    selectedMonth: number;
    months: MonthSlot[];
    bankAccounts: BankOption[];
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        period_year: String(selectedYear),
        period_month: String(selectedMonth),
        payment_account_id: bankAccounts[0]?.id ?? '',
        notes: '',
    });

    const handleGenerate = () => {
        setSaving(true);
        router.post(
            '/payroll/runs/generate',
            {
                period_year: Number(form.period_year),
                period_month: Number(form.period_month),
                payment_account_id: form.payment_account_id
                    ? Number(form.payment_account_id)
                    : null,
                notes: form.notes || null,
            },
            {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Generate Payroll Periode</DialogTitle>
                    <DialogDescription>
                        Hitung otomatis gaji, lembur, BPJS Kesehatan &amp;
                        Ketenagakerjaan, PPh 21, serta cicilan kasbon aktif.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Tahun</Label>
                            <Input
                                type="number"
                                value={form.period_year}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        period_year: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Bulan</Label>
                            <Select
                                value={form.period_month}
                                onValueChange={(v) =>
                                    setForm((f) => ({ ...f, period_month: v }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {months.map((m) => (
                                        <SelectItem
                                            key={m.month}
                                            value={String(m.month)}
                                        >
                                            {m.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Rekening Pembayar (Kas / Bank)</Label>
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
                                <SelectValue placeholder="Pilih Akun Bank" />
                            </SelectTrigger>
                            <SelectContent>
                                {bankAccounts.map((acc) => (
                                    <SelectItem key={acc.id} value={acc.id}>
                                        {acc.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Catatan</Label>
                        <Textarea
                            rows={2}
                            value={form.notes}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    notes: e.target.value,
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
                        onClick={handleGenerate}
                    >
                        {saving ? 'Memproses...' : 'Generate Payroll'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function EditPayrollRunDialog({
    run,
    onClose,
}: {
    run: PayrollRunSummary | null;
    onClose: () => void;
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(() => ({
        payment_date: run?.payment_date ?? '',
        status: run?.status ?? 'draft',
        payment_account_id: run?.payment_account_id ?? '',
        notes: run?.notes ?? '',
    }));

    const handleSave = () => {
        if (!run) {
            return;
        }
        setSaving(true);
        router.put(
            `/payroll/runs/${run.id}`,
            {
                payment_date: form.payment_date,
                status: form.status,
                payment_account_id: form.payment_account_id
                    ? Number(form.payment_account_id)
                    : null,
                notes: form.notes || null,
            },
            {
                onSuccess: onClose,
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <Dialog
            open={run !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Periode {run?.period_label}</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                    <div className="space-y-1.5">
                        <Label>Tanggal Pembayaran</Label>
                        <Input
                            type="date"
                            value={form.payment_date}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    payment_date: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Status</Label>
                        <Select
                            value={form.status}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, status: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="approved">
                                    Disetujui
                                </SelectItem>
                                <SelectItem value="paid">Dibayar</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Catatan</Label>
                        <Textarea
                            rows={2}
                            value={form.notes}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    notes: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Batal
                    </Button>
                    <Button
                        type="button"
                        disabled={saving}
                        onClick={handleSave}
                    >
                        Simpan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function PayslipDetailDialog({
    slip,
    companyName,
    periodLabel,
    onClose,
}: {
    slip: SlipRow | null;
    companyName: string;
    periodLabel: string;
    onClose: () => void;
}) {
    return (
        <Dialog
            open={slip !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Slip Gaji — {slip?.slip_number}</DialogTitle>
                    <DialogDescription>
                        {companyName} • {periodLabel}
                    </DialogDescription>
                </DialogHeader>
                {slip && (
                    <div className="space-y-4 text-xs">
                        <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3">
                            <div>
                                <p className="text-muted-foreground">
                                    Karyawan
                                </p>
                                <p className="font-semibold">
                                    {slip.employee_name} ({slip.employee_code})
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">
                                    Departemen / Jabatan
                                </p>
                                <p className="font-semibold">
                                    {slip.department} / {slip.job_title}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">
                                    Rekening Transfer
                                </p>
                                <p className="font-semibold">
                                    {slip.bank_name} {slip.bank_account_number}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">
                                    Kehadiran
                                </p>
                                <p className="font-semibold">
                                    {slip.attendance_days} hari (
                                    {slip.late_count} terlambat)
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5 rounded-lg border p-3">
                                <p className="font-semibold text-emerald-600">
                                    PENDAPATAN
                                </p>
                                <div className="flex justify-between">
                                    <span>Gaji Pokok</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.base_salary)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tunjangan Tetap</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.allowances)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Uang Lembur</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.overtime_pay)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Reimbursement</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.reimbursement_pay)}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1.5 rounded-lg border p-3">
                                <p className="font-semibold text-destructive">
                                    POTONGAN
                                </p>
                                <div className="flex justify-between">
                                    <span>BPJS Kesehatan</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.bpjs_kes_employee)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>BPJS Ketenagakerjaan</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.bpjs_tk_employee)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>PPh 21</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.pph21)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Cicilan Kasbon</span>
                                    <span className="tabular-nums">
                                        {formatRupiah(slip.loan_deduction)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between rounded-lg bg-primary/10 p-3">
                            <span className="font-semibold">
                                Take Home Pay (Gaji Bersih)
                            </span>
                            <span className="text-base font-bold text-primary tabular-nums">
                                {formatRupiah(slip.net_salary)}
                            </span>
                        </div>
                    </div>
                )}
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        className="gap-1.5"
                        onClick={() => window.print()}
                    >
                        <Printer className="size-3.5" />
                        Print Slip
                    </Button>
                    <Button type="button" onClick={onClose}>
                        Tutup
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
