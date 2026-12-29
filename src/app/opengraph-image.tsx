import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Tivela Immobilier — Casablanca ↔ Dubaï';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

async function loadBrandFonts() {
  const dir = join(process.cwd(), 'src/fonts');
  const [display, sans] = await Promise.all([
    readFile(join(dir, 'CormorantGaramond-600.ttf')),
    readFile(join(dir, 'PlusJakartaSans-500.ttf'))
  ]);
  return { display, sans };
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
          background: '#0A0A0A',
          color: '#F4EFE4',
          padding: '64px 72px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div
              style={{
                width: 72,
                height: 72,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #C5A059'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #F4EFE4'
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    background: '#C5A059',
                    transform: 'rotate(45deg)'
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 28,
                letterSpacing: 10,
                color: '#F4EFE4'
              }}
            >
              TIVELA
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Plus Jakarta Sans',
              fontSize: 20,
              letterSpacing: 3,
              color: '#C5A059'
            }}
          >
            MAROC ↔ DUBAÏ
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 1040 }}>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Cormorant Garamond',
              fontSize: 64,
              lineHeight: 1.05,
              color: '#F4EFE4'
            }}
          >
            L’immobilier d’exception,
          </div>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Cormorant Garamond',
              fontSize: 64,
              lineHeight: 1.05,
              color: '#F4EFE4'
            }}
          >
            sans frontière.
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 10,
              fontFamily: 'Plus Jakarta Sans',
              fontSize: 24,
              color: '#C5A059'
            }}
          >
            Casablanca · Bouskoura · Marrakech · Tanger · Dubaï
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(197,160,89,0.45)',
            paddingTop: 24,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 20,
            color: '#D8D0C2'
          }}
        >
          <div style={{ display: 'flex' }}>Marketplace immobilière & studio IA</div>
          <div style={{ display: 'flex' }}>immo.tivela.ma</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Cormorant Garamond', data: fonts.display, style: 'normal', weight: 600 },
        { name: 'Plus Jakarta Sans', data: fonts.sans, style: 'normal', weight: 500 }
      ]
    }
  );
}
