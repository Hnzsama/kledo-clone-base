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

interface DeliveryRow {
    id: number;
    number: string;
    contact_name: string;
    reference: string | null;
    delivery_date: string;
    delivery_date_raw: string;
    message: string | null;
    status: string;
}

const DELIVERY_STATUS_OPTIONS = [
    { value: 'open', label: 'Open' },
    { value: 'shipped', label: 'Terkirim' },
    { value: 'completed', label: 'Selesai' },
];

interface Props {
    deliveries: DeliveryRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
}

export default function PurchaseDeliveriesIndex({
    deliveries,
    activeStatus,
    filters,
    filterOptions,
}: Props) {
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [filterValues, setFilterValues] =
        useState<KledoFilterValues>(filters);
    const [editingDelivery, setEditingDelivery] =
        useState<DocumentEditState | null>(null);
    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'open', label: 'Open' },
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
            '/purchases/deliveries',
            {
                ...(statusValue !== 'all' ? { status: statusValue } : {}),
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
                ...cleanExtra,
            },
            { preserveState: true },
        );
    };

    const columns: ColumnDef<DeliveryRow>[] = [
        {
            accessorKey: 'number',
            meta: { label: 'Nomor' },
            header: 'Nomor',
            cell: ({ row }) => (
                <Link
                    href={`/purchases/deliveries/${row.original.id}`}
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
            accessorKey: 'delivery_date',
            meta: { label: 'Tanggal Terima' },
            header: 'Tanggal Terima',
        },
        {
            accessorKey: 'status',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.status}</Badge>
            ),
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Pembelian', href: '/purchases/overview' },
                {
                    title: 'Pengiriman Pembelian',
                    href: '/purchases/deliveries',
                },
            ]}
        >
            <Head title="Pengiriman Pembelian" />
            <KledoDataTable
                title="Pengiriman Pembelian"
                columns={columns}
                data={deliveries}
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
                    setEditingDelivery({
                        id: row.id,
                        number: row.number,
                        date: row.delivery_date_raw ?? '',
                        reference: row.reference ?? '',
                        status: row.status,
                        message: row.message ?? '',
                    })
                }
                onRowDelete={(row) =>
                    router.delete(`/purchases/deliveries/${row.id}`, {
                        preserveScroll: true,
                    })
                }
                onBulkEdit={(selectedRows, clear) =>
                    setBulkState({ ids: selectedRows.map((r) => r.id), clear })
                }
                onBulkDelete={(selectedRows, clear) =>
                    router.post(
                        '/purchases/deliveries/bulk-delete',
                        { ids: selectedRows.map((r) => r.id) },
                        { preserveScroll: true, onSuccess: clear },
                    )
                }
                searchPlaceholder="Cari"
            />

            <DocumentEditDialog
                open={editingDelivery !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingDelivery(null);
                    }
                }}
                title="Ubah Pengiriman Pembelian"
                initialData={editingDelivery}
                updateUrl={
                    editingDelivery
                        ? `/purchases/deliveries/${editingDelivery.id}`
                        : ''
                }
                dateField="delivery_date"
                dateLabel="Tanggal Terima"
                statusOptions={DELIVERY_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Pengiriman Pembelian"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/purchases/deliveries/bulk-update"
                statusOptions={DELIVERY_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
