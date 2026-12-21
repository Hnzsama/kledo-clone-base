import { router, useForm } from '@inertiajs/react';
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
import type { WarehouseRow } from '../types';

export function CreateWarehouseDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const form = useForm({ code: '', name: '', address: '' });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tambah Gudang</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/warehouses', {
                            onSuccess: () => {
                                form.reset();
                                onOpenChange(false);
                            },
                        });
                    }}
                    className="space-y-4"
                >
                    <div className="space-y-1.5">
                        <Label>Kode Gudang *</Label>
                        <Input
                            value={form.data.code}
                            onChange={(e) =>
                                form.setData('code', e.target.value)
                            }
                            placeholder="e.g. GDG1"
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Nama Gudang *</Label>
                        <Input
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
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
                        <Button type="submit" disabled={form.processing}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function EditWarehouseDialog({
    warehouse,
    onClose,
}: {
    warehouse: WarehouseRow | null;
    onClose: () => void;
}) {
    const form = useForm({
        code: warehouse?.code ?? '',
        name: warehouse?.name ?? '',
        address: warehouse?.address ?? '',
    });

    return (
        <Dialog
            key={warehouse?.id ?? 'closed'}
            open={warehouse !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Ubah Gudang</DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!warehouse) {
                            return;
                        }
                        form.put(`/warehouses/${warehouse.id}`, {
                            preserveScroll: true,
                            onSuccess: onClose,
                        });
                    }}
                    className="space-y-4"
                >
                    <div className="space-y-1.5">
                        <Label>Kode Gudang *</Label>
                        <Input
                            value={form.data.code}
                            onChange={(e) =>
                                form.setData('code', e.target.value)
                            }
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Nama Gudang *</Label>
                        <Input
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Alamat</Label>
                        <Input
                            value={form.data.address}
                            onChange={(e) =>
                                form.setData('address', e.target.value)
                            }
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Simpan Perubahan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function DeleteWarehouseDialog({
    warehouse,
    onClose,
}: {
    warehouse: WarehouseRow | null;
    onClose: () => void;
}) {
    return (
        <Dialog
            open={warehouse !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Konfirmasi Hapus Gudang</DialogTitle>
                    <DialogDescription>
                        Yakin ingin menghapus{' '}
                        <span className="font-semibold text-foreground">
                            {warehouse?.code} - {warehouse?.name}
                        </span>
                        ? Data dihapus dengan soft delete agar stok, transfer,
                        dan faktur lama tetap utuh.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => {
                            if (warehouse) {
                                router.delete(`/warehouses/${warehouse.id}`, {
                                    preserveScroll: true,
                                });
                            }
                            onClose();
                        }}
                    >
                        Ya, Hapus
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
