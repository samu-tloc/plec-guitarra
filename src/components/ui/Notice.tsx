import type { ReactNode } from 'react';

const ICONS = { info: 'ℹ️', success: '✅', warning: '⚠️', danger: '⛔' } as const;

export function Notice({ tone = 'info', children, live, icon }: { tone?: keyof typeof ICONS; children: ReactNode; live?: boolean; icon?: string }) {
  return (
    <div className={`notice notice--${tone}`} role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}>
      <span className="notice__icon" aria-hidden="true">{icon ?? ICONS[tone]}</span>
      <div>{children}</div>
    </div>
  );
}
