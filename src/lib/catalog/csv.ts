export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const source = text.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let field = '';
  let row: string[] = [];
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ',' || char === ';') {
      row.push(field.trim());
      field = '';
      continue;
    }
    if (char === '\n') {
      row.push(field.trim());
      field = '';
      if (row.some((cell) => cell.length > 0)) records.push(row);
      row = [];
      continue;
    }
    if (char === '\r') continue;
    field += char;
  }
  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) records.push(row);

  if (!records.length) return { headers: [], rows: [] };
  const headers = records[0].map((header, index) => header || `colonne_${index + 1}`);
  const rows = records.slice(1).map((cells) => {
    const item: Record<string, string> = {};
    headers.forEach((header, index) => {
      item[header] = cells[index] ?? '';
    });
    return item;
  });
  return { headers, rows };
}

export const IMPORT_TEMPLATE_HEADERS = [
  'reference',
  'title',
  'description',
  'city',
  'neighborhood',
  'category',
  'price',
  'currency',
  'surface',
  'bedrooms',
  'bathrooms',
  'lat',
  'lng',
  'images',
  'intent'
] as const;

export function importTemplateCsv(): string {
  const example = [
    'REF-001',
    'Villa Anfa jardin',
    'Villa familiale avec jardin, proche des ecoles et du front de mer.',
    'casablanca',
    'Anfa',
    'villa',
    '8500000',
    'MAD',
    '420',
    '4',
    '3',
    '33.588',
    '-7.632',
    'https://example.com/photo.jpg',
    'sale'
  ];
  return `${IMPORT_TEMPLATE_HEADERS.join(',')}\n${example.join(',')}\n`;
}
