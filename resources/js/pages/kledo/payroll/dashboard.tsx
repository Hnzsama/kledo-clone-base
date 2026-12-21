import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Clock,
    CreditCard,
    Users,
    Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PayrollLayout from '@/layouts/payroll-layout';
import { formatRupiah } from '@/lib/format';
import {
    AttendanceLocationCard,
    EmploymentStatusCard,
    PayrollDepartmentCharts,
} from './components/dashboard-charts';

interface Props {
    companyName: string;
    kpis: {
        total_employees: number;
        ess_active: number;
        monthly_payroll: number;
        average_salary: number;
        latest_period: string;
        pending_approvals: number;
        kasbon_outstanding: number;
        reimbursement_month: number;
    };
    departmentBreakdown: Array<{
        department: string;
        count: number;
        total_payroll: number;
    }>;
    statusBreakdown: Array<{ status: string; count: number }>;
    genderBreakdown: Array<{ gender: string; count: number }>;
    attendanceSummary: {
        present: number;
        late: number;
        leave: number;
        absent: number;
        office: number;
        outside: number;
        wfh: number;
    };
    monthlyPayrollHistory: Array<{
        id: number;
        number: string;
        period_label: string;
        status: string;
        employee_count: number;
        total_gross: number;
        total_pph21: number;
        total_net: number;
        posted_to_accounting: boolean;
    }>;
    pendingLeaves: Array<{
        id: number;
        employee_name: string;
        leave_type: string;
        start_date: string;
        days: number;
    }>;
}

export default function PayrollDashboard({
    companyName,
    kpis,
    departmentBreakdown,
    statusBreakdown,
    genderBreakdown,
    attendanceSummary,
    monthlyPayrollHistory,
    pendingLeaves,
}: Props) {
    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Dashboard', href: '/payroll/dashboard' },
            ]}
        >
            <Head title="HR & Payroll - Beranda" />

            <div className="space-y-6">
                <Card className="border-amber-300/60 bg-amber-50/70 dark:border-amber-700/40 dark:bg-amber-950/20">
                    <CardContent className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                            <div className="text-xs">
                                <p className="font-semibold text-amber-900 dark:text-amber-200">
                                    Integrasi Aktif: HR &amp; Payroll ↔
                                    Akuntansi Kledo
                                </p>
                                <p className="text-amber-800/80 dark:text-amber-300/80">
                                    Payroll, kasbon, dan reimburse yang
                                    diposting otomatis membentuk Jurnal Umum di
                                    pembukuan {companyName}.
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button asChild size="sm">
                                <Link href="/payroll/runs">
                                    Generate Payroll
                                    <ArrowRight className="ml-1.5 size-3.5" />
                                </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                                <Link href="/payroll/settings">
                                    Pemetaan COA
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div
                    data-tour="payroll-dashboard-content"
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Total Karyawan Aktif</span>
                                <Users className="size-4 text-primary" />
                            </div>
                            <p className="mt-2 text-2xl font-bold tabular-nums">
                                {kpis.total_employees}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {kpis.ess_active} aktif di Portal ESS
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Total Gaji ({kpis.latest_period})</span>
                                <Wallet className="size-4 text-primary" />
                            </div>
                            <p className="mt-2 text-xl font-bold text-primary tabular-nums">
                                {formatRupiah(kpis.monthly_payroll)}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                                Rata-rata {formatRupiah(kpis.average_salary)}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Menunggu Persetujuan</span>
                                <Clock className="size-4 text-amber-500" />
                            </div>
                            <p className="mt-2 text-2xl font-bold tabular-nums">
                                {kpis.pending_approvals}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Presensi &amp; pengajuan cuti
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Sisa Kasbon Berjalan</span>
                                <CreditCard className="size-4 text-sky-500" />
                            </div>
                            <p className="mt-2 text-xl font-bold tabular-nums">
                                {formatRupiah(kpis.kasbon_outstanding)}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                                Reimburse bulan ini:{' '}
                                {formatRupiah(kpis.reimbursement_month)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <PayrollDepartmentCharts
                    departmentBreakdown={departmentBreakdown}
                />

                <div className="grid gap-4 lg:grid-cols-3">
                    <AttendanceLocationCard
                        attendanceSummary={attendanceSummary}
                    />
                    <EmploymentStatusCard
                        statusBreakdown={statusBreakdown}
                        genderBreakdown={genderBreakdown}
                    />

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-semibold">
                                Pengajuan Cuti Menunggu
                            </CardTitle>
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/payroll/leaves">Semua</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {pendingLeaves.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted-foreground">
                                    Tidak ada pengajuan cuti yang menunggu.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {pendingLeaves.map((leave) => (
                                        <div
                                            key={leave.id}
                                            className="flex items-center justify-between rounded-lg border p-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-semibold">
                                                    {leave.employee_name}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {leave.leave_type} •{' '}
                                                    {leave.start_date} (
                                                    {leave.days} hari)
                                                </p>
                                            </div>
                                            <Badge variant="outline">
                                                Menunggu
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-semibold">
                            Riwayat Penggajian Terbaru
                        </CardTitle>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/payroll/runs">Buka Penggajian</Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {monthlyPayrollHistory.length === 0 ? (
                            <p className="py-6 text-center text-xs text-muted-foreground">
                                Belum ada payroll yang di-generate.
                            </p>
                        ) : (
                            <div className="grid gap-3 md:grid-cols-3">
                                {monthlyPayrollHistory.map((run) => (
                                    <div
                                        key={run.id}
                                        className="rounded-xl border p-3.5 text-xs"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">
                                                {run.period_label}
                                            </span>
                                            {run.posted_to_accounting ? (
                                                <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                                    <CheckCircle2 className="size-3" />
                                                    Terposting
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary">
                                                    {run.status}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="mt-2 text-base font-bold text-primary tabular-nums">
                                            {formatRupiah(run.total_net)}
                                        </p>
                                        <p className="mt-1 text-muted-foreground tabular-nums">
                                            {run.number} • {run.employee_count}{' '}
                                            karyawan • PPh 21:{' '}
                                            {formatRupiah(run.total_pph21)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </PayrollLayout>
    );
}
