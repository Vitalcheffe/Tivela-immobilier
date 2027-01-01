import type { FilterSpecification, Map as MapLibreMap } from 'maplibre-gl';

const SHIELD_LAYERS = ['highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us', 'highway-shield-us-state'];
const NEVER: FilterSpecification = ['==', ['literal', 1], 0];

/** Positron shield filters compare ref_length to a number and warn when the value is null. */
export function silenceShieldLayers(map: MapLibreMap) {
  for (const id of SHIELD_LAYERS) {
    if (!map.getLayer(id)) continue;
    try {
      map.setFilter(id, NEVER);
    } catch {
      /* Style may reject a replacement filter on some shield layers. */
    }
    map.setLayoutProperty(id, 'visibility', 'none');
  }
}
