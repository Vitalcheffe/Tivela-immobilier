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
    project_name: 'Résidence Anfa Céleste',
    accent_color: '#B89B5E',
    property_slug: 'anfa-celeste',
    headline_fr: 'Ce que Tivela déploierait autour de « Résidence Anfa Céleste »',
    headline_en: 'What Tivela would deploy around “Anfa Céleste Residence”',
    headline_ar: 'ما ستنشره Tivela حول «إقامة أنفا سيليست»',
    is_demo: true
  },
  {
    id: 't2',
    slug: 'meridian-gulf',
    token: 'TIVELA-MG-2026',
    developer_name: 'Meridian Gulf Properties',
    developer_role: 'Board — Dubai Creek Harbour & Business Bay',
    project_name: 'Creek Rise — Peak Towers',
    accent_color: '#8FA6A0',
    property_slug: 'creek-rise-peak',
    headline_fr: 'Ce que Tivela déploierait autour de « Creek Rise — Peak Towers »',
    headline_en: 'What Tivela would deploy around “Creek Rise — Peak Towers”',
    headline_ar: 'ما ستنشره Tivela حول «كريك رايز — أبراج بيك»',
    is_demo: true
  }
];
