import {
    endOfMonth,
    endOfYear,
    format,
    startOfMonth,
    startOfYear,
    subDays,
    subMonths,
    subYears,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { CalendarIcon, X } from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface DateRangeValue {
    from?: string;
    to?: string;
}

interface KledoDateRangePickerProps {
    value?: DateRangeValue;
    onChange?: (range: DateRangeValue) => void;
    placeholder?: string;
}

function toDate(str?: string): Date | undefined {
    if (!str) {
        return undefined;
    }
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (isoMatch) {
        const year = Number(isoMatch[1]);
        const month = Number(isoMatch[2]);
        const day = Number(isoMatch[3]);
        const localDate = new Date(year, month - 1, day);
        return Number.isNaN(localDate.getTime()) ? undefined : localDate;
    }
    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function KledoDateRangePicker({
    value,
    onChange,
    placeholder = 'Pilih rentang tanggal',
}: KledoDateRangePickerProps) {
    const [open, setOpen] = useState(false);

    const selected: DateRange | undefined =
        value?.from || value?.to
            ? { from: toDate(value?.from), to: toDate(value?.to) }
            : undefined;

    const presets: Array<{ label: string; range: () => DateRange }> = [
        {
            label: 'Kemarin',
            range: () => {
                const d = subDays(new Date(), 1);
                return { from: d, to: d };
            },
        },
        {
            label: 'Hari Ini',
            range: () => {
                const d = new Date();
                return { from: d, to: d };
            },
        },
        {
            label: 'Bulan Ini',
            range: () => ({
                from: startOfMonth(new Date()),
                to: endOfMonth(new Date()),
            }),
        },
        {
            label: 'Bulan Lalu',
            range: () => {
                const prev = subMonths(new Date(), 1);
                return { from: startOfMonth(prev), to: endOfMonth(prev) };
            },
        },
        {
            label: '7 Hari Lalu',
            range: () => ({
                from: subDays(new Date(), 7),
                to: new Date(),
            }),
        },
        {
            label: '30 Hari Lalu',
            range: () => ({
                from: subDays(new Date(), 30),
                to: new Date(),
            }),
        },
        {
            label: 'Tahun Ini',
            range: () => ({
                from: startOfYear(new Date()),
                to: endOfYear(new Date()),
            }),
        },
        {
            label: 'Tahun Lalu',
            range: () => {
                const prev = subYears(new Date(), 1);
                return { from: startOfYear(prev), to: endOfYear(prev) };
            },
        },
        {
            label: '1 Tahun Lalu',
            range: () => ({
                from: subYears(new Date(), 1),
                to: new Date(),
            }),
        },
        {
            label: '2 Tahun Lalu',
            range: () => ({
                from: subYears(new Date(), 2),
                to: new Date(),
            }),
        },
    ];

    const isPresetActive = (rangeBuilder: () => DateRange): boolean => {
        if (!value?.from || !value?.to) {
            return false;
        }
        const presetRange = rangeBuilder();
        const presetFrom = presetRange.from
            ? format(presetRange.from, 'yyyy-MM-dd')
            : '';
        const presetTo = presetRange.to
            ? format(presetRange.to, 'yyyy-MM-dd')
            : '';
        return value.from === presetFrom && value.to === presetTo;
    };

    const emitRange = (range?: DateRange) => {
        onChange?.({
            from: range?.from ? format(range.from, 'yyyy-MM-dd') : '',
            to: range?.to ? format(range.to, 'yyyy-MM-dd') : '',
        });
    };

    const labelText = selected?.from
        ? selected.to
            ? `${format(selected.from, 'dd/MM/yyyy')} – ${format(selected.to, 'dd/MM/yyyy')}`
            : format(selected.from, 'dd/MM/yyyy')
        : placeholder;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-9 min-w-[190px] justify-between gap-2 text-xs font-normal"
                >
                    <span className="flex min-w-0 items-center gap-2">
                        <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">{labelText}</span>
                    </span>
                    {selected?.from ? (
                        <span
                            role="button"
                            tabIndex={0}
                            aria-label="Hapus rentang tanggal"
                            className="inline-flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            onPointerDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                emitRange(undefined);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    emitRange(undefined);
                                }
                            }}
                        >
                            <X className="size-3" />
                        </span>
                    ) : null}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto overflow-hidden p-0">
                <div className="flex flex-col sm:flex-row">
                    <div className="flex flex-col gap-0.5 border-b bg-muted/20 p-2.5 sm:w-40 sm:border-r sm:border-b-0">
                        {presets.map((preset) => {
                            const active = isPresetActive(preset.range);
                            return (
                                <Button
                                    key={preset.label}
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        'h-8 justify-start px-2.5 text-xs font-normal',
                                        active &&
                                            'bg-accent font-medium text-accent-foreground',
                                    )}
                                    onClick={() => {
                                        emitRange(preset.range());
                                        setOpen(false);
                                    }}
                                >
                                    {preset.label}
                                </Button>
                            );
                        })}
                    </div>
                    <Calendar
                        mode="range"
                        numberOfMonths={2}
                        locale={idLocale}
                        weekStartsOn={1}
                        showOutsideDays={false}
                        defaultMonth={selected?.from}
                        selected={selected}
                        onSelect={(range) => emitRange(range)}
                        className="p-3.5"
                    />
                </div>
            </PopoverContent>
        </Popover>
    );
}
