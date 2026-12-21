import { Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard, login } from '@/routes';
import { WORKFLOW_STEPS } from '../data';
import type { FaqItem } from '../types';

export function WelcomeWorkflowFaq({
    siteName,
    faqs,
    isAuthenticated,
}: {
    siteName: string;
    faqs: FaqItem[];
    isAuthenticated: boolean;
}) {
    return (
        <>
            <section
                id="alur"
                aria-labelledby="workflow-heading"
                className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
            >
                <div className="mx-auto max-w-2xl text-center">
                    <Badge variant="outline" className="mb-3">
                        Alur Implementasi
                    </Badge>
                    <h2
                        id="workflow-heading"
                        className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                    >
                        Mulai Pembukuan Terstruktur dalam 3 Langkah
                    </h2>
                    <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
                        Dari konfigurasi awal hingga pelaporan keuangan siap
                        pakai, seluruh proses dirancang ringkas untuk tim
                        operasional maupun keuangan.
                    </p>
                </div>

                <ol className="mt-10 grid gap-4 md:grid-cols-3">
                    {WORKFLOW_STEPS.map((item) => (
                        <li key={item.step}>
                            <Card className="h-full border bg-card">
                                <CardContent className="space-y-3 p-6">
                                    <span className="inline-flex rounded-md bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary">
                                        Langkah {item.step}
                                    </span>
                                    <h3 className="text-base font-semibold text-foreground">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {item.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </li>
                    ))}
                </ol>
            </section>

            <section
                id="faq"
                aria-labelledby="faq-heading"
                className="border-t bg-muted/25"
            >
                <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
                    <div className="text-center">
                        <Badge variant="outline" className="mb-3">
                            Pertanyaan Umum
                        </Badge>
                        <h2
                            id="faq-heading"
                            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                        >
                            Informasi &amp; Tanya Jawab Seputar Platform
                        </h2>
                    </div>

                    <div className="mt-8 space-y-3">
                        {faqs.map((faq) => (
                            <details
                                key={faq.question}
                                className="group rounded-xl border bg-card px-5 py-4"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground">
                                    <span>{faq.question}</span>
                                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                                </summary>
                                <p className="mt-3 border-t pt-3 text-sm leading-relaxed text-muted-foreground">
                                    {faq.answer}
                                </p>
                            </details>
                        ))}
                    </div>

                    <Card className="mt-12 border bg-card shadow-sm">
                        <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                            <div className="space-y-1.5">
                                <h2 className="text-xl font-bold tracking-tight text-foreground">
                                    Siap Mengelola Operasional &amp; Keuangan
                                    Lebih Rapi?
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Masuk ke workspace perusahaan Anda dan coba
                                    seluruh modul Akuntansi, Web Kasir POS,
                                    serta Payroll.
                                </p>
                            </div>
                            <Button
                                asChild
                                size="lg"
                                className="shrink-0 gap-2"
                            >
                                <Link
                                    href={
                                        isAuthenticated ? dashboard() : login()
                                    }
                                >
                                    {isAuthenticated
                                        ? 'Buka Dashboard'
                                        : 'Masuk Sekarang'}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <footer className="border-t bg-background">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                            <AppLogoIcon className="size-4" />
                        </span>
                        <span className="font-semibold text-foreground">
                            {siteName}
                        </span>
                        <span>·</span>
                        <span>PT Nusantara Niaga Sejahtera</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                        <a href="#fitur" className="hover:text-foreground">
                            Fitur
                        </a>
                        <a href="#modul" className="hover:text-foreground">
                            Modul
                        </a>
                        <a href="#alur" className="hover:text-foreground">
                            Alur Kerja
                        </a>
                        <a href="#faq" className="hover:text-foreground">
                            FAQ
                        </a>
                        <span>
                            © {new Date().getFullYear()} {siteName}
                        </span>
                    </div>
                </div>
            </footer>
        </>
    );
}
