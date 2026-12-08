import type { ComponentType } from 'react';
import type { IconTone } from '../lib/iconTones';

type LucideLike = ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;

/**
 * A line icon in a softly tinted rounded tile, in the brand colours (one calm style for every service).
 * Active: the tile fills with the brand colour and the icon turns white.
 * Put `group` on the parent link to get the hover lift. `tone` is kept for older callers.
 */
export default function ServiceIcon({ icon: I, size = 30, active = false, className = '' }: { icon: LucideLike; tone?: IconTone; size?: number; active?: boolean; className?: string }) {
  const icon = Math.round(size * 0.52);
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-[30%] transition duration-300 group-hover:-translate-y-0.5 ${active ? 'bg-brand text-white' : 'bg-sky text-accent-deep ring-1 ring-inset ring-accent/10'} ${className}`}
      style={{ width: size, height: size }}
    >
      <I strokeWidth={1.8} style={{ width: icon, height: icon }} />
    </span>
  );
}
