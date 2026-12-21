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
import type { AttendanceRow, EmployeeOption } from '../types';

export function PresenceFormDialog({
    open,
    onOpenChange,
    editing,
    employees,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: AttendanceRow | null;
    employees: EmployeeOption[];
}) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(() =>
        editing
            ? {
                  hr_employee_id: editing.hr_employee_id,
                  attendance_date: editing.attendance_date,
                  clock_in: editing.clock_in === '-' ? '' : editing.clock_in,
                  clock_out: editing.clock_out === '-' ? '' : editing.clock_out,
                  work_location: editing.work_location,
                  status: editing.status,
                  approval_status: editing.approval_status,
                  late_minutes: String(editing.late_minutes),
                  overtime_minutes: String(editing.overtime_minutes),
                  notes: editing.notes,
              }
            : {
                  hr_employee_id: employees[0]?.id ?? '',
                  attendance_date: new Date().toISOString().slice(0, 10),
                  clock_in: '08:00',
                  clock_out: '17:00',
                  work_location: 'office',
                  status: 'present',
                  approval_status: 'approved',
                  late_minutes: '0',
                  overtime_minutes: '0',
                  notes: '',
              },
    );

    const handleSave = () => {
        setSaving(true);
        const payload = {
            hr_employee_id: Number(form.hr_employee_id),
            attendance_date: form.attendance_date,
            clock_in: form.clock_in || null,
            clock_out: form.clock_out || null,
            work_location: form.work_location,
            status: form.status,
            approval_status: form.approval_status,
            late_minutes: Number(form.late_minutes || 0),
            overtime_minutes: Number(form.overtime_minutes || 0),
            notes: form.notes || null,
        };

        if (editing) {
            router.put(`/payroll/presence/${editing.id}`, payload, {
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            });
        } else {
            router.post('/payroll/presence', payload, {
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
                            ? 'Edit Data Presensi'
                            : 'Catat Presensi Karyawan'}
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
                        <Label>Tanggal *</Label>
                        <Input
                            type="date"
                            value={form.attendance_date}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    attendance_date: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Lokasi Kerja</Label>
                        <Select
                            value={form.work_location}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, work_location: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="office">Kantor</SelectItem>
                                <SelectItem value="outside">
                                    Luar Kantor
                                </SelectItem>
                                <SelectItem value="wfh">WFH</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Jam Masuk</Label>
                        <Input
                            value={form.clock_in}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    clock_in: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Jam Pulang</Label>
                        <Input
                            value={form.clock_out}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    clock_out: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Status Kehadiran</Label>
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
                                <SelectItem value="present">Hadir</SelectItem>
                                <SelectItem value="late">Terlambat</SelectItem>
                                <SelectItem value="early_leave">
                                    Pulang Cepat
                                </SelectItem>
                                <SelectItem value="leave">
                                    Cuti / Izin
                                </SelectItem>
                                <SelectItem value="absent">Alpa</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Status Approval</Label>
                        <Select
                            value={form.approval_status}
                            onValueChange={(v) =>
                                setForm((f) => ({ ...f, approval_status: v }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="approved">
                                    Disetujui
                                </SelectItem>
                                <SelectItem value="waiting">
                                    Menunggu
                                </SelectItem>
                                <SelectItem value="rejected">
                                    Ditolak
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Terlambat (Menit)</Label>
                        <Input
                            type="number"
                            value={form.late_minutes}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    late_minutes: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Lembur (Menit)</Label>
                        <Input
                            type="number"
                            value={form.overtime_minutes}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    overtime_minutes: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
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
                        onClick={handleSave}
                    >
                        {saving ? 'Menyimpan...' : 'Simpan Presensi'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
