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

const PURCHASE_ORDER_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending_approval', label: 'Menunggu Persetujuan' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'partial_delivered', label: 'Dikirim Sebagian' },
    { value: 'completed', label: 'Selesai' },
];

interface Props {
    orders: OrderRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
}

export default function PurchaseOrdersIndex({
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
        { value: 'draft', label: 'Draft' },
        { value: 'pending_approval', label: 'Menunggu Persetujuan' },
        { value: 'approved', label: 'Disetujui' },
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
            '/purchases/orders',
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
                    href={`/purchases/orders/${row.original.id}`}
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
                { title: 'Pesanan Pembelian', href: '/purchases/orders' },
            ]}
        >
            <Head title="Pesanan Pembelian" />
            <KledoDataTable
                title="Pesanan Pembelian"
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
                reportHref="/purchases/overview"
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
                    router.delete(`/purchases/orders/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/purchases/orders/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
                createLabel="Tambah"
                onCreate={() => router.visit('/purchases/orders/create')}
            />

            <DocumentEditDialog
                open={editingOrder !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingOrder(null);
                    }
                }}
                title="Ubah Pesanan Pembelian"
                initialData={editingOrder}
                updateUrl={
                    editingOrder ? `/purchases/orders/${editingOrder.id}` : ''
                }
                secondDateField="due_date"
                secondDateLabel="Tgl. Jatuh Tempo"
                statusOptions={PURCHASE_ORDER_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Pesanan Pembelian"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/purchases/orders/bulk-update"
                statusOptions={PURCHASE_ORDER_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
