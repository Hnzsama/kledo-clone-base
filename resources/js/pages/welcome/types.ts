import type { LucideIcon } from 'lucide-react';

export interface WelcomeSeoProps {
    lang: string;
    siteName: string;
    title: string;
    description: string;
    keywords: string;
    robots: string;
    canonical: string;
    ogImage: string;
    ogImageAlt: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export interface WelcomePageProps {
    seo: WelcomeSeoProps;
    faqs: FaqItem[];
}

export interface HeroMetric {
    label: string;
    value: string;
}

export interface FeatureItem {
    title: string;
    description: string;
    icon: LucideIcon;
}

export interface ModuleShowcase {
    id: string;
    label: string;
    title: string;
    subtitle: string;
    icon: LucideIcon;
    highlights: string[];
    metrics: Array<{ label: string; value: string }>;
}

export interface WorkflowStep {
    step: string;
    title: string;
    description: string;
}
