import type { ColumnDef } from '@tanstack/react-table';
import { SortableHeader } from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import { formatRupiah } from '@/lib/format';
import { EMPLOYMENT_STATUS_LABELS, type EmployeeRow } from '../types';

export function buildEmployeeColumns(
    activeView: string,
): ColumnDef<EmployeeRow>[] {
    const baseCols: ColumnDef<EmployeeRow>[] = [
        {
            accessorKey: 'employee_code',
            header: ({ column }) => (
                <SortableHeader
                    label="ID Karyawan"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <span className="font-mono text-xs font-semibold text-primary">
                    {row.original.employee_code}
                </span>
            ),
        },
        {
            accessorKey: 'full_name',
            header: ({ column }) => (
                <SortableHeader
                    label="Nama Lengkap"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">{row.original.full_name}</p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.department} •{' '}
                        {row.original.job_title || '-'}
                    </p>
                </div>
            ),
        },
    ];

    if (activeView === 'contact') {
        return [
            ...baseCols,
            { accessorKey: 'email', header: 'Email' },
            { accessorKey: 'phone', header: 'No. Ponsel' },
            { accessorKey: 'id_card_number', header: 'No. KTP' },
            { accessorKey: 'address', header: 'Alamat' },
        ];
    }

    if (activeView === 'employment') {
        return [
            ...baseCols,
            { accessorKey: 'department', header: 'Organisasi' },
            { accessorKey: 'job_title', header: 'Jabatan' },
            {
                accessorKey: 'employment_status',
                header: 'Status',
                cell: ({ row }) => (
                    <Badge variant="outline">
                        {EMPLOYMENT_STATUS_LABELS[
                            row.original.employment_status
                        ] ?? row.original.employment_status}
                    </Badge>
                ),
            },
            { accessorKey: 'join_date', header: 'Tgl Bergabung' },
        ];
    }

    if (activeView === 'payroll') {
        return [
            ...baseCols,
            { accessorKey: 'marital_status', header: 'PTKP' },
            { accessorKey: 'npwp', header: 'NPWP' },
            {
                accessorKey: 'base_salary',
                header: 'Gaji Pokok',
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {formatRupiah(row.original.base_salary)}
                    </span>
                ),
            },
            {
                accessorKey: 'total_fixed_income',
                header: 'Total Tetap',
                cell: ({ row }) => (
                    <span className="font-semibold tabular-nums">
                        {formatRupiah(row.original.total_fixed_income)}
                    </span>
                ),
            },
            {
                accessorKey: 'bank_name',
                header: 'Rekening',
                cell: ({ row }) => (
                    <span className="text-xs">
                        {row.original.bank_name}{' '}
                        {row.original.bank_account_number}
                    </span>
                ),
            },
        ];
    }

    if (activeView === 'ess') {
        return [
            ...baseCols,
            { accessorKey: 'email', header: 'Email Login ESS' },
            {
                accessorKey: 'ess_enabled',
                header: 'Akses ESS',
                cell: ({ row }) =>
                    row.original.ess_enabled ? (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Aktif
                        </Badge>
                    ) : (
                        <Badge variant="secondary">Nonaktif</Badge>
                    ),
            },
            {
                accessorKey: 'bpjs_kesehatan_active',
                header: 'BPJS Kes & TK',
                cell: ({ row }) => (
                    <span className="text-xs">
                        {row.original.bpjs_kesehatan_active ? 'Kes ✓' : '-'} /{' '}
                        {row.original.bpjs_ketenagakerjaan_active
                            ? 'TK ✓'
                            : '-'}
                    </span>
                ),
            },
        ];
    }

    return [
        ...baseCols,
        {
            accessorKey: 'gender',
            header: 'Jenis Kelamin',
            cell: ({ row }) =>
                row.original.gender === 'female' ? 'Perempuan' : 'Laki-laki',
        },
        { accessorKey: 'marital_status', header: 'PTKP' },
        { accessorKey: 'religion', header: 'Agama' },
        { accessorKey: 'education', header: 'Pendidikan' },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) =>
                row.original.is_active ? (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        Aktif
                    </Badge>
                ) : (
                    <Badge variant="secondary">Nonaktif</Badge>
                ),
        },
    ];
}
