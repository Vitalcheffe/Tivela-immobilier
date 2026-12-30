import { XMLParser } from 'fast-xml-parser';
import { parseCsv } from './csv';
import { IMPORT_FIELDS, suggestMapping, type ImportField } from './import-validate';

export interface ParsedFeed {
  format: 'json' | 'xml' | 'csv';
  headers: string[];
  rows: Record<string, string>[];
}

function flatten(value: unknown, prefix = ''): Record<string, string> {
  if (value == null) return {};
  if (typeof value !== 'object') return prefix ? { [prefix]: String(value) } : {};
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item !== 'object' || item == null)) {
      return prefix ? { [prefix]: value.map(String).join('|') } : {};
    }
    const images = value
      .map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          const record = item as Record<string, unknown>;
          return String(record.url || record.src || record.href || record.image || '');
        }
        return '';
      })
      .filter(Boolean);
    return prefix ? { [prefix]: images.join('|') } : {};
  }
  const out: Record<string, string> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const next = prefix ? `${prefix}_${key}` : key;
    if (child && typeof child === 'object') Object.assign(out, flatten(child, next));
    else if (child != null) out[next] = String(child);
  }
  return out;
}

function collectObjects(node: unknown): Record<string, unknown>[] {
  if (!node) return [];
  if (Array.isArray(node)) return node.filter((item) => item && typeof item === 'object') as Record<string, unknown>[];
  if (typeof node !== 'object') return [];
  const record = node as Record<string, unknown>;
  for (const key of ['listings', 'properties', 'ads', 'adverts', 'items', 'offers', 'biens', 'annonces', 'property', 'ad', 'listing']) {
    if (record[key]) return collectObjects(record[key]);
  }
  if (record.reference || record.id || record.title || record.titre || record.price || record.prix) return [record];
  for (const child of Object.values(record)) {
    const nested = collectObjects(child);
    if (nested.length) return nested;
  }
  return [];
}

export function parseJsonFeed(text: string): ParsedFeed {
  const data = JSON.parse(text) as unknown;
  const objects = collectObjects(data);
  const rows = objects.map((item) => flatten(item));
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return { format: 'json', headers, rows };
}

export function parseXmlFeed(text: string): ParsedFeed {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    trimValues: true
  });
  const data = parser.parse(text) as unknown;
  const objects = collectObjects(data);
  const rows = objects.map((item) => flatten(item));
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return { format: 'xml', headers, rows };
}

export function parseFeedDocument(text: string, hint: 'auto' | 'xml' | 'json' = 'auto'): ParsedFeed {
  const trimmed = text.trim();
  if (hint === 'json' || (hint === 'auto' && (trimmed.startsWith('{') || trimmed.startsWith('[')))) {
    return parseJsonFeed(trimmed);
  }
  if (hint === 'xml' || (hint === 'auto' && trimmed.startsWith('<'))) {
    return parseXmlFeed(trimmed);
  }
  const csv = parseCsv(trimmed);
  return { format: 'csv', headers: csv.headers, rows: csv.rows };
}

export function feedMapping(headers: string[], extra: Record<string, string> = {}): Record<string, ImportField | ''> {
  return { ...suggestMapping(headers), ...extra } as Record<string, ImportField | ''>;
}

export { IMPORT_FIELDS };
