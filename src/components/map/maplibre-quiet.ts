import type { FilterSpecification, Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';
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

export async function loadQuietPlanStyle(): Promise<StyleSpecification | string> {
  try {
    const style = (await fetch(STYLE_PLAN).then((response) => response.json())) as StyleSpecification;
    for (const layer of style.layers ?? []) {
      if (!SHIELD_LAYERS.includes(layer.id) || layer.type === 'background') continue;
      const next = layer as typeof layer & { filter?: FilterSpecification; layout?: Record<string, unknown> };
      next.filter = NEVER;
      next.layout = { ...(next.layout ?? {}), visibility: 'none' };
    }
    return style;
  } catch {
    return STYLE_PLAN;
  }
}
