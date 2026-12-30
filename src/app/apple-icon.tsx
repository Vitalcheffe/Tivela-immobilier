import { ImageResponse } from 'next/og';
import { TIVELA_MARK_NODES, TIVELA_MARK_PATHS } from '@/components/brand/mark';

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
          background: '#EEF1F5'
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64">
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
    ),
    { ...size }
  );
}
