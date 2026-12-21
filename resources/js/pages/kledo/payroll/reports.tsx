import { Head, router } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PayrollLayout from '@/layouts/payroll-layout';
import { exportCsv, formatRupiah } from '@/lib/format';

interface Props {
    companyName: string;
    year: number;
    payrollSummaryRows: Array<{
        number: string;
        period_label: string;
        employee_count: number;
        total_gross: number;
        total_bpjs_company: number;
        total_bpjs_employee: number;
        total_pph21: number;
        total_loan_deduction: number;
        total_net: number;
        posted_to_accounting: boolean;
    }>;
    pph21Rows: Array<{
        period_label: string;
        slip_number: string;
        employee_code: string;
        employee_name: string;
        npwp: string;
        marital_status: string;
        gross_salary: number;
        pph21: number;
    }>;
    bpjsRows: Array<{
        period_label: string;
        employee_code: string;
        employee_name: string;
        gross_salary: number;
        bpjs_kes_employee: number;
        bpjs_tk_employee: number;
        bpjs_company: number;
        total_bpjs: number;
    }>;
    departmentRows: Array<{
        department: string;
        slips_count: number;
        total_gross: number;
        total_pph21: number;
        total_bpjs: number;
        total_net: number;
    }>;
}

export default function PayrollReports({
    companyName,
    year,
    payrollSummaryRows,
    pph21Rows,
    bpjsRows,
    departmentRows,
}: Props) {
    const [activeTab, setActiveTab] = useState('summary');

    const totalNetYear = payrollSummaryRows.reduce(
        (s, r) => s + r.total_net,
        0,
    );
    const totalPph21Year = payrollSummaryRows.reduce(
        (s, r) => s + r.total_pph21,
        0,
    );
    const totalBpjsYear = payrollSummaryRows.reduce(
        (s, r) => s + r.total_bpjs_company + r.total_bpjs_employee,
        0,
    );

    const years = [year - 1, year, year + 1];

    return (
        <PayrollLayout
            companyName={companyName}
            breadcrumbs={[
                { title: 'Beranda', href: '/payroll/dashboard' },
                { title: 'Laporan', href: '/payroll/reports' },
            ]}
        >
            <Head title="HR & Payroll - Laporan Payroll & Pajak" />

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Laporan Payroll, PPh 21 &amp; BPJS
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Rekapitulasi tahun pajak {year} berdasarkan payroll
                            yang terhitung di modul HR &amp; Payroll.
                        </p>
                    </div>
                    <Select
                        value={String(year)}
                        onValueChange={(val) =>
                            router.get(`/payroll/reports?year=${val}`)
                        }
                    >
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((y) => (
                                <SelectItem key={y} value={String(y)}>
                                    Tahun {y}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Total Gaji Bersih ({year})
                            </p>
                            <p className="mt-1 text-lg font-bold text-primary tabular-nums">
                                {formatRupiah(totalNetYear)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Total PPh 21 Terhitung ({year})
                            </p>
                            <p className="mt-1 text-lg font-bold tabular-nums">
                                {formatRupiah(totalPph21Year)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">
                                Total Iuran BPJS ({year})
                            </p>
                            <p className="mt-1 text-lg font-bold tabular-nums">
                                {formatRupiah(totalBpjsYear)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="flex-wrap">
                        <TabsTrigger value="summary">
                            Ringkasan Payroll
                        </TabsTrigger>
                        <TabsTrigger value="pph21">PPh 21 Bulanan</TabsTrigger>
                        <TabsTrigger value="bpjs">
                            BPJS Kesehatan &amp; TK
                        </TabsTrigger>
                        <TabsTrigger value="department">
                            Payroll per Organisasi
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="summary" className="mt-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-sm">
                                    Ringkasan Gaji Bulanan ({year})
                                </CardTitle>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="gap-1.5"
                                    onClick={() =>
                                        exportCsv(
                                            `ringkasan-payroll-${year}.csv`,
                                            [
                                                'Nomor',
                                                'Periode',
                                                'Karyawan',
                                                'Bruto',
                                                'PPh 21',
                                                'BPJS Total',
                                                'Net THP',
                                            ],
                                            payrollSummaryRows.map((r) => [
                                                r.number,
                                                r.period_label,
                                                r.employee_count,
                                                r.total_gross,
                                                r.total_pph21,
                                                r.total_bpjs_company +
                                                    r.total_bpjs_employee,
                                                r.total_net,
                                            ]),
                                        )
                                    }
                                >
                                    <Download className="size-3.5" />
                                    Export CSV
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>No. Payroll</TableHead>
                                            <TableHead>Periode</TableHead>
                                            <TableHead className="text-right">
                                                Karyawan
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Gaji Bruto
                                            </TableHead>
                                            <TableHead className="text-right">
                                                PPh 21
                                            </TableHead>
                                            <TableHead className="text-right">
                                                BPJS
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total THP
                                            </TableHead>
                                            <TableHead>Akuntansi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {payrollSummaryRows.map((r) => (
                                            <TableRow key={r.number}>
                                                <TableCell className="font-mono text-xs">
                                                    {r.number}
                                                </TableCell>
                                                <TableCell>
                                                    {r.period_label}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {r.employee_count}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.total_gross,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.total_pph21,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.total_bpjs_company +
                                                            r.total_bpjs_employee,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold tabular-nums">
                                                    {formatRupiah(r.total_net)}
                                                </TableCell>
                                                <TableCell>
                                                    {r.posted_to_accounting ? (
                                                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                                            Terposting
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline">
                                                            Draft
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                    <TableFooter>
                                        <TableRow>
                                            <TableCell colSpan={4}>
                                                Total Tahunan
                                            </TableCell>
                                            <TableCell className="text-right font-bold tabular-nums">
                                                {formatRupiah(totalPph21Year)}
                                            </TableCell>
                                            <TableCell className="text-right font-bold tabular-nums">
                                                {formatRupiah(totalBpjsYear)}
                                            </TableCell>
                                            <TableCell className="text-right font-bold text-primary tabular-nums">
                                                {formatRupiah(totalNetYear)}
                                            </TableCell>
                                            <TableCell />
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="pph21" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Rekapitulasi PPh 21 Pegawai ({year})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Periode</TableHead>
                                            <TableHead>No. Slip</TableHead>
                                            <TableHead>Karyawan</TableHead>
                                            <TableHead>PTKP</TableHead>
                                            <TableHead>NPWP</TableHead>
                                            <TableHead className="text-right">
                                                Bruto
                                            </TableHead>
                                            <TableHead className="text-right">
                                                PPh 21
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {pph21Rows.map((r) => (
                                            <TableRow key={r.slip_number}>
                                                <TableCell>
                                                    {r.period_label}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {r.slip_number}
                                                </TableCell>
                                                <TableCell>
                                                    {r.employee_name}
                                                </TableCell>
                                                <TableCell>
                                                    {r.marital_status}
                                                </TableCell>
                                                <TableCell>{r.npwp}</TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.gross_salary,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold tabular-nums">
                                                    {formatRupiah(r.pph21)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="bpjs" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Iuran BPJS Kesehatan &amp; Ketenagakerjaan (
                                    {year})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Periode</TableHead>
                                            <TableHead>Karyawan</TableHead>
                                            <TableHead className="text-right">
                                                BPJS Kes (Kary.)
                                            </TableHead>
                                            <TableHead className="text-right">
                                                BPJS TK (Kary.)
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Ditanggung Perush.
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total Iuran
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {bpjsRows.map((r, i) => (
                                            <TableRow
                                                key={`${r.employee_code}-${r.period_label}-${i}`}
                                            >
                                                <TableCell>
                                                    {r.period_label}
                                                </TableCell>
                                                <TableCell>
                                                    {r.employee_name}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.bpjs_kes_employee,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.bpjs_tk_employee,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        r.bpjs_company,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold tabular-nums">
                                                    {formatRupiah(r.total_bpjs)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="department" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Payroll per Organisasi / Departemen ({year})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Organisasi</TableHead>
                                            <TableHead className="text-right">
                                                Slip Terbit
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total Bruto
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total PPh 21
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total BPJS
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Total Bersih
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {departmentRows.map((d) => (
                                            <TableRow key={d.department}>
                                                <TableCell className="font-medium">
                                                    {d.department}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {d.slips_count}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        d.total_gross,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(
                                                        d.total_pph21,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRupiah(d.total_bpjs)}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold text-primary tabular-nums">
                                                    {formatRupiah(d.total_net)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </PayrollLayout>
    );
}
