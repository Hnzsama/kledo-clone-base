import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Clock, FileText, Receipt } from 'lucide-react';
import { useState } from 'react';
import {
    BulkStatusEditDialog,
    DocumentEditDialog,
    type DocumentEditState,
} from '@/components/data-table/kledo-crud-dialogs';
import {
    KledoDataTable,
    SortableHeader,
    type SummaryCardItem,
} from '@/components/data-table/kledo-data-table';
import {
    KledoFilterPanel,
    type KledoFilterOptions,
    type KledoFilterValues,
} from '@/components/data-table/kledo-filter-panel';
import { Badge } from '@/components/ui/badge';
import KledoLayout from '@/layouts/kledo-layout';

interface ExpenseRow {
    id: number;
    number: string;
    transaction_date: string;
    transaction_date_raw: string;
    contact_name: string;
    paid_from: string;
    reference: string | null;
    message: string | null;
    status: string;
    remaining_amount: number;
    total: number;
}

interface ExpenseSummary {
    month_total: number;
    month_count: number;
    thirty_days_total: number;
    thirty_days_count: number;
    unpaid_total: number;
    unpaid_count: number;
    overdue_total: number;
    overdue_count: number;
}

interface Props {
    expenses: ExpenseRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
    summary: ExpenseSummary;
}

const EXPENSE_STATUS_OPTIONS = [
    { value: 'paid', label: 'Lunas' },
    { value: 'unpaid', label: 'Belum Dibayar' },
];

export default function ExpensesIndex({
    expenses,
    activeStatus,
    filters,
    filterOptions,
    summary,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [filterValues, setFilterValues] =
        useState<KledoFilterValues>(filters);
    const [editingExpense, setEditingExpense] =
        useState<DocumentEditState | null>(null);
    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'unpaid', label: 'Belum Dibayar' },
        { value: 'partial', label: 'Dibayar Sebagian' },
        { value: 'paid', label: 'Lunas' },
    ];

    const extraStatusTabs = [{ value: 'void', label: 'Dibatalkan' }];

    const summaryCards: SummaryCardItem[] = [
        {
            title: 'Bulan Ini',
            value: `Rp ${summary.month_total.toLocaleString('id-ID')}`,
            badge: `${summary.month_count} TRANSAKSI`,
            accentColor: 'amber',
            icon: <Receipt className="size-4" />,
        },
        {
            title: '30 Hari Lalu',
            value: `Rp ${summary.thirty_days_total.toLocaleString('id-ID')}`,
            badge: `${summary.thirty_days_count} TRANSAKSI`,
            accentColor: 'rose',
            icon: <Clock className="size-4" />,
        },
        {
            title: 'Belum Dibayar',
            value: `Rp ${summary.unpaid_total.toLocaleString('id-ID')}`,
            badge: `${summary.unpaid_count} TRANSAKSI`,
            accentColor: 'orange',
            icon: <FileText className="size-4" />,
            onClick: () => applyFilters('unpaid', dateFrom, dateTo),
        },
        {
            title: 'Jatuh Tempo',
            value: `Rp ${summary.overdue_total.toLocaleString('id-ID')}`,
            badge: `${summary.overdue_count} TRANSAKSI`,
            accentColor: 'rose',
            icon: <Clock className="size-4" />,
            onClick: () => applyFilters('unpaid', dateFrom, dateTo),
        },
    ];

    const applyFilters = (
        statusValue: string,
        from: string,
        to: string,
        extra: KledoFilterValues = filterValues,
    ) => {
        const cleanExtra = Object.fromEntries(
            Object.entries(extra).filter(
                ([, v]) => v !== undefined && v !== '',
            ),
        );
        router.get(
            '/expenses',
            {
                ...(statusValue !== 'all' ? { status: statusValue } : {}),
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
                ...cleanExtra,
            },
            { preserveState: true },
        );
    };

    const columns: ColumnDef<ExpenseRow>[] = [
        {
            accessorKey: 'transaction_date',
            meta: { label: 'Tanggal' },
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
            accessorKey: 'number',
            meta: { label: 'Nomor' },
            header: ({ column }) => (
                <SortableHeader
                    label="Nomor"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <Link
                    href={`/expenses/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.number}
                </Link>
            ),
        },
        {
            accessorKey: 'reference',
            meta: { label: 'Referensi' },
            header: 'Referensi',
            cell: ({ row }) => row.original.reference ?? '-',
        },
        {
            accessorKey: 'contact_name',
            meta: { label: 'Penerima' },
            header: 'Penerima',
        },
        {
            accessorKey: 'paid_from',
            meta: { label: 'Dibayar Dari' },
            header: 'Dibayar Dari',
        },
        {
            accessorKey: 'status',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge
                    variant={
                        row.original.status === 'paid' ? 'default' : 'secondary'
                    }
                >
                    {row.original.status === 'paid'
                        ? 'Lunas'
                        : row.original.status === 'partial'
                          ? 'Dibayar Sebagian'
                          : 'Belum Dibayar'}
                </Badge>
            ),
        },
        {
            accessorKey: 'remaining_amount',
            meta: { label: 'Sisa Tagihan' },
            header: () => <div className="text-right">Sisa Tagihan</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.remaining_amount.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'total',
            meta: { label: 'Total' },
            header: () => <div className="text-right">Total</div>,
            cell: ({ row }) => (
                <div className="text-right font-semibold tabular-nums">
                    Rp {row.original.total.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    return (
        <KledoLayout breadcrumbs={[{ title: 'Biaya', href: '/expenses' }]}>
            <Head title="Biaya" />
            <KledoDataTable
                title="Biaya"
                summaryCards={summaryCards}
                columns={columns}
                data={expenses}
                initialColumnVisibility={{ paid_from: false }}
                statusTabs={statusTabs}
                extraStatusTabs={extraStatusTabs}
                activeStatus={activeStatus}
                onStatusChange={(status) =>
                    applyFilters(status, dateFrom, dateTo)
                }
                dateRange={{ from: dateFrom, to: dateTo }}
                onDateRangeChange={(range) => {
                    const nextFrom = range.from ?? '';
                    const nextTo = range.to ?? '';
                    setDateFrom(nextFrom);
                    setDateTo(nextTo);
                    applyFilters(activeStatus, nextFrom, nextTo);
                }}
                filterContent={
                    <KledoFilterPanel
                        values={filterValues}
                        onChange={setFilterValues}
                        options={filterOptions}
                        contactLabel="Penerima"
                        onApply={() =>
                            applyFilters(
                                activeStatus,
                                dateFrom,
                                dateTo,
                                filterValues,
                            )
                        }
                        onReset={() => {
                            setDateFrom('');
                            setDateTo('');
                            setFilterValues({});
                            applyFilters(activeStatus, '', '', {});
                        }}
                    />
                }
                reportHref="/reports"
                guideItems={[
                    { label: 'Cara Mencatat Biaya' },
                    { label: 'Biaya Bayar Nanti' },
                ]}
                importMenuItems={[
                    {
                        label: 'Ekspor CSV',
                        onClick: () => {
                            window.location.href = '/expenses/export';
                        },
                    },
                ]}
                onExport={() => {
                    window.location.href = '/expenses/export';
                }}
                onPrint={() => window.print()}
                getRowLabel={(row) => row.number}
                onRowEdit={(row) =>
                    setEditingExpense({
                        id: row.id,
                        number: row.number,
                        date: row.transaction_date_raw ?? '',
                        reference: row.reference ?? '',
                        status: row.status,
                        message: row.message ?? '',
                    })
                }
                onRowDelete={(row) =>
                    router.delete(`/expenses/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/expenses/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/expenses/create')}
            />

            <DocumentEditDialog
                open={editingExpense !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingExpense(null);
                    }
                }}
                title="Ubah Biaya"
                initialData={editingExpense}
                updateUrl={
                    editingExpense ? `/expenses/${editingExpense.id}` : ''
                }
                statusOptions={EXPENSE_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Biaya"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/expenses/bulk-update"
                statusOptions={EXPENSE_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
