import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface ContactOption {
    id: number;
    name: string;
    company_name?: string | null;
}

interface ContactComboboxProps {
    contacts: ContactOption[];
    value: number | null;
    onChange: (value: number) => void;
    placeholder?: string;
}

export function ContactCombobox({
    contacts,
    value,
    onChange,
    placeholder = 'Pilih kontak',
}: ContactComboboxProps) {
    const [open, setOpen] = useState(false);
    const selected = contacts.find((c) => c.id === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between font-normal"
                >
                    <span className="truncate">
                        {selected
                            ? selected.company_name
                                ? `${selected.name} (${selected.company_name})`
                                : selected.name
                            : placeholder}
                    </span>
                    <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[320px] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Cari kontak..." />
                    <CommandList>
                        <CommandEmpty>Kontak tidak ditemukan.</CommandEmpty>
                        <CommandGroup>
                            {contacts.map((contact) => (
                                <CommandItem
                                    key={contact.id}
                                    value={`${contact.name} ${contact.company_name ?? ''}`}
                                    onSelect={() => {
                                        onChange(contact.id);
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            'mr-2 size-4',
                                            value === contact.id
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span>{contact.name}</span>
                                        {contact.company_name && (
                                            <span className="text-xs text-muted-foreground">
                                                {contact.company_name}
                                            </span>
                                        )}
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
