import {
    Edit2,
    Minus,
    Plus,
    ShoppingCart,
    Trash2,
    UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatRupiah } from '@/lib/format';
import { type CartItem, type ContactOption, ORDER_TYPES } from '../types';

interface CashierCartPanelProps {
    orderType: string;
    onOrderTypeChange: (value: string) => void;
    contactId: string;
    onContactIdChange: (value: string) => void;
    contacts: ContactOption[];
    cart: CartItem[];
    onOpenCustomModal: () => void;
    onClearCart: () => void;
    onUpdateItemQty: (key: string, delta: number) => void;
    onEditItem: (item: CartItem) => void;
    onRemoveItem: (key: string) => void;
}

export function CashierCartPanel({
    orderType,
    onOrderTypeChange,
    contactId,
    onContactIdChange,
    contacts,
    cart,
    onOpenCustomModal,
    onClearCart,
    onUpdateItemQty,
    onEditItem,
    onRemoveItem,
}: CashierCartPanelProps) {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

    return (
        <section
            data-tour="cashier-cart"
            className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3.5 shadow-xs lg:h-[calc(100dvh-5.25rem)]"
        >
            <div className="flex shrink-0 flex-wrap gap-1.5">
                {ORDER_TYPES.map((ot) => (
                    <Button
                        key={ot.key}
                        type="button"
                        size="sm"
                        variant={orderType === ot.key ? 'default' : 'outline'}
                        className="h-7 px-2.5 text-[11px]"
                        onClick={() => onOrderTypeChange(ot.key)}
                    >
                        {ot.label}
                    </Button>
                ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <div className="min-w-0 flex-1">
                    <Select value={contactId} onValueChange={onContactIdChange}>
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue placeholder="Pilih pelanggan" />
                        </SelectTrigger>
                        <SelectContent>
                            {contacts.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    {c.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-8 shrink-0"
                    title="Member QR"
                >
                    <UserCheck className="size-3.5" />
                </Button>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2 border-b pb-2.5">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-xs font-semibold text-foreground">
                        Rincian Pesanan
                    </span>
                    {totalQty > 0 ? (
                        <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] tabular-nums"
                        >
                            {totalQty} item
                        </Badge>
                    ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 px-2 text-[11px]"
                        onClick={onOpenCustomModal}
                    >
                        <Plus className="size-3" />
                        Custom Produk
                    </Button>
                    {cart.length > 0 ? (
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-[11px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={onClearCart}
                        >
                            Batal
                        </Button>
                    ) : null}
                </div>
            </div>

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
                {cart.length === 0 ? (
                    <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-lg border border-dashed px-4 py-10 text-center text-xs text-muted-foreground">
                        <ShoppingCart className="mb-2 size-8 opacity-35" />
                        <p className="font-medium text-foreground">
                            Belum ada pesanan
                        </p>
                        <p className="mt-0.5 text-[11px]">
                            Pilih produk dari panel kiri atau tambah custom
                            produk.
                        </p>
                    </div>
                ) : (
                    cart.map((item) => (
                        <div
                            key={item.key}
                            className="flex flex-col gap-2 rounded-lg border bg-background/60 p-2.5 text-xs"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-bold text-primary">
                                        {item.name.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-foreground">
                                            {item.name}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground tabular-nums">
                                            {formatRupiah(item.unit_price)} /
                                            pcs
                                        </p>
                                        {item.description ? (
                                            <p className="truncate text-[10px] text-muted-foreground italic">
                                                {item.description}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                <span className="shrink-0 font-semibold text-foreground tabular-nums">
                                    {formatRupiah(item.qty * item.unit_price)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                                <div className="inline-flex items-center rounded-md border bg-card">
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="size-6 rounded-r-none"
                                        aria-label={`Kurangi ${item.name}`}
                                        onClick={() =>
                                            onUpdateItemQty(item.key, -1)
                                        }
                                    >
                                        <Minus className="size-3" />
                                    </Button>
                                    <span className="min-w-7 px-1.5 text-center text-[11px] font-semibold tabular-nums">
                                        {item.qty}
                                    </span>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="size-6 rounded-l-none"
                                        aria-label={`Tambah ${item.name}`}
                                        onClick={() =>
                                            onUpdateItemQty(item.key, 1)
                                        }
                                    >
                                        <Plus className="size-3" />
                                    </Button>
                                </div>

                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="size-6"
                                        aria-label={`Edit ${item.name}`}
                                        onClick={() => onEditItem(item)}
                                    >
                                        <Edit2 className="size-3" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="size-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        aria-label={`Hapus ${item.name}`}
                                        onClick={() => onRemoveItem(item.key)}
                                    >
                                        <Trash2 className="size-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
