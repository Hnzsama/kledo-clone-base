import { Head, usePage } from '@inertiajs/react';
import type { User } from '@/types';
import { WelcomeHero } from './welcome/components/welcome-hero';
import { WelcomeModules } from './welcome/components/welcome-modules';
import { WelcomeNavbar } from './welcome/components/welcome-navbar';
import { WelcomeWorkflowFaq } from './welcome/components/welcome-workflow-faq';
import type { WelcomePageProps } from './welcome/types';

export default function Welcome({ seo, faqs }: WelcomePageProps) {
    const page = usePage<{ auth?: { user?: User | null } }>();
    const isAuthenticated = Boolean(page.props.auth?.user);

    return (
        <>
            <Head title="Software Akuntansi, Web Kasir POS & Payroll Terintegrasi">
                <meta
                    head-key="description"
                    name="description"
                    content={seo.description}
                />
                <meta
                    head-key="keywords"
                    name="keywords"
                    content={seo.keywords}
                />
                <meta head-key="robots" name="robots" content={seo.robots} />
                <link
                    head-key="canonical"
                    rel="canonical"
                    href={seo.canonical}
                />
                <meta
                    head-key="og:title"
                    property="og:title"
                    content={seo.title}
                />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={seo.description}
                />
                <meta
                    head-key="og:url"
                    property="og:url"
                    content={seo.canonical}
                />
                <meta
                    head-key="og:image"
                    property="og:image"
                    content={seo.ogImage}
                />
                <meta
                    head-key="twitter:title"
                    name="twitter:title"
                    content={seo.title}
                />
                <meta
                    head-key="twitter:description"
                    name="twitter:description"
                    content={seo.description}
                />
                <meta
                    head-key="twitter:image"
                    name="twitter:image"
                    content={seo.ogImage}
                />
            </Head>

            <div className="min-h-screen bg-background text-foreground antialiased">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground"
                >
                    Langsung ke konten utama
                </a>

                <WelcomeNavbar
                    siteName={seo.siteName}
                    isAuthenticated={isAuthenticated}
                />

                <main id="main-content">
                    <WelcomeHero isAuthenticated={isAuthenticated} />
                    <WelcomeModules />
                    <WelcomeWorkflowFaq
                        siteName={seo.siteName}
                        faqs={faqs}
                        isAuthenticated={isAuthenticated}
                    />
                </main>
            </div>
        </>
    );
}
