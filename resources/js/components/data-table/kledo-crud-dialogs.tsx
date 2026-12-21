import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import { Textarea } from '@/components/ui/textarea';

export interface StatusOption {
    value: string;
    label: string;
}

export interface DocumentEditState {
    id: number;
    number: string;
    date: string;
    secondDate?: string;
    reference: string;
    trackingNumber?: string;
    status: string;
    message: string;
}

export function DocumentEditDialog({
    open,
    onOpenChange,
    title,
    initialData,
    updateUrl,
    dateField = 'transaction_date',
    dateLabel = 'Tanggal Transaksi',
    secondDateField,
    secondDateLabel,
    messageField = 'message',
    showTracking = false,
    statusOptions,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    initialData: DocumentEditState | null;
    updateUrl: string;
    dateField?: string;
    dateLabel?: string;
    secondDateField?: string;
    secondDateLabel?: string;
    messageField?: string;
    showTracking?: boolean;
    statusOptions: StatusOption[];
}) {
    const [date, setDate] = useState('');
    const [secondDate, setSecondDate] = useState('');
    const [reference, setReference] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [status, setStatus] = useState('');
    const [message, setMessage] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (initialData) {
            setDate(initialData.date ?? '');
            setSecondDate(initialData.secondDate ?? '');
            setReference(initialData.reference ?? '');
            setTrackingNumber(initialData.trackingNumber ?? '');
            setStatus(initialData.status ?? statusOptions[0]?.value ?? '');
            setMessage(initialData.message ?? '');
        }
    }, [initialData, statusOptions]);

    if (!initialData) {
        return null;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload: Record<string, string | null> = {
            [dateField]: date,
            reference: reference || null,
            status,
            [messageField]: message || null,
        };
        if (secondDateField) {
            payload[secondDateField] = secondDate || null;
        }
        if (showTracking) {
            payload.tracking_number = trackingNumber || null;
        }

        setProcessing(true);
        router.put(updateUrl, payload, {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {title} ({initialData.number})
                    </DialogTitle>
                    <DialogDescription>
                        Perbarui detail dokumen tanpa memutus relasi data yang
                        sudah terpasang.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>{dateLabel}</Label>
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>
                        {secondDateField && secondDateLabel && (
                            <div className="space-y-1.5">
                                <Label>{secondDateLabel}</Label>
                                <Input
                                    type="date"
                                    value={secondDate}
                                    onChange={(e) =>
                                        setSecondDate(e.target.value)
                                    }
                                />
                            </div>
                        )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Referensi</Label>
                            <Input
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Nomor referensi..."
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Status</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.map((opt) => (
                                        <SelectItem
                                            key={opt.value}
                                            value={opt.value}
                                        >
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {showTracking && (
                        <div className="space-y-1.5">
                            <Label>Nomor Resi</Label>
                            <Input
                                value={trackingNumber}
                                onChange={(e) =>
                                    setTrackingNumber(e.target.value)
                                }
                                placeholder="Resi ekspedisi..."
                            />
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <Label>Catatan / Pesan</Label>
                        <Textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Simpan Perubahan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function BulkStatusEditDialog({
    open,
    onOpenChange,
    title,
    selectedIds,
    postUrl,
    statusOptions,
    onSuccess,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    selectedIds: number[];
    postUrl: string;
    statusOptions: StatusOption[];
    onSuccess?: () => void;
}) {
    const [status, setStatus] = useState(statusOptions[0]?.value ?? '');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (open && statusOptions.length > 0 && !status) {
            setStatus(statusOptions[0].value);
        }
    }, [open, statusOptions, status]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedIds.length === 0 || !status) {
            return;
        }
        setProcessing(true);
        router.post(
            postUrl,
            { ids: selectedIds, status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    onSuccess?.();
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {title} ({selectedIds.length} data)
                    </DialogTitle>
                    <DialogDescription>
                        Ubah status seluruh baris yang dipilih sekaligus.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>Status Baru</Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {statusOptions.map((opt) => (
                                    <SelectItem
                                        key={opt.value}
                                        value={opt.value}
                                    >
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Terapkan ke {selectedIds.length} Data
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
