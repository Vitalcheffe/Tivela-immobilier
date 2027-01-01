export type FlightStopId = 'coast' | 'casablanca' | 'dubai' | 'emirates';

export type FlightCamera = {
  lng: number;
  lat: number;
  zoom: number;
  pitch: number;
  bearing: number;
};

export type FlightKeyframe = FlightCamera & {
  at: number;
  stop: FlightStopId | null;
};

/** Scroll-keyed cameras. Hold each residential stop, then climb before the corridor arc. */
export const FLIGHT_KEYFRAMES: FlightKeyframe[] = [
  { at: 0, stop: 'coast', lng: -8.05, lat: 33.42, zoom: 9.05, pitch: 58, bearing: 28 },
  { at: 0.12, stop: 'coast', lng: -8.05, lat: 33.42, zoom: 9.05, pitch: 58, bearing: 28 },
  { at: 0.26, stop: 'casablanca', lng: -7.6505, lat: 33.579, zoom: 15.15, pitch: 60, bearing: -22 },
  { at: 0.38, stop: 'casablanca', lng: -7.6505, lat: 33.579, zoom: 15.15, pitch: 60, bearing: -22 },
  { at: 0.46, stop: null, lng: -7.62, lat: 33.56, zoom: 6.4, pitch: 42, bearing: 6 },
  { at: 0.56, stop: null, lng: 18.4, lat: 29.2, zoom: 3.55, pitch: 32, bearing: 12 },
  { at: 0.64, stop: null, lng: 55.05, lat: 25.12, zoom: 7.2, pitch: 42, bearing: 18 },
  { at: 0.74, stop: 'dubai', lng: 55.209, lat: 25.058, zoom: 14.55, pitch: 60, bearing: 168 },
  { at: 0.84, stop: 'dubai', lng: 55.209, lat: 25.058, zoom: 14.55, pitch: 60, bearing: 168 },
  { at: 0.92, stop: 'dubai', lng: 55.246, lat: 25.092, zoom: 11.4, pitch: 52, bearing: 142 },
  { at: 1, stop: 'emirates', lng: 54.55, lat: 24.35, zoom: 6.85, pitch: 38, bearing: -8 }
];

export const FLIGHT_STOPS: { id: FlightStopId; zoneSlug: string; from: number; to: number }[] = [
  { id: 'coast', zoneSlug: 'ain-diab', from: 0, to: 0.16 },
  { id: 'casablanca', zoneSlug: 'anfa-prestige', from: 0.22, to: 0.4 },
  { id: 'dubai', zoneSlug: 'jvc', from: 0.7, to: 0.86 },
  { id: 'emirates', zoneSlug: 'dubai-hills', from: 0.94, to: 1 }
];

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number) {
  const delta = ((((b - a) % 360) + 540) % 360) - 180;
  return a + delta * t;
}

export function cameraAt(progress: number): FlightCamera {
  const p = clamp(progress);
  let index = 0;
  while (index < FLIGHT_KEYFRAMES.length - 2 && p > FLIGHT_KEYFRAMES[index + 1].at) index += 1;
  const from = FLIGHT_KEYFRAMES[index];
  const to = FLIGHT_KEYFRAMES[index + 1];
  const span = Math.max(0.0001, to.at - from.at);
  const t = ease(clamp((p - from.at) / span));
  return {
    lng: lerp(from.lng, to.lng, t),
    lat: lerp(from.lat, to.lat, t),
    zoom: lerp(from.zoom, to.zoom, t),
    pitch: lerp(from.pitch, to.pitch, t),
    bearing: lerpAngle(from.bearing, to.bearing, t)
  };
}

export function stopAt(progress: number): FlightStopId | null {
  const p = clamp(progress);
  return FLIGHT_STOPS.find((stop) => p >= stop.from && p <= stop.to)?.id ?? null;
}

export function scrollProgress(sectionTop: number, sectionHeight: number, viewport: number, scrollY: number) {
  const travel = Math.max(1, sectionHeight - viewport);
  return clamp((scrollY - sectionTop) / travel);
}
