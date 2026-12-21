import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import * as React from 'react';
import { type DayButtonProps, DayPicker } from 'react-day-picker';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function CalendarDayButton({
    className,
    day: _day,
    modifiers,
    ...props
}: DayButtonProps) {
    const ref = React.useRef<HTMLButtonElement>(null);

    React.useEffect(() => {
        if (modifiers.focused) {
            ref.current?.focus();
        }
    }, [modifiers.focused]);

    return (
        <button
            ref={ref}
            type="button"
            data-selected-single={
                modifiers.selected &&
                !modifiers.range_start &&
                !modifiers.range_end &&
                !modifiers.range_middle
            }
            data-range-start={modifiers.range_start}
            data-range-end={modifiers.range_end}
            data-range-middle={modifiers.range_middle}
            className={cn(
                buttonVariants({ variant: 'ghost' }),
                'size-8 p-0 font-normal rounded-md transition-colors hover:bg-accent hover:text-accent-foreground',
                'data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-primary data-[selected-single=true]:hover:text-primary-foreground',
                'data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-start=true]:hover:bg-primary data-[range-start=true]:hover:text-primary-foreground data-[range-start=true]:rounded-md',
                'data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-end=true]:hover:bg-primary data-[range-end=true]:hover:text-primary-foreground data-[range-end=true]:rounded-md',
                'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-transparent data-[range-middle=true]:text-accent-foreground data-[range-middle=true]:hover:bg-primary/15',
                className,
            )}
            {...props}
        />
    );
}

function Calendar({
    className,
    classNames,
    components,
    showOutsideDays = true,
    ...props
}: React.ComponentProps<typeof DayPicker>) {
    return (
        <DayPicker
            data-slot="calendar"
            showOutsideDays={showOutsideDays}
            className={cn('p-3', className)}
            classNames={{
                months: 'relative flex flex-col gap-6 sm:flex-row',
                month: 'flex flex-col gap-3',
                month_caption: 'flex h-8 items-center justify-center px-8',
                caption_label: 'text-sm font-semibold tracking-tight',
                nav: 'pointer-events-none absolute inset-x-0 top-0 z-10 flex h-8 items-center justify-between',
                button_previous: cn(
                    buttonVariants({ variant: 'outline' }),
                    'pointer-events-auto size-7 bg-background p-0 opacity-75 shadow-none hover:opacity-100',
                ),
                button_next: cn(
                    buttonVariants({ variant: 'outline' }),
                    'pointer-events-auto size-7 bg-background p-0 opacity-75 shadow-none hover:opacity-100',
                ),
                month_grid: 'w-full border-collapse',
                weekdays: 'flex',
                weekday:
                    'text-muted-foreground w-8 text-center font-medium text-[0.75rem] select-none',
                week: 'mt-1 flex w-full',
                day: 'relative size-8 p-0 text-center text-sm select-none focus-within:relative focus-within:z-20',
                day_button: '',
                selected: '',
                range_start: 'rounded-l-md bg-accent',
                range_middle:
                    'rounded-none bg-accent first:rounded-l-md last:rounded-r-md',
                range_end: 'rounded-r-md bg-accent',
                today: 'rounded-md bg-accent/60 text-accent-foreground [&>button]:font-semibold',
                outside:
                    'text-muted-foreground/45 aria-selected:text-muted-foreground/60',
                disabled: 'text-muted-foreground opacity-40 pointer-events-none',
                hidden: 'invisible',
                ...classNames,
            }}
            components={{
                Chevron: ({ orientation }) =>
                    orientation === 'left' ? (
                        <ChevronLeftIcon className="size-4" />
                    ) : (
                        <ChevronRightIcon className="size-4" />
                    ),
                DayButton: CalendarDayButton,
                ...components,
            }}
            {...props}
        />
    );
}

export { Calendar };
