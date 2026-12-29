import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0A0A0A'
        }}
      >
        <div
          style={{
            width: 118,
            height: 118,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '4px solid #C5A059',
            position: 'relative'
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '3px solid #F4EFE4'
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                background: '#C5A059',
                transform: 'rotate(45deg)'
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
