import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import KledoLayout from '@/layouts/kledo-layout';

interface ContactOption {
    id: number;
    name: string;
}

interface Props {
    contacts: ContactOption[];
}

export default function ZapFleetsCreate({ contacts }: Props) {
    const [name, setName] = useState('');
    const [plateNumber, setPlateNumber] = useState('');
    const [lengthCm, setLengthCm] = useState('');
    const [widthCm, setWidthCm] = useState('');
    const [heightCm, setHeightCm] = useState('');
    const [weightKg, setWeightKg] = useState('');
    const [fuelConsumption, setFuelConsumption] = useState('');
    const [notes, setNotes] = useState('');
    const [driverMode, setDriverMode] = useState<'all' | 'manual'>('all');
    const [driverId, setDriverId] = useState('');
    const [helperMode, setHelperMode] = useState<'all' | 'manual'>('all');
    const [helperIds, setHelperIds] = useState<number[]>([]);
    const [customerMode, setCustomerMode] = useState<'all' | 'manual'>('all');
    const [customerIds, setCustomerIds] = useState<number[]>([]);
    const [submitting, setSubmitting] = useState(false);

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
            '/zap/fleets',
            {
                name,
                plate_number: plateNumber,
                driver_contact_id:
                    driverMode === 'manual' && driverId
                        ? Number(driverId)
                        : null,
                length_cm: lengthCm ? Number(lengthCm) : null,
                width_cm: widthCm ? Number(widthCm) : null,
                height_cm: heightCm ? Number(heightCm) : null,
                weight_kg: weightKg ? Number(weightKg) : null,
                fuel_consumption: fuelConsumption
                    ? Number(fuelConsumption)
                    : null,
                notes: notes || null,
                driver_mode: driverMode,
                helper_mode: helperMode,
                customer_mode: customerMode,
                helper_contact_ids: helperMode === 'manual' ? helperIds : [],
                customer_contact_ids:
                    customerMode === 'manual' ? customerIds : [],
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
                { title: 'Armada', href: '/zap/fleets' },
                { title: 'Tambah Armada', href: '/zap/fleets/create' },
            ]}
        >
            <Head title="Tambah Armada" />

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            asChild
                        >
                            <Link href="/zap/fleets" className="gap-1.5">
                                <ArrowLeft className="size-4" />
                                Kembali
                            </Link>
                        </Button>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Tambah Armada
                        </h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href="/zap/fleets">Batal</Link>
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            Simpan
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Informasi Kendaraan & Kapasitas
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label>Nama Armada *</Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Contoh: Box Engkel Hino 01"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nomor Plat *</Label>
                            <Input
                                value={plateNumber}
                                onChange={(e) => setPlateNumber(e.target.value)}
                                placeholder="Contoh: B 9142 TXU"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Konsumsi Bahan Bakar / 100km (Liter)</Label>
                            <Input
                                type="number"
                                step="0.1"
                                value={fuelConsumption}
                                onChange={(e) =>
                                    setFuelConsumption(e.target.value)
                                }
                                placeholder="12.5"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Panjang (cm)</Label>
                            <Input
                                type="number"
                                value={lengthCm}
                                onChange={(e) => setLengthCm(e.target.value)}
                                placeholder="420"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Lebar (cm)</Label>
                            <Input
                                type="number"
                                value={widthCm}
                                onChange={(e) => setWidthCm(e.target.value)}
                                placeholder="200"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tinggi (cm)</Label>
                            <Input
                                type="number"
                                value={heightCm}
                                onChange={(e) => setHeightCm(e.target.value)}
                                placeholder="190"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Berat Maksimal (kg)</Label>
                            <Input
                                type="number"
                                value={weightKg}
                                onChange={(e) => setWeightKg(e.target.value)}
                                placeholder="3500"
                            />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label>Catatan</Label>
                            <Textarea
                                rows={2}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Keterangan kondisi kendaraan atau jadwal servis"
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">
                            Penugasan Driver, Helper & Pelanggan
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-3">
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
                                        id="driver-all"
                                    />
                                    <Label htmlFor="driver-all">
                                        Semua Driver
                                    </Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="manual"
                                        id="driver-manual"
                                    />
                                    <Label htmlFor="driver-manual">
                                        Pilih Manual
                                    </Label>
                                </div>
                            </RadioGroup>
                            {driverMode === 'manual' ? (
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
                            ) : null}
                        </div>

                        <div className="space-y-3">
                            <Label className="font-semibold">Helper</Label>
                            <RadioGroup
                                value={helperMode}
                                onValueChange={(v) =>
                                    setHelperMode(v as 'all' | 'manual')
                                }
                            >
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="all"
                                        id="helper-all"
                                    />
                                    <Label htmlFor="helper-all">
                                        Semua Helper
                                    </Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="manual"
                                        id="helper-manual"
                                    />
                                    <Label htmlFor="helper-manual">
                                        Pilih Manual
                                    </Label>
                                </div>
                            </RadioGroup>
                            {helperMode === 'manual' ? (
                                <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-2.5">
                                    {contacts.map((c) => (
                                        <label
                                            key={c.id}
                                            className="flex cursor-pointer items-center gap-2 text-xs"
                                        >
                                            <Checkbox
                                                checked={helperIds.includes(
                                                    c.id,
                                                )}
                                                onCheckedChange={() =>
                                                    toggleId(
                                                        helperIds,
                                                        setHelperIds,
                                                        c.id,
                                                    )
                                                }
                                            />
                                            <span>{c.name}</span>
                                        </label>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <div className="space-y-3">
                            <Label className="font-semibold">Pelanggan</Label>
                            <RadioGroup
                                value={customerMode}
                                onValueChange={(v) =>
                                    setCustomerMode(v as 'all' | 'manual')
                                }
                            >
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem value="all" id="cust-all" />
                                    <Label htmlFor="cust-all">
                                        Semua Pelanggan
                                    </Label>
                                </div>
                                <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                        value="manual"
                                        id="cust-manual"
                                    />
                                    <Label htmlFor="cust-manual">
                                        Pilih Manual
                                    </Label>
                                </div>
                            </RadioGroup>
                            {customerMode === 'manual' ? (
                                <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-2.5">
                                    {contacts.map((c) => (
                                        <label
                                            key={c.id}
                                            className="flex cursor-pointer items-center gap-2 text-xs"
                                        >
                                            <Checkbox
                                                checked={customerIds.includes(
                                                    c.id,
                                                )}
                                                onCheckedChange={() =>
                                                    toggleId(
                                                        customerIds,
                                                        setCustomerIds,
                                                        c.id,
                                                    )
                                                }
                                            />
                                            <span>{c.name}</span>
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
