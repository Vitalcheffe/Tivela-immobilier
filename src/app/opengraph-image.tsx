import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Tivela Immobilier — Maroc ↔ Émirats Arabes Unis · Immobilier d’Exception & Intelligence Marché';
export const size = { width: 1200, height: 630 };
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

async function loadBrandFonts() {
  const dir = join(process.cwd(), 'src/fonts');
  const [display, displayItalic, sans] = await Promise.all([
    readFile(join(dir, 'InstrumentSerif-Regular.ttf')),
    readFile(join(dir, 'InstrumentSerif-Italic.ttf')),
    readFile(join(dir, 'PlusJakartaSans-500.ttf'))
  ]);
  return { display, displayItalic, sans };
}

function Monogram({ sizePx }: { sizePx: number }) {
  return (
    <div
      style={{
        width: sizePx,
        height: sizePx,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#FFFFFF',
        border: '1px solid #E5E1D8',
        borderRadius: 16
      }}
    >
      <svg width={sizePx - 18} height={sizePx - 18} viewBox="0 0 64 64">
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
  );
}

export default async function OpenGraphImage() {
  const fonts = await loadBrandFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#FAF9F6',
          color: '#111111',
          padding: '56px 68px',
          border: '1px solid #E7E3DC'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Monogram sizePx={78} />
            <div
              style={{
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 26,
                letterSpacing: 10,
                color: '#111111'
              }}
            >
              TIVELA
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Plus Jakarta Sans',
              fontSize: 18,
              letterSpacing: 2.4,
              color: '#111111'
            }}
          >
            MAROC ↔ ÉMIRATS ARABES UNIS
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 1060 }}>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Instrument Serif',
              fontSize: 62,
              lineHeight: 1.05,
              color: '#111111'
            }}
          >
            Immobilier d’Exception
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Instrument Serif',
              fontSize: 62,
              lineHeight: 1.05,
              fontStyle: 'italic',
              color: '#111111'
            }}
          >
            & Intelligence Marché
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 14,
              fontFamily: 'Plus Jakarta Sans',
              fontSize: 22,
              color: '#3F3F3F'
            }}
          >
            Maroc ↔ Émirats Arabes Unis · Immobilier d’Exception & Intelligence Marché
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #E7E3DC',
            paddingTop: 22,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 18,
            color: '#5C5852'
          }}
        >
          <div style={{ display: 'flex' }}>
            Casablanca · Bouskoura · Marrakech · Rabat · Tanger · Agadir
          </div>
          <div style={{ display: 'flex' }}>Dubaï · Abu Dhabi · Ras Al Khaimah · Charjah</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Instrument Serif', data: fonts.display, style: 'normal', weight: 400 },
        { name: 'Instrument Serif', data: fonts.displayItalic, style: 'italic', weight: 400 },
        { name: 'Plus Jakarta Sans', data: fonts.sans, style: 'normal', weight: 500 }
      ]
    }
  );
}
