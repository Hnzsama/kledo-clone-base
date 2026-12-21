import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Banknote, CheckCircle2, CreditCard, Wallet } from 'lucide-react';
import { useState } from 'react';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PayrollLayout from '@/layouts/payroll-layout';
import { formatRupiah } from '@/lib/format';
import {
    KasbonFormDialog,
    ReimburseFormDialog,
} from './components/finance-dialogs';
import {
    type FinanceOptionItem,
    KASBON_STATUS_LABELS,
    type KasbonRow,
    REIMBURSE_STATUS_LABELS,
    type ReimburseRow,
} from './types';

interface Props {
    companyName: string;
    cashAdvances: KasbonRow[];
    reimbursements: ReimburseRow[];
    employees: FinanceOptionItem[];
    bankAccounts: FinanceOptionItem[];
    expenseAccounts: FinanceOptionItem[];
}

export default function PayrollFinance({
    companyName,
    cashAdvances,
    reimbursements,
    employees,
    bankAccounts,
    expenseAccounts,
}: Props) {
    const [tab, setTab] = useState<'kasbon' | 'reimburse'>('kasbon');
    const [kasbonOpen, setKasbonOpen] = useState(false);
    const [editingKasbon, setEditingKasbon] = useState<KasbonRow | null>(null);
    const [reimburseOpen, setReimburseOpen] = useState(false);
    const [editingReimburse, setEditingReimburse] =
        useState<ReimburseRow | null>(null);

    const totalKasbonOutstanding = cashAdvances
        .filter((k) => k.status === 'disbursed')
        .reduce((acc, k) => acc + k.remaining_amount, 0);

    const totalReimbursePending = reimbursements
        .filter((r) => r.status === 'waiting' || r.status === 'approved')
        .reduce((acc, r) => acc + r.amount, 0);

    const kasbonColumns: ColumnDef<KasbonRow>[] = [
        {
            accessorKey: 'number',
            header: ({ column }) => (
                <SortableHeader
                    label="Nomor"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
        },
        { accessorKey: 'request_date', header: 'Tanggal' },
        { accessorKey: 'employee_name', header: 'Karyawan' },
        {
            accessorKey: 'amount',
            header: 'Nilai Kasbon',
            cell: ({ row }) => (
                <span className="font-medium tabular-nums">
                    {formatRupiah(row.original.amount)}
                </span>
            ),
        },
        {
            accessorKey: 'remaining_amount',
            header: 'Sisa Cicilan',
            cell: ({ row }) => (
                <span className="font-semibold text-primary tabular-nums">
                    {formatRupiah(row.original.remaining_amount)}
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <div className="flex items-center gap-1.5">
                    <Badge variant="outline">
                        {KASBON_STATUS_LABELS[row.original.status] ??
                            row.original.status}
                    </Badge>
                    {row.original.posted_to_accounting && (
                        <CheckCircle2
                            className="size-3.5 text-emerald-600"
                            aria-label="Terposting ke Kledo"
                        />
                    )}
                </div>
            ),
        },
    ];

    const reimburseColumns: ColumnDef<ReimburseRow>[] = [
        {
            accessorKey: 'number',
            header: ({ column }) => (
                <SortableHeader
                    label="Nomor"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
        },
        { accessorKey: 'request_date', header: 'Tanggal' },
        { accessorKey: 'employee_name', header: 'Karyawan' },
        { accessorKey: 'category', header: 'Kategori' },
        {
            accessorKey: 'amount',
            header: 'Jumlah',
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {formatRupiah(row.original.amount)}
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <div className="flex items-center gap-1.5">
                    <Badge variant="outline">
                        {REIMBURSE_STATUS_LABELS[row.original.status] ??
                            row.original.status}
                    </Badge>
                    {row.original.posted_to_accounting && (
                        <CheckCircle2
                            className="size-3.5 text-emerald-600"
                            aria-label="Terposting ke Kledo"
                        />
                    )}
                </div>
            ),
        },
    ];

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Kasbon & Reimburse', href: '/payroll/finance' },
            ]}
        >
            <Head title="HR & Payroll - Kasbon & Reimburse" />

            <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Sisa Kasbon Berjalan</span>
                                <CreditCard className="size-4 text-primary" />
                            </div>
                            <p className="mt-1.5 text-lg font-bold text-primary tabular-nums">
                                {formatRupiah(totalKasbonOutstanding)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Reimburse Belum Dibayar</span>
                                <Wallet className="size-4 text-amber-500" />
                            </div>
                            <p className="mt-1.5 text-lg font-bold tabular-nums">
                                {formatRupiah(totalReimbursePending)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Jurnal Otomatis Kledo</span>
                                <Banknote className="size-4 text-emerald-600" />
                            </div>
                            <p className="mt-1.5 text-xs text-muted-foreground">
                                Mencairkan kasbon atau membayar reimburse akan
                                langsung mencatat jurnal ke Kledo.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={(v) => setTab(v as 'kasbon' | 'reimburse')}
                >
                    <TabsList>
                        <TabsTrigger value="kasbon">
                            Kasbon Karyawan ({cashAdvances.length})
                        </TabsTrigger>
                        <TabsTrigger value="reimburse">
                            Reimburse ({reimbursements.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="kasbon" className="mt-4">
                        <KledoDataTable
                            title="Kasbon Karyawan"
                            columns={kasbonColumns}
                            data={cashAdvances}
                            createLabel="Tambah Kasbon"
                            onCreate={() => {
                                setEditingKasbon(null);
                                setKasbonOpen(true);
                            }}
                            onRowEdit={(row) => {
                                setEditingKasbon(row);
                                setKasbonOpen(true);
                            }}
                            onRowDelete={(row) =>
                                router.delete(
                                    `/payroll/finance/kasbon/${row.id}`,
                                )
                            }
                            onBulkDelete={(rows, clear) =>
                                router.post(
                                    '/payroll/finance/kasbon/bulk-delete',
                                    { ids: rows.map((r) => r.id) },
                                    { onSuccess: () => clear() },
                                )
                            }
                            renderRowActions={(row) =>
                                row.status === 'waiting' ||
                                row.status === 'approved' ? (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 px-2 text-xs text-primary"
                                        onClick={() =>
                                            router.post(
                                                `/payroll/finance/kasbon/${row.id}/status`,
                                                { status: 'disbursed' },
                                            )
                                        }
                                    >
                                        Cairkan
                                    </Button>
                                ) : null
                            }
                            getRowLabel={(row) =>
                                `${row.number} - ${row.employee_name}`
                            }
                        />
                    </TabsContent>

                    <TabsContent value="reimburse" className="mt-4">
                        <KledoDataTable
                            title="Reimburse Karyawan"
                            columns={reimburseColumns}
                            data={reimbursements}
                            createLabel="Tambah Reimburse"
                            onCreate={() => {
                                setEditingReimburse(null);
                                setReimburseOpen(true);
                            }}
                            onRowEdit={(row) => {
                                setEditingReimburse(row);
                                setReimburseOpen(true);
                            }}
                            onRowDelete={(row) =>
                                router.delete(
                                    `/payroll/finance/reimburse/${row.id}`,
                                )
                            }
                            onBulkDelete={(rows, clear) =>
                                router.post(
                                    '/payroll/finance/reimburse/bulk-delete',
                                    { ids: rows.map((r) => r.id) },
                                    { onSuccess: () => clear() },
                                )
                            }
                            renderRowActions={(row) =>
                                row.status === 'waiting' ||
                                row.status === 'approved' ? (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 px-2 text-xs text-emerald-600"
                                        onClick={() =>
                                            router.post(
                                                `/payroll/finance/reimburse/${row.id}/status`,
                                                { status: 'paid' },
                                            )
                                        }
                                    >
                                        Bayar
                                    </Button>
                                ) : null
                            }
                            getRowLabel={(row) =>
                                `${row.number} - ${row.employee_name}`
                            }
                        />
                    </TabsContent>
                </Tabs>
            </div>

            <KasbonFormDialog
                key={editingKasbon?.id ?? (kasbonOpen ? 'create' : 'closed')}
                open={kasbonOpen}
                onOpenChange={setKasbonOpen}
                editing={editingKasbon}
                employees={employees}
                bankAccounts={bankAccounts}
            />

            <ReimburseFormDialog
                key={
                    editingReimburse?.id ??
                    (reimburseOpen ? 'create' : 'closed')
                }
                open={reimburseOpen}
                onOpenChange={setReimburseOpen}
                editing={editingReimburse}
                employees={employees}
                bankAccounts={bankAccounts}
                expenseAccounts={expenseAccounts}
            />
        </PayrollLayout>
    );
}
