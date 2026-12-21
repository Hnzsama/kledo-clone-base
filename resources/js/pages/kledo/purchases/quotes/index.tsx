import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import {
    BulkStatusEditDialog,
    DocumentEditDialog,
    type DocumentEditState,
} from '@/components/data-table/kledo-crud-dialogs';
import { KledoDataTable } from '@/components/data-table/kledo-data-table';
import {
    KledoFilterPanel,
    type KledoFilterOptions,
    type KledoFilterValues,
} from '@/components/data-table/kledo-filter-panel';
import { Badge } from '@/components/ui/badge';
import KledoLayout from '@/layouts/kledo-layout';

interface QuoteRow {
    id: number;
    number: string;
    contact_name: string;
    reference: string | null;
    transaction_date: string;
    transaction_date_raw: string;
    due_date: string;
    due_date_raw: string;
    message: string | null;
    status: string;
    total: number;
}

const PURCHASE_QUOTE_STATUS_OPTIONS = [
    { value: 'open', label: 'Open' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak Vendor' },
    { value: 'completed', label: 'Selesai' },
];

interface Props {
    quotes: QuoteRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
}

export default function PurchaseQuotesIndex({
    quotes,
    activeStatus,
    filters,
    filterOptions,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [filterValues, setFilterValues] =
        useState<KledoFilterValues>(filters);
    const [editingQuote, setEditingQuote] = useState<DocumentEditState | null>(
        null,
    );
    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'open', label: 'Open' },
        { value: 'completed', label: 'Selesai' },
        { value: 'rejected', label: 'Ditolak Vendor' },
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
            '/purchases/quotes',
            {
                ...(statusValue !== 'all' ? { status: statusValue } : {}),
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
                ...cleanExtra,
            },
            { preserveState: true },
        );
    };

    const columns: ColumnDef<QuoteRow>[] = [
        {
            accessorKey: 'number',
            meta: { label: 'Nomor' },
            header: 'Nomor',
            cell: ({ row }) => (
                <Link
                    href={`/purchases/quotes/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.number}
                </Link>
            ),
        },
        {
            accessorKey: 'contact_name',
            meta: { label: 'Vendor' },
            header: 'Vendor',
        },
        {
            accessorKey: 'reference',
            meta: { label: 'Referensi' },
            header: 'Referensi',
            cell: ({ row }) => row.original.reference ?? '-',
        },
        {
            accessorKey: 'due_date',
            meta: { label: 'Tgl. Jatuh Tempo' },
            header: 'Tgl. Jatuh Tempo',
        },
        {
            accessorKey: 'status',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.status}</Badge>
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
        <KledoLayout
            breadcrumbs={[
                { title: 'Pembelian', href: '/purchases/overview' },
                { title: 'Penawaran Pembelian', href: '/purchases/quotes' },
            ]}
        >
            <Head title="Penawaran Pembelian" />
            <KledoDataTable
                title="Penawaran Pembelian"
                columns={columns}
                data={quotes}
                statusTabs={statusTabs}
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
                        contactLabel="Vendor"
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
                onPrint={() => window.print()}
                getRowLabel={(row) => row.number}
                onRowEdit={(row) =>
                    setEditingQuote({
                        id: row.id,
                        number: row.number,
                        date: row.transaction_date_raw ?? '',
                        secondDate: row.due_date_raw ?? '',
                        reference: row.reference ?? '',
                        status: row.status,
                        message: row.message ?? '',
                    })
                }
                onRowDelete={(row) =>
                    router.delete(`/purchases/quotes/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/purchases/quotes/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/purchases/quotes/create')}
            />

            <DocumentEditDialog
                open={editingQuote !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingQuote(null);
                    }
                }}
                title="Ubah Penawaran Pembelian"
                initialData={editingQuote}
                updateUrl={
                    editingQuote ? `/purchases/quotes/${editingQuote.id}` : ''
                }
                secondDateField="due_date"
                secondDateLabel="Tgl. Jatuh Tempo"
                statusOptions={PURCHASE_QUOTE_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Penawaran Pembelian"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/purchases/quotes/bulk-update"
                statusOptions={PURCHASE_QUOTE_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
