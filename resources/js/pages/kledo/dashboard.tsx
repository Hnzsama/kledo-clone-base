import { Head, Link } from '@inertiajs/react';
import {
    Filter,
    MoreVertical,
    Printer,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    XAxis,
    YAxis,
} from 'recharts';
import {
    BankBalanceAreaChart,
    formatCompactIdr,
    formatIdr,
} from '@/components/charts/kledo-charts';
import { Button } from '@/components/ui/button';
import {
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import KledoLayout from '@/layouts/kledo-layout';

interface BankItem {
    id: number;
    code: string;
    name_id: string;
    bank_balance: number;
    kledo_balance: number;
    history?: Array<{ label: string; balance: number }>;
}

interface MonthlyPoint {
    label: string;
    sales: number;
    receivable: number;
    payable: number;
}

interface Props {
    bankAccounts: BankItem[];
    cashFlow: { in: number; out: number; net: number };
    receivable: { waiting: number; overdue: number };
    payable: { waiting: number; overdue: number };
    expensesLastMonth: number;
    netProfitYear: number;
    salesMonthTotal: number;
    fixedAssets: {
        purchase_price: number;
        depreciation: number;
        book_value: number;
    };
    monthlySeries: MonthlyPoint[];
}

const cashFlowConfig = {
    value: {
        label: 'Nominal',
        color: '#3b82f6',
    },
} satisfies ChartConfig;

const salesChartConfig = {
    sales: {
        label: 'Penjualan',
        color: '#3b82f6',
    },
} satisfies ChartConfig;

const arApChartConfig = {
    receivable: {
        label: 'Piutang',
        color: '#10b981',
    },
    payable: {
        label: 'Hutang',
        color: '#f43f5e',
    },
} satisfies ChartConfig;

export default function KledoDashboard({
    bankAccounts,
    cashFlow,
    receivable,
    payable,
    expensesLastMonth,
    netProfitYear,
    salesMonthTotal,
    fixedAssets,
    monthlySeries,
}: Props) {
    const [search, setSearch] = useState('');
    const [showCustomize, setShowCustomize] = useState(false);
    const [hiddenWidgets, setHiddenWidgets] = useState<Record<string, boolean>>(
        {},
    );

    const toggleWidget = (key: string) => {
        setHiddenWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const matchesSearch = (title: string) =>
        !search.trim() ||
        title.toLowerCase().includes(search.trim().toLowerCase());

    const kasAccount = bankAccounts[0];
    const bankAccount = bankAccounts[1];
    const giroAccount = bankAccounts[2];

    const cashFlowChartData = useMemo(
        () => [
            { label: 'Masuk', value: cashFlow.in, fill: '#10b981' },
            { label: 'Keluar', value: cashFlow.out, fill: '#f43f5e' },
            { label: 'Net', value: cashFlow.net, fill: '#3b82f6' },
        ],
        [cashFlow],
    );

    return (
        <KledoLayout breadcrumbs={[{ title: 'Beranda', href: '/dashboard' }]}>
            <Head title="Beranda" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Beranda
                    </h1>
                    <div
                        data-tour="dashboard-controls"
                        className="flex items-center gap-2"
                    >
                        <div className="relative w-full sm:w-56">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari widget..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-1.5"
                            onClick={() => window.print()}
                        >
                            <Printer className="size-3.5" />
                            Print
                        </Button>
                    </div>
                </div>

                {showCustomize && (
                    <div className="rounded-xl border bg-card p-4">
                        <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Pengaturan Widget Dashboard
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                ['cash', 'CASH'],
                                ['bank', 'BANK ACCOUNT'],
                                ['giro', 'GIRO'],
                                ['cashflow', 'TOTAL KELUAR MASUK KAS'],
                                ['movements', 'NET PERGERAKAN AKUN'],
                                ['receivable', 'TAGIHAN PELANGGAN TERHUTANG'],
                                ['payable', 'TAGIHAN PERLU DIBAYAR'],
                                ['expenses', 'BIAYA BULAN LALU'],
                                ['profit_loss', 'LABA RUGI'],
                                ['sales', 'PENJUALAN'],
                                ['ar_ap', 'HUTANG & PIUTANG'],
                                ['fixed_assets', 'ASET TETAP'],
                            ].map(([key, label]) => (
                                <label
                                    key={key}
                                    className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs"
                                >
                                    <span>{label}</span>
                                    <Switch
                                        checked={!hiddenWidgets[key]}
                                        onCheckedChange={() =>
                                            toggleWidget(key)
                                        }
                                    />
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                    <div data-tour="dashboard-accounts" className="space-y-4">
                        {[
                            {
                                key: 'cash',
                                title:
                                    kasAccount?.name_id.toUpperCase() ?? 'CASH',
                                account: kasAccount,
                                color: '#f43f5e',
                            },
                            {
                                key: 'bank',
                                title:
                                    bankAccount?.name_id.toUpperCase() ??
                                    'BANK ACCOUNT',
                                account: bankAccount,
                                color: '#f59e0b',
                            },
                            {
                                key: 'giro',
                                title:
                                    giroAccount?.name_id.toUpperCase() ??
                                    'GIRO',
                                account: giroAccount,
                                color: '#06b6d4',
                            },
                        ]
                            .filter(
                                (w) =>
                                    !hiddenWidgets[w.key] &&
                                    matchesSearch(w.title),
                            )
                            .map((w) => {
                                const historyData =
                                    w.account?.history &&
                                    w.account.history.length > 0
                                        ? w.account.history
                                        : monthlySeries.map((m) => ({
                                              label: m.label,
                                              balance:
                                                  w.account?.kledo_balance ?? 0,
                                          }));

                                return (
                                    <div
                                        key={w.key}
                                        className="rounded-xl border bg-card p-5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                                {w.title}
                                            </h2>
                                            <Link
                                                href="/banks"
                                                className="text-muted-foreground hover:text-foreground"
                                            >
                                                <MoreVertical className="size-4" />
                                            </Link>
                                        </div>
                                        <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[150px_1fr]">
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-base font-bold tabular-nums">
                                                        {formatIdr(
                                                            w.account
                                                                ?.kledo_balance ??
                                                                0,
                                                        )}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Saldo di kledo
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-base font-bold tabular-nums">
                                                        {formatIdr(
                                                            w.account
                                                                ?.bank_balance ??
                                                                0,
                                                        )}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        Saldo di bank
                                                    </p>
                                                </div>
                                            </div>
                                            <BankBalanceAreaChart
                                                data={historyData}
                                                color={w.color}
                                                heightClassName="h-[115px]"
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                        {!hiddenWidgets.cashflow &&
                            matchesSearch('TOTAL KELUAR MASUK KAS') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            TOTAL KELUAR MASUK KAS
                                        </h2>
                                        <Filter className="size-4 text-muted-foreground" />
                                    </div>
                                    <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                                        <div className="rounded-lg bg-muted/40 p-3">
                                            <p className="text-[11px] text-muted-foreground">
                                                Masuk
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-emerald-500 tabular-nums">
                                                {formatIdr(cashFlow.in)}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-muted/40 p-3">
                                            <p className="text-[11px] text-muted-foreground">
                                                Keluar
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-rose-500 tabular-nums">
                                                {formatIdr(cashFlow.out)}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-muted/40 p-3">
                                            <p className="text-[11px] text-muted-foreground">
                                                Net
                                            </p>
                                            <p className="mt-1 text-sm font-bold tabular-nums">
                                                {formatIdr(cashFlow.net)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <ChartContainer
                                            config={cashFlowConfig}
                                            className="aspect-auto h-[130px] w-full"
                                        >
                                            <BarChart
                                                data={cashFlowChartData}
                                                margin={{
                                                    top: 8,
                                                    right: 8,
                                                    left: 4,
                                                    bottom: 0,
                                                }}
                                            >
                                                <CartesianGrid
                                                    vertical={false}
                                                    strokeDasharray="3 3"
                                                />
                                                <XAxis
                                                    dataKey="label"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    fontSize={11}
                                                />
                                                <YAxis
                                                    tickLine={false}
                                                    axisLine={false}
                                                    width={68}
                                                    fontSize={11}
                                                    tickFormatter={(v) =>
                                                        formatCompactIdr(
                                                            Number(v),
                                                        )
                                                    }
                                                />
                                                <ChartTooltip
                                                    cursor={false}
                                                    content={
                                                        <ChartTooltipContent
                                                            hideIndicator
                                                            formatter={(
                                                                val,
                                                                _,
                                                                item,
                                                            ) => (
                                                                <div className="flex w-full items-center justify-between gap-4">
                                                                    <span className="text-muted-foreground">
                                                                        {typeof item
                                                                            .payload
                                                                            ?.label ===
                                                                        'string'
                                                                            ? item
                                                                                  .payload
                                                                                  .label
                                                                            : 'Nominal'}
                                                                    </span>
                                                                    <span className="font-mono font-semibold tabular-nums">
                                                                        {formatIdr(
                                                                            Number(
                                                                                val,
                                                                            ),
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        />
                                                    }
                                                />
                                                <Bar
                                                    dataKey="value"
                                                    radius={[4, 4, 0, 0]}
                                                    maxBarSize={44}
                                                >
                                                    {cashFlowChartData.map(
                                                        (entry) => (
                                                            <Cell
                                                                key={
                                                                    entry.label
                                                                }
                                                                fill={
                                                                    entry.fill
                                                                }
                                                            />
                                                        ),
                                                    )}
                                                </Bar>
                                            </BarChart>
                                        </ChartContainer>
                                    </div>
                                </div>
                            )}

                        {!hiddenWidgets.movements &&
                            matchesSearch('NET PERGERAKAN AKUN') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            NET PERGERAKAN AKUN
                                        </h2>
                                        <Link
                                            href="/accounts"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Lihat Akun
                                        </Link>
                                    </div>
                                    <div className="mt-4 space-y-2.5 text-xs">
                                        {bankAccounts.slice(0, 4).map((acc) => (
                                            <div
                                                key={acc.id}
                                                className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0"
                                            >
                                                <span className="font-medium">
                                                    {acc.name_id}
                                                </span>
                                                <span className="tabular-nums">
                                                    {formatIdr(
                                                        acc.kledo_balance,
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        {!hiddenWidgets.receivable &&
                            matchesSearch('TAGIHAN PELANGGAN TERHUTANG') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            TAGIHAN PELANGGAN TERHUTANG
                                        </h2>
                                        <Link
                                            href="/sales/invoices"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Tagihan
                                        </Link>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Menunggu pembayaran
                                            </p>
                                            <p className="mt-1 text-lg font-bold tabular-nums">
                                                {formatIdr(receivable.waiting)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Jatuh tempo
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-rose-500 tabular-nums">
                                                {formatIdr(receivable.overdue)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                    </div>

                    <div data-tour="dashboard-analytics" className="space-y-4">
                        {!hiddenWidgets.payable &&
                            matchesSearch('TAGIHAN YANG PERLU KAMU BAYAR') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            TAGIHAN YANG PERLU KAMU BAYAR
                                        </h2>
                                        <Link
                                            href="/purchases/invoices"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Pembelian
                                        </Link>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Menunggu pembayaran
                                            </p>
                                            <p className="mt-1 text-lg font-bold tabular-nums">
                                                {formatIdr(payable.waiting)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Jatuh tempo
                                            </p>
                                            <p className="mt-1 text-lg font-bold text-rose-500 tabular-nums">
                                                {formatIdr(payable.overdue)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                        {!hiddenWidgets.expenses &&
                            matchesSearch('BIAYA BULAN LALU') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            BIAYA BULAN LALU
                                        </h2>
                                        <Link
                                            href="/expenses"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Biaya
                                        </Link>
                                    </div>
                                    <p className="mt-4 text-2xl font-bold tabular-nums">
                                        {formatIdr(expensesLastMonth)}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Total biaya periode bulan lalu
                                    </p>
                                </div>
                            )}

                        {!hiddenWidgets.profit_loss &&
                            matchesSearch('LABA RUGI') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            LABA RUGI
                                        </h2>
                                        <Link
                                            href="/reports/laba-rugi"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Laporan
                                        </Link>
                                    </div>
                                    <p className="mt-4 text-2xl font-bold tabular-nums">
                                        {formatIdr(netProfitYear)}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Laba bersih tahun ini
                                    </p>
                                </div>
                            )}

                        {!hiddenWidgets.sales && matchesSearch('PENJUALAN') && (
                            <div className="rounded-xl border bg-card p-5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        PENJUALAN
                                    </h2>
                                    <Link
                                        href="/sales/overview"
                                        className="text-xs text-primary hover:underline"
                                    >
                                        Overview
                                    </Link>
                                </div>
                                <p className="mt-2 text-xl font-bold tabular-nums">
                                    {formatIdr(salesMonthTotal)}
                                </p>
                                <p className="mb-3 text-xs text-muted-foreground">
                                    Penjualan bulan ini
                                </p>
                                <ChartContainer
                                    config={salesChartConfig}
                                    className="aspect-auto h-[170px] w-full"
                                >
                                    <AreaChart
                                        data={monthlySeries}
                                        margin={{
                                            top: 8,
                                            right: 8,
                                            left: 4,
                                            bottom: 0,
                                        }}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="fillDashboardSales"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="5%"
                                                    stopColor="var(--color-sales)"
                                                    stopOpacity={0.35}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor="var(--color-sales)"
                                                    stopOpacity={0.02}
                                                />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            vertical={false}
                                            strokeDasharray="3 3"
                                        />
                                        <XAxis
                                            dataKey="label"
                                            tickLine={false}
                                            axisLine={false}
                                            fontSize={11}
                                        />
                                        <YAxis
                                            tickLine={false}
                                            axisLine={false}
                                            width={68}
                                            fontSize={11}
                                            tickFormatter={(v) =>
                                                formatCompactIdr(Number(v))
                                            }
                                        />
                                        <ChartTooltip
                                            cursor={false}
                                            content={
                                                <ChartTooltipContent
                                                    indicator="dot"
                                                    formatter={(val) => (
                                                        <div className="flex w-full items-center justify-between gap-4">
                                                            <span className="text-muted-foreground">
                                                                Penjualan
                                                            </span>
                                                            <span className="font-mono font-semibold tabular-nums">
                                                                {formatIdr(
                                                                    Number(val),
                                                                )}
                                                            </span>
                                                        </div>
                                                    )}
                                                />
                                            }
                                        />
                                        <Area
                                            dataKey="sales"
                                            type="monotone"
                                            fill="url(#fillDashboardSales)"
                                            stroke="var(--color-sales)"
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                </ChartContainer>
                            </div>
                        )}

                        {!hiddenWidgets.ar_ap &&
                            matchesSearch('HUTANG & PIUTANG') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        HUTANG & PIUTANG
                                    </h2>
                                    <div className="mt-3 mb-3 flex flex-wrap gap-4 text-xs">
                                        <span>
                                            Piutang:{' '}
                                            <strong className="text-emerald-500">
                                                {formatIdr(receivable.waiting)}
                                            </strong>
                                        </span>
                                        <span>
                                            Hutang:{' '}
                                            <strong className="text-rose-500">
                                                {formatIdr(payable.waiting)}
                                            </strong>
                                        </span>
                                    </div>
                                    <ChartContainer
                                        config={arApChartConfig}
                                        className="aspect-auto h-[175px] w-full"
                                    >
                                        <BarChart
                                            data={monthlySeries}
                                            margin={{
                                                top: 8,
                                                right: 8,
                                                left: 4,
                                                bottom: 0,
                                            }}
                                        >
                                            <CartesianGrid
                                                vertical={false}
                                                strokeDasharray="3 3"
                                            />
                                            <XAxis
                                                dataKey="label"
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                            />
                                            <YAxis
                                                tickLine={false}
                                                axisLine={false}
                                                width={68}
                                                fontSize={11}
                                                tickFormatter={(v) =>
                                                    formatCompactIdr(Number(v))
                                                }
                                            />
                                            <ChartTooltip
                                                content={
                                                    <ChartTooltipContent
                                                        formatter={(
                                                            val,
                                                            name,
                                                        ) => (
                                                            <div className="flex w-full items-center justify-between gap-4">
                                                                <span className="text-muted-foreground">
                                                                    {name ===
                                                                    'receivable'
                                                                        ? 'Piutang'
                                                                        : 'Hutang'}
                                                                </span>
                                                                <span className="font-mono font-semibold tabular-nums">
                                                                    {formatIdr(
                                                                        Number(
                                                                            val,
                                                                        ),
                                                                    )}
                                                                </span>
                                                            </div>
                                                        )}
                                                    />
                                                }
                                            />
                                            <ChartLegend
                                                content={<ChartLegendContent />}
                                            />
                                            <Bar
                                                dataKey="receivable"
                                                fill="var(--color-receivable)"
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={22}
                                            />
                                            <Bar
                                                dataKey="payable"
                                                fill="var(--color-payable)"
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={22}
                                            />
                                        </BarChart>
                                    </ChartContainer>
                                </div>
                            )}

                        {!hiddenWidgets.fixed_assets &&
                            matchesSearch('ASET TETAP') && (
                                <div className="rounded-xl border bg-card p-5">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            ASET TETAP
                                        </h2>
                                        <Link
                                            href="/fixed-assets"
                                            className="text-xs text-primary hover:underline"
                                        >
                                            Aset Tetap
                                        </Link>
                                    </div>
                                    <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                                        <div>
                                            <p className="text-muted-foreground">
                                                Harga Beli
                                            </p>
                                            <p className="mt-1 font-bold tabular-nums">
                                                {formatIdr(
                                                    fixedAssets.purchase_price,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Penyusutan
                                            </p>
                                            <p className="mt-1 font-bold tabular-nums">
                                                {formatIdr(
                                                    fixedAssets.depreciation,
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">
                                                Nilai Buku
                                            </p>
                                            <p className="mt-1 font-bold tabular-nums">
                                                {formatIdr(
                                                    fixedAssets.book_value,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                    </div>
                </div>

                <div className="flex justify-center pt-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setShowCustomize((prev) => !prev)}
                    >
                        <SlidersHorizontal className="size-3.5" />
                        Ubah Dashboard
                    </Button>
                </div>
            </div>
        </KledoLayout>
    );
}
