import { Head, Link, router } from '@inertiajs/react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import KledoLayout from '@/layouts/kledo-layout';

interface FavoriteRow {
    id: number;
    product_id: number;
    product_name: string;
    sku: string | null;
    category_name: string;
    sales_price: number;
}

interface ProductOption {
    id: number;
    name: string;
    sku: string | null;
}

export default function PosProductFavoritesPage({
    favorites,
    products,
}: {
    favorites: FavoriteRow[];
    products: ProductOption[];
}) {
    const [openAdd, setOpenAdd] = useState(false);
    const [selectedRows, setSelectedRows] = useState<string[]>(['']);
    const [submitting, setSubmitting] = useState(false);

    const handleSave = () => {
        const ids = selectedRows.filter(Boolean).map(Number);
        if (ids.length === 0) {
            return;
        }
        setSubmitting(true);
        router.post(
            '/pos/product-favorites',
            { product_ids: ids },
            {
                onSuccess: () => {
                    setSelectedRows(['']);
                    setOpenAdd(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'POS', href: '/pos' },
                { title: 'Produk Favorit', href: '/pos/product-favorites' },
            ]}
        >
            <Head title="Produk Favorit" />

            <div className="space-y-5">
                <div className="rounded-xl border bg-card p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Produk Favorit
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pilih Produk yang akan ditampilkan di halaman depan POS.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
                    {favorites.map((fav) => (
                        <div
                            key={fav.id}
                            className="flex flex-col justify-between rounded-xl border bg-card p-4"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold">
                                        {fav.product_name}
                                    </p>
                                    <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" />
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {fav.sku ?? 'Tanpa SKU'}
                                </p>
                                <Badge
                                    variant="secondary"
                                    className="mt-2 text-[10px]"
                                >
                                    {fav.category_name}
                                </Badge>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t pt-2.5">
                                <span className="text-xs font-bold tabular-nums">
                                    Rp {fav.sales_price.toLocaleString('id-ID')}
                                </span>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="size-7 text-rose-500"
                                    onClick={() =>
                                        router.delete(
                                            `/pos/product-favorites/${fav.id}`,
                                        )
                                    }
                                >
                                    <Trash2 className="size-3.5" />
                                </Button>
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={() => setOpenAdd(true)}
                        className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-card p-6 text-center transition hover:border-blue-500 hover:bg-muted/30"
                    >
                        <div className="flex size-10 items-center justify-center rounded-full bg-blue-500/15 text-blue-500">
                            <Plus className="size-5" />
                        </div>
                        <span className="text-sm font-medium text-blue-500">
                            Tambah Produk Favorit
                        </span>
                    </button>
                </div>

                <p className="text-xs text-muted-foreground">
                    Halaman ini untuk mengatur produk yang dijadikan favorit di
                    POS. Jika Anda ingin menambah produk baru, silahkan{' '}
                    <Link
                        href="/products/create"
                        className="text-primary hover:underline"
                    >
                        klik disini
                    </Link>
                    .
                </p>
            </div>

            <Dialog open={openAdd} onOpenChange={setOpenAdd}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Produk Favorit</DialogTitle>
                        <p className="text-xs text-muted-foreground">
                            Pilih Produk untuk dijadikan favorit
                        </p>
                    </DialogHeader>

                    <div className="space-y-3">
                        {selectedRows.map((val, idx) => (
                            <Select
                                key={idx}
                                value={val}
                                onValueChange={(nextVal) => {
                                    const copy = [...selectedRows];
                                    copy[idx] = nextVal;
                                    setSelectedRows(copy);
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih Produk Favorit" />
                                </SelectTrigger>
                                <SelectContent>
                                    {products.map((p) => (
                                        <SelectItem
                                            key={p.id}
                                            value={String(p.id)}
                                        >
                                            {p.name}
                                            {p.sku ? ` (${p.sku})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ))}

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedRows((prev) => [...prev, ''])
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                            <Plus className="size-3.5" />
                            Tambah baris
                        </button>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpenAdd(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            className="bg-blue-600 text-white hover:bg-blue-700"
                            disabled={submitting}
                            onClick={handleSave}
                        >
                            Simpan ke Dalam Favorit
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </KledoLayout>
    );
}
