/** Shared building blocks for listing and detail pages: section title, card rail, tour card and page band. */
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ChevronRight as Crumb, Clock, MapPin, Mountain } from 'lucide-react';
import type { Tour } from '../data/tours';
import { wrap } from '../lib/portal';
import { useI18n } from '../i18n';
import { catKey, diffKey } from '../i18n/labels';

/** Section title: serif heading, optional sub-line, and a "View all" link or other controls on the right. */
export function Title({ id, children, sub, link, right, as: H = 'h2' }: { id?: string; children: ReactNode; sub?: string; link?: { to: string; label?: string }; right?: ReactNode; as?: 'h2' | 'h3' }) {
  const { t } = useI18n();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <H id={id} className="font-display text-[26px] leading-tight text-ink sm:text-[32px]">{children}</H>
        {sub && <p className="mt-1.5 text-[15px] text-muted">{sub}</p>}
      </div>
      {right}
      {link && (
        <Link to={link.to} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-accent-deep hover:text-brand">
          <span className="link-underline">{link.label ?? t('common.viewAll')}</span> <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
}

/** Horizontal scroller with previous/next buttons (buttons only on larger screens; phones swipe). */
export function Rail({ children, label }: { children: ReactNode; label: string }) {
  const { t, dir } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: 1 | -1) => ref.current?.scrollBy({ left: d * (dir === 'rtl' ? -1 : 1) * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  const btn = 'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink shadow-card ring-1 ring-line transition hover:bg-brand hover:text-white hover:ring-brand md:grid';
  return (
    <div className="relative">
      <button type="button" onClick={() => go(-1)} aria-label={`${t('common.previous')}: ${label}`} className={`${btn} -start-5`}><ChevronLeft className="h-5 w-5 rtl:rotate-180" /></button>
      <div ref={ref} className="snap-row no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">{children}</div>
      <button type="button" onClick={() => go(1)} aria-label={`${t('common.next')}: ${label}`} className={`${btn} -end-5`}><ChevronRight className="h-5 w-5 rtl:rotate-180" /></button>
    </div>
  );
}

/**
 * Tour card: photo, category, title, length, region and difficulty, and the published "From" price.
 * (Star ratings in tours.ts are not shown: they could not be verified.)
 */
export function TourCard({ t: tour, className = '' }: { t: Tour; className?: string }) {
  const { t, num } = useI18n();
  return (
    <Link to={`/tour/${tour.slug}`} className={`group flex flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-line transition duration-500 hover:-translate-y-1 hover:shadow-lift ${className}`}>
      <span className="relative block aspect-[4/3] overflow-hidden">
        <img src={tour.img} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" />
        <span className="absolute start-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-semibold text-[#0F2230] backdrop-blur">{t(catKey(tour.category))}</span>
      </span>
      <span className="flex flex-1 flex-col p-5">
        <b className="line-clamp-2 font-display text-[19px] font-semibold leading-snug text-ink">{tour.title}</b>
        <span className="mb-5 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {tour.days === 1 ? t('common.day') : t('common.days', { n: tour.days })}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> <span className="truncate">{tour.region}</span></span>
          <span className="inline-flex items-center gap-1.5"><Mountain className="h-3.5 w-3.5" /> {t(diffKey(tour.difficulty))}</span>
        </span>
        <span className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <span className="text-[12px] text-muted">{t('common.from')} <b className="block text-[19px] font-bold text-ink" dir="ltr">US${num(tour.price)}</b></span>
          <span className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-accent-deep">{t('pkg.view')} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" /></span>
        </span>
      </span>
    </Link>
  );
}

/** Calm page header for inner pages: breadcrumb, serif title, sub-line and optional extra content. */
export function PageBand({ title, sub, crumbs, children }: { title: ReactNode; sub?: ReactNode; crumbs: { label: string; to?: string }[]; children?: ReactNode; /** Kept for older callers. */ img?: string }) {
  const { t } = useI18n();
  return (
    <section className="topo relative border-b border-line bg-canvas">
      <div className={`${wrap} py-10 sm:py-14`}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
          <Link to="/" className="hover:text-ink">{t('nav.home')}</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              <Crumb className="h-3.5 w-3.5 opacity-60 rtl:rotate-180" />
              {c.to ? <Link to={c.to} className="hover:text-ink">{c.label}</Link> : <span aria-current="page" className="font-semibold text-ink-soft">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="mt-4 max-w-4xl font-display text-[34px] leading-[1.08] text-ink sm:text-[48px]">{title}</h1>
        {sub && <div className="mt-3 max-w-3xl text-[16px] leading-relaxed text-muted">{sub}</div>}
        {children}
      </div>
    </section>
  );
}
