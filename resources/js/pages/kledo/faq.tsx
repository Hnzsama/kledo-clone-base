import { Head } from '@inertiajs/react';
import { HelpCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';

const FAQS = [
    {
        q: 'Bagaimana cara membuat tagihan penjualan pertama?',
        a: 'Buka menu Penjualan > Tagihan, lalu klik + Tambah, pilih pelanggan, tambahkan produk/jasa, dan klik Simpan.',
    },
    {
        q: 'Bagaimana cara mencatat pembayaran hutang atau piutang?',
        a: 'Buka halaman Tagihan Penjualan atau Tagihan Pembelian, lalu klik Catat Pembayaran pada tagihan yang masih memiliki Sisa Tagihan.',
    },
    {
        q: 'Bagaimana cara menjalankan penyusutan aset tetap?',
        a: 'Buka menu Aset Tetap, pastikan aset berstatus Terdaftar, lalu klik tombol hijau Penyusutan untuk menghitung penyusutan periode bulan berjalan.',
    },
    {
        q: 'Bagaimana cara memindahkan stok antargudang?',
        a: 'Buka menu Inventori, klik + Tambah Gudang > Transfer Gabungan atau klik + Buat Transfer pada bagian Transfer Gabungan.',
    },
];

export default function FaqPage() {
    return (
        <KledoLayout breadcrumbs={[{ title: 'FAQ', href: '/faq' }]}>
            <Head title="FAQ & Panduan" />

            <div className="space-y-4">
                <div className="rounded-xl border bg-card p-5">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        FAQ & Panduan Penggunaan
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Pertanyaan yang sering diajukan seputar penggunaan Kledo
                        Clone.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {FAQS.map((item) => (
                        <Card key={item.q}>
                            <CardHeader className="flex flex-row items-start gap-2.5">
                                <HelpCircle className="mt-0.5 size-4 shrink-0 text-primary" />
                                <CardTitle className="text-sm leading-snug">
                                    {item.q}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs leading-relaxed text-muted-foreground">
                                {item.a}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </KledoLayout>
    );
}
