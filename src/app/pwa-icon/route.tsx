import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const MARK_PATHS = [
  'M10 37.2 H54',
  'M10 34.6 V39.8',
  'M54 34.6 V39.8',
  'M13.2 37.2 L26.4 16.4 L35.6 25',
  'M35.6 25 L44.8 13.4 L58 37.2',
  'M35.6 25 V51.6',
  'M27.2 51.6 H44'
];

export async function GET(request: NextRequest) {
  const size = Number(request.nextUrl.searchParams.get('size') || '192');
  const dim = size >= 512 ? 512 : 192;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FAF9F6'
        }}
      >
        <svg width={dim * 0.62} height={dim * 0.62} viewBox="0 0 64 64">
          {MARK_PATHS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#111111" strokeWidth="1.7" strokeLinecap="square" />
          ))}
        </svg>
      </div>
    ),
    { width: dim, height: dim }
  );
}
