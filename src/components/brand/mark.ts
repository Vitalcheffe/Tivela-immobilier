/** Original Tivela corridor mark: two facing brackets joined by a T stem. */

export const TIVELA_MARK_VIEWBOX = '0 0 64 64';

export const TIVELA_MARK_PATHS = [
  { d: 'M20 46.5 V29.2 C20 18.4 27.2 14.8 32 22.4', w: 3.6 },
  { d: 'M44 46.5 V29.2 C44 18.4 36.8 14.8 32 22.4', w: 3.6 },
  { d: 'M32 22.4 V50.2', w: 3.6 },
  { d: 'M23.2 31.2 H40.8', w: 3.6 }
] as const;

export const TIVELA_MARK_NODES = [
  { cx: 20, cy: 46.5, r: 2.8 },
  { cx: 44, cy: 46.5, r: 2.8 }
] as const;
