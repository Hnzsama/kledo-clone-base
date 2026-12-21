import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Check, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PayrollLayout from '@/layouts/payroll-layout';
import { PresenceFormDialog } from './components/presence-form-dialog';
import {
    ATTENDANCE_STATUS_LABELS,
    type AttendanceRow,
    type EmployeeOption,
    LOCATION_LABELS,
} from './types';

interface Props {
    companyName: string;
    attendances: AttendanceRow[];
    employees: EmployeeOption[];
}

export default function PayrollPresence({
    companyName,
    attendances,
    employees,
}: Props) {
    const [activeView, setActiveView] = useState<'daily' | 'approval'>('daily');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<AttendanceRow | null>(null);

    const filteredData = useMemo(() => {
        return attendances.filter((row) => {
            if (
                activeView === 'approval' &&
                row.approval_status !== 'waiting'
            ) {
                return false;
            }
            if (statusFilter !== 'all' && row.status !== statusFilter) {
                return false;
            }
            return true;
        });
    }, [attendances, activeView, statusFilter]);

    const columns: ColumnDef<AttendanceRow>[] = [
        {
            accessorKey: 'attendance_date',
            header: ({ column }) => (
                <SortableHeader
                    label="Tanggal"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
        },
        {
            accessorKey: 'employee_name',
            header: 'Karyawan',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">{row.original.employee_name}</p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.employee_code} • {row.original.department}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'clock_in',
            header: 'Masuk / Pulang',
            cell: ({ row }) => (
                <span className="font-mono text-xs tabular-nums">
                    {row.original.clock_in} - {row.original.clock_out}
                </span>
            ),
        },
        {
            accessorKey: 'work_location',
            header: 'Lokasi',
            cell: ({ row }) => (
                <Badge variant="outline">
                    {LOCATION_LABELS[row.original.work_location] ??
                        row.original.work_location}
                </Badge>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant="secondary">
                    {ATTENDANCE_STATUS_LABELS[row.original.status] ??
                        row.original.status}
                </Badge>
            ),
        },
        {
            accessorKey: 'overtime_minutes',
            header: 'Lembur',
            cell: ({ row }) => (
                <span className="text-xs tabular-nums">
                    {row.original.overtime_minutes} mnt
                </span>
            ),
        },
        {
            accessorKey: 'approval_status',
            header: 'Approval',
            cell: ({ row }) => {
                const st = row.original.approval_status;
                if (st === 'approved') {
                    return (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Disetujui
                        </Badge>
                    );
                }
                if (st === 'rejected') {
                    return <Badge variant="destructive">Ditolak</Badge>;
                }
                return <Badge variant="outline">Menunggu</Badge>;
            },
        },
    ];

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Presensi', href: '/payroll/presence' },
            ]}
        >
            <Head title="HR & Payroll - Presensi" />

            <KledoDataTable
                title="Presensi & Approval Kehadiran"
                subtitle="Pantau presensi harian, lokasi kerja (Kantor / Luar Kantor / WFH), lembur, dan persetujuan."
                columns={columns}
                data={filteredData}
                viewOptions={[
                    { value: 'daily', label: 'Harian' },
                    { value: 'approval', label: 'Menunggu Approval' },
                ]}
                activeView={activeView}
                onViewChange={(v) => setActiveView(v as 'daily' | 'approval')}
                statusTabs={[
                    { value: 'all', label: 'Semua', count: attendances.length },
                    {
                        value: 'present',
                        label: 'Hadir',
                        count: attendances.filter((x) => x.status === 'present')
                            .length,
                    },
                    {
                        value: 'late',
                        label: 'Terlambat',
                        count: attendances.filter((x) => x.status === 'late')
                            .length,
                    },
                    {
                        value: 'leave',
                        label: 'Cuti/Izin',
                        count: attendances.filter((x) => x.status === 'leave')
                            .length,
                    },
                ]}
                activeStatus={statusFilter}
                onStatusChange={setStatusFilter}
                createLabel="Catat Presensi"
                onCreate={() => {
                    setEditing(null);
                    setDialogOpen(true);
                }}
                onRowEdit={(row) => {
                    setEditing(row);
                    setDialogOpen(true);
                }}
                onRowDelete={(row) =>
                    router.delete(`/payroll/presence/${row.id}`)
                }
                onBulkDelete={(rows, clear) =>
                    router.post(
                        '/payroll/presence/bulk-delete',
                        { ids: rows.map((r) => r.id) },
                        { onSuccess: () => clear() },
                    )
                }
                renderRowActions={(row) =>
                    row.approval_status === 'waiting' ? (
                        <div className="flex items-center gap-1">
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                title="Setujui"
                                className="size-7 text-emerald-600"
                                onClick={() =>
                                    router.post(
                                        `/payroll/presence/${row.id}/approve`,
                                        { approval_status: 'approved' },
                                    )
                                }
                            >
                                <Check className="size-3.5" />
                            </Button>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                title="Tolak"
                                className="size-7 text-destructive"
                                onClick={() =>
                                    router.post(
                                        `/payroll/presence/${row.id}/approve`,
                                        { approval_status: 'rejected' },
                                    )
                                }
                            >
                                <X className="size-3.5" />
                            </Button>
                        </div>
                    ) : null
                }
                getRowLabel={(row) =>
                    `${row.employee_name} (${row.attendance_date})`
                }
            />

            <PresenceFormDialog
                key={editing?.id ?? (dialogOpen ? 'create' : 'closed')}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                editing={editing}
                employees={employees}
            />
        </PayrollLayout>
    );
}
