/**
 * Iconos propios en SVG (sustituyen a los emojis). Trazo de 2 px, esquinas redondeadas,
 * heredan el color del texto (currentColor) salvo los «de color» (llama, púa).
 */
const P: Record<string, string> = {
  tour: '<path d="M4 20V7l8-3 8 3v13"/><path d="M8 20v-6h8v6M2 20h20"/><circle cx="12" cy="9.5" r="1.3" fill="currentColor" stroke="none"/>',
  music: '<path d="M9 18V5l11-2v12"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="17.5" cy="15" r="2.6" fill="currentColor"/>',
  train: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12l4-5"/><path d="M12 3.5v2M20.5 12h-2M3.5 12h2M6 6l1.4 1.4M18 6l-1.4 1.4"/>',
  progress: '<path d="M5 21V4l13 4-13 4"/>',
  plec: '<path d="M12 21c-1 0-7-6.5-7.5-11.5C4 5.5 7 3 12 3s8 2.5 7.5 6.5C19 14.5 13 21 12 21z"/><circle cx="9.5" cy="9.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" stroke="none"/><path d="M9.5 13c1.5 1.2 3.5 1.2 5 0"/>',
  fans: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20c.5-4 3-6 5.5-6s5 2 5.5 6M13 15.5c1-1 2.2-1.5 3.5-1.5 2.2 0 4.2 1.7 4.6 5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  guitar: '<path d="M14 10l6-6M18 2.5l3.5 3.5"/><path d="M11.5 8.5c-1.6-.3-3.4.1-4.6 1.3-1 1-1 2.3-.6 3.4-1.7.1-2.9.8-3.5 2-1 2.2.6 5 3 5.4 2.3.4 4-1.1 4.4-2.9 1.2.4 2.5.3 3.5-.7 1.2-1.2 1.6-3 1.3-4.6"/><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor" stroke="none"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
  warning: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="1.1" fill="currentColor" stroke="none"/>',
  danger: '<circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
  beta: '<path d="M9 3h6M10 3v6l-5 9.5c-.6 1.1.2 2.5 1.5 2.5h11c1.3 0 2.1-1.4 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  stop: '<rect x="5.5" y="5.5" width="13" height="13" rx="2" fill="currentColor"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/>',
  tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l5 1c1.2.3 2 1.3 1.9 2.5l-.6 5.5H10l-4-4.5c-.6-.7-.5-1.7.2-2.2.6-.4 1.4-.3 2 .2L9 13.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1.2-5.2-3.2L3.5 14c-.5-.9 0-2 1-2.2.7-.1 1.3.2 1.7.8L8 15"/>',
  metronome: '<path d="M8.5 3.5h7l3.5 17H5z"/><path d="M12 15l5-9M5.8 16.5h12.4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H6M11 6l-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  sunglasses: '<path d="M2 9h20"/><path d="M2.5 9c0 4 1.5 6 4.5 6s4-2 4-5V9zM13 9v1c0 3 1 5 4 5s4.5-2 4.5-6z" fill="currentColor"/>',
  bandana: '<path d="M3 12.5C6 8 18 8 21 12.5l-1.2 2.2C16.5 11 7.5 11 4.2 14.7z" fill="currentColor"/><path d="M19.8 13.5l2.7 2.5-3.3.8M19.5 14.5l1 3.5"/><circle cx="9" cy="11.3" r=".8" fill="#fff" stroke="none"/><circle cx="12" cy="10.6" r=".8" fill="#fff" stroke="none"/><circle cx="15" cy="11.3" r=".8" fill="#fff" stroke="none"/>',
  hat: '<path d="M3 16c3 1.5 15 1.5 18 0"/><path d="M6.5 15.5C6 10 8 6 12 6s6 4 5.5 9.5" /><path d="M6.6 13.2c3 1 7.8 1 10.8 0"/>',
};

export type IconName = keyof typeof P | 'flame' | 'pick';

export function Icon({ name, size = 20, label, className }: { name: IconName; size?: number; label?: string; className?: string }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  if (name === 'flame')
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...a11y}>
        <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="var(--c-red)" stroke="var(--c-ink)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 13c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1-2 0 1 1 1 1 1 0-2 0-3 1-4z" fill="var(--c-brass-hi)" />
      </svg>
    );
  if (name === 'pick')
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...a11y}>
        <path d="M12 22c-1 0-8-7-8.6-12.5C3 5 6.5 2.5 12 2.5S21 5 20.6 9.5C20 15 13 22 12 22z" fill="var(--c-amber)" stroke="var(--c-ink)" strokeWidth="1.6" />
        <path d="M7 6.5c1-1.5 3-2 4.5-2" stroke="#f6c27a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...a11y}
      dangerouslySetInnerHTML={{ __html: P[name] ?? '' }}
    />
  );
}
