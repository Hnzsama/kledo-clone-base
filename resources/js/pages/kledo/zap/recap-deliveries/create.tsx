import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface SimpleOption {
    id: number;
    name: string;
}

interface FleetOption {
    id: number;
    name: string;
    plate_number: string;
}

interface SalesDeliveryOption {
    id: number;
    number: string;
    customer_name: string;
    reference: string;
    delivery_date: string;
    total_qty: number;
    status: string;
    status_label: string;
}

interface Props {
    nextNumber: string;
    shippingCompanies: SimpleOption[];
    warehouses: SimpleOption[];
    fleets: FleetOption[];
    contacts: SimpleOption[];
    tags: SimpleOption[];
    salesDeliveries: SalesDeliveryOption[];
}

export default function ZapRecapDeliveriesCreate({
    nextNumber,
    shippingCompanies,
    warehouses,
    fleets,
    contacts,
    tags,
    salesDeliveries,
}: Props) {
    const today = new Date().toISOString().slice(0, 10);

    const [number, setNumber] = useState(nextNumber);
    const [recapDate, setRecapDate] = useState(today);
    const [shippingCompanyId, setShippingCompanyId] = useState('');
    const [startWarehouseId, setStartWarehouseId] = useState(
        warehouses[0] ? String(warehouses[0].id) : '',
    );
    const [endWarehouseId, setEndWarehouseId] = useState(
        warehouses[0] ? String(warehouses[0].id) : '',
    );
    const [fleetId, setFleetId] = useState('');
    const [driverId, setDriverId] = useState('');
    const [helperId, setHelperId] = useState('');
    const [reference, setReference] = useState('');
    const [tagId, setTagId] = useState('');
    const [message, setMessage] = useState('');
    const [showMap, setShowMap] = useState(true);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [pickerTab, setPickerTab] = useState<'available' | 'selected'>(
        'available',
    );
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    const visibleDeliveries = useMemo(() => {
        const q = search.trim().toLowerCase();
        return salesDeliveries.filter((d) => {
            if (pickerTab === 'selected' && !selectedSet.has(d.id)) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                d.number.toLowerCase().includes(q) ||
                d.customer_name.toLowerCase().includes(q) ||
                d.reference.toLowerCase().includes(q)
            );
        });
    }, [salesDeliveries, pickerTab, selectedSet, search]);

    const toggleDelivery = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const startWarehouseName =
        warehouses.find((w) => String(w.id) === startWarehouseId)?.name ??
        'Gudang Asal';
    const endWarehouseName =
        warehouses.find((w) => String(w.id) === endWarehouseId)?.name ??
        'Gudang Tujuan';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/zap/recap-deliveries',
            {
                number,
                recap_date: recapDate,
                shipping_company_id: shippingCompanyId
                    ? Number(shippingCompanyId)
                    : null,
                start_warehouse_id: startWarehouseId
                    ? Number(startWarehouseId)
                    : null,
                end_warehouse_id: endWarehouseId
                    ? Number(endWarehouseId)
                    : null,
                fleet_id: fleetId ? Number(fleetId) : null,
                driver_contact_id: driverId ? Number(driverId) : null,
                helper_contact_id: helperId ? Number(helperId) : null,
                reference: reference || null,
                tag_id: tagId ? Number(tagId) : null,
                message: message || null,
                delivery_ids: selectedIds,
            },
            {
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Zap', href: '/zap' },
                { title: 'Rekap Pengiriman', href: '/zap/recap-deliveries' },
                {
                    title: 'Tambah Rekap Pengiriman',
                    href: '/zap/recap-deliveries/create',
                },
            ]}
        >
            <Head title="Tambah Rekap Pengiriman" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            asChild
                        >
                            <Link
                                href="/zap/recap-deliveries"
                                className="gap-1.5"
                            >
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Tambah Rekap Pengiriman
                        </h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowMap((v) => !v)}
                            className="gap-1.5"
                        >
                            {showMap ? (
                                <EyeOff className="size-3.5" />
                            ) : (
                                <Eye className="size-3.5" />
                            )}
                            {showMap ? 'Sembunyikan Peta' : 'Tampilkan Peta'}
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            Simpan
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-12">
                    <Card
                        className={showMap ? 'lg:col-span-7' : 'lg:col-span-12'}
                    >
                        <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Tanggal</Label>
                                <Input
                                    type="date"
                                    value={recapDate}
                                    onChange={(e) =>
                                        setRecapDate(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Nomor</Label>
                                <Input
                                    value={number}
                                    onChange={(e) => setNumber(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Ekspedisi</Label>
                                <Select
                                    value={shippingCompanyId || '__fleet'}
                                    onValueChange={(v) =>
                                        setShippingCompanyId(
                                            v === '__fleet' ? '' : v,
                                        )
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__fleet">
                                            Armada Perusahaan
                                        </SelectItem>
                                        {shippingCompanies.map((s) => (
                                            <SelectItem
                                                key={s.id}
                                                value={String(s.id)}
                                            >
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Armada</Label>
                                <Select
                                    value={fleetId || '__none'}
                                    onValueChange={(v) =>
                                        setFleetId(v === '__none' ? '' : v)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Armada" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Armada
                                        </SelectItem>
                                        {fleets.map((f) => (
                                            <SelectItem
                                                key={f.id}
                                                value={String(f.id)}
                                            >
                                                {f.name} ({f.plate_number})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Mulai dari Gudang</Label>
                                <Select
                                    value={startWarehouseId || '__none'}
                                    onValueChange={(v) =>
                                        setStartWarehouseId(
                                            v === '__none' ? '' : v,
                                        )
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Gudang" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Gudang
                                        </SelectItem>
                                        {warehouses.map((w) => (
                                            <SelectItem
                                                key={w.id}
                                                value={String(w.id)}
                                            >
                                                {w.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Selesai di Gudang</Label>
                                <Select
                                    value={endWarehouseId || '__none'}
                                    onValueChange={(v) =>
                                        setEndWarehouseId(
                                            v === '__none' ? '' : v,
                                        )
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Gudang" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Gudang
                                        </SelectItem>
                                        {warehouses.map((w) => (
                                            <SelectItem
                                                key={w.id}
                                                value={String(w.id)}
                                            >
                                                {w.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Driver</Label>
                                <Select
                                    value={driverId || '__none'}
                                    onValueChange={(v) =>
                                        setDriverId(v === '__none' ? '' : v)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Driver" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Driver
                                        </SelectItem>
                                        {contacts.map((c) => (
                                            <SelectItem
                                                key={c.id}
                                                value={String(c.id)}
                                            >
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Helper</Label>
                                <Select
                                    value={helperId || '__none'}
                                    onValueChange={(v) =>
                                        setHelperId(v === '__none' ? '' : v)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Helper" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Helper
                                        </SelectItem>
                                        {contacts.map((c) => (
                                            <SelectItem
                                                key={c.id}
                                                value={String(c.id)}
                                            >
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Referensi</Label>
                                <Input
                                    value={reference}
                                    onChange={(e) =>
                                        setReference(e.target.value)
                                    }
                                    placeholder="Nomor DO / keterangan"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Tag</Label>
                                <Select
                                    value={tagId || '__none'}
                                    onValueChange={(v) =>
                                        setTagId(v === '__none' ? '' : v)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih Tag" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none">
                                            Pilih Tag
                                        </SelectItem>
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
                        </CardContent>
                    </Card>

                    {showMap ? (
                        <Card className="lg:col-span-5">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <MapPin className="size-4 text-primary" />
                                    Preview Rute Pengiriman
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex h-[calc(100%-3.5rem)] flex-col justify-between gap-4">
                                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/30 p-6 text-center">
                                    <MapPin className="size-8 text-primary/70" />
                                    <p className="mt-2 text-sm font-medium">
                                        {startWarehouseName} →{' '}
                                        {endWarehouseName}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {selectedIds.length} pengiriman terpilih
                                        dalam rekap surat jalan gabungan.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : null}
                </div>

                <Card>
                    <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <Tabs
                            value={pickerTab}
                            onValueChange={(v) =>
                                setPickerTab(v as 'available' | 'selected')
                            }
                        >
                            <TabsList>
                                <TabsTrigger value="available">
                                    Tambahkan Pengiriman (
                                    {salesDeliveries.length})
                                </TabsTrigger>
                                <TabsTrigger value="selected">
                                    Pengiriman Terpilih ({selectedIds.length})
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nomor atau pelanggan..."
                                className="h-9 pl-8 text-sm"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-10" />
                                    <TableHead>Nomor</TableHead>
                                    <TableHead>Pelanggan</TableHead>
                                    <TableHead>Referensi</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead className="text-right">
                                        Kuantitas
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visibleDeliveries.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="h-20 text-center text-muted-foreground"
                                        >
                                            Tidak ada pengiriman tersedia.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleDeliveries.map((del) => (
                                        <TableRow key={del.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedSet.has(
                                                        del.id,
                                                    )}
                                                    onCheckedChange={() =>
                                                        toggleDelivery(del.id)
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {del.number}
                                            </TableCell>
                                            <TableCell>
                                                {del.customer_name}
                                            </TableCell>
                                            <TableCell>
                                                {del.reference}
                                            </TableCell>
                                            <TableCell>
                                                {del.delivery_date}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {del.total_qty.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {del.status_label}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Pesan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                            rows={3}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Instruksi pengiriman untuk driver..."
                        />
                    </CardContent>
                </Card>
            </form>
        </KledoLayout>
    );
}
