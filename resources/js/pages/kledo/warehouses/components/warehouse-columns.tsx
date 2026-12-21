import { Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { SortableHeader } from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import type { TransferRow, WarehouseRow } from '../types';

export const warehouseColumns: ColumnDef<WarehouseRow>[] = [
    {
        accessorKey: 'name',
        meta: { label: 'Nama Gudang' },
        header: ({ column }) => (
            <SortableHeader
                label="Nama Gudang"
                onClick={() =>
                    column.toggleSorting(column.getIsSorted() === 'asc')
                }
            />
        ),
        cell: ({ row }) => (
            <Link
                href={`/warehouses/${row.original.id}`}
                className="font-medium text-primary hover:underline"
            >
                {row.original.name}
            </Link>
        ),
    },
    {
        accessorKey: 'code',
        meta: { label: 'Kode' },
        header: 'Kode',
        cell: ({ row }) => (
            <Badge variant="secondary">{row.original.code}</Badge>
        ),
    },
    {
        accessorKey: 'total_qty',
        meta: { label: 'Total Kuantitas' },
        header: () => <div className="text-right">Total Kuantitas</div>,
        cell: ({ row }) => (
            <div className="text-right tabular-nums">
                {row.original.total_qty.toLocaleString('id-ID')}
            </div>
        ),
    },
    {
        accessorKey: 'total_value',
        meta: { label: 'Nilai Produk' },
        header: () => <div className="text-right">Nilai Produk</div>,
        cell: ({ row }) => (
            <div className="text-right font-semibold tabular-nums">
                Rp {row.original.total_value.toLocaleString('id-ID')}
            </div>
        ),
    },
];

export const transferColumns: ColumnDef<TransferRow>[] = [
    {
        accessorKey: 'transfer_date',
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
            <span className="font-medium">{row.original.number}</span>
        ),
    },
    {
        accessorKey: 'reference',
        meta: { label: 'Referensi' },
        header: ({ column }) => (
            <SortableHeader
                label="Referensi"
                onClick={() =>
                    column.toggleSorting(column.getIsSorted() === 'asc')
                }
            />
        ),
        cell: ({ row }) => row.original.reference ?? '-',
    },
    {
        accessorKey: 'from_warehouse',
        meta: { label: 'Dari Gudang' },
        header: 'Dari Gudang',
    },
    {
        accessorKey: 'to_warehouse',
        meta: { label: 'Ke Gudang' },
        header: 'Ke Gudang',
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
