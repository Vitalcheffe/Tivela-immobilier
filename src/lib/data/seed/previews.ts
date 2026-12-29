import type { TrojanDemo } from '../../types';

// Pages « Cheval de Troie » de démonstration — accessibles via /preview/[slug]?token=...
// En production : générées sur mesure depuis la table `trojan_demos` et le dashboard /admin.
export const trojanDemos: TrojanDemo[] = [
  {
    id: 't1',
    slug: 'atlas-horizon',
    token: 'TIVELA-AH-2026',
    developer_name: 'Atlas Horizon Development',
    developer_role: 'Direction commerciale — Programmes Casablanca & Bouskoura',
    project_name: 'Les Jardins d’Anfa',
    accent_color: '#B89B5E',
    property_slug: 'anfa-celeste',
    headline_fr: 'Ce que Tivela déploierait autour de « Les Jardins d’Anfa »',
    headline_en: 'What Tivela would deploy around “Les Jardins d’Anfa”',
    headline_ar: 'ما ستنشره Tivela حول «حدائق أنفا»',
    is_demo: true
  },
  {
    id: 't2',
    slug: 'meridian-gulf',
    token: 'TIVELA-MG-2026',
    developer_name: 'Meridian Gulf Properties',
    developer_role: 'Board — Dubai Creek Harbour & Business Bay',
    project_name: 'Creek Horizon Towers',
    accent_color: '#8FA6A0',
    property_slug: 'creek-rise-peak',
    headline_fr: 'Ce que Tivela déploierait autour de « Creek Horizon Towers »',
    headline_en: 'What Tivela would deploy around “Creek Horizon Towers”',
    headline_ar: 'ما ستنشره Tivela حول «أبراج كريك هورايزن»',
    is_demo: true
  }
];
