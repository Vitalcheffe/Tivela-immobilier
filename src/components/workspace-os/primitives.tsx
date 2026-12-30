'use client';

import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export function OsPanel({
  children,
  className = '',
  strong = false
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
}) {
  return <section className={`tivela-os-panel${strong ? ' tivela-os-panel-strong' : ''} ${className}`}>{children}</section>;
}

export function OsEmpty({
  kicker,
  title,
  body,
  action
}: {
  kicker?: string;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="tivela-os-empty">
      {kicker ? <p className="tivela-os-kicker">{kicker}</p> : null}
      <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
        {title}
      </h2>
      <p className="tivela-os-lead" style={{ marginInline: 'auto' }}>
        {body}
      </p>
      {action ? <div style={{ marginTop: 18 }}>{action}</div> : null}
    </div>
  );
}

export function OsChecklist({
  title,
  items
}: {
  title: string;
  items: { id: string; label: string; done: boolean; href?: string; onClick?: () => void }[];
}) {
  return (
    <OsPanel>
      <p className="tivela-os-kicker">{title}</p>
      <div style={{ marginTop: 8 }}>
        {items.map((item) => {
          const inner = (
            <>
              <span
                aria-hidden="true"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  display: 'grid',
                  placeItems: 'center',
                  background: item.done ? '#3ccb7f' : '#e6e9ef',
                  color: item.done ? '#fff' : '#8a8f98',
                  fontSize: 12,
                  flex: '0 0 auto'
                }}
              >
                {item.done ? '✓' : ''}
              </span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</span>
            </>
          );
          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className="tivela-os-check" style={{ textDecoration: 'none', color: 'inherit' }}>
                {inner}
              </Link>
            );
          }
          return (
            <button
              key={item.id}
              type="button"
              className="tivela-os-check"
              onClick={item.onClick}
              style={{ width: '100%', background: 'transparent', border: 0, textAlign: 'start', cursor: 'pointer' }}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </OsPanel>
  );
}

export function OsBanner({ children }: { children: ReactNode }) {
  return (
    <p
      className="tivela-os-panel"
      style={{ marginBottom: 16, fontSize: 13, color: 'var(--os-muted)', padding: '12px 16px' }}
    >
      {children}
    </p>
  );
}
