import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { h2 } from '../lib/uiTokens';
import { useT } from '../i18n';

/** Fades + lifts children into view once, when scrolled to. Respects reduced-motion via MotionConfig. */
export function Reveal({ children, delay = 0, className = '', y = 22, as = 'div' }: { children: ReactNode; delay?: number; className?: string; y?: number; as?: 'div' | 'li' | 'article' | 'section' }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </M>
  );
}

/** Text link with a sliding arrow, used for "View all"-style actions. */
export function ArrowLink({ to, children, className = '', light = false }: { to: string; children: ReactNode; className?: string; light?: boolean }) {
  return (
    <Link to={to} className={`group inline-flex shrink-0 items-center gap-2 text-[14.5px] font-semibold transition ${light ? 'text-white hover:text-white/80' : 'text-accent-deep hover:text-brand'} ${className}`}>
      <span className="link-underline">{children}</span>
      <span className={`grid h-8 w-8 place-items-center rounded-full ring-1 transition duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${light ? 'ring-white/30' : 'ring-line group-hover:bg-brand group-hover:text-white group-hover:ring-brand'}`}>
        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
      </span>
    </Link>
  );
}

/**
 * Section heading used across the site: eyebrow, serif title, optional text and an action on the right.
 * `dark` switches to light text for dark bands and photos.
 */
export function Heading({ eyebrow, title, text, action, center = false, dark = false, id, className = '' }: { eyebrow?: string; title: ReactNode; text?: ReactNode; action?: ReactNode; center?: boolean; dark?: boolean; id?: string; className?: string }) {
  return (
    <Reveal className={`flex flex-col gap-6 ${center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'} ${className}`}>
      <div className={`max-w-2xl ${center ? 'mx-auto' : ''}`}>
        {eyebrow && <p className={`eyebrow ${dark ? 'eyebrow-light' : ''}`}>{eyebrow}</p>}
        <h2 id={id} className={`mt-4 font-display text-[32px] leading-[1.08] sm:text-[42px] lg:text-[46px] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
        {text && <p className={`mt-4 text-[16px] leading-relaxed sm:text-[17px] ${dark ? 'text-white/70' : 'text-muted'} ${center ? 'mx-auto max-w-xl' : 'max-w-xl'}`}>{text}</p>}
      </div>
      {action}
    </Reveal>
  );
}

/** Older section heading (kept for inner pages): eyebrow, title with an accent, optional text and link. */
export function SectionHead({ eyebrow, title, accent, text, link, center = false, tone = '', id }: { eyebrow: string; title: string; accent?: string; text?: string; link?: { to: string; label: string }; center?: boolean; tone?: string; id?: string }) {
  return (
    <Reveal className={`flex flex-col gap-5 ${center ? 'items-center text-center' : 'justify-between md:flex-row md:items-end'}`}>
      <div className={`max-w-2xl ${center ? 'mx-auto' : ''}`}>
        <p className={`eyebrow ${tone}`}>{eyebrow}</p>
        <h2 id={id} className={`mt-3 ${h2}`}>
          {title} {accent && <em className="text-forest-deep">{accent}</em>}
        </h2>
        {text && <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{text}</p>}
      </div>
      {link && <ArrowLink to={link.to}>{link.label}</ArrowLink>}
    </Reveal>
  );
}

/** Small round icon badge. */
export function IconBadge({ children, className = 'bg-sky text-accent-deep' }: { children: ReactNode; className?: string }) {
  return <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${className}`}>{children}</span>;
}

/** Full-page loading state used while a page's code downloads. */
export function PageLoader() {
  const t = useT();
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="0 0 64 40" className="h-10 w-16 text-forest" aria-hidden="true">
          <path d="M2 38 L22 10 L32 22 L42 6 L62 38Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeDasharray="160" strokeDashoffset="160">
            <animate attributeName="stroke-dashoffset" values="160;0;0;160" dur="2.2s" repeatCount="indefinite" />
          </path>
        </svg>
        <span className="text-sm font-medium text-muted">{t('common.loading')}</span>
      </div>
    </div>
  );
}
