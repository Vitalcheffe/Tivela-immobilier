export interface RankableListing {
  slug: string;
  city: string;
  category: string;
  base_price: number;
  currency: string;
}

export function rankRecommendations(
  listings: RankableListing[],
  signals: { favorites: string[]; viewed: string[]; city?: string | null; maxPrice?: number | null }
): RankableListing[] {
  const favorite = new Set(signals.favorites);
  const viewed = new Set(signals.viewed);
  const seedCities = new Set(
    listings.filter((item) => favorite.has(item.slug) || viewed.has(item.slug)).map((item) => item.city)
  );
  if (signals.city) seedCities.add(signals.city);

  return listings
    .filter((item) => !favorite.has(item.slug))
    .map((item) => {
      let score = 0;
      if (viewed.has(item.slug)) score += 1;
      if (seedCities.has(item.city)) score += 4;
      if (signals.maxPrice && item.base_price <= signals.maxPrice) score += 2;
      return { item, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.item.base_price - b.item.base_price)
    .slice(0, 6)
    .map((row) => row.item);
}
