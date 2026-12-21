import {
    Barcode,
    LayoutGrid,
    List,
    Search,
    ShoppingBag,
    Star,
    X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/format';
import type { CategoryOption, ProductItem } from '../types';

interface CashierProductBrowserProps {
    search: string;
    onSearchChange: (value: string) => void;
    viewMode: 'grid' | 'list';
    onViewModeChange: (mode: 'grid' | 'list') => void;
    categoryFilter: string;
    onCategoryFilterChange: (category: string) => void;
    categories: CategoryOption[];
    filteredProducts: ProductItem[];
    cartQtyByProductId: Record<number, number>;
    onAddToCart: (product: ProductItem) => void;
}

function StockBadge({ qty }: { qty: number }) {
    if (qty <= 0) {
        return (
            <span className="inline-flex shrink-0 items-center rounded-full border border-destructive/40 bg-destructive/15 px-2 py-0.5 text-[10px] font-medium text-destructive">
                Habis
            </span>
        );
    }

    if (qty <= 5) {
        return (
            <span className="inline-flex shrink-0 items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 tabular-nums dark:text-amber-400">
                Stok {qty}
            </span>
        );
    }

    return (
        <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
            Stok {qty}
        </span>
    );
}

export function CashierProductBrowser({
    search,
    onSearchChange,
    viewMode,
    onViewModeChange,
    categoryFilter,
    onCategoryFilterChange,
    categories,
    filteredProducts,
    cartQtyByProductId,
    onAddToCart,
}: CashierProductBrowserProps) {
    return (
        <section
            data-tour="cashier-products"
            className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3.5 shadow-xs lg:h-[calc(100dvh-5.25rem)]"
        >
            <div className="flex shrink-0 items-center gap-2">
                <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Cari produk atau scan barcode..."
                        className="h-9 pr-14 pl-8 text-xs"
                        onKeyDown={(e) => {
                            if (
                                e.key === 'Enter' &&
                                filteredProducts.length === 1
                            ) {
                                onAddToCart(filteredProducts[0]);
                                onSearchChange('');
                            }
                        }}
                    />
                    {search.length > 0 ? (
                        <button
                            type="button"
                            aria-label="Hapus pencarian produk"
                            onClick={() => onSearchChange('')}
                            className="absolute top-2.5 right-8 rounded-sm text-muted-foreground hover:text-foreground"
                        >
                            <X className="size-4" />
                        </button>
                    ) : null}
                    <Barcode className="pointer-events-none absolute top-2.5 right-2.5 size-4 text-muted-foreground" />
                </div>

                <div className="inline-flex shrink-0 rounded-lg border bg-muted/30 p-0.5">
                    <Button
                        type="button"
                        size="icon"
                        variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                        className="size-7"
                        aria-label="Tampilan grid"
                        onClick={() => onViewModeChange('grid')}
                    >
                        <LayoutGrid className="size-3.5" />
                    </Button>
                    <Button
                        type="button"
                        size="icon"
                        variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                        className="size-7"
                        aria-label="Tampilan daftar"
                        onClick={() => onViewModeChange('list')}
                    >
                        <List className="size-3.5" />
                    </Button>
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-1.5">
                <Button
                    type="button"
                    size="sm"
                    variant={categoryFilter === 'all' ? 'default' : 'outline'}
                    className="h-7 rounded-full px-3 text-xs"
                    onClick={() => onCategoryFilterChange('all')}
                >
                    Semua
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant={
                        categoryFilter === 'favorites' ? 'default' : 'outline'
                    }
                    className="h-7 gap-1 rounded-full px-3 text-xs"
                    onClick={() => onCategoryFilterChange('favorites')}
                >
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    Favorit
                </Button>
                {categories.map((cat) => (
                    <Button
                        key={cat.id}
                        type="button"
                        size="sm"
                        variant={
                            categoryFilter === cat.name ? 'default' : 'outline'
                        }
                        className="h-7 rounded-full px-3 text-xs"
                        onClick={() => onCategoryFilterChange(cat.name)}
                    >
                        {cat.name}
                    </Button>
                ))}
            </div>

            {filteredProducts.length === 0 ? (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-lg border border-dashed py-14 text-center text-xs text-muted-foreground">
                    <ShoppingBag className="mb-2 size-8 opacity-40" />
                    <p className="font-medium text-foreground">
                        Tidak ada produk cocok
                    </p>
                    <p className="mt-0.5 text-[11px]">
                        Coba ubah kata kunci atau pilih kategori lain.
                    </p>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                    <div className="grid grid-cols-2 gap-2.5 p-0.5 sm:grid-cols-3 lg:grid-cols-2 2xl:grid-cols-3">
                        {filteredProducts.map((p) => {
                            const inCartQty = cartQtyByProductId[p.id] ?? 0;

                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => onAddToCart(p)}
                                    className={`group flex min-h-[112px] min-w-0 flex-col justify-between rounded-xl border p-3 text-left transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                                        inCartQty > 0
                                            ? 'border-primary/50 bg-primary/[0.04] ring-1 ring-primary/20'
                                            : 'bg-background/60 hover:border-primary/60 hover:bg-accent/40'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-start justify-between gap-1.5">
                                            <p className="line-clamp-2 text-xs leading-snug font-semibold text-foreground">
                                                {p.name}
                                            </p>
                                            {p.is_favorite || inCartQty > 0 ? (
                                                <div className="flex shrink-0 items-center gap-1">
                                                    {p.is_favorite ? (
                                                        <Star className="mt-0.5 size-3.5 fill-amber-400 text-amber-400" />
                                                    ) : null}
                                                    {inCartQty > 0 ? (
                                                        <Badge className="h-4.5 min-w-5 justify-center px-1.5 text-[10px] font-bold tabular-nums">
                                                            ×{inCartQty}
                                                        </Badge>
                                                    ) : null}
                                                </div>
                                            ) : null}
                                        </div>
                                        <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">
                                            {p.sku ?? 'Tanpa SKU'}
                                        </p>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-border/60 pt-2">
                                        <span className="truncate text-xs font-bold text-primary tabular-nums">
                                            {formatRupiah(p.sales_price)}
                                        </span>
                                        <StockBadge qty={p.qty} />
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="min-h-0 flex-1 divide-y overflow-y-auto rounded-lg border pr-0.5">
                    {filteredProducts.map((p) => {
                        const inCartQty = cartQtyByProductId[p.id] ?? 0;

                        return (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => onAddToCart(p)}
                                className="flex w-full min-w-0 items-center justify-between gap-3 px-3 py-2.5 text-left text-xs transition hover:bg-accent/40"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <p className="truncate font-semibold text-foreground">
                                            {p.name}
                                        </p>
                                        {p.is_favorite ? (
                                            <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                                        ) : null}
                                        {inCartQty > 0 ? (
                                            <Badge className="h-4.5 px-1.5 text-[10px] tabular-nums">
                                                ×{inCartQty}
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                                        <span className="truncate">
                                            {p.category_name}
                                        </span>
                                        <span>·</span>
                                        <StockBadge qty={p.qty} />
                                    </div>
                                </div>
                                <span className="shrink-0 font-bold text-primary tabular-nums">
                                    {formatRupiah(p.sales_price)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
