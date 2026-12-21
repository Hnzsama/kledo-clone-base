import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ColumnDef, VisibilityState } from '@tanstack/react-table';
import { CreditCard, FileDown, Printer } from 'lucide-react';
import { useState } from 'react';
import {
    BulkStatusEditDialog,
    DocumentEditDialog,
    type DocumentEditState,
} from '@/components/data-table/kledo-crud-dialogs';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import {
    KledoFilterPanel,
    type KledoFilterOptions,
    type KledoFilterValues,
} from '@/components/data-table/kledo-filter-panel';
import {
    PrintDialog,
    type PrintDocumentData,
} from '@/components/print/print-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import KledoLayout from '@/layouts/kledo-layout';

interface InvoiceRow {
    id: number;
    no_urut: number;
    number: string;
    attachment_count: number;
    contact_name: string;
    reference: string | null;
    po_number: string;
    warehouse_name: string;
    npwp: string;
    sales_person_name: string;
    total_qty: number;
    transaction_date: string;
    transaction_date_raw: string;
    due_date: string;
    due_date_raw: string;
    shipping_date: string;
    payment_date: string;
    term_name: string;
    message: string | null;
    status: string;
    status_label: string;
    remaining_amount: number;
    subtotal_before_tax: number;
    tax_total: number;
    subtotal: number;
    total: number;
    tracking_number: string;
    payment_accounts: string;
    item_descriptions: string;
    created_at: string;
    company_name: string;
    items: Array<{
        name: string;
        qty: number;
        unit: string;
        price: number;
        total: number;
    }>;
}

interface Props {
    invoices: InvoiceRow[];
    activeStatus: string;
    filters: KledoFilterValues & { date_from?: string; date_to?: string };
    filterOptions: KledoFilterOptions;
    bankAccounts: Array<{ id: number; code: string; name_id: string }>;
}

const initialColumnVisibility: VisibilityState = {
    no_urut: false,
    attachment_count: false,
    po_number: false,
    warehouse_name: false,
    npwp: false,
    sales_person_name: false,
    total_qty: false,
    transaction_date: false,
    shipping_date: false,
    payment_date: false,
    term_name: false,
    subtotal_before_tax: false,
    tax_total: false,
    item_descriptions: false,
    payment_accounts: false,
    tracking_number: false,
    created_at: false,
};

const SALES_INVOICE_STATUS_OPTIONS = [
    { value: 'unpaid', label: 'Belum Dibayar' },
    { value: 'partial', label: 'Dibayar Sebagian' },
    { value: 'paid', label: 'Lunas' },
    { value: 'uncollectible', label: 'Tak Tertagih' },
    { value: 'partial_uncollectible', label: 'Tak Tertagih Sebagian' },
];

export default function SalesInvoicesIndex({
    invoices,
    activeStatus,
    filters,
    filterOptions,
    bankAccounts,
}: Props) {
    const [printDoc, setPrintDoc] = useState<PrintDocumentData | null>(null);
    const [payTarget, setPayTarget] = useState<InvoiceRow | null>(null);
    const [editingInvoice, setEditingInvoice] =
        useState<DocumentEditState | null>(null);
    const [bulkState, setBulkState] = useState<{
        ids: number[];
        clear: () => void;
    } | null>(null);
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');
    const [activeView, setActiveView] = useState('tagihan');
    const [filterValues, setFilterValues] =
        useState<KledoFilterValues>(filters);

    const payForm = useForm({
        account_id: bankAccounts[0] ? String(bankAccounts[0].id) : '',
        payment_date: new Date().toISOString().slice(0, 10),
        amount: 0,
        reference: '',
    });

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'unpaid', label: 'Belum Dibayar' },
        { value: 'partial', label: 'Dibayar Sebagian' },
        { value: 'paid', label: 'Lunas' },
        { value: 'uncollectible', label: 'Tak Tertagih' },
        { value: 'partial_uncollectible', label: 'Tak Tertagih Sebagian' },
    ];

    const extraStatusTabs = [
        { value: 'overdue', label: 'Jatuh Tempo' },
        { value: 'draft', label: 'Draft' },
    ];

    const viewOptions = [
        { value: 'tagihan', label: 'Tagihan' },
        { value: 'tagihan_gabungan', label: 'Tagihan Gabungan' },
        { value: 'proforma', label: 'Proforma' },
        { value: 'rekap_tagihan', label: 'Rekap Tagihan' },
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
            '/sales/invoices',
            {
                ...(statusValue !== 'all' ? { status: statusValue } : {}),
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
                ...cleanExtra,
            },
            { preserveState: true },
        );
    };

    const columns: ColumnDef<InvoiceRow>[] = [
        {
            accessorKey: 'no_urut',
            meta: { label: 'No Urut' },
            header: 'No Urut',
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
                    href={`/sales/invoices/${row.original.id}`}
                    className="font-medium text-primary hover:underline"
                >
                    {row.original.number}
                </Link>
            ),
        },
        {
            accessorKey: 'attachment_count',
            meta: { label: 'Attachment' },
            header: 'Attachment',
            cell: ({ row }) => `${row.original.attachment_count} file`,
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
            accessorKey: 'po_number',
            meta: { label: 'Nomor PO' },
            header: 'Nomor PO',
        },
        {
            accessorKey: 'warehouse_name',
            meta: { label: 'Nama Gudang' },
            header: 'Nama Gudang',
        },
        {
            accessorKey: 'npwp',
            meta: { label: 'NPWP' },
            header: 'NPWP',
        },
        {
            accessorKey: 'sales_person_name',
            meta: { label: 'Sales Person' },
            header: 'Sales Person',
        },
        {
            accessorKey: 'total_qty',
            meta: { label: 'Kuantitas' },
            header: 'Kuantitas',
        },
        {
            accessorKey: 'transaction_date',
            meta: { label: 'Tanggal Transaksi' },
            header: 'Tanggal Transaksi',
        },
        {
            accessorKey: 'due_date',
            meta: { label: 'Tgl. Jatuh Tempo' },
            header: 'Tgl. Jatuh Tempo',
        },
        {
            accessorKey: 'shipping_date',
            meta: { label: 'Tanggal Pengiriman' },
            header: 'Tanggal Pengiriman',
        },
        {
            accessorKey: 'payment_date',
            meta: { label: 'Tanggal Pembayaran' },
            header: 'Tanggal Pembayaran',
        },
        {
            accessorKey: 'term_name',
            meta: { label: 'Termin' },
            header: 'Termin',
        },
        {
            accessorKey: 'status_label',
            meta: { label: 'Status' },
            header: 'Status',
            cell: ({ row }) => (
                <Badge
                    variant={
                        row.original.status === 'paid' ? 'default' : 'secondary'
                    }
                >
                    {row.original.status_label}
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
            accessorKey: 'subtotal_before_tax',
            meta: { label: 'Total Sebelum Pajak' },
            header: () => <div className="text-right">Total Sebelum Pajak</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp{' '}
                    {row.original.subtotal_before_tax.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'tax_total',
            meta: { label: 'Pajak' },
            header: () => <div className="text-right">Pajak</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.tax_total.toLocaleString('id-ID')}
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
        {
            accessorKey: 'item_descriptions',
            meta: { label: 'Deskripsi Item' },
            header: 'Deskripsi Item',
        },
        {
            accessorKey: 'payment_accounts',
            meta: { label: 'Pembayaran Kas & Bank' },
            header: 'Pembayaran Kas & Bank',
        },
        {
            accessorKey: 'tracking_number',
            meta: { label: 'Nomor Resi' },
            header: 'Nomor Resi',
        },
        {
            accessorKey: 'created_at',
            meta: { label: 'Tanggal Pembuatan' },
            header: 'Tanggal Pembuatan',
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Penjualan', href: '/sales/overview' },
                { title: 'Tagihan', href: '/sales/invoices' },
            ]}
        >
            <Head title="Tagihan Penjualan" />

            <div className="space-y-4">
                <KledoDataTable
                    title="Tagihan"
                    columns={columns}
                    data={invoices}
                    initialColumnVisibility={initialColumnVisibility}
                    statusTabs={statusTabs}
                    extraStatusTabs={extraStatusTabs}
                    activeStatus={activeStatus}
                    onStatusChange={(status) =>
                        applyFilters(status, dateFrom, dateTo)
                    }
                    viewOptions={viewOptions}
                    activeView={activeView}
                    onViewChange={setActiveView}
                    dateRange={{ from: dateFrom, to: dateTo }}
                    onDateRangeChange={(range) => {
                        const nextFrom = range.from ?? '';
                        const nextTo = range.to ?? '';
                        setDateFrom(nextFrom);
                        setDateTo(nextTo);
                        applyFilters(activeStatus, nextFrom, nextTo);
                    }}
                    reportHref="/sales/overview"
                    guideItems={[
                        { label: 'Cara Membuat Tagihan', href: '/faqs' },
                        { label: 'Alur Pelunasan Piutang', href: '/faqs' },
                    ]}
                    createLabel="Tambah"
                    onCreate={() => router.visit('/sales/invoices/create')}
                    createMenuItems={[
                        {
                            label: 'Tambah Tagihan Baru',
                            onClick: () =>
                                router.visit('/sales/invoices/create'),
                        },
                        {
                            label: 'Tambah Pemesanan',
                            onClick: () => router.visit('/sales/orders/create'),
                        },
                        {
                            label: 'Tambah Penawaran',
                            onClick: () => router.visit('/sales/quotes/create'),
                        },
                    ]}
                    importMenuItems={[
                        { label: 'Import Tagihan Baru' },
                        { label: 'Import Status Tagihan' },
                        {
                            label: 'Ekspor CSV',
                            onClick: () => {
                                window.location.href = '/sales/invoices/export';
                            },
                        },
                    ]}
                    onExport={() => {
                        window.location.href = '/sales/invoices/export';
                    }}
                    onPrint={() => window.print()}
                    getRowLabel={(row) => row.number}
                    renderRowActions={(row) => (
                        <>
                            {row.remaining_amount > 0 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                    title="Terima Pembayaran"
                                    onClick={() => {
                                        setPayTarget(row);
                                        payForm.setData(
                                            'amount',
                                            row.remaining_amount,
                                        );
                                    }}
                                >
                                    <CreditCard className="size-3.5" />
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                title="Pratinjau / Struk"
                                onClick={() =>
                                    setPrintDoc({
                                        title: 'FAKTUR PENJUALAN',
                                        number: row.number,
                                        date: row.transaction_date,
                                        dueDate: row.due_date,
                                        companyName: row.company_name,
                                        contactName: row.contact_name,
                                        items: row.items,
                                        subtotal: row.subtotal,
                                        total: row.total,
                                        remaining: row.remaining_amount,
                                    })
                                }
                            >
                                <Printer className="size-3.5" />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                title="Download PDF"
                                asChild
                            >
                                <a
                                    href={`/sales/invoices/${row.id}/pdf`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <FileDown className="size-3.5" />
                                </a>
                            </Button>
                        </>
                    )}
                    onRowEdit={(row) =>
                        setEditingInvoice({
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
                        router.delete(`/sales/invoices/${row.id}`, {
                            preserveScroll: true,
                        })
                    }
                    onBulkEdit={(selectedRows, clear) =>
                        setBulkState({
                            ids: selectedRows.map((r) => r.id),
                            clear,
                        })
                    }
                    onBulkDelete={(selectedRows, clear) =>
                        router.post(
                            '/sales/invoices/bulk-delete',
                            { ids: selectedRows.map((r) => r.id) },
                            { preserveScroll: true, onSuccess: clear },
                        )
                    }
                    searchPlaceholder="Cari"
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
                />
            </div>

            <PrintDialog
                open={printDoc !== null}
                onOpenChange={(open) => !open && setPrintDoc(null)}
                document={printDoc}
            />

            <Dialog
                open={payTarget !== null}
                onOpenChange={(open) => !open && setPayTarget(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Terima Pembayaran — {payTarget?.number}
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!payTarget) {
                                return;
                            }
                            payForm.post(
                                `/sales/invoices/${payTarget.id}/pay`,
                                {
                                    onSuccess: () => setPayTarget(null),
                                },
                            );
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Masuk ke Akun Kas/Bank</Label>
                            <Select
                                value={payForm.data.account_id}
                                onValueChange={(v) =>
                                    payForm.setData('account_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {bankAccounts.map((b) => (
                                        <SelectItem
                                            key={b.id}
                                            value={String(b.id)}
                                        >
                                            {b.code} - {b.name_id}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Tanggal Bayar</Label>
                                <Input
                                    type="date"
                                    value={payForm.data.payment_date}
                                    onChange={(e) =>
                                        payForm.setData(
                                            'payment_date',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Jumlah (Rp)</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={payForm.data.amount}
                                    onChange={(e) =>
                                        payForm.setData(
                                            'amount',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPayTarget(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={payForm.processing}>
                                Simpan Pembayaran
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <DocumentEditDialog
                open={editingInvoice !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingInvoice(null);
                    }
                }}
                title="Ubah Tagihan Penjualan"
                initialData={editingInvoice}
                updateUrl={
                    editingInvoice ? `/sales/invoices/${editingInvoice.id}` : ''
                }
                secondDateField="due_date"
                secondDateLabel="Tgl. Jatuh Tempo"
                statusOptions={SALES_INVOICE_STATUS_OPTIONS}
            />

            <BulkStatusEditDialog
                open={bulkState !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setBulkState(null);
                    }
                }}
                title="Ubah Status Massal Tagihan"
                selectedIds={bulkState?.ids ?? []}
                postUrl="/sales/invoices/bulk-update"
                statusOptions={SALES_INVOICE_STATUS_OPTIONS}
                onSuccess={() => {
                    bulkState?.clear();
                    setBulkState(null);
                }}
            />
        </KledoLayout>
    );
}
