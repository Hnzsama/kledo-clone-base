import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Download, Printer, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { KledoDateRangePicker } from '@/components/data-table/date-range-picker';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import KledoLayout from '@/layouts/kledo-layout';
import { cn } from '@/lib/utils';

interface ReportSummaryCard {
    label: string;
    value: string;
    tone?: 'default' | 'positive' | 'negative';
}

interface Props {
    slug: string;
    title: string;
    description?: string;
    columns: string[];
    rows: string[][];
    footer?: string[];
    numericColumns?: number[];
    summary?: ReportSummaryCard[];
    dateFrom: string;
    dateTo: string;
}

export default function ReportShow({
    slug,
    title,
    description,
    columns,
    rows,
    footer = [],
    numericColumns = [],
    summary = [],
    dateFrom,
    dateTo,
}: Props) {
    const [from, setFrom] = useState(dateFrom);
    const [to, setTo] = useState(dateTo);
    const [search, setSearch] = useState('');

    useEffect(() => {
        setFrom(dateFrom);
        setTo(dateTo);
    }, [dateFrom, dateTo]);

    const numericSet = useMemo(() => new Set(numericColumns), [numericColumns]);

    const filteredRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return rows;
        }
        return rows.filter((row) =>
            row.some((cell) => cell.toLowerCase().includes(q)),
        );
    }, [rows, search]);

    const handleExportCsv = () => {
        const escapeCell = (value: string) =>
            `"${value.replaceAll('"', '""')}"`;
        const csvLines = [
            columns.map(escapeCell).join(','),
            ...filteredRows.map((row) => row.map(escapeCell).join(',')),
        ];
        if (footer.length > 0 && !search.trim()) {
            csvLines.push(footer.map(escapeCell).join(','));
        }
        const blob = new Blob(['\ufeff' + csvLines.join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${slug}-${from}-sd-${to}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Laporan', href: '/reports' },
                { title, href: `/reports/${slug}` },
            ]}
        >
            <Head title={title} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/reports">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-xl font-semibold tracking-tight">
                                {title}
                            </h1>
                            <p className="text-xs text-muted-foreground">
                                {description
                                    ? `${description} · Periode ${from} s/d ${to}`
                                    : `Periode ${from} s/d ${to}`}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <KledoDateRangePicker
                            value={{ from, to }}
                            onChange={(range) => {
                                if (!range.from && !range.to) {
                                    router.get(
                                        `/reports/${slug}`,
                                        {},
                                        { preserveState: true },
                                    );
                                    return;
                                }
                                const nextFrom = range.from || from;
                                const nextTo = range.to || nextFrom || to;
                                setFrom(nextFrom);
                                setTo(nextTo);
                                router.get(
                                    `/reports/${slug}`,
                                    { date_from: nextFrom, date_to: nextTo },
                                    { preserveState: true },
                                );
                            }}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-1.5"
                            onClick={handleExportCsv}
                            disabled={filteredRows.length === 0}
                        >
                            <Download className="size-3.5" />
                            Ekspor CSV
                        </Button>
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

                {summary.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {summary.map((item) => (
                            <Card key={item.label}>
                                <CardContent className="p-4">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        {item.label}
                                    </p>
                                    <p
                                        className={cn(
                                            'mt-1 text-lg font-bold tracking-tight tabular-nums',
                                            item.tone === 'positive' &&
                                                'text-emerald-600 dark:text-emerald-400',
                                            item.tone === 'negative' &&
                                                'text-rose-600 dark:text-rose-400',
                                        )}
                                    >
                                        {item.value}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : null}

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari di laporan..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground tabular-nums">
                            Menampilkan {filteredRows.length} dari {rows.length}{' '}
                            baris
                        </p>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                {columns.map((col, idx) => (
                                    <TableHead
                                        key={col}
                                        className={cn(
                                            'whitespace-nowrap',
                                            numericSet.has(idx) && 'text-right',
                                        )}
                                    >
                                        {col}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRows.length > 0 ? (
                                filteredRows.map((row, rIdx) => (
                                    <TableRow key={rIdx}>
                                        {row.map((cell, cIdx) => (
                                            <TableCell
                                                key={cIdx}
                                                className={cn(
                                                    numericSet.has(cIdx) &&
                                                        'text-right whitespace-nowrap tabular-nums',
                                                )}
                                            >
                                                {cell}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        {rows.length > 0
                                            ? 'Tidak ada baris yang cocok dengan pencarian.'
                                            : 'Belum ada data untuk periode ini.'}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                        {footer.length > 0 &&
                        !search.trim() &&
                        filteredRows.length > 0 ? (
                            <TableFooter>
                                <TableRow>
                                    {footer.map((cell, cIdx) => (
                                        <TableCell
                                            key={cIdx}
                                            className={cn(
                                                'font-semibold',
                                                numericSet.has(cIdx) &&
                                                    'text-right whitespace-nowrap tabular-nums',
                                            )}
                                        >
                                            {cell}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableFooter>
                        ) : null}
                    </Table>
                </div>
            </div>
        </KledoLayout>
    );
}
