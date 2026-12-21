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

interface OrderRow {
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
    down_payment_amount: number;
    total: number;
}

const SALES_ORDER_STATUS_OPTIONS = [
    { value: 'open', label: 'Open' },
    { value: 'partial_delivered', label: 'Dikirim Sebagian' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

interface Props {
    orders: OrderRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
}

export default function SalesOrdersIndex({
    orders,
    activeStatus,
    filters,
    filterOptions,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [filterValues, setFilterValues] =
        useState<KledoFilterValues>(filters);
    const [editingOrder, setEditingOrder] = useState<DocumentEditState | null>(
        null,
    );
    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'open', label: 'Open' },
        { value: 'partial_delivered', label: 'Dikirim Sebagian' },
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
            '/sales/orders',
            {
                ...(statusValue !== 'all' ? { status: statusValue } : {}),
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
                ...cleanExtra,
            },
            { preserveState: true },
        );
    };

    const columns: ColumnDef<OrderRow>[] = [
        {
            accessorKey: 'number',
            meta: { label: 'Nomor' },
            header: 'Nomor',
            cell: ({ row }) => (
                <Link
                    href={`/sales/orders/${row.original.id}`}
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
            accessorKey: 'down_payment_amount',
            meta: { label: 'DP' },
            header: () => <div className="text-right">DP</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp{' '}
                    {row.original.down_payment_amount.toLocaleString('id-ID')}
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
        <KledoLayout
            breadcrumbs={[
                { title: 'Penjualan', href: '/sales/overview' },
                { title: 'Pemesanan', href: '/sales/orders' },
            ]}
        >
            <Head title="Pemesanan Penjualan" />
            <KledoDataTable
                title="Pemesanan"
                columns={columns}
                data={orders}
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
                reportHref="/sales/overview"
                guideItems={[{ label: 'Panduan Pemesanan', href: '/faqs' }]}
                onPrint={() => window.print()}
                getRowLabel={(row) => row.number}
                onRowEdit={(row) =>
                    setEditingOrder({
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
                    router.delete(`/sales/orders/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/sales/orders/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/sales/orders/create')}
            />

            <DocumentEditDialog
                open={editingOrder !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingOrder(null);
                    }
                }}
                title="Ubah Pemesanan Penjualan"
                initialData={editingOrder}
                updateUrl={
                    editingOrder ? `/sales/orders/${editingOrder.id}` : ''
                }
                secondDateField="due_date"
                secondDateLabel="Tgl. Jatuh Tempo"
                statusOptions={SALES_ORDER_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Pemesanan"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/sales/orders/bulk-update"
                statusOptions={SALES_ORDER_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
