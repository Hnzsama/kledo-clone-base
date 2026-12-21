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
import { LeaveFormDialog } from './components/leave-form-dialog';
import { type EmployeeOption, LEAVE_TYPE_LABELS, type LeaveRow } from './types';

interface Props {
    companyName: string;
    leaves: LeaveRow[];
    employees: EmployeeOption[];
}

export default function PayrollLeaves({
    companyName,
    leaves,
    employees,
}: Props) {
    const [activeType, setActiveType] = useState('all');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<LeaveRow | null>(null);

    const filteredData = useMemo(() => {
        if (activeType === 'all') {
            return leaves;
        }
        return leaves.filter((l) => l.leave_type === activeType);
    }, [leaves, activeType]);

    const columns: ColumnDef<LeaveRow>[] = [
        {
            accessorKey: 'employee_name',
            header: ({ column }) => (
                <SortableHeader
                    label="Karyawan"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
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
            accessorKey: 'leave_type',
            header: 'Jenis Cuti',
            cell: ({ row }) => (
                <Badge variant="outline">
                    {LEAVE_TYPE_LABELS[row.original.leave_type] ??
                        row.original.leave_type}
                </Badge>
            ),
        },
        {
            accessorKey: 'start_date',
            header: 'Periode',
            cell: ({ row }) => (
                <span className="text-xs tabular-nums">
                    {row.original.start_date} s/d {row.original.end_date}
                </span>
            ),
        },
        {
            accessorKey: 'days',
            header: 'Durasi',
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {row.original.days} hari
                </span>
            ),
        },
        { accessorKey: 'reason', header: 'Alasan' },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                if (row.original.status === 'approved') {
                    return (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Disetujui
                        </Badge>
                    );
                }
                if (row.original.status === 'rejected') {
                    return <Badge variant="destructive">Ditolak</Badge>;
                }
                return <Badge variant="secondary">Menunggu</Badge>;
            },
        },
    ];

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Izin & Cuti', href: '/payroll/leaves' },
            ]}
        >
            <Head title="HR & Payroll - Izin & Cuti" />

            <KledoDataTable
                title="Izin & Cuti Karyawan"
                subtitle="Kelola Cuti Tahunan, Cuti Khusus, Sakit, Izin, dan Cuti Tidak Dibayar."
                columns={columns}
                data={filteredData}
                statusTabs={[
                    { value: 'all', label: 'Semua', count: leaves.length },
                    {
                        value: 'annual',
                        label: 'Cuti Tahunan',
                        count: leaves.filter((l) => l.leave_type === 'annual')
                            .length,
                    },
                    {
                        value: 'special',
                        label: 'Cuti Khusus',
                        count: leaves.filter((l) => l.leave_type === 'special')
                            .length,
                    },
                    {
                        value: 'sick',
                        label: 'Sakit',
                        count: leaves.filter((l) => l.leave_type === 'sick')
                            .length,
                    },
                    {
                        value: 'permission',
                        label: 'Izin',
                        count: leaves.filter(
                            (l) => l.leave_type === 'permission',
                        ).length,
                    },
                    {
                        value: 'unpaid',
                        label: 'Cuti Tidak Dibayar',
                        count: leaves.filter((l) => l.leave_type === 'unpaid')
                            .length,
                    },
                ]}
                activeStatus={activeType}
                onStatusChange={setActiveType}
                createLabel="Tambah Pengajuan"
                onCreate={() => {
                    setEditing(null);
                    setDialogOpen(true);
                }}
                onRowEdit={(row) => {
                    setEditing(row);
                    setDialogOpen(true);
                }}
                onRowDelete={(row) =>
                    router.delete(`/payroll/leaves/${row.id}`)
                }
                onBulkDelete={(rows, clear) =>
                    router.post(
                        '/payroll/leaves/bulk-delete',
                        { ids: rows.map((r) => r.id) },
                        { onSuccess: () => clear() },
                    )
                }
                renderRowActions={(row) =>
                    row.status === 'waiting' ? (
                        <div className="flex items-center gap-1">
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                title="Setujui"
                                className="size-7 text-emerald-600"
                                onClick={() =>
                                    router.post(
                                        `/payroll/leaves/${row.id}/status`,
                                        { status: 'approved' },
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
                                        `/payroll/leaves/${row.id}/status`,
                                        { status: 'rejected' },
                                    )
                                }
                            >
                                <X className="size-3.5" />
                            </Button>
                        </div>
                    ) : null
                }
                getRowLabel={(row) =>
                    `${row.employee_name} - ${LEAVE_TYPE_LABELS[row.leave_type] ?? row.leave_type}`
                }
            />

            <LeaveFormDialog
                key={editing?.id ?? (dialogOpen ? 'create' : 'closed')}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                editing={editing}
                defaultLeaveType={activeType}
                employees={employees}
            />
        </PayrollLayout>
    );
}
