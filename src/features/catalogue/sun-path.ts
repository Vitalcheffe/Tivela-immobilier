const ORIENTATION_DEG: Record<string, number> = {
  n: 0,
  nord: 0,
  north: 0,
  ne: 45,
  e: 90,
  est: 90,
  east: 90,
  se: 135,
  s: 180,
  sud: 180,
  south: 180,
  sw: 225,
  o: 270,
  ouest: 270,
  west: 270,
  w: 270,
  nw: 315
};

export function orientationDegrees(label: string | null | undefined): number | null {
  if (!label) return null;
  const key = label.trim().toLowerCase();
  return ORIENTATION_DEG[key] ?? null;
}

/** Azimuth solaire approximatif, 0 = nord, sens horaire. */
export function sunAzimuth(hour: number, lat: number): number {
  const clamped = Math.min(18, Math.max(6, hour));
  const day = (clamped - 6) / 12;
  const base = 90 + day * 180;
  return (base + (lat < 0 ? 180 : 0)) % 360;
}

export function sunPathPoints(lat: number): Array<{ hour: number; x: number; y: number }> {
  return [7, 9, 12, 15, 17].map((hour) => {
    const az = sunAzimuth(hour, lat);
    const rad = ((az - 90) * Math.PI) / 180;
    return { hour, x: 50 + Math.cos(rad) * 36, y: 58 - Math.sin(((hour - 6) / 12) * Math.PI) * 28 };
  });
}
