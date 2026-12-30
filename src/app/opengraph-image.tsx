import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { TIVELA_MARK_NODES, TIVELA_MARK_PATHS } from '@/components/brand/mark';

export const alt = 'Tivela Immobilier — Maroc ↔ Émirats Arabes Unis';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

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
        background: 'rgba(255,255,255,0.78)',
        borderRadius: 22
      }}
    >
      <svg width={sizePx - 18} height={sizePx - 18} viewBox="0 0 64 64">
        {TIVELA_MARK_PATHS.map((path) => (
          <path
            key={path.d}
            d={path.d}
            fill="none"
            stroke="#111114"
            strokeWidth={path.w}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {TIVELA_MARK_NODES.map((node) => (
          <circle key={`${node.cx}`} cx={node.cx} cy={node.cy} r={node.r} fill="#2F55FF" />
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
          background: 'linear-gradient(160deg, #dbeafe 0%, #eef1f5 42%, #f3e8ff 100%)',
          color: '#111114',
          padding: '56px 68px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Monogram sizePx={78} />
            <div style={{ display: 'flex', fontFamily: 'Plus Jakarta Sans', fontSize: 34, letterSpacing: -1, color: '#111114' }}>
              tivela
            </div>
          </div>
          <div style={{ display: 'flex', fontFamily: 'Plus Jakarta Sans', fontSize: 18, color: '#2F55FF' }}>
            MAROC ↔ ÉMIRATS ARABES UNIS
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 1060 }}>
          <div style={{ display: 'flex', fontFamily: 'Plus Jakarta Sans', fontSize: 58, lineHeight: 1.05, color: '#111114' }}>
            Immobilier d’exception
          </div>
          <div style={{ display: 'flex', fontFamily: 'Instrument Serif', fontSize: 58, lineHeight: 1.05, fontStyle: 'italic', color: '#2F55FF' }}>
            sur deux marchés
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(17,17,20,0.08)',
            paddingTop: 22,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 18,
            color: '#8A8F98'
          }}
        >
          <div style={{ display: 'flex' }}>Casablanca · Marrakech · Rabat · Tanger · Agadir</div>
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
