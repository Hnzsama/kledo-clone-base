import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import {
    KledoDataTable,
    SortableHeader,
} from '@/components/data-table/kledo-data-table';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import KledoLayout from '@/layouts/kledo-layout';

interface ManualJournalRow {
    id: number;
    number: string;
    transaction_date: string;
    transaction_date_raw: string;
    reference: string | null;
    total_debit: number;
    total_credit: number;
}

export default function ManualJournalsIndex({
    journals,
}: {
    journals: ManualJournalRow[];
}) {
    const [editingJournal, setEditingJournal] =
        useState<ManualJournalRow | null>(null);
    const editForm = useForm({
        transaction_date: '',
        reference: '',
    });

    const openEdit = (row: ManualJournalRow) => {
        setEditingJournal(row);
        editForm.setData({
            transaction_date: row.transaction_date_raw ?? '',
            reference: row.reference ?? '',
        });
    };

    const columns: ColumnDef<ManualJournalRow>[] = [
        {
            accessorKey: 'number',
            header: ({ column }) => (
                <SortableHeader
                    label="Nomor"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === 'asc')
                    }
                />
            ),
        },
        {
            accessorKey: 'transaction_date',
            header: 'Tanggal',
        },
        {
            accessorKey: 'reference',
            header: 'Referensi',
            cell: ({ row }) => row.original.reference ?? '-',
        },
        {
            accessorKey: 'total_debit',
            header: () => <div className="text-right">Total Debit</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.total_debit.toLocaleString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'total_credit',
            header: () => <div className="text-right">Total Kredit</div>,
            cell: ({ row }) => (
                <div className="text-right tabular-nums">
                    Rp {row.original.total_credit.toLocaleString('id-ID')}
                </div>
            ),
        },
    ];

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Akun', href: '/accounts' },
                { title: 'Jurnal Umum', href: '/manual-journal' },
            ]}
        >
            <Head title="Jurnal Umum" />

            <div className="space-y-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Jurnal Umum
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pencatatan jurnal manual berpasangan (Debit = Kredit).
                    </p>
                </div>

                <KledoDataTable
                    columns={columns}
                    data={journals}
                    searchPlaceholder="Cari nomor atau referensi jurnal..."
                    createLabel="Tambah Jurnal"
                    onCreate={() => router.visit('/manual-journal/create')}
                    getRowLabel={(row) => row.number}
                    onRowEdit={openEdit}
                    onRowDelete={(row) =>
                        router.delete(`/manual-journal/${row.id}`, {
                            preserveScroll: true,
                        })
                    }
                    onBulkDelete={(selectedRows, clear) =>
                        router.post(
                            '/manual-journal/bulk-delete',
                            { ids: selectedRows.map((r) => r.id) },
                            { preserveScroll: true, onSuccess: clear },
                        )
                    }
                />
            </div>

            <Dialog
                open={editingJournal !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingJournal(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Ubah Jurnal Umum ({editingJournal?.number})
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editingJournal) {
                                return;
                            }
                            editForm.put(
                                `/manual-journal/${editingJournal.id}`,
                                {
                                    preserveScroll: true,
                                    onSuccess: () => setEditingJournal(null),
                                },
                            );
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Tanggal Transaksi *</Label>
                            <Input
                                type="date"
                                value={editForm.data.transaction_date}
                                onChange={(e) =>
                                    editForm.setData(
                                        'transaction_date',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Referensi</Label>
                            <Input
                                value={editForm.data.reference}
                                onChange={(e) =>
                                    editForm.setData(
                                        'reference',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingJournal(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                            >
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
