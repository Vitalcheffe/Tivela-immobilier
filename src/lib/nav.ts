export const PRODUCT_NAV = [
  { href: '/collection', key: 'explore' },
  { href: '/carte', key: 'mapPrices' },
  { href: '/agences', key: 'agencies' },
  { href: '/vendre-express', key: 'sellExpress' },
  { href: '/tarifs', key: 'pricing' },
  { href: '/workspace', key: 'workspace' }
] as const;

export type ProductNavKey = (typeof PRODUCT_NAV)[number]['key'];
