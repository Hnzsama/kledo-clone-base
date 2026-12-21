import { useId } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Label,
    Pie,
    PieChart,
    PolarRadiusAxis,
    RadialBar,
    RadialBarChart,
    XAxis,
    YAxis,
} from 'recharts';
import {
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';

export function formatIdr(value: number): string {
    return `Rp ${Math.round(value).toLocaleString('id-ID')}`;
}

export function formatCompactIdr(value: number): string {
    const abs = Math.abs(value);
    const prefix = value < 0 ? '-' : '';
    if (abs >= 1_000_000_000) {
        const num = (abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
        return `${prefix}Rp ${num} M`;
    }
    if (abs >= 1_000_000) {
        const num = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '');
        return `${prefix}Rp ${num} jt`;
    }
    if (abs >= 1_000) {
        const num = Math.round(abs / 1_000);
        return `${prefix}Rp ${num} rb`;
    }
    return `${prefix}Rp ${Math.round(abs)}`;
}

const paidRatioConfig = {
    lunas: {
        label: 'Lunas',
        color: '#0ea5e9',
    },
    belum_lunas: {
        label: 'Belum Lunas',
        color: '#e2e8f0',
    },
} satisfies ChartConfig;

export function PaidRatioRadialChart({
    ratio,
    subtitle,
}: {
    ratio: number;
    subtitle: string;
}) {
    const clamped = Math.max(0, Math.min(100, Math.round(ratio)));
    const chartData = [
        {
            name: 'Rasio Lunas',
            lunas: clamped,
            belum_lunas: Math.max(0, 100 - clamped),
        },
    ];

    return (
        <div className="flex flex-col items-center justify-center">
            <ChartContainer
                config={paidRatioConfig}
                className="mx-auto aspect-auto h-[175px] w-full max-w-[260px]"
            >
                <RadialBarChart
                    data={chartData}
                    endAngle={180}
                    innerRadius={74}
                    outerRadius={112}
                    startAngle={0}
                    cy="78%"
                >
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent
                                hideLabel
                                formatter={(val, name) => (
                                    <div className="flex w-full items-center justify-between gap-4">
                                        <span className="text-muted-foreground">
                                            {name === 'lunas'
                                                ? 'Lunas'
                                                : 'Belum Lunas'}
                                        </span>
                                        <span className="font-mono font-semibold tabular-nums">
                                            {Number(val)}%
                                        </span>
                                    </div>
                                )}
                            />
                        }
                    />
                    <PolarRadiusAxis
                        tick={false}
                        tickLine={false}
                        axisLine={false}
                    >
                        <Label
                            content={({ viewBox }) => {
                                if (
                                    viewBox &&
                                    'cx' in viewBox &&
                                    'cy' in viewBox
                                ) {
                                    return (
                                        <text
                                            x={viewBox.cx}
                                            y={viewBox.cy}
                                            textAnchor="middle"
                                        >
                                            <tspan
                                                x={viewBox.cx}
                                                y={(viewBox.cy ?? 0) - 14}
                                                className="fill-foreground text-3xl font-bold tabular-nums"
                                            >
                                                {clamped}%
                                            </tspan>
                                            <tspan
                                                x={viewBox.cx}
                                                y={(viewBox.cy ?? 0) + 8}
                                                className="fill-muted-foreground text-xs"
                                            >
                                                Rasio Lunas
                                            </tspan>
                                        </text>
                                    );
                                }
                                return null;
                            }}
                        />
                    </PolarRadiusAxis>
                    <RadialBar
                        dataKey="lunas"
                        stackId="a"
                        cornerRadius={6}
                        fill="var(--color-lunas)"
                        className="stroke-transparent stroke-2"
                    />
                    <RadialBar
                        dataKey="belum_lunas"
                        stackId="a"
                        cornerRadius={6}
                        fill="var(--color-belum_lunas)"
                        className="stroke-transparent stroke-2 dark:opacity-25"
                    />
                </RadialBarChart>
            </ChartContainer>
            <p className="-mt-2 text-center text-xs text-muted-foreground">
                {subtitle}
            </p>
        </div>
    );
}

export function BankBalanceAreaChart({
    data,
    color,
    heightClassName = 'h-[115px]',
    showYAxis = false,
}: {
    data: Array<{ label: string; balance: number }>;
    color: string;
    heightClassName?: string;
    showYAxis?: boolean;
}) {
    const gradientId = useId().replace(/:/g, '');
    const config = {
        balance: {
            label: 'Saldo Kledo',
            color,
        },
    } satisfies ChartConfig;

    return (
        <ChartContainer
            config={config}
            className={`aspect-auto w-full ${heightClassName}`}
        >
            <AreaChart
                data={data}
                margin={{
                    top: 8,
                    right: 8,
                    left: showYAxis ? 4 : 4,
                    bottom: 0,
                }}
            >
                <defs>
                    <linearGradient
                        id={`fillBalance-${gradientId}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="5%"
                            stopColor={color}
                            stopOpacity={0.35}
                        />
                        <stop
                            offset="95%"
                            stopColor={color}
                            stopOpacity={0.02}
                        />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={6}
                    fontSize={11}
                />
                {showYAxis && (
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={68}
                        fontSize={11}
                        tickFormatter={(v) => formatCompactIdr(Number(v))}
                    />
                )}
                <ChartTooltip
                    cursor={false}
                    content={
                        <ChartTooltipContent
                            indicator="line"
                            formatter={(val) => (
                                <div className="flex w-full items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Saldo
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums">
                                        {formatIdr(Number(val))}
                                    </span>
                                </div>
                            )}
                        />
                    }
                />
                <Area
                    dataKey="balance"
                    type="monotone"
                    fill={`url(#fillBalance-${gradientId})`}
                    stroke={color}
                    strokeWidth={2}
                />
            </AreaChart>
        </ChartContainer>
    );
}

export function InvoicesOrdersBarChart({
    data,
    invoiceLabel,
    orderLabel,
}: {
    data: Array<{ label: string; invoices: number; orders: number }>;
    invoiceLabel: string;
    orderLabel: string;
}) {
    const config = {
        invoices: {
            label: invoiceLabel,
            color: '#06b6d4',
        },
        orders: {
            label: orderLabel,
            color: '#f59e0b',
        },
    } satisfies ChartConfig;

    return (
        <ChartContainer
            config={config}
            className="aspect-auto h-[230px] w-full"
        >
            <BarChart
                data={data}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
            >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                />
                <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={72}
                    tickFormatter={(v) => formatCompactIdr(Number(v))}
                />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            formatter={(val, name) => (
                                <div className="flex w-full items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        {name === 'invoices'
                                            ? invoiceLabel
                                            : orderLabel}
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums">
                                        {formatIdr(Number(val))}
                                    </span>
                                </div>
                            )}
                        />
                    }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                    dataKey="invoices"
                    fill="var(--color-invoices)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                />
                <Bar
                    dataKey="orders"
                    fill="var(--color-orders)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                />
            </BarChart>
        </ChartContainer>
    );
}

export function PaymentsAreaChart({
    data,
    seriesLabel,
}: {
    data: Array<{ label: string; payments: number }>;
    seriesLabel: string;
}) {
    const gradientId = useId().replace(/:/g, '');
    const config = {
        payments: {
            label: seriesLabel,
            color: '#0ea5e9',
        },
    } satisfies ChartConfig;

    return (
        <ChartContainer
            config={config}
            className="aspect-auto h-[220px] w-full"
        >
            <AreaChart
                data={data}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
            >
                <defs>
                    <linearGradient
                        id={`fillPayments-${gradientId}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="5%"
                            stopColor="var(--color-payments)"
                            stopOpacity={0.35}
                        />
                        <stop
                            offset="95%"
                            stopColor="var(--color-payments)"
                            stopOpacity={0.02}
                        />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                />
                <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={72}
                    tickFormatter={(v) => formatCompactIdr(Number(v))}
                />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            indicator="dot"
                            formatter={(val) => (
                                <div className="flex w-full items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        {seriesLabel}
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums">
                                        {formatIdr(Number(val))}
                                    </span>
                                </div>
                            )}
                        />
                    }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                    dataKey="payments"
                    type="monotone"
                    fill={`url(#fillPayments-${gradientId})`}
                    stroke="var(--color-payments)"
                    strokeWidth={2}
                />
            </AreaChart>
        </ChartContainer>
    );
}

const DONUT_PALETTE = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export function WarehouseDonutChart({
    items,
    centerTitle,
    centerValue,
    formatValue,
    emptyText = 'Belum ada data gudang.',
}: {
    items: Array<{ id: number; name: string; value: number }>;
    centerTitle: string;
    centerValue: string;
    formatValue: (val: number) => string;
    emptyText?: string;
}) {
    const nonZero = items.filter((item) => item.value > 0);
    const total = nonZero.reduce((sum, item) => sum + item.value, 0);

    if (nonZero.length === 0 || total <= 0) {
        return (
            <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                {emptyText}
            </div>
        );
    }

    const config: ChartConfig = {};
    const chartData = nonZero.map((item, idx) => {
        const key = `wh_${item.id}`;
        const fill = DONUT_PALETTE[idx % DONUT_PALETTE.length];
        config[key] = { label: item.name, color: fill };
        return {
            key,
            name: item.name,
            value: item.value,
            fill,
        };
    });

    return (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[190px_1fr]">
            <ChartContainer
                config={config}
                className="mx-auto aspect-square h-[190px] w-[190px]"
            >
                <PieChart>
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent
                                hideLabel
                                formatter={(val, _, item) => (
                                    <div className="flex w-full items-center justify-between gap-4">
                                        <span className="text-muted-foreground">
                                            {String(item.payload?.name ?? '')}
                                        </span>
                                        <span className="font-mono font-semibold tabular-nums">
                                            {formatValue(Number(val))}
                                        </span>
                                    </div>
                                )}
                            />
                        }
                    />
                    <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={82}
                        paddingAngle={2}
                        strokeWidth={2}
                    >
                        {chartData.map((entry) => (
                            <Cell key={entry.key} fill={entry.fill} />
                        ))}
                        <Label
                            content={({ viewBox }) => {
                                if (
                                    viewBox &&
                                    'cx' in viewBox &&
                                    'cy' in viewBox
                                ) {
                                    return (
                                        <text
                                            x={viewBox.cx}
                                            y={viewBox.cy}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                        >
                                            <tspan
                                                x={viewBox.cx}
                                                y={(viewBox.cy ?? 0) - 6}
                                                className="fill-foreground text-sm font-bold tabular-nums"
                                            >
                                                {centerValue}
                                            </tspan>
                                            <tspan
                                                x={viewBox.cx}
                                                y={(viewBox.cy ?? 0) + 12}
                                                className="fill-muted-foreground text-[11px]"
                                            >
                                                {centerTitle}
                                            </tspan>
                                        </text>
                                    );
                                }
                                return null;
                            }}
                        />
                    </Pie>
                </PieChart>
            </ChartContainer>

            <div className="space-y-2.5 text-xs">
                {items.map((item, idx) => {
                    const color = DONUT_PALETTE[idx % DONUT_PALETTE.length];
                    const pct =
                        total > 0 ? Math.round((item.value / total) * 100) : 0;
                    return (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 border-b border-border/50 pb-1.5 last:border-b-0"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <span
                                    className="size-2.5 shrink-0 rounded-xs"
                                    style={{ backgroundColor: color }}
                                />
                                <span className="truncate text-muted-foreground">
                                    {item.name}
                                </span>
                            </div>
                            <span className="shrink-0 font-medium tabular-nums">
                                {formatValue(item.value)}{' '}
                                <span className="text-muted-foreground">
                                    ({pct}%)
                                </span>
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
