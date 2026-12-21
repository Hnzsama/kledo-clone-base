import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatIdr } from '@/components/charts/kledo-charts';
import { Badge } from '@/components/ui/badge';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import KledoLayout from '@/layouts/kledo-layout';

interface LedgerRow {
    id: number;
    date: string;
    number: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    source_href: string | null;
}

interface Props {
    mode: 'bank' | 'account';
    account: {
        id: number;
        code: string;
        name: string;
        category_label: string;
        opening_balance: number;
        total_debit: number;
        total_credit: number;
        ending_balance: number;
        net_change: number;
    };
    rows: LedgerRow[];
}

export default function BankOrAccountShow({ mode, account, rows }: Props) {
    const [tab, setTab] = useState<'all' | 'in' | 'out'>('all');
    const [search, setSearch] = useState('');

    const isBank = mode === 'bank';
    const parentHref = isBank ? '/banks' : '/accounts';
    const parentLabel = isBank ? 'Kas & Bank' : 'Akun';

    const filteredRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        return rows.filter((row) => {
            if (tab === 'in' && row.debit <= 0) {
                return false;
            }
            if (tab === 'out' && row.credit <= 0) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                row.number.toLowerCase().includes(q) ||
                row.description.toLowerCase().includes(q) ||
                row.date.toLowerCase().includes(q)
            );
        });
    }, [rows, tab, search]);

    const cards = isBank
        ? [
              { label: 'Saldo Akhir', value: account.ending_balance },
              { label: 'Total Masuk (Terima)', value: account.total_debit },
              { label: 'Total Keluar (Kirim)', value: account.total_credit },
              { label: 'Mutasi Bersih', value: account.net_change },
          ]
        : [
              { label: 'Saldo Awal', value: account.opening_balance },
              { label: 'Total Debit', value: account.total_debit },
              { label: 'Total Kredit', value: account.total_credit },
              { label: 'Saldo Akhir', value: account.ending_balance },
          ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: parentLabel, href: parentHref },
                {
                    title: `${account.code} - ${account.name}`,
                    href: `${parentHref}/${account.id}`,
                },
            ]}
        >
            <Head title={`${account.name} (${account.code})`} />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href={parentHref}>
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {account.name}
                                </h1>
                                <Badge variant="outline">{account.code}</Badge>
                                <Badge variant="secondary">
                                    {account.category_label}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Mutasi transaksi & buku besar akun{' '}
                                {account.code}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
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

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((c) => (
                        <Card key={c.label}>
                            <CardContent className="p-4">
                                <p className="text-xs text-muted-foreground">
                                    {c.label}
                                </p>
                                <p className="mt-1 text-lg font-bold tabular-nums">
                                    {formatIdr(c.value)}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <Tabs
                            value={tab}
                            onValueChange={(v) =>
                                setTab(v as 'all' | 'in' | 'out')
                            }
                        >
                            <TabsList>
                                <TabsTrigger value="all">
                                    Semua ({rows.length})
                                </TabsTrigger>
                                <TabsTrigger value="in">
                                    {isBank ? 'Masuk' : 'Debit'}
                                </TabsTrigger>
                                <TabsTrigger value="out">
                                    {isBank ? 'Keluar' : 'Kredit'}
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nomor atau keterangan..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Nomor Jurnal</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead className="text-right">
                                    {isBank ? 'Terima' : 'Debit'}
                                </TableHead>
                                <TableHead className="text-right">
                                    {isBank ? 'Kirim' : 'Kredit'}
                                </TableHead>
                                <TableHead className="text-right">
                                    Saldo Berjalan
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRows.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        Belum ada mutasi transaksi untuk akun
                                        ini.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredRows.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="whitespace-nowrap">
                                            {row.date}
                                        </TableCell>
                                        <TableCell className="font-medium whitespace-nowrap">
                                            {row.source_href ? (
                                                <Link
                                                    href={row.source_href}
                                                    className="text-primary hover:underline"
                                                >
                                                    {row.number}
                                                </Link>
                                            ) : (
                                                row.number
                                            )}
                                        </TableCell>
                                        <TableCell>{row.description}</TableCell>
                                        <TableCell className="text-right whitespace-nowrap tabular-nums">
                                            {formatIdr(row.debit)}
                                        </TableCell>
                                        <TableCell className="text-right whitespace-nowrap tabular-nums">
                                            {formatIdr(row.credit)}
                                        </TableCell>
                                        <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                                            {formatIdr(row.balance)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="font-semibold"
                                >
                                    Total Mutasi
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                    {formatIdr(account.total_debit)}
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                    {formatIdr(account.total_credit)}
                                </TableCell>
                                <TableCell className="text-right font-bold tabular-nums">
                                    {formatIdr(account.ending_balance)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </div>
            </div>
        </KledoLayout>
    );
}
