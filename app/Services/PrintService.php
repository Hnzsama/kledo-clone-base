<?php

namespace App\Services;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;

class PrintService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function pdfA4(string $view, array $data, string $filename, string $paper = 'a4'): Response
    {
        return Pdf::loadView($view, $data)
            ->setPaper($paper, 'portrait')
            ->stream($this->sanitizeFilename($filename));
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function downloadPdfA4(string $view, array $data, string $filename, string $paper = 'a4'): Response
    {
        return Pdf::loadView($view, $data)
            ->setPaper($paper, 'portrait')
            ->download($this->sanitizeFilename($filename));
    }

    private function sanitizeFilename(string $filename): string
    {
        $sanitized = trim((string) preg_replace('/[\/\\\\]+/', '-', $filename));

        return $sanitized !== '' ? $sanitized : 'document.pdf';
    }
}
