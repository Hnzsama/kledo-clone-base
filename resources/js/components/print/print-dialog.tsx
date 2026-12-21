import { Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface PrintDocumentLine {
    name: string;
    qty: number;
    unit?: string;
    price: number;
    total: number;
}

export interface PrintDocumentData {
    title: string;
    number: string;
    date: string;
    dueDate?: string | null;
    companyName: string;
    contactName: string;
    items: PrintDocumentLine[];
    subtotal: number;
    total: number;
    remaining?: number;
    notes?: string | null;
}

interface PrintDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    document: PrintDocumentData | null;
}

export function PrintDialog({
    open,
    onOpenChange,
    document,
}: PrintDialogProps) {
    const [format, setFormat] = useState<'a4' | 'delivery' | 'thermal'>('a4');

    if (!document) {
        return null;
    }

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>
                        Pratinjau Cetak — {document.number}
                    </DialogTitle>
                    <DialogDescription>
                        Pilih format Faktur A4, Surat Jalan, atau Struk Thermal
                        (58mm/80mm).
                    </DialogDescription>
                </DialogHeader>

                <Tabs
                    value={format}
                    onValueChange={(v) =>
                        setFormat(v as 'a4' | 'delivery' | 'thermal')
                    }
                >
                    <TabsList>
                        <TabsTrigger value="a4">Faktur A4</TabsTrigger>
                        <TabsTrigger value="delivery">Surat Jalan</TabsTrigger>
                        <TabsTrigger value="thermal">
                            Struk Thermal (80mm)
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value="a4"
                        className="mt-4 rounded-md border bg-white p-6 text-black"
                    >
                        <div className="flex justify-between border-b pb-4">
                            <div>
                                <h3 className="text-lg font-bold">
                                    {document.companyName}
                                </h3>
                                <p className="text-xs text-neutral-600">
                                    Kepada: {document.contactName}
                                </p>
                            </div>
                            <div className="text-right text-xs">
                                <p className="text-base font-bold">
                                    {document.title}
                                </p>
                                <p>No: {document.number}</p>
                                <p>Tgl: {document.date}</p>
                                {document.dueDate && (
                                    <p>Jatuh Tempo: {document.dueDate}</p>
                                )}
                            </div>
                        </div>
                        <table className="mt-4 w-full text-xs">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="py-2">Produk</th>
                                    <th className="py-2 text-right">Qty</th>
                                    <th className="py-2 text-right">Harga</th>
                                    <th className="py-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {document.items.map((item, i) => (
                                    <tr key={i} className="border-b">
                                        <td className="py-1.5">{item.name}</td>
                                        <td className="py-1.5 text-right">
                                            {item.qty} {item.unit ?? ''}
                                        </td>
                                        <td className="py-1.5 text-right">
                                            Rp{' '}
                                            {item.price.toLocaleString('id-ID')}
                                        </td>
                                        <td className="py-1.5 text-right">
                                            Rp{' '}
                                            {item.total.toLocaleString('id-ID')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="mt-4 flex justify-end text-xs">
                            <div className="w-56 space-y-1">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>
                                        Rp{' '}
                                        {document.subtotal.toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm font-bold">
                                    <span>Total</span>
                                    <span>
                                        Rp{' '}
                                        {document.total.toLocaleString('id-ID')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent
                        value="delivery"
                        className="mt-4 rounded-md border bg-white p-6 text-black"
                    >
                        <div className="flex justify-between border-b pb-4">
                            <div>
                                <h3 className="text-lg font-bold">
                                    SURAT JALAN — {document.companyName}
                                </h3>
                                <p className="text-xs text-neutral-600">
                                    Penerima: {document.contactName}
                                </p>
                            </div>
                            <div className="text-right text-xs">
                                <p>No: {document.number}</p>
                                <p>Tgl: {document.date}</p>
                            </div>
                        </div>
                        <table className="mt-4 w-full text-xs">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="py-2">Nama Barang</th>
                                    <th className="py-2 text-right">Qty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {document.items.map((item, i) => (
                                    <tr key={i} className="border-b">
                                        <td className="py-1.5">{item.name}</td>
                                        <td className="py-1.5 text-right">
                                            {item.qty} {item.unit ?? ''}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </TabsContent>

                    <TabsContent
                        value="thermal"
                        className="mt-4 flex justify-center"
                    >
                        <div className="w-[300px] rounded border bg-white p-4 font-mono text-[11px] text-black">
                            <div className="border-b border-dashed pb-2 text-center">
                                <p className="font-bold">
                                    {document.companyName}
                                </p>
                                <p>{document.number}</p>
                                <p>{document.date}</p>
                            </div>
                            <div className="my-2 space-y-1 border-b border-dashed pb-2">
                                {document.items.map((item, i) => (
                                    <div key={i}>
                                        <p>{item.name}</p>
                                        <div className="flex justify-between">
                                            <span>
                                                {item.qty} x{' '}
                                                {item.price.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </span>
                                            <span>
                                                {item.total.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between font-bold">
                                <span>TOTAL</span>
                                <span>
                                    Rp {document.total.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Tutup
                    </Button>
                    <Button onClick={handlePrint} className="gap-1.5">
                        <Printer className="size-4" />
                        Cetak
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
