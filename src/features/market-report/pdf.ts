import type { MarketReportPayload } from './build';

function escapePdf(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function line(text: string, y: number): string {
  return `BT /F1 11 Tf 48 ${y} Td (${escapePdf(text.slice(0, 96))}) Tj ET`;
}

export function renderMarketReportPdf(payload: MarketReportPayload, locale: 'fr' | 'en' | 'ar' = 'fr'): Uint8Array {
  const title =
    locale === 'en'
      ? `Tivela monthly market report ${payload.period}`
      : locale === 'ar'
        ? `تقرير سوق Tivela ${payload.period}`
        : `Rapport marché mensuel Tivela ${payload.period}`;
  const rows = [
    title,
    payload.notes[locale],
    `Zones: ${payload.zoneCount} · indexables: ${payload.indexableCount}`,
    `Listing cells: ${payload.listingCells} · intel rows: ${payload.intelRows}`,
    payload.insufficient.length ? `Insufficient: ${payload.insufficient.join(', ')}` : 'Samples available',
    '',
    locale === 'en' ? 'Morocco medians' : locale === 'ar' ? 'متوسطات المغرب' : 'Médianes Maroc'
  ];
  for (const zone of payload.morocco.slice(0, 12)) {
    rows.push(`${zone.city} / ${zone.name[locale]}: ${Math.round(zone.medianPricePerSqm)} ${zone.currency}/m2 · n=${zone.sampleCount}`);
  }
  rows.push('', locale === 'en' ? 'Dubai medians' : locale === 'ar' ? 'متوسطات دبي' : 'Médianes Dubaï');
  for (const zone of payload.dubai.slice(0, 12)) {
    rows.push(`${zone.name[locale]}: ${Math.round(zone.medianPricePerSqm)} ${zone.currency}/m2 · n=${zone.sampleCount}`);
  }
  rows.push('', 'https://tivela.ma');

  const content = rows.map((text, index) => line(text, 780 - index * 16)).join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj'
  ];
  let offset = 9;
  const offsets = [0];
  let body = '%PDF-1.4\n';
  for (const object of objects) {
    offsets.push(offset);
    body += `${object}\n`;
    offset += object.length + 1;
  }
  const xrefStart = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return new TextEncoder().encode(body);
}
