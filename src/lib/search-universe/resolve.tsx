import { getMarketZones } from '@/lib/data';
import { universeIndexable } from './indexability';
import { buildUniverseMetadata } from './metadata';
import { requireUniversePage } from './route';
import { UniverseLandingPage } from '@/components/search-universe/LandingPage';

export async function universeMetadataFor(locale: string, path: string) {
  const page = requireUniversePage(locale, path);
  const zones = await getMarketZones();
  return buildUniverseMetadata(page, universeIndexable(page, zones));
}

export async function UniverseRoute({ locale, path }: { locale: string; path: string }) {
  const page = requireUniversePage(locale, path);
  return <UniverseLandingPage page={page} />;
}
