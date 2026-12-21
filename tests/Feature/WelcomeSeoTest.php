<?php

test('welcome page renders comprehensive server-side seo metadata and json-ld', function () {
    $response = $this->get(route('home'));

    $response->assertOk();

    $content = $response->getContent();

    expect($content)
        ->toContain('lang="id"')
        ->toContain('<meta name="description"')
        ->toContain('<meta name="robots" content="index, follow')
        ->toContain('<link rel="canonical"')
        ->toContain('property="og:title"')
        ->toContain('property="og:description"')
        ->toContain('property="og:image"')
        ->toContain('name="twitter:card"')
        ->toContain('application/ld+json')
        ->toContain('SoftwareApplication')
        ->toContain('FAQPage')
        ->toContain('Organization');
});

test('sitemap xml returns valid urlset containing home url', function () {
    $response = $this->get(route('sitemap'));

    $response->assertOk();
    expect((string) $response->headers->get('Content-Type'))->toContain('application/xml');

    $body = $response->getContent();
    expect($body)
        ->toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
        ->toContain('<loc>')
        ->toContain('</urlset>');
});
