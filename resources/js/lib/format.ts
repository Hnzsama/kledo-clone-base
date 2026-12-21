export function formatRupiah(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

export function exportCsv(
    filename: string,
    headers: string[],
    rows: unknown[][],
): void {
    const lines = [
        headers.join(','),
        ...rows.map((r) =>
            r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
        ),
    ];
    const blob = new Blob([lines.join('\n')], {
        type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
