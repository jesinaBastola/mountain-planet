import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { destinations, slug, type Area, type Destination } from '../data/destinations';
import { DestImage } from './DestinationArt';
import { useT, type Key } from '../i18n';
import { areaKey } from '../i18n/labels';

const AREAS: ('All' | Area)[] = ['All', 'Mountains', 'Culture', 'Wildlife'];

/** Destinations featured on the home page, in this order. */
export const POPULAR = ['Everest', 'Annapurna', 'Pokhara', 'Kathmandu', 'Janakpur', 'Upper Mustang', 'Langtang', 'Chitwan'];

export function DestinationCard({ d, className = '' }: { d: Destination; className?: string }) {
  const tr = useT();
  const label = d.name === 'Upper Mustang' ? 'Mustang' : d.name;
  return (
    <Link
      to={`/destinations/${slug(d.name)}`}
      aria-label={`${tr('ui.exploreDest')}: ${d.name}`}
      className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-[28px] bg-sage p-5 text-white shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-lift sm:p-6 ${className}`}
    >
      <DestImage d={d} alt={`${d.name}, Nepal`} className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/80 via-night/20 to-transparent" />
      <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-2 sm:inset-x-6">
        <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink backdrop-blur">
          {d.note ?? tr(areaKey(d.area))}
        </span>
        <span className="rounded-full bg-night/35 px-3 py-1 text-xs font-semibold tabular-nums text-white ring-1 ring-white/25 backdrop-blur">{d.alt}</span>
      </div>
      <h3 className="font-display text-[28px] font-semibold leading-tight">{label}</h3>
      <p className="mt-1.5 line-clamp-2 max-w-sm text-sm leading-relaxed text-white/80">{d.tagline ?? d.fact}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F3D9A8]">
        {tr('ui.exploreDest')} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      </span>
    </Link>
  );
}

/** Varied sizes for the home grid (4 columns on large screens), in POPULAR order. */
const BENTO = [
  'lg:col-span-2 lg:row-span-2', // Everest
  'lg:row-span-2', // Annapurna
  '', // Pokhara
  '', // Kathmandu
  'lg:row-span-2', // Janakpur
  'lg:col-span-2', // Mustang
  'lg:row-span-2', // Langtang
  'lg:col-span-2', // Chitwan
];

/** Home page: the eight popular destinations. A swipeable row on phones, two columns on tablets, a mosaic on desktop. */
export function PopularDestinations() {
  const list = POPULAR.map((n) => destinations.find((d) => d.name === n)).filter((d): d is Destination => Boolean(d));
  return (
    <section id="destinations" className="mx-auto mt-24 max-w-7xl px-5 sm:px-6">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Where to go</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">Destinations to discover</h2>
          <p className="mt-4 max-w-xl text-muted">From the foot of Everest to the temples of Janakpur, choose a place and we’ll show you the best ways to experience it.</p>
        </div>
        <Link to="/destinations" className="inline-flex shrink-0 items-center gap-2 self-start font-semibold text-forest-deep underline decoration-accent decoration-2 underline-offset-[6px] transition hover:decoration-forest md:self-auto">
          All destinations <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="no-scrollbar snap-row -mx-5 mt-10 flex gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-flow-dense lg:grid-cols-4 lg:auto-rows-[230px]">
        {list.map((d, i) => (
          <DestinationCard key={d.name} d={d} className={`aspect-[4/5] w-[78%] shrink-0 sm:aspect-[4/3] sm:w-auto lg:aspect-auto ${BENTO[i] ?? ''}`} />
        ))}
      </div>
    </section>
  );
}

/** Destinations page: every destination with an area filter. */
export function DestinationGrid() {
  const tr = useT();
  const [area, setArea] = useState<'All' | Area>('All');
  const list = destinations.filter((d) => area === 'All' || d.area === area);
  return (
    <section id="destinations" aria-label={tr('dest.all')} className="mx-auto mt-6 w-full max-w-[1220px] px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 shadow-card ring-1 ring-line">
        <span className="text-sm font-semibold text-ink">{tr('ui.nDest', { n: list.length })}</span>
        <div className="flex flex-wrap gap-1" role="group" aria-label={tr('ui.filterDest')}>
          {AREAS.map((a) => (
            <button key={a} onClick={() => setArea(a)} aria-pressed={area === a} className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition ${area === a ? 'bg-accent-deep text-white' : 'text-ink-soft hover:bg-canvas'}`}>{a === 'All' ? tr('cat.All') : tr(areaKey(a))}</button>
          ))}
        </div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <div key={d.name} className="flex flex-col">
            <DestinationCard d={d} className="aspect-[4/3]" />
            <p className="mt-3 px-1 text-sm text-muted"><span className="font-semibold text-ink-soft">{tr('ui.bestTime')}:</span> {d.best}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const steps = [1, 2, 3, 4, 5, 6].map((n) => [`ui.step${n}t`, `ui.step${n}`] as [Key, Key]);

export function Journey() {
  const tr = useT();
  return (
    <section className="mx-auto mt-24 max-w-7xl px-5 sm:px-6">
      <div className="relative overflow-hidden rounded-[40px] bg-sage p-8 text-ink sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/60 blur-3xl" />
        <p className="eyebrow">{tr('ui.howItWorks')}</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{tr('ui.journeyTitle')}</h2>
        <p className="mt-3 max-w-xl text-ink-soft">{tr('ui.journeyText')}</p>
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(([h, p], i) => (
            <li key={h} className="border-t border-soft-green pt-5">
              <span className="font-display text-2xl italic text-gold-deep">0{i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{tr(h)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{tr(p)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
