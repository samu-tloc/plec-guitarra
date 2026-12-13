import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

const ICONS = { info: 'info', success: 'success', warning: 'warning', danger: 'danger' } as const satisfies Record<string, IconName>;

export function Notice({ tone = 'info', children, live, icon }: { tone?: keyof typeof ICONS; children: ReactNode; live?: boolean; icon?: IconName }) {
  return (
    <div className={`notice notice--${tone}`} role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}>
      <span className="notice__icon"><Icon name={icon ?? ICONS[tone]} size={22} /></span>
      <div>{children}</div>
    </div>
  );
}
