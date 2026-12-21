import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calculator,
    CheckCircle2,
    Clock,
    FileSpreadsheet,
    Layers,
    ShieldCheck,
    Smartphone,
    Users,
    Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import KledoLayout from '@/layouts/kledo-layout';
import { formatRupiah } from '@/lib/format';

interface Props {
    companyName: string;
    stats: {
        employees: number;
        latest_payroll_total: number;
        latest_payroll_period: string;
        pending_approvals: number;
        open_finance: number;
    };
}

const PAYROLL_FEATURES = [
    {
        title: 'Penghitungan PPh 21 otomatis',
        description:
            'Tidak perlu pusing menghitung pajak penghasilan seluruh karyawan. Modul Payroll secara otomatis mencatat PPh 21 sesuai data kepegawaian dan PTKP.',
        icon: Calculator,
        href: '/payroll/reports',
        cta: 'Lihat Laporan PPh 21',
    },
    {
        title: 'Integrasi sistem payroll dan akuntansi',
        description:
            'Proses pencatatan gaji dan seluruh tunjangan karyawan tercatat otomatis pada sistem pembukuan Kledo dalam satu platform terintegrasi.',
        icon: Layers,
        href: '/payroll/settings',
        cta: 'Atur Pemetaan Akun COA',
    },
    {
        title: 'Melakukan pencatatan presensi dan pengajuan cuti',
        description:
            'Kelola presensi harian, lokasi kerja (Kantor, Luar Kantor, WFH), serta persetujuan pengajuan cuti karyawan secara terpusat.',
        icon: Smartphone,
        href: '/payroll/presence',
        cta: 'Buka Presensi & Cuti',
    },
    {
        title: 'Pencatatan kasbon dan reimburse karyawan langsung ke pembukuan',
        description:
            'Catat semua nilai kasbon dan reimburse karyawan di modul Keuangan HR, lalu posting langsung ke jurnal akuntansi Kledo.',
        icon: Wallet,
        href: '/payroll/finance',
        cta: 'Kelola Kasbon & Reimburse',
    },
    {
        title: 'Buat dan kirim slip gaji karyawan real time',
        description:
            'Generate slip gaji bulanan dalam hitungan detik, cetak slip detail per karyawan, dan kirim ke portal ESS karyawan.',
        icon: FileSpreadsheet,
        href: '/payroll/runs',
        cta: 'Generate Payroll & Slip',
    },
    {
        title: 'Iuran BPJS Ketenagakerjaan & Kesehatan tercatat otomatis',
        description:
            'Kelola iuran BPJS Kesehatan dan Ketenagakerjaan (porsi karyawan & perusahaan) dan catat kewajibannya secara otomatis di akuntansi.',
        icon: ShieldCheck,
        href: '/payroll/employees',
        cta: 'Data Karyawan & BPJS',
    },
];

export default function PayrollLanding({ companyName, stats }: Props) {
    return (
        <KledoLayout
            breadcrumbs={[
                { title: 'Beranda', href: '/dashboard' },
                { title: 'Payroll', href: '/payroll' },
            ]}
        >
            <Head title="Payroll & HR" />

            <div className="space-y-6">
                <Card className="overflow-hidden border bg-gradient-to-br from-primary/8 via-card to-card">
                    <CardContent className="grid items-center gap-8 p-6 md:grid-cols-12 md:p-10">
                        <div className="space-y-4 md:col-span-7">
                            <Badge
                                variant="secondary"
                                className="gap-1.5 px-3 py-1"
                            >
                                <Wallet className="size-3.5 text-primary" />
                                HR &amp; Payroll Terintegrasi
                            </Badge>
                            <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
                                Proses Payroll, Absensi dan Akuntansi Bisnis
                                Anda Kini Saling Terintegrasi
                            </h1>
                            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                                Lakukan penghitungan dan pencatatan gaji,
                                tunjangan, BPJS, hingga pajak PPh 21 seluruh
                                karyawan {companyName} secara otomatis ke dalam
                                jurnal akuntansi dari ruang kerja HR &amp;
                                Payroll khusus.
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button asChild className="gap-2">
                                    <Link href="/payroll/dashboard">
                                        Buka Aplikasi Payroll
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/payroll/runs">
                                        Kelola Penggajian
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:col-span-5">
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Users className="size-3.5 text-primary" />
                                    Karyawan Aktif
                                </div>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.employees}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-background/80 p-4 shadow-xs">
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Clock className="size-3.5 text-primary" />
                                    Menunggu Approval
                                </div>
                                <p className="mt-1 text-2xl font-bold tabular-nums">
                                    {stats.pending_approvals}
                                </p>
                            </div>
                            <div className="col-span-2 rounded-xl border bg-background/80 p-4 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-muted-foreground">
                                        Payroll Terakhir (
                                        {stats.latest_payroll_period})
                                    </p>
                                    <Badge
                                        variant="secondary"
                                        className="gap-1 text-[11px]"
                                    >
                                        <CheckCircle2 className="size-3 text-emerald-500" />
                                        Terhubung
                                    </Badge>
                                </div>
                                <p className="mt-1 text-xl font-bold text-primary tabular-nums">
                                    {formatRupiah(stats.latest_payroll_total)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-3">
                    <h2 className="text-lg font-semibold tracking-tight">
                        Kemampuan Modul HR &amp; Payroll Terintegrasi
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {PAYROLL_FEATURES.map((feat) => {
                            const Icon = feat.icon;
                            return (
                                <Card
                                    key={feat.title}
                                    className="flex flex-col justify-between transition-colors hover:border-primary/40"
                                >
                                    <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                                        <div className="space-y-3">
                                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <Icon className="size-5" />
                                            </span>
                                            <h3 className="text-sm leading-snug font-semibold">
                                                {feat.title}
                                            </h3>
                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                {feat.description}
                                            </p>
                                        </div>

                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="w-full justify-between"
                                        >
                                            <Link href={feat.href}>
                                                <span>{feat.cta}</span>
                                                <ArrowRight className="size-3.5" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>

                <Card className="border-primary/20 bg-muted/30">
                    <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-base font-semibold">
                                Kelola SDM, Penggajian, dan Jurnal Akuntansi
                                dalam Satu Alur Kerja
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Saldo kasbon &amp; reimburse aktif saat ini:{' '}
                                <span className="font-semibold text-foreground tabular-nums">
                                    {formatRupiah(stats.open_finance)}
                                </span>
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button asChild size="sm" variant="outline">
                                <Link href="/payroll/settings">
                                    Pemetaan Akun COA
                                </Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href="/payroll/dashboard">
                                    Masuk ke Dashboard Payroll
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </KledoLayout>
    );
}
