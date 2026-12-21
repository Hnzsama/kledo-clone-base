<!DOCTYPE html>
<html lang="{{ $seo['lang'] ?? str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @php
            $seoTitle = $seo['title'] ?? config('app.name', 'Test Accountant');
            $seoDescription = $seo['description'] ?? 'Platform akuntansi, manajemen inventori, Web Kasir POS, dan HR & Payroll terintegrasi.';
            $seoKeywords = $seo['keywords'] ?? 'software akuntansi, aplikasi bisnis, pos kasir, payroll';
            $seoRobots = $seo['robots'] ?? 'noindex, nofollow';
            $seoCanonical = $seo['canonical'] ?? url()->current();
            $seoSiteName = $seo['siteName'] ?? config('app.name', 'Test Accountant');
            $seoOgImage = $seo['ogImage'] ?? url('/images/og-cover.svg');
            $seoOgImageAlt = $seo['ogImageAlt'] ?? $seoTitle;
        @endphp

        <meta name="description" content="{{ $seoDescription }}" head-key="description">
        <meta name="keywords" content="{{ $seoKeywords }}" head-key="keywords">
        <meta name="robots" content="{{ $seoRobots }}" head-key="robots">
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a">
        <link rel="canonical" href="{{ $seoCanonical }}" head-key="canonical">

        <meta property="og:type" content="website" head-key="og:type">
        <meta property="og:locale" content="id_ID" head-key="og:locale">
        <meta property="og:site_name" content="{{ $seoSiteName }}" head-key="og:site_name">
        <meta property="og:title" content="{{ $seoTitle }}" head-key="og:title">
        <meta property="og:description" content="{{ $seoDescription }}" head-key="og:description">
        <meta property="og:url" content="{{ $seoCanonical }}" head-key="og:url">
        <meta property="og:image" content="{{ $seoOgImage }}" head-key="og:image">
        <meta property="og:image:width" content="1200" head-key="og:image:width">
        <meta property="og:image:height" content="630" head-key="og:image:height">
        <meta property="og:image:alt" content="{{ $seoOgImageAlt }}" head-key="og:image:alt">

        <meta name="twitter:card" content="summary_large_image" head-key="twitter:card">
        <meta name="twitter:title" content="{{ $seoTitle }}" head-key="twitter:title">
        <meta name="twitter:description" content="{{ $seoDescription }}" head-key="twitter:description">
        <meta name="twitter:image" content="{{ $seoOgImage }}" head-key="twitter:image">

        @if (! empty($seo['jsonLd']))
            <script type="application/ld+json">{!! json_encode($seo['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $seoTitle }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
