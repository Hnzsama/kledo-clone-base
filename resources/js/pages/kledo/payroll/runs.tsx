import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { BookCheck, CheckCircle2, FileText, Plus, Send } from 'lucide-react';
import { useState } from 'react';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PayrollLayout from '@/layouts/payroll-layout';
import { formatRupiah } from '@/lib/format';
import {
    EditPayrollRunDialog,
    GeneratePayrollDialog,
    PayslipDetailDialog,
} from './components/payroll-run-dialogs';
import type {
    BankOption,
    MonthSlot,
    PayrollRunSummary,
    SlipRow,
} from './types';

interface Props {
    companyName: string;
    selectedYear: number;
    selectedMonth: number;
    months: MonthSlot[];
    selectedRun: PayrollRunSummary | null;
    slips: SlipRow[];
    allRuns: PayrollRunSummary[];
    bankAccounts: BankOption[];
}

export default function PayrollRuns({
    companyName,
    selectedYear,
    selectedMonth,
    months,
    selectedRun,
    slips,
    allRuns,
    bankAccounts,
}: Props) {
    const [generateOpen, setGenerateOpen] = useState(false);
    const [editingRun, setEditingRun] = useState<PayrollRunSummary | null>(
        null,
    );
    const [activeSlip, setActiveSlip] = useState<SlipRow | null>(null);

    const selectPeriod = (month: number) => {
        router.get(
            `/payroll/runs?year=${selectedYear}&month=${month}`,
            {},
            { preserveScroll: true },
        );
    };

    const slipColumns: ColumnDef<SlipRow>[] = [
        {
            accessorKey: 'slip_number',
            header: ({ column }) => (
                <SortableHeader
                    label="No. Slip"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
            cell: ({ row }) => (
                <button
                    type="button"
                    onClick={() => setActiveSlip(row.original)}
                    className="font-mono text-xs font-semibold text-primary hover:underline"
                >
                    {row.original.slip_number}
                </button>
            ),
        },
        {
            accessorKey: 'employee_name',
            header: 'Karyawan',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">{row.original.employee_name}</p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.employee_code} • {row.original.department}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'gross_salary',
            header: 'Gaji Bruto',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {formatRupiah(row.original.gross_salary)}
                </span>
            ),
        },
        {
            accessorKey: 'bpjs_kes_employee',
            header: 'BPJS Karyawan',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {formatRupiah(
                        row.original.bpjs_kes_employee +
                            row.original.bpjs_tk_employee,
                    )}
                </span>
            ),
        },
        {
            accessorKey: 'pph21',
            header: 'PPh 21',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {formatRupiah(row.original.pph21)}
                </span>
            ),
        },
        {
            accessorKey: 'loan_deduction',
            header: 'Pot. Kasbon',
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {formatRupiah(row.original.loan_deduction)}
                </span>
            ),
        },
        {
            accessorKey: 'net_salary',
            header: 'Gaji Bersih (THP)',
            cell: ({ row }) => (
                <span className="font-bold text-primary tabular-nums">
                    {formatRupiah(row.original.net_salary)}
                </span>
            ),
        },
        {
            accessorKey: 'sent_to_ess',
            header: 'ESS',
            cell: ({ row }) =>
                row.original.sent_to_ess ? (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        Terkirim
                    </Badge>
                ) : (
                    <Badge variant="outline">Draft</Badge>
                ),
        },
    ];

    const runColumns: ColumnDef<PayrollRunSummary>[] = [
        { accessorKey: 'number', header: 'No. Payroll' },
        { accessorKey: 'period_label', header: 'Periode' },
        { accessorKey: 'payment_date', header: 'Tgl Bayar' },
        { accessorKey: 'employee_count', header: 'Karyawan' },
        {
            accessorKey: 'total_net',
            header: 'Total THP',
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {formatRupiah(row.original.total_net)}
                </span>
            ),
        },
        {
            accessorKey: 'posted_to_accounting',
            header: 'Akuntansi Kledo',
            cell: ({ row }) =>
                row.original.posted_to_accounting ? (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        Terposting
                    </Badge>
                ) : (
                    <Badge variant="secondary">Belum Posting</Badge>
                ),
        },
    ];

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Penggajian', href: '/payroll/runs' },
            ]}
        >
            <Head title="HR & Payroll - Penggajian" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Payroll &amp; Slip Gaji ({selectedYear})
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Pilih bulan pada linimasa untuk meninjau,
                            meng-generate, mengirim ESS, dan memposting jurnal
                            gaji ke Akuntansi Kledo.
                        </p>
                    </div>
                    <Button
                        type="button"
                        className="gap-1.5"
                        onClick={() => setGenerateOpen(true)}
                    >
                        <Plus className="size-4" />
                        Generate Payroll
                    </Button>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                    {months.map((m) => {
                        const isActive = m.month === selectedMonth;
                        const hasRun = m.run_id !== null;
                        return (
                            <button
                                key={m.month}
                                type="button"
                                onClick={() => selectPeriod(m.month)}
                                className={`rounded-xl border px-2.5 py-2.5 text-left transition ${
                                    isActive
                                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                        : hasRun
                                          ? 'border-emerald-500/40 bg-emerald-500/10 text-foreground hover:border-emerald-500/70'
                                          : 'bg-card hover:bg-muted'
                                }`}
                            >
                                <p className="truncate text-xs font-semibold">
                                    {m.label}
                                </p>
                                <p
                                    className={`mt-1 truncate text-[10px] tabular-nums ${
                                        isActive
                                            ? 'text-primary-foreground/85'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    {hasRun
                                        ? formatRupiah(m.total_net)
                                        : 'Belum'}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {selectedRun ? (
                    <Card>
                        <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <CardTitle className="text-base">
                                        {selectedRun.number} —{' '}
                                        {selectedRun.period_label}
                                    </CardTitle>
                                    {selectedRun.posted_to_accounting ? (
                                        <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2 className="size-3" />
                                            Terposting ke Kledo
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline">
                                            {selectedRun.status}
                                        </Badge>
                                    )}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Tgl Bayar: {selectedRun.payment_date} •
                                    Rekening: {selectedRun.payment_account_name}{' '}
                                    • {selectedRun.employee_count} Karyawan
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="gap-1.5"
                                    onClick={() =>
                                        router.post(
                                            `/payroll/runs/${selectedRun.id}/send-ess`,
                                        )
                                    }
                                >
                                    <Send className="size-3.5" />
                                    Kirim Slip ke ESS
                                </Button>

                                {!selectedRun.posted_to_accounting && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="gap-1.5"
                                        onClick={() =>
                                            router.post(
                                                `/payroll/runs/${selectedRun.id}/post-journal`,
                                            )
                                        }
                                    >
                                        <BookCheck className="size-3.5" />
                                        Posting ke Akuntansi Kledo
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                                <div className="rounded-lg border p-3 text-xs">
                                    <span className="text-muted-foreground">
                                        Total Gaji Bruto
                                    </span>
                                    <p className="mt-1 font-bold tabular-nums">
                                        {formatRupiah(selectedRun.total_gross)}
                                    </p>
                                </div>
                                <div className="rounded-lg border p-3 text-xs">
                                    <span className="text-muted-foreground">
                                        PPh 21
                                    </span>
                                    <p className="mt-1 font-bold tabular-nums">
                                        {formatRupiah(selectedRun.total_pph21)}
                                    </p>
                                </div>
                                <div className="rounded-lg border p-3 text-xs">
                                    <span className="text-muted-foreground">
                                        BPJS (Perusahaan + Karyawan)
                                    </span>
                                    <p className="mt-1 font-bold tabular-nums">
                                        {formatRupiah(
                                            selectedRun.total_bpjs_company +
                                                selectedRun.total_bpjs_employee,
                                        )}
                                    </p>
                                </div>
                                <div className="rounded-lg border p-3 text-xs">
                                    <span className="text-muted-foreground">
                                        Pot. Kasbon / Reimburse
                                    </span>
                                    <p className="mt-1 font-bold tabular-nums">
                                        {formatRupiah(
                                            selectedRun.total_loan_deduction,
                                        )}{' '}
                                        /{' '}
                                        {formatRupiah(
                                            selectedRun.total_reimbursement,
                                        )}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-xs">
                                    <span className="text-muted-foreground">
                                        Total Take Home Pay
                                    </span>
                                    <p className="mt-1 text-base font-bold text-primary tabular-nums">
                                        {formatRupiah(selectedRun.total_net)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                            <FileText className="size-8 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-semibold">
                                    Belum ada payroll untuk bulan ini
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Klik &quot;Generate Payroll&quot; untuk
                                    menghitung gaji pokok, tunjangan, lembur,
                                    BPJS, dan PPh 21 secara otomatis.
                                </p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setGenerateOpen(true)}
                            >
                                Generate Sekarang
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {slips.length > 0 && (
                    <KledoDataTable
                        title="Daftar Slip Gaji Karyawan"
                        columns={slipColumns}
                        data={slips}
                        enableSelection={false}
                        renderRowActions={(row) => (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setActiveSlip(row)}
                            >
                                Slip
                            </Button>
                        )}
                    />
                )}

                <KledoDataTable
                    title="Semua Periode Payroll"
                    columns={runColumns}
                    data={allRuns}
                    onRowEdit={setEditingRun}
                    onRowDelete={(row) =>
                        router.delete(`/payroll/runs/${row.id}`)
                    }
                    onBulkDelete={(rows, clear) =>
                        router.post(
                            '/payroll/runs/bulk-delete',
                            { ids: rows.map((r) => r.id) },
                            { onSuccess: () => clear() },
                        )
                    }
                    getRowLabel={(row) => `${row.number} (${row.period_label})`}
                />
            </div>

            <GeneratePayrollDialog
                key={
                    generateOpen ? `${selectedYear}-${selectedMonth}` : 'closed'
                }
                open={generateOpen}
                onOpenChange={setGenerateOpen}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                months={months}
                bankAccounts={bankAccounts}
            />

            <EditPayrollRunDialog
                key={editingRun?.id ?? 'closed'}
                run={editingRun}
                onClose={() => setEditingRun(null)}
            />

            <PayslipDetailDialog
                slip={activeSlip}
                companyName={companyName}
                periodLabel={selectedRun?.period_label ?? ''}
                onClose={() => setActiveSlip(null)}
            />
        </PayrollLayout>
    );
}
