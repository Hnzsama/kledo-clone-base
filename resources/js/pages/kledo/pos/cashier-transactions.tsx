import { Head, router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CashierLayout, { type ActiveShiftInfo } from '@/layouts/cashier-layout';

interface OrderRow {
    id: number;
    number: string;
    order_date: string;
    outlet_name: string;
    customer_name: string;
    order_type: string;
    payment_method: string;
    status: string;
    total: number;
    paid_amount: number;
}

interface ShiftRow {
    id: number;
    shift_number: number;
    outlet_name: string;
    user_name: string;
    opened_at: string;
    closed_at: string | null;
    opening_cash: number;
    closing_cash: number | null;
    expected_cash: number | null;
    status: string;
}

interface CashMovementRow {
    id: number;
    type: string;
    amount: number;
    description: string;
    tag_name: string;
    shift_number: number;
    created_at: string;
}

interface Props {
    activeShift: ActiveShiftInfo | null;
    orders: OrderRow[];
    shifts: ShiftRow[];
    cashMovements: CashMovementRow[];
    cashSummary: {
        cash_in: number;
        cash_out: number;
        refund: number;
        sales: number;
        total_cash: number;
    };
    tags: Array<{ id: number; name: string }>;
}

export default function CashierTransactionsPage({
    activeShift,
    orders,
    shifts,
    cashMovements,
    cashSummary,
    tags,
}: Props) {
    const [openCashModal, setOpenCashModal] = useState(false);
    const cashForm = useForm({
        type: 'in',
        amount: 0,
        tag_id: '',
        description: '',
    });

    const parkedOrders = orders.filter((o) => o.status === 'open');

    return (
        <CashierLayout
            activePath="transactions"
            activeShift={activeShift}
            outletCode={activeShift?.outlet_code ?? 'DO'}
        >
            <Head title="Transaksi Kasir" />

            <Tabs defaultValue="invoices" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="invoices">Tagihan</TabsTrigger>
                        <TabsTrigger value="orders">Pemesanan</TabsTrigger>
                        <TabsTrigger value="shifts">Riwayat Shift</TabsTrigger>
                        <TabsTrigger value="cash">Kas Masuk/Keluar</TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="invoices">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Tagihan POS
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nomor</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Pelanggan</TableHead>
                                        <TableHead>Metode</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Total
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Aksi
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.map((o) => (
                                        <TableRow key={o.id}>
                                            <TableCell className="font-medium">
                                                {o.number}
                                            </TableCell>
                                            <TableCell>
                                                {o.order_date}
                                            </TableCell>
                                            <TableCell>
                                                {o.customer_name}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {o.payment_method}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        o.status === 'void'
                                                            ? 'destructive'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {o.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {o.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {o.status !== 'void' && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-7 text-xs text-rose-500"
                                                        onClick={() =>
                                                            router.post(
                                                                `/cashier/orders/${o.id}/void`,
                                                            )
                                                        }
                                                    >
                                                        Void
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="orders">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Pemesanan Tersimpan ({parkedOrders.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nomor</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Tipe</TableHead>
                                        <TableHead>Pelanggan</TableHead>
                                        <TableHead className="text-right">
                                            Total
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {parkedOrders.map((o) => (
                                        <TableRow key={o.id}>
                                            <TableCell className="font-medium">
                                                {o.number}
                                            </TableCell>
                                            <TableCell>
                                                {o.order_date}
                                            </TableCell>
                                            <TableCell>
                                                {o.order_type}
                                            </TableCell>
                                            <TableCell>
                                                {o.customer_name}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {o.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="shifts">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Riwayat Shift
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Shift</TableHead>
                                        <TableHead>Outlet</TableHead>
                                        <TableHead>Kasir</TableHead>
                                        <TableHead>Mulai</TableHead>
                                        <TableHead>Selesai</TableHead>
                                        <TableHead className="text-right">
                                            Saldo Awal
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Saldo Akhir
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {shifts.map((s) => (
                                        <TableRow key={s.id}>
                                            <TableCell>
                                                #{s.shift_number}
                                            </TableCell>
                                            <TableCell>
                                                {s.outlet_name}
                                            </TableCell>
                                            <TableCell>{s.user_name}</TableCell>
                                            <TableCell>{s.opened_at}</TableCell>
                                            <TableCell>
                                                {s.closed_at ?? '-'}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {s.opening_cash.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {s.closing_cash !== null
                                                    ? `Rp ${s.closing_cash.toLocaleString('id-ID')}`
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {s.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="cash" className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-5">
                        {[
                            ['Kas Masuk', cashSummary.cash_in],
                            ['Kas Keluar', cashSummary.cash_out],
                            ['Refund', cashSummary.refund],
                            ['Penjualan', cashSummary.sales],
                            ['Total Kas Kasir', cashSummary.total_cash],
                        ].map(([label, val]) => (
                            <Card key={String(label)}>
                                <CardContent className="pt-4">
                                    <p className="text-xs text-muted-foreground">
                                        {label}
                                    </p>
                                    <p className="mt-1 text-lg font-bold tabular-nums">
                                        Rp {Number(val).toLocaleString('id-ID')}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-base">
                                Kas Masuk / Keluar
                            </CardTitle>
                            <Button
                                size="sm"
                                className="gap-1.5"
                                onClick={() => setOpenCashModal(true)}
                            >
                                <Plus className="size-3.5" /> Tambah
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Waktu</TableHead>
                                        <TableHead>Shift</TableHead>
                                        <TableHead>Tipe</TableHead>
                                        <TableHead>Tag</TableHead>
                                        <TableHead>Keterangan</TableHead>
                                        <TableHead className="text-right">
                                            Nominal
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {cashMovements.map((m) => (
                                        <TableRow key={m.id}>
                                            <TableCell>
                                                {m.created_at}
                                            </TableCell>
                                            <TableCell>
                                                #{m.shift_number}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        m.type === 'in'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {m.type === 'in'
                                                        ? 'Kas Masuk'
                                                        : 'Kas Keluar'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{m.tag_name}</TableCell>
                                            <TableCell>
                                                {m.description}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                Rp{' '}
                                                {m.amount.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <Dialog open={openCashModal} onOpenChange={setOpenCashModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Catat Kas Masuk / Keluar</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            cashForm.post('/cashier/cash-movements', {
                                onSuccess: () => {
                                    cashForm.reset('amount', 'description');
                                    setOpenCashModal(false);
                                },
                            });
                        }}
                        className="space-y-3"
                    >
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Jenis</Label>
                                <Select
                                    value={cashForm.data.type}
                                    onValueChange={(v) =>
                                        cashForm.setData('type', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="in">
                                            Kas Masuk
                                        </SelectItem>
                                        <SelectItem value="out">
                                            Kas Keluar
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label>Nominal (Rp)</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={cashForm.data.amount}
                                    onChange={(e) =>
                                        cashForm.setData(
                                            'amount',
                                            Number(e.target.value),
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Tag</Label>
                            <Select
                                value={cashForm.data.tag_id}
                                onValueChange={(v) =>
                                    cashForm.setData('tag_id', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih Tag (opsional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {tags.map((t) => (
                                        <SelectItem
                                            key={t.id}
                                            value={String(t.id)}
                                        >
                                            {t.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>Keterangan</Label>
                            <Input
                                value={cashForm.data.description}
                                onChange={(e) =>
                                    cashForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenCashModal(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={cashForm.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </CashierLayout>
    );
}
