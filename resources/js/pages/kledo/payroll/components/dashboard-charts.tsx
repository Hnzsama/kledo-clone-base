import { CalendarCheck2, MapPin } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChartConfig } from '@/components/ui/chart';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';

const deptChartConfig = {
    count: {
        label: 'Jumlah Karyawan',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

const payrollDeptChartConfig = {
    total_payroll: {
        label: 'Total Gaji',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const PIE_COLORS = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
];

export function PayrollDepartmentCharts({
    departmentBreakdown,
}: {
    departmentBreakdown: Array<{
        department: string;
        count: number;
        total_payroll: number;
    }>;
}) {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold">
                        Jumlah Karyawan per Organisasi
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        config={deptChartConfig}
                        className="h-[240px] w-full"
                    >
                        <BarChart data={departmentBreakdown}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="department"
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis allowDecimals={false} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar
                                dataKey="count"
                                fill="var(--color-count)"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold">
                        Gaji per Organisasi Bulan Ini
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        config={payrollDeptChartConfig}
                        className="h-[240px] w-full"
                    >
                        <BarChart data={departmentBreakdown}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="department"
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                tickFormatter={(v) =>
                                    `${Math.round(Number(v) / 1000000)}jt`
                                }
                            />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar
                                dataKey="total_payroll"
                                fill="var(--color-total_payroll)"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>
    );
}

export function AttendanceLocationCard({
    attendanceSummary,
}: {
    attendanceSummary: {
        present: number;
        late: number;
        leave: number;
        absent: number;
        office: number;
        outside: number;
        wfh: number;
    };
}) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <CalendarCheck2 className="size-4 text-primary" />
                    Kehadiran &amp; Lokasi Presensi
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border p-2.5">
                        <span className="text-muted-foreground">
                            Hadir Tepat Waktu
                        </span>
                        <p className="mt-1 text-lg font-bold text-emerald-600 tabular-nums">
                            {attendanceSummary.present}
                        </p>
                    </div>
                    <div className="rounded-lg border p-2.5">
                        <span className="text-muted-foreground">Terlambat</span>
                        <p className="mt-1 text-lg font-bold text-amber-600 tabular-nums">
                            {attendanceSummary.late}
                        </p>
                    </div>
                    <div className="rounded-lg border p-2.5">
                        <span className="text-muted-foreground">
                            Izin &amp; Cuti
                        </span>
                        <p className="mt-1 text-lg font-bold text-sky-600 tabular-nums">
                            {attendanceSummary.leave}
                        </p>
                    </div>
                    <div className="rounded-lg border p-2.5">
                        <span className="text-muted-foreground">Alpa</span>
                        <p className="mt-1 text-lg font-bold text-destructive tabular-nums">
                            {attendanceSummary.absent}
                        </p>
                    </div>
                </div>

                <div className="space-y-1.5 border-t pt-2.5 text-xs">
                    <p className="flex items-center gap-1.5 font-medium text-muted-foreground">
                        <MapPin className="size-3.5" />
                        Lokasi Presensi Terakhir
                    </p>
                    <div className="flex items-center justify-between">
                        <span>Di Lokasi Kantor</span>
                        <Badge variant="secondary">
                            {attendanceSummary.office}
                        </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                        <span>Di Luar Lokasi Kantor</span>
                        <Badge variant="secondary">
                            {attendanceSummary.outside}
                        </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                        <span>WFH</span>
                        <Badge variant="secondary">
                            {attendanceSummary.wfh}
                        </Badge>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function EmploymentStatusCard({
    statusBreakdown,
    genderBreakdown,
}: {
    statusBreakdown: Array<{ status: string; count: number }>;
    genderBreakdown: Array<{ gender: string; count: number }>;
}) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                    Status Kepegawaian &amp; Gender
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <ChartContainer
                    config={{ count: { label: 'Karyawan' } }}
                    className="h-[160px] w-full"
                >
                    <PieChart>
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Pie
                            data={statusBreakdown}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={36}
                            outerRadius={62}
                        >
                            {statusBreakdown.map((entry, idx) => (
                                <Cell
                                    key={entry.status}
                                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                                />
                            ))}
                        </Pie>
                    </PieChart>
                </ChartContainer>
                <div className="grid grid-cols-2 gap-2 text-xs">
                    {statusBreakdown.map((item) => (
                        <div
                            key={item.status}
                            className="flex items-center justify-between rounded-md border px-2.5 py-1.5"
                        >
                            <span>{item.status}</span>
                            <span className="font-semibold tabular-nums">
                                {item.count}
                            </span>
                        </div>
                    ))}
                    {genderBreakdown.map((g) => (
                        <div
                            key={g.gender}
                            className="flex items-center justify-between rounded-md bg-muted/50 px-2.5 py-1.5"
                        >
                            <span>{g.gender}</span>
                            <span className="font-semibold tabular-nums">
                                {g.count}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
