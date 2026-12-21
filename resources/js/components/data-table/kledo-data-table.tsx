import { Link } from '@inertiajs/react';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import type {
    ColumnDef,
    RowSelectionState,
    SortingState,
    VisibilityState,
} from '@tanstack/react-table';
import {
    ArrowUpDown,
    BarChart3,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Download,
    Filter,
    HelpCircle,
    ListChecks,
    MoreVertical,
    Pencil,
    PlayCircle,
    Plus,
    Printer,
    Search,
    Trash2,
    Upload,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
    KledoDateRangePicker,
    type DateRangeValue,
} from '@/components/data-table/date-range-picker';
import { startTour } from '@/lib/tours/run-tour';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface StatusTabItem {
    value: string;
    label: string;
    count?: number;
}

export interface ToolbarMenuItem {
    label: string;
    href?: string;
    onClick?: () => void;
}

export interface SummaryCardItem {
    title: string;
    value: string | number;
    badge?: string;
    subtitle?: string;
    accentColor?: 'blue' | 'amber' | 'rose' | 'emerald' | 'orange';
    icon?: ReactNode;
    onClick?: () => void;
}

interface KledoDataTableProps<TData, TValue> {
    title?: string;
    subtitle?: string;
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    statusTabs?: StatusTabItem[];
    extraStatusTabs?: StatusTabItem[];
    activeStatus?: string;
    onStatusChange?: (status: string) => void;
    searchPlaceholder?: string;
    filterContent?: ReactNode;
    initialColumnVisibility?: VisibilityState;
    viewOptions?: Array<{ value: string; label: string }>;
    activeView?: string;
    onViewChange?: (view: string) => void;
    dateRange?: DateRangeValue;
    onDateRangeChange?: (range: DateRangeValue) => void;
    reportHref?: string;
    guideItems?: ToolbarMenuItem[];
    headerExtraActions?: ReactNode;
    summaryCards?: SummaryCardItem[];
    toolbarExtraControls?: ReactNode;
    onCreate?: () => void;
    createLabel?: string;
    createMenuItems?: ToolbarMenuItem[];
    onImport?: () => void;
    importMenuItems?: ToolbarMenuItem[];
    onExport?: () => void;
    onPrint?: () => void;
    onBulkEdit?: (selectedRows: TData[], clearSelection: () => void) => void;
    onBulkDelete?: (selectedRows: TData[], clearSelection: () => void) => void;
    onRowEdit?: (row: TData) => void;
    onRowDelete?: (row: TData) => void;
    renderRowActions?: (row: TData) => ReactNode;
    getRowLabel?: (row: TData) => string;
    enableSelection?: boolean;
    emptyMessage?: string;
}

export function SortableHeader({
    label,
    onClick,
}: {
    label: string;
    onClick: () => void;
}) {
    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={onClick}
            className="-ml-3 h-8 text-xs font-medium"
        >
            {label}
            <ArrowUpDown className="ml-1.5 size-3.5 text-muted-foreground" />
        </Button>
    );
}

function getColumnLabel<TData, TValue>(
    columnDef: ColumnDef<TData, TValue>,
    fallbackId: string,
): string {
    const meta = columnDef.meta as { label?: string } | undefined;
    if (meta?.label) {
        return meta.label;
    }

    if (typeof columnDef.header === 'string' && columnDef.header.length > 0) {
        return columnDef.header;
    }

    return fallbackId;
}

export function KledoDataTable<TData, TValue>({
    title,
    subtitle,
    columns,
    data,
    statusTabs,
    extraStatusTabs,
    activeStatus = 'all',
    onStatusChange,
    searchPlaceholder = 'Cari',
    filterContent,
    initialColumnVisibility = {},
    viewOptions,
    activeView,
    onViewChange,
    dateRange,
    onDateRangeChange,
    reportHref,
    guideItems,
    headerExtraActions,
    summaryCards,
    toolbarExtraControls,
    onCreate,
    createLabel = 'Tambah',
    createMenuItems,
    onImport,
    importMenuItems,
    onExport,
    onPrint,
    onBulkEdit,
    onBulkDelete,
    onRowEdit,
    onRowDelete,
    renderRowActions,
    getRowLabel,
    enableSelection = true,
    emptyMessage = 'Belum ada data.',
}: KledoDataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        initialColumnVisibility,
    );
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [showAllSummary, setShowAllSummary] = useState(false);
    const [pendingDeleteRow, setPendingDeleteRow] = useState<TData | null>(
        null,
    );
    const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

    const clearSelection = () => setRowSelection({});

    const summaryAccentMap: Record<
        NonNullable<SummaryCardItem['accentColor']>,
        { border: string; badge: string; iconBg: string }
    > = {
        blue: {
            border: 'border-l-blue-500',
            badge: 'text-blue-400',
            iconBg: 'bg-blue-500/15 text-blue-400',
        },
        amber: {
            border: 'border-l-amber-500',
            badge: 'text-amber-400',
            iconBg: 'bg-amber-500/15 text-amber-400',
        },
        rose: {
            border: 'border-l-rose-500',
            badge: 'text-rose-400',
            iconBg: 'bg-rose-500/15 text-rose-400',
        },
        emerald: {
            border: 'border-l-emerald-500',
            badge: 'text-emerald-400',
            iconBg: 'bg-emerald-500/15 text-emerald-400',
        },
        orange: {
            border: 'border-l-orange-500',
            badge: 'text-orange-400',
            iconBg: 'bg-orange-500/15 text-orange-400',
        },
    };

    const hasRowActions = Boolean(onRowEdit || onRowDelete || renderRowActions);

    const actionsColumn: ColumnDef<TData, TValue> = {
        id: 'actions',
        header: () => <div className="text-right">Aksi</div>,
        cell: ({ row }) => (
            <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                {renderRowActions?.(row.original)}
                {onRowEdit && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title="Ubah"
                        aria-label="Ubah"
                        onClick={() => onRowEdit(row.original)}
                    >
                        <Pencil className="size-3.5" />
                    </Button>
                )}
                {onRowDelete && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:text-destructive"
                        title="Hapus"
                        aria-label="Hapus"
                        onClick={() => setPendingDeleteRow(row.original)}
                    >
                        <Trash2 className="size-3.5" />
                    </Button>
                )}
            </div>
        ),
        enableSorting: false,
        enableHiding: false,
    } as ColumnDef<TData, TValue>;

    const tableColumns: ColumnDef<TData, TValue>[] = [
        ...(enableSelection
            ? [
                  {
                      id: 'select',
                      header: ({ table }) => (
                          <Checkbox
                              checked={
                                  table.getIsAllPageRowsSelected() ||
                                  (table.getIsSomePageRowsSelected() &&
                                      'indeterminate')
                              }
                              onCheckedChange={(value) =>
                                  table.toggleAllPageRowsSelected(!!value)
                              }
                              aria-label="Pilih semua"
                          />
                      ),
                      cell: ({ row }) => (
                          <Checkbox
                              checked={row.getIsSelected()}
                              onCheckedChange={(value) =>
                                  row.toggleSelected(!!value)
                              }
                              aria-label="Pilih baris"
                          />
                      ),
                      enableSorting: false,
                      enableHiding: false,
                  } as ColumnDef<TData, TValue>,
              ]
            : []),
        ...columns,
        ...(hasRowActions ? [actionsColumn] : []),
    ];

    const table = useReactTable({
        data,
        columns: tableColumns,
        state: {
            sorting,
            globalFilter,
            columnVisibility,
            rowSelection,
        },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: {
                pageSize: 15,
            },
        },
    });

    const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((r) => r.original);

    const hideableColumns = table
        .getAllColumns()
        .filter((column) => column.getCanHide());

    const hasHeaderBar = Boolean(
        title ||
        headerExtraActions ||
        reportHref ||
        guideItems ||
        onCreate ||
        onImport ||
        importMenuItems ||
        onExport ||
        onPrint,
    );

    return (
        <div className="space-y-4">
            {hasHeaderBar && (
                <div
                    data-tour="datatable-header"
                    className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                    <div>
                        {title && (
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {title}
                            </h1>
                        )}
                        {subtitle && (
                            <p className="text-sm text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {headerExtraActions}
                            {reportHref && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="h-9 gap-1.5"
                                >
                                    <Link href={reportHref}>
                                        <BarChart3 className="size-3.5" />
                                        Laporan
                                    </Link>
                                </Button>
                            )}

                            {guideItems && guideItems.length > 0 && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 gap-1.5"
                                        >
                                            <HelpCircle className="size-3.5" />
                                            Panduan
                                            <ChevronDown className="size-3.5 opacity-60" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                startTour('datatable')
                                            }
                                            className="gap-1.5 font-medium text-primary focus:text-primary"
                                        >
                                            <PlayCircle className="size-3.5" />
                                            <span>
                                                Tur Interaktif Halaman Ini
                                            </span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        {guideItems.map((item) => (
                                            <DropdownMenuItem
                                                key={item.label}
                                                onClick={item.onClick}
                                                asChild={Boolean(item.href)}
                                            >
                                                {item.href ? (
                                                    <Link href={item.href}>
                                                        {item.label}
                                                    </Link>
                                                ) : (
                                                    <span>{item.label}</span>
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {onCreate && (
                                <div
                                    data-tour="datatable-create"
                                    className="inline-flex items-center"
                                >
                                    <Button
                                        size="sm"
                                        className={
                                            createMenuItems?.length
                                                ? 'h-9 gap-1.5 rounded-r-none bg-blue-600 text-white hover:bg-blue-700'
                                                : 'h-9 gap-1.5 bg-blue-600 text-white hover:bg-blue-700'
                                        }
                                        onClick={onCreate}
                                    >
                                        <Plus className="size-3.5" />
                                        {createLabel}
                                    </Button>
                                    {createMenuItems &&
                                        createMenuItems.length > 0 && (
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        size="sm"
                                                        className="h-9 rounded-l-none border-l border-blue-500 bg-blue-600 px-2 text-white hover:bg-blue-700"
                                                    >
                                                        <ChevronDown className="size-3.5" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    {createMenuItems.map(
                                                        (item) => (
                                                            <DropdownMenuItem
                                                                key={item.label}
                                                                onClick={
                                                                    item.onClick
                                                                }
                                                            >
                                                                {item.label}
                                                            </DropdownMenuItem>
                                                        ),
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        )}
                                </div>
                            )}

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-9"
                                    >
                                        <MoreVertical className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {onExport && (
                                        <DropdownMenuItem onClick={onExport}>
                                            Ekspor CSV
                                        </DropdownMenuItem>
                                    )}
                                    {onPrint && (
                                        <DropdownMenuItem onClick={onPrint}>
                                            Cetak Daftar
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {(importMenuItems?.length ||
                            onImport ||
                            onExport ||
                            onPrint) && (
                            <div className="flex flex-wrap items-center gap-2">
                                {importMenuItems &&
                                importMenuItems.length > 0 ? (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 gap-1.5 text-xs"
                                            >
                                                <Upload className="size-3.5" />
                                                Import / Ekspor
                                                <ChevronDown className="size-3.5 opacity-60" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-52"
                                        >
                                            {importMenuItems.map((item) => (
                                                <DropdownMenuItem
                                                    key={item.label}
                                                    onClick={item.onClick}
                                                >
                                                    {item.label}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                ) : (
                                    <>
                                        {onImport && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 gap-1.5 text-xs"
                                                onClick={onImport}
                                            >
                                                <Upload className="size-3.5" />
                                                Import
                                            </Button>
                                        )}
                                        {onExport && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 gap-1.5 text-xs"
                                                onClick={onExport}
                                            >
                                                <Download className="size-3.5" />
                                                Ekspor
                                            </Button>
                                        )}
                                    </>
                                )}
                                {onPrint && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-1.5 text-xs"
                                        onClick={onPrint}
                                    >
                                        <Printer className="size-3.5" />
                                        Print
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {summaryCards && summaryCards.length > 0 && (
                <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {(showAllSummary
                            ? summaryCards
                            : summaryCards.slice(0, 3)
                        ).map((card) => {
                            const accent =
                                summaryAccentMap[card.accentColor ?? 'blue'];
                            return (
                                <div
                                    key={card.title}
                                    onClick={card.onClick}
                                    className={`rounded-xl border border-l-4 ${accent.border} bg-card p-4 transition-colors ${
                                        card.onClick
                                            ? 'cursor-pointer hover:bg-muted/30'
                                            : ''
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="text-xs font-medium text-muted-foreground">
                                            {card.title}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {card.badge && (
                                                <span
                                                    className={`text-[11px] font-semibold tracking-wide uppercase ${accent.badge}`}
                                                >
                                                    {card.badge}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center gap-3">
                                        {card.icon && (
                                            <div
                                                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${accent.iconBg}`}
                                            >
                                                {card.icon}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <div className="truncate text-xl font-bold tabular-nums">
                                                {card.value}
                                            </div>
                                            {card.subtitle && (
                                                <div className="truncate text-xs text-muted-foreground">
                                                    {card.subtitle}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {summaryCards.length > 3 && (
                        <div className="flex justify-center pt-1">
                            <button
                                type="button"
                                onClick={() =>
                                    setShowAllSummary((prev) => !prev)
                                }
                                className="inline-flex flex-col items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                            >
                                <span>
                                    {showAllSummary
                                        ? 'Sembunyikan'
                                        : 'Lihat Selengkapnya'}
                                </span>
                                {showAllSummary ? (
                                    <ChevronUp className="size-3.5" />
                                ) : (
                                    <ChevronDown className="size-3.5" />
                                )}
                            </button>
                        </div>
                    )}
                </div>
            )}

            <div
                data-tour="datatable-toolbar"
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
                <div className="flex flex-wrap items-center gap-2">
                    {filterContent && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 gap-1.5"
                                >
                                    <Filter className="size-3.5" />
                                    Filter
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                align="start"
                                className="w-[620px] max-w-[94vw] p-4"
                            >
                                {filterContent}
                            </PopoverContent>
                        </Popover>
                    )}

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-9"
                                title="Tampilkan Data"
                                aria-label="Tampilkan Data"
                            >
                                <ListChecks className="size-4" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent
                            align="start"
                            className="w-[460px] max-w-[90vw] p-4"
                        >
                            <p className="mb-3 text-sm font-semibold">
                                Tampilkan Data
                            </p>
                            <div className="grid max-h-[340px] grid-cols-1 gap-x-6 gap-y-2.5 overflow-y-auto sm:grid-cols-2">
                                {hideableColumns.map((column) => {
                                    const label = getColumnLabel(
                                        column.columnDef,
                                        column.id,
                                    );
                                    const switchId = `col-toggle-${column.id}`;

                                    return (
                                        <div
                                            key={column.id}
                                            className="flex items-center gap-2.5"
                                        >
                                            <Switch
                                                id={switchId}
                                                checked={column.getIsVisible()}
                                                onCheckedChange={(value) =>
                                                    column.toggleVisibility(
                                                        !!value,
                                                    )
                                                }
                                            />
                                            <Label
                                                htmlFor={switchId}
                                                className="cursor-pointer text-xs font-normal"
                                            >
                                                {label}
                                            </Label>
                                        </div>
                                    );
                                })}
                            </div>
                        </PopoverContent>
                    </Popover>

                    {viewOptions && viewOptions.length > 0 && (
                        <Select
                            value={activeView ?? viewOptions[0].value}
                            onValueChange={(v) => onViewChange?.(v)}
                        >
                            <SelectTrigger className="h-9 w-auto min-w-[130px] text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {viewOptions.map((opt) => (
                                    <SelectItem
                                        key={opt.value}
                                        value={opt.value}
                                    >
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {toolbarExtraControls}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-56">
                        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                        <Input
                            value={globalFilter ?? ''}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-9 pl-8 text-sm"
                        />
                    </div>

                    {onDateRangeChange && (
                        <KledoDateRangePicker
                            value={dateRange}
                            onChange={onDateRangeChange}
                        />
                    )}
                </div>
            </div>

            {(statusTabs && statusTabs.length > 0) ||
            (selectedRows.length > 0 && (onBulkEdit || onBulkDelete)) ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        {statusTabs && statusTabs.length > 0 && (
                            <Tabs
                                value={activeStatus}
                                onValueChange={(val) => onStatusChange?.(val)}
                            >
                                <TabsList className="h-auto flex-wrap justify-start gap-1">
                                    {statusTabs.map((tab) => (
                                        <TabsTrigger
                                            key={tab.value}
                                            value={tab.value}
                                            className="gap-1.5 text-xs"
                                        >
                                            <span>{tab.label}</span>
                                            {tab.count !== undefined && (
                                                <Badge
                                                    variant="secondary"
                                                    className="h-4 px-1 text-[10px]"
                                                >
                                                    {tab.count}
                                                </Badge>
                                            )}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        )}

                        {extraStatusTabs && extraStatusTabs.length > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-9 gap-1.5 text-xs"
                                    >
                                        Lainnya
                                        <ChevronDown className="size-3.5 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                    {extraStatusTabs.map((tab) => (
                                        <DropdownMenuItem
                                            key={tab.value}
                                            onClick={() =>
                                                onStatusChange?.(tab.value)
                                            }
                                        >
                                            {tab.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>

                    {selectedRows.length > 0 &&
                        (onBulkEdit || onBulkDelete) && (
                            <div className="flex flex-wrap items-center gap-2">
                                {onBulkEdit && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-1.5 text-xs"
                                        onClick={() =>
                                            onBulkEdit(
                                                selectedRows,
                                                clearSelection,
                                            )
                                        }
                                    >
                                        <Pencil className="size-3.5" />
                                        Ubah Massal ({selectedRows.length})
                                    </Button>
                                )}
                                {onBulkDelete && (
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        className="h-8 gap-1.5 text-xs"
                                        onClick={() =>
                                            setConfirmBulkDelete(true)
                                        }
                                    >
                                        <Trash2 className="size-3.5" />
                                        Hapus Massal ({selectedRows.length})
                                    </Button>
                                )}
                            </div>
                        )}
                </div>
            ) : null}

            <div
                data-tour="datatable-table"
                className="rounded-md border bg-card"
            >
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && 'selected'
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={tableColumns.length}
                                    className="h-40 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2 py-4">
                                        <Search className="size-8 text-muted-foreground/50" />
                                        <p className="text-sm text-muted-foreground">
                                            {emptyMessage}
                                        </p>
                                        {onCreate && (
                                            <Button
                                                size="sm"
                                                className="mt-1 h-8 gap-1 bg-blue-600 text-xs text-white hover:bg-blue-700"
                                                onClick={onCreate}
                                            >
                                                <Plus className="size-3.5" />
                                                {createLabel}
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <div className="text-xs text-muted-foreground">
                    Menampilkan {table.getRowModel().rows.length} dari{' '}
                    {table.getFilteredRowModel().rows.length} data
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                            Baris
                        </span>
                        <Select
                            value={String(table.getState().pagination.pageSize)}
                            onValueChange={(value) =>
                                table.setPageSize(Number(value))
                            }
                        >
                            <SelectTrigger className="h-8 w-[70px] text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent side="top" align="end">
                                {[15, 25, 50, 100].map((size) => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <ChevronLeft className="size-4" />
                        </Button>
                        <span className="px-2 text-xs">
                            Hal {table.getState().pagination.pageIndex + 1} /{' '}
                            {Math.max(1, table.getPageCount())}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <Dialog
                open={pendingDeleteRow !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDeleteRow(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Hapus Data</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <span className="font-semibold text-foreground">
                                {pendingDeleteRow
                                    ? (getRowLabel?.(pendingDeleteRow) ??
                                      'data ini')
                                    : 'data ini'}
                            </span>
                            ? Data dihapus menggunakan soft delete sehingga
                            referensi yang sudah terpasang tetap aman.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPendingDeleteRow(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (pendingDeleteRow && onRowDelete) {
                                    onRowDelete(pendingDeleteRow);
                                }
                                setPendingDeleteRow(null);
                                clearSelection();
                            }}
                        >
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={confirmBulkDelete}
                onOpenChange={setConfirmBulkDelete}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Hapus Massal</DialogTitle>
                        <DialogDescription>
                            Yakin ingin menghapus{' '}
                            <span className="font-semibold text-foreground">
                                {selectedRows.length} data terpilih
                            </span>
                            ? Data akan di-soft delete dan transaksi/referensi
                            terkait tetap aman.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmBulkDelete(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (onBulkDelete && selectedRows.length > 0) {
                                    onBulkDelete(selectedRows, clearSelection);
                                }
                                setConfirmBulkDelete(false);
                            }}
                        >
                            Ya, Hapus ({selectedRows.length})
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
