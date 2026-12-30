import ExcelJS from 'exceljs';
import { IMPORT_TEMPLATE_HEADERS } from './csv';

export async function parseXlsx(buffer: Buffer): Promise<{ headers: string[]; rows: Record<string, string>[] }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Uint8Array.from(buffer).buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return { headers: [], rows: [] };

  const headerRow = sheet.getRow(1);
  const headers: string[] = [];
  headerRow.eachCell({ includeEmpty: true }, (cell, col) => {
    const value = String(cell.text || cell.value || '').trim();
    headers[col - 1] = value || `colonne_${col}`;
  });

  const rows: Record<string, string>[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const item: Record<string, string> = {};
    let empty = true;
    headers.forEach((header, index) => {
      const cell = row.getCell(index + 1);
      const value = String(cell.text || cell.value || '').trim();
      item[header] = value;
      if (value) empty = false;
    });
    if (!empty) rows.push(item);
  });
  return { headers: headers.filter(Boolean), rows };
}

export async function importTemplateXlsx(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('annonces');
  sheet.addRow([...IMPORT_TEMPLATE_HEADERS]);
  sheet.addRow([
    'REF-001',
    'Villa Anfa jardin',
    'Villa familiale avec jardin, proche des ecoles et du front de mer.',
    'casablanca',
    'Anfa',
    'villa',
    8500000,
    'MAD',
    420,
    4,
    3,
    33.588,
    -7.632,
    'https://example.com/photo.jpg',
    'sale'
  ]);
  const bytes = await workbook.xlsx.writeBuffer();
  return Buffer.from(bytes);
}
