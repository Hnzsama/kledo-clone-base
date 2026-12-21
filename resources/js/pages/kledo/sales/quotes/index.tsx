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
    expiry_date: string;
    expiry_date_raw: string;
    message: string | null;
    status: string;
    total: number;
}

const SALES_QUOTE_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Terkirim' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
    { value: 'partial_ordered', label: 'Dipesan Sebagian' },
    { value: 'completed', label: 'Selesai' },
];

interface Props {
    quotes: QuoteRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
}

export default function SalesQuotesIndex({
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
        { value: 'draft', label: 'Draft' },
        { value: 'sent', label: 'Terkirim' },
        { value: 'approved', label: 'Disetujui' },
        { value: 'rejected', label: 'Ditolak' },
        { value: 'completed', label: 'Selesai' },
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
            '/sales/quotes',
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
                    href={`/sales/quotes/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.number}
                </Link>
            ),
        },
        {
            accessorKey: 'contact_name',
            meta: { label: 'Pelanggan' },
            header: 'Pelanggan',
        },
        {
            accessorKey: 'reference',
            meta: { label: 'Referensi' },
            header: 'Referensi',
            cell: ({ row }) => row.original.reference ?? '-',
        },
        {
            accessorKey: 'expiry_date',
            meta: { label: 'Kadaluarsa' },
            header: 'Kadaluarsa',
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
                { title: 'Penjualan', href: '/sales/overview' },
                { title: 'Penawaran', href: '/sales/quotes' },
            ]}
        >
            <Head title="Penawaran Penjualan" />
            <KledoDataTable
                title="Penawaran"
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
                        contactLabel="Pelanggan"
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
                guideItems={[{ label: 'Panduan Penawaran', href: '/faqs' }]}
                onPrint={() => window.print()}
                getRowLabel={(row) => row.number}
                onRowEdit={(row) =>
                    setEditingQuote({
                        id: row.id,
                        number: row.number,
                        date: row.transaction_date_raw ?? '',
                        secondDate: row.expiry_date_raw ?? '',
                        reference: row.reference ?? '',
                        status: row.status,
                        message: row.message ?? '',
                    })
                }
                onRowDelete={(row) =>
                    router.delete(`/sales/quotes/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/sales/quotes/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/sales/quotes/create')}
            />

            <DocumentEditDialog
                open={editingQuote !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingQuote(null);
                    }
                }}
                title="Ubah Penawaran Penjualan"
                initialData={editingQuote}
                updateUrl={
                    editingQuote ? `/sales/quotes/${editingQuote.id}` : ''
                }
                secondDateField="expiry_date"
                secondDateLabel="Tanggal Kadaluarsa"
                statusOptions={SALES_QUOTE_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Penawaran"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/sales/quotes/bulk-update"
                statusOptions={SALES_QUOTE_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
