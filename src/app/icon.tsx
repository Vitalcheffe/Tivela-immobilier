import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

const MARK_PATHS = [
  { d: 'M10 37.2 H54', w: 1.7, o: 1 },
  { d: 'M10 34.6 V39.8', w: 1.7, o: 1 },
  { d: 'M54 34.6 V39.8', w: 1.7, o: 1 },
  { d: 'M13.2 37.2 L26.4 16.4 L35.6 25', w: 1.7, o: 1 },
  { d: 'M35.6 25 L44.8 13.4 L58 37.2', w: 1.7, o: 1 },
  { d: 'M20 37.2 L26.4 23.4 L31.9 27.5', w: 1.05, o: 0.45 },
  { d: 'M39.3 27.5 L44.8 20.5 L51.2 37.2', w: 1.05, o: 0.45 },
  { d: 'M35.6 25 V51.6', w: 1.7, o: 1 },
  { d: 'M27.2 51.6 H44', w: 1.7, o: 1 },
  { d: 'M35.6 21.9 L37.5 25 L35.6 28.1 L33.7 25 Z', w: 1.5, o: 1 }
] as const;

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FAF9F6',
          borderRadius: 6,
          border: '1px solid #E5E1D8'
        }}
      >
        <svg width="26" height="26" viewBox="0 0 64 64">
          {MARK_PATHS.map((path) => (
            <path
              key={path.d}
              d={path.d}
              fill="none"
              stroke="#111111"
              strokeWidth={path.w}
              strokeLinecap="square"
              strokeLinejoin="miter"
              opacity={path.o}
            />
          ))}
        </svg>
      </div>
    ),
    { ...size }
  );
}
