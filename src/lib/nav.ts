export const PRODUCT_NAV = [
  { href: '/collection', key: 'explore' },
  { href: '/programmes', key: 'programmes' },
  { href: '/carte', key: 'mapPrices' },
  { href: '/agences', key: 'agencies' },
  { href: '/simulateur', key: 'simulator' },
  { href: '/vendre-express', key: 'sellExpress' },
  { href: '/tarifs', key: 'pricing' },
  { href: '/workspace', key: 'workspace' }
] as const;

export type ProductNavKey = (typeof PRODUCT_NAV)[number]['key'];
