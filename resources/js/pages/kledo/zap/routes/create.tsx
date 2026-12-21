import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import KledoLayout from '@/layouts/kledo-layout';

interface CustomerOption {
    id: number;
    name: string;
    type: string;
    address: string | null;
    city: string | null;
}

interface SimpleUserOption {
    id: number;
    name: string;
}

interface Props {
    customers: CustomerOption[];
    drivers: SimpleUserOption[];
    salesUsers: SimpleUserOption[];
}

export default function ZapRoutesCreate({
    customers,
    drivers,
    salesUsers,
}: Props) {
    const [name, setName] = useState('');
    const [selectedCustomerIds, setSelectedCustomerIds] = useState<number[]>(
        [],
    );
    const [leftSearch, setLeftSearch] = useState('');
    const [rightSearch, setRightSearch] = useState('');
    const [driverMode, setDriverMode] = useState<'all' | 'manual'>('all');
    const [driverIds, setDriverIds] = useState<number[]>([]);
    const [salesMode, setSalesMode] = useState<'all' | 'manual'>('all');
    const [salesIds, setSalesIds] = useState<number[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const selectedSet = useMemo(
        () => new Set(selectedCustomerIds),
        [selectedCustomerIds],
    );

    const availableCustomers = useMemo(() => {
        const q = leftSearch.trim().toLowerCase();
        return customers.filter(
            (c) =>
                !selectedSet.has(c.id) &&
                (!q || c.name.toLowerCase().includes(q)),
        );
    }, [customers, selectedSet, leftSearch]);

    const chosenCustomers = useMemo(() => {
        const q = rightSearch.trim().toLowerCase();
        return customers.filter(
            (c) =>
                selectedSet.has(c.id) &&
                (!q || c.name.toLowerCase().includes(q)),
        );
    }, [customers, selectedSet, rightSearch]);

    const toggleId = (
        list: number[],
        setList: (v: number[]) => void,
        id: number,
    ) => {
        setList(
            list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/zap/routes',
            {
                name,
                customer_contact_ids: selectedCustomerIds,
                driver_mode: driverMode,
                driver_contact_ids: driverMode === 'manual' ? driverIds : [],
                sales_mode: salesMode,
                sales_user_ids: salesMode === 'manual' ? salesIds : [],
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
                { title: 'Rute', href: '/zap/routes' },
                { title: 'Tambah Rute', href: '/zap/routes/create' },
            ]}
        >
            <Head title="Tambah Rute" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            asChild
                        >
                            <Link href="/zap/routes" className="gap-1.5">
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Tambah Rute
                        </h1>
                    </div>
                    <Button type="submit" disabled={submitting}>
                        Simpan
                    </Button>
                </div>

                <Card>
                    <CardContent className="p-5">
                        <div className="max-w-md space-y-1.5">
                            <Label>Nama Rute *</Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Contoh: Rute Jakarta Selatan - Blok M"
                                required
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Dual Transfer List for Pelanggan matching Kledo #/zap/routes/add */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Pelanggan dalam Rute
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-lg border p-3">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold">
                                    Pilih Pelanggan ({availableCustomers.length}
                                    )
                                </span>
                            </div>
                            <div className="relative mb-2">
                                <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                                <Input
                                    value={leftSearch}
                                    onChange={(e) =>
                                        setLeftSearch(e.target.value)
                                    }
                                    placeholder="Cari pelanggan..."
                                    className="h-8 pl-8 text-xs"
                                />
                            </div>
                            <div className="max-h-60 divide-y overflow-y-auto">
                                {availableCustomers.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        Tidak ada pelanggan tersedia.
                                    </p>
                                ) : (
                                    availableCustomers.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() =>
                                                setSelectedCustomerIds((p) => [
                                                    ...p,
                                                    c.id,
                                                ])
                                            }
                                            className="flex w-full items-center justify-between py-2 text-left text-xs hover:bg-muted/50"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {c.name}
                                                </p>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {c.city ??
                                                        c.address ??
                                                        c.type}
                                                </p>
                                            </div>
                                            <ChevronRight className="size-4 text-muted-foreground" />
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-lg border p-3">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold">
                                    Pelanggan Terpilih ({chosenCustomers.length}
                                    )
                                </span>
                            </div>
                            <div className="relative mb-2">
                                <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                                <Input
                                    value={rightSearch}
                                    onChange={(e) =>
                                        setRightSearch(e.target.value)
                                    }
                                    placeholder="Cari terpilih..."
                                    className="h-8 pl-8 text-xs"
                                />
                            </div>
                            <div className="max-h-60 divide-y overflow-y-auto">
                                {chosenCustomers.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        Klik pelanggan di kiri untuk menambah.
                                    </p>
                                ) : (
                                    chosenCustomers.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() =>
                                                setSelectedCustomerIds((p) =>
                                                    p.filter((x) => x !== c.id),
                                                )
                                            }
                                            className="flex w-full items-center justify-between py-2 text-left text-xs hover:bg-muted/50"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {c.name}
                                                </p>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {c.city ??
                                                        c.address ??
                                                        c.type}
                                                </p>
                                            </div>
                                            <ChevronLeft className="size-4 text-muted-foreground" />
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Penugasan Driver & Sales
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-3">
                            <Label className="font-semibold">Driver</Label>
                            <RadioGroup
                                value={driverMode}
                                onValueChange={(v) =>
                                    setDriverMode(v as 'all' | 'manual')
                                }
                            >
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="all"
                                        id="route-driver-all"
                                    />
                                    <Label htmlFor="route-driver-all">
                                        Semua Driver
                                    </Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="manual"
                                        id="route-driver-manual"
                                    />
                                    <Label htmlFor="route-driver-manual">
                                        Pilih Manual
                                    </Label>
                                </div>
                            </RadioGroup>
                            {driverMode === 'manual' ? (
                                <div className="max-h-36 space-y-2 overflow-y-auto rounded-md border p-2.5">
                                    {drivers.map((d) => (
                                        <label
                                            key={d.id}
                                            className="flex cursor-pointer items-center gap-2 text-xs"
                                        >
                                            <Checkbox
                                                checked={driverIds.includes(
                                                    d.id,
                                                )}
                                                onCheckedChange={() =>
                                                    toggleId(
                                                        driverIds,
                                                        setDriverIds,
                                                        d.id,
                                                    )
                                                }
                                            />
                                            <span>{d.name}</span>
                                        </label>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <div className="space-y-3">
                            <Label className="font-semibold">Sales</Label>
                            <RadioGroup
                                value={salesMode}
                                onValueChange={(v) =>
                                    setSalesMode(v as 'all' | 'manual')
                                }
                            >
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="all"
                                        id="route-sales-all"
                                    />
                                    <Label htmlFor="route-sales-all">
                                        Semua Sales
                                    </Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="manual"
                                        id="route-sales-manual"
                                    />
                                    <Label htmlFor="route-sales-manual">
                                        Pilih Manual
                                    </Label>
                                </div>
                            </RadioGroup>
                            {salesMode === 'manual' ? (
                                <div className="max-h-36 space-y-2 overflow-y-auto rounded-md border p-2.5">
                                    {salesUsers.map((s) => (
                                        <label
                                            key={s.id}
                                            className="flex cursor-pointer items-center gap-2 text-xs"
                                        >
                                            <Checkbox
                                                checked={salesIds.includes(
                                                    s.id,
                                                )}
                                                onCheckedChange={() =>
                                                    toggleId(
                                                        salesIds,
                                                        setSalesIds,
                                                        s.id,
                                                    )
                                                }
                                            />
                                            <span>{s.name}</span>
                                        </label>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    </CardContent>
                </Card>
            </form>
        </KledoLayout>
    );
}
