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
import type { EmployeeOption, LeaveRow } from '../types';

export function LeaveFormDialog({
    open,
    onOpenChange,
    editing,
    defaultLeaveType,
    employees,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: LeaveRow | null;
    defaultLeaveType: string;
    employees: EmployeeOption[];
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(() =>
        editing
            ? {
                  hr_employee_id: editing.hr_employee_id,
                  leave_type: editing.leave_type,
                  start_date: editing.start_date,
                  end_date: editing.end_date,
                  days: String(editing.days),
                  reason: editing.reason,
              }
            : {
                  hr_employee_id: employees[0]?.id ?? '',
                  leave_type:
                      defaultLeaveType === 'all' ? 'annual' : defaultLeaveType,
                  start_date: new Date().toISOString().slice(0, 10),
                  end_date: new Date().toISOString().slice(0, 10),
                  days: '1',
                  reason: '',
              },
    );

    const handleSave = () => {
        setSaving(true);
        const payload = {
            hr_employee_id: Number(form.hr_employee_id),
            leave_type: form.leave_type,
            start_date: form.start_date,
            end_date: form.end_date,
            days: Number(form.days || 1),
            reason: form.reason || null,
        };

        if (editing) {
            router.put(`/payroll/leaves/${editing.id}`, payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        } else {
            router.post('/payroll/leaves', payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {editing
                            ? 'Edit Pengajuan Cuti'
                            : 'Tambah Pengajuan Izin & Cuti'}
                    </DialogTitle>
                </DialogHeader>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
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
                    <div className="space-y-1.5">
                        <Label>Jenis Pengajuan *</Label>
                        <Select
                            value={form.leave_type}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, leave_type: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="annual">
                                    Cuti Tahunan
                                </SelectItem>
                                <SelectItem value="special">
                                    Cuti Khusus
                                </SelectItem>
                                <SelectItem value="sick">Sakit</SelectItem>
                                <SelectItem value="permission">Izin</SelectItem>
                                <SelectItem value="unpaid">
                                    Cuti Tidak Dibayar
                                </SelectItem>
                                <SelectItem value="national_holiday">
                                    Libur Nasional
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Durasi (Hari) *</Label>
                        <Input
                            type="number"
                            step="0.5"
                            value={form.days}
                            onChange={(e) =>
                                setForm((f) => ({ ...f, days: e.target.value }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Tanggal Mulai *</Label>
                        <Input
                            type="date"
                            value={form.start_date}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    start_date: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Tanggal Selesai *</Label>
                        <Input
                            type="date"
                            value={form.end_date}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    end_date: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label>Alasan</Label>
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
                        {saving ? 'Menyimpan...' : 'Simpan Pengajuan'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
