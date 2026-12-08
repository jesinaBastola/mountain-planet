import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Compass, MapPin, Pause, Play, Search, CalendarRange } from 'lucide-react';
import { useI18n, type Key } from '../../i18n';
import { catKey } from '../../i18n/labels';
import type { Category } from '../../data/tours';
import { HOME_DESTINATIONS } from './data';

const EXPERIENCES: Category[] = ['Trekking', 'Culture', 'Wildlife', 'Adventure', 'Peak Climbing', 'Heli Tours'];
const LENGTHS: { id: string; k: Key }[] = [
  { id: 'short', k: 'search.short' },
  { id: 'mid', k: 'search.mid' },
  { id: 'long', k: 'search.long' },
];

/** The fixed hero background: Tengboche valley in the Everest region (large original in public/img/hero). */
const BACKGROUND = { img: '/img/hero/tengboche-valley.webp', sm: '/img/hero/tengboche-valley-sm.webp' };

/**
 * Photos for the sliding picture card beside the headline: the project's own photographs of Nepal
 * (originals stay in public/img, web copies in public/img/hero). The card is small, so the lighter
 * `sm` copy is used where there is one. `pos` keeps the subject in view.
 */
const SLIDES: { img: string; caption: Key; pos?: string }[] = [
  { img: '/img/hero/annapurna-peaks.webp', caption: 'hero.slide5', pos: 'object-[60%_50%]' },
  { img: '/img/hero/phewa-lake-sm.webp', caption: 'hero.slide2' },
  { img: '/img/hero/boudhanath.webp', caption: 'hero.slide6', pos: 'object-[50%_25%]' },
  { img: '/img/hero/chitwan-rhino.webp', caption: 'hero.slide7', pos: 'object-[62%_50%]' },
  { img: '/img/hero/lumbini-maya-devi.webp', caption: 'hero.slide8', pos: 'object-[50%_70%]' },
  { img: '/img/hero/janaki-mandir.webp', caption: 'hero.slide9' },
  { img: '/img/hero/mustang.webp', caption: 'hero.slide10', pos: 'object-[45%_50%]' },
  { img: '/img/hero/dhampus-village-sm.webp', caption: 'hero.slide4' },
  { img: '/img/hero/gokyo-lake.webp', caption: 'hero.slide11' },
  { img: '/img/hero/sarangkot-paragliding-sm.webp', caption: 'hero.slide3', pos: 'object-[60%_50%]' },
  { img: '/img/hero/tengboche-valley-sm.webp', caption: 'hero.photo' },
];
const INTERVAL = 5500; // time each photograph stays in the card
/** Photos move from top to bottom: the new one slides down into the card as the old one slides out below. */
const SLIDE = 'transition-transform duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none';

const ease = [0.2, 0.7, 0.2, 1] as const;
const rise = (delay: number) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease } });

/** A labelled select styled for the search card. */
function Field({ id, label, icon: I, value, onChange, children }: { id: string; label: string; icon: typeof MapPin; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="group relative flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-canvas focus-within:bg-canvas">
      <I className="h-5 w-5 shrink-0 text-accent-deep" strokeWidth={1.8} />
      <span className="min-w-0 flex-1">
        <span className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-muted">{label}</span>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
          className="-ms-0.5 mt-0.5 block w-full cursor-pointer truncate bg-transparent !bg-none !p-0 text-[15px] font-semibold text-ink outline-none">
          {children}
        </select>
      </span>
      <ChevronDown className="pointer-events-none h-4 w-4 shrink-0 text-muted" />
    </label>
  );
}

/**
 * Sliding picture card: photos of Nepal slide in one after another, top to bottom, inside a rounded frame.
 * Autoplays unless the visitor prefers reduced motion; pauses on hover/focus and in background tabs.
 */
function PhotoCard() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [hold, setHold] = useState(false);
  const n = SLIDES.length;
  const go = useCallback((to: number) => setIndex(((to % n) + n) % n), [n]);

  // Only the current and the next photo are downloaded; a photo is faded in once it has loaded, so the
  // card never flashes empty. The outgoing photo stays fully visible underneath while the new one fades in.
  const [wanted, setWanted] = useState<ReadonlySet<number>>(() => new Set([0, 1 % n]));
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const [shown, setShown] = useState(0);
  const [under, setUnder] = useState(-1);
  const upcoming = (index + 1) % n;
  if (!wanted.has(index) || !wanted.has(upcoming)) setWanted(new Set(wanted).add(index).add(upcoming));
  if (shown !== index && loaded.has(index)) { setUnder(shown); setShown(index); }
  const markLoaded = (i: number) => setLoaded((s) => (s.has(i) ? s : new Set(s).add(i)));

  // autoplay: move on only when the next photo is ready; a turn due in a hidden tab is retried later
  const nextReady = loaded.has(upcoming);
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!playing || hold || !nextReady) return;
    const id = window.setTimeout(() => { if (document.hidden) setWait((w) => w + 1); else setIndex(upcoming); }, INTERVAL);
    return () => window.clearTimeout(id);
  }, [playing, hold, nextReady, upcoming, shown, wait]);

  // swipe on touch screens (direction follows the reading direction)
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    const forward = document.documentElement.dir === 'rtl' ? dx > 0 : dx < 0;
    go(index + (forward ? 1 : -1));
  };

  const ctl = 'grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ring-1 ring-white/40 backdrop-blur-sm transition hover:bg-white/15 hover:ring-white/70';

  return (
    <div role="group" aria-roledescription="carousel" aria-label={t('hero.slides')}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
      className="relative h-[220px] w-full overflow-hidden rounded-[26px] bg-night shadow-[0_30px_70px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/25 sm:h-[300px] lg:h-[420px] lg:w-[360px] xl:w-[420px] short:h-[330px] short:xl:w-[380px]">
      <div aria-hidden className="absolute inset-0" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {SLIDES.map((sl, i) => wanted.has(i) && (
          <img key={sl.img} src={sl.img} alt="" data-keep decoding="async" onLoad={() => markLoaded(i)}
            className={`absolute inset-0 h-full w-full object-cover ${sl.pos ?? ''} ${
              i === shown
                ? `z-[2] translate-y-0 ${SLIDE}` // slides down into view from the top
                : i === under
                  ? `z-[1] translate-y-full ${SLIDE}` // the previous photo slides out at the bottom
                  : 'invisible z-0 -translate-y-full transition-none' // waits, hidden, above the card
            }`} />
        ))}
      </div>
      {/* caption and controls over a soft shade at the bottom of the card */}
      <div className="absolute inset-x-0 bottom-0 z-[3] bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-3.5 pt-14">
        <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white" aria-live={playing && !hold ? 'off' : 'polite'}>
          <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{t(SLIDES[shown].caption)}</span>
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <button type="button" onClick={() => go(index - 1)} aria-label={t('hero.prev')} className={ctl}>
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-1">
            {SLIDES.map((sl, i) => (
              <button key={sl.img} type="button" onClick={() => go(i)} aria-label={t('hero.goTo', { n: i + 1, total: n })} aria-current={i === index ? 'true' : undefined}
                className="grid h-5 place-items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'}`} />
              </button>
            ))}
          </span>
          <button type="button" onClick={() => go(index + 1)} aria-label={t('hero.next')} className={ctl}>
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? t('hero.pause') : t('hero.play')} className={ctl}>
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [where, setWhere] = useState('');
  const [exp, setExp] = useState('');
  const [len, setLen] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const d = HOME_DESTINATIONS.find((x) => x.id === where);
    // places without published packages (Janakpur) open their destination page instead of an empty search
    if (d?.only && !exp && !len) { navigate(d.only); return; }
    const p = new URLSearchParams();
    if (d) p.set('q', d.q);
    if (exp) p.set('cat', exp);
    if (len) p.set('dur', len);
    navigate(`/explore${p.toString() ? `?${p}` : ''}`);
  };

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[min(100svh,980px)] items-end overflow-hidden bg-night text-white">
      {/* fixed background photograph */}
      <picture aria-hidden>
        <source media="(max-width: 767px)" srcSet={BACKGROUND.sm} />
        <img src={BACKGROUND.img} alt="" data-keep fetchPriority="high" className="hero-drift absolute inset-0 -z-10 h-full w-full object-cover" />
      </picture>
      {/* soft darkening so the white text reads clearly, strongest behind the text and search */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#060D13]/95 via-[#060D13]/25 to-[#060D13]/35" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#060D13]/60 via-[#060D13]/10 to-transparent rtl:bg-gradient-to-l" />

      {/* `short:` = desktop windows with little height (laptops, zoomed screens): tighter spacing so the whole hero fits */}
      <div className="mx-auto w-full max-w-[1280px] px-5 pb-24 pt-32 sm:px-6 lg:pt-36 short:pb-[88px] short:pt-28">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <div>
            <motion.p {...rise(0.1)} className="eyebrow eyebrow-light">{t('hero.eyebrow')}</motion.p>
            <h1 id="hero-title" className="mt-5 max-w-4xl font-display text-[44px] leading-[1.02] [text-shadow:0_2px_28px_rgba(6,13,19,.45)] sm:text-[64px] lg:text-[72px] xl:text-[76px] short:mt-4 short:text-[56px] short:xl:text-[58px]">
              <motion.span {...rise(0.2)} className="block">{t('hero.title1')}</motion.span>
              <motion.span {...rise(0.35)} className="block text-[#F3D9A8]">{t('hero.title2')}</motion.span>
            </h1>
            <motion.p {...rise(0.5)} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/90 [text-shadow:0_1px_16px_rgba(6,13,19,.55)] sm:text-[19px] short:mt-4 short:text-[17px]">{t('hero.text')}</motion.p>
            <motion.div {...rise(0.62)} className="mt-8 flex flex-wrap gap-3 short:mt-6">
              <a href="#destinations" className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[15px] font-semibold text-[#0F2230] shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)] transition duration-300 hover:-translate-y-0.5 short:py-3.5">
                {t('hero.cta')} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </a>
              <Link to="/plan" className="inline-flex items-center gap-2 rounded-full px-7 py-4 text-[15px] font-semibold text-white ring-1 ring-white/40 backdrop-blur-sm transition duration-300 hover:bg-white/10 hover:ring-white/70 short:py-3.5">
                {t('hero.cta2')}
              </Link>
            </motion.div>
          </div>
          <motion.div {...rise(0.7)}>
            <PhotoCard />
          </motion.div>
        </div>

        {/* search: one row on desktop, stacked on phones */}
        <motion.form {...rise(0.8)} role="search" aria-label={t('search.label')} onSubmit={submit}
          className="mt-8 flex flex-col gap-1 rounded-[28px] bg-surface p-2 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] ring-1 ring-white/10 lg:mt-10 lg:flex-row lg:items-center short:mt-7">
          <Field id="s-where" label={t('search.where')} icon={MapPin} value={where} onChange={setWhere}>
            <option value="">{t('search.anywhere')}</option>
            {HOME_DESTINATIONS.map((d) => <option key={d.id} value={d.id}>{t(d.name)}</option>)}
          </Field>
          <span aria-hidden className="mx-4 h-px bg-line lg:mx-0 lg:h-10 lg:w-px" />
          <Field id="s-exp" label={t('search.experience')} icon={Compass} value={exp} onChange={setExp}>
            <option value="">{t('search.anyExperience')}</option>
            {EXPERIENCES.map((c) => <option key={c} value={c}>{t(catKey(c))}</option>)}
          </Field>
          <span aria-hidden className="mx-4 h-px bg-line lg:mx-0 lg:h-10 lg:w-px" />
          <Field id="s-len" label={t('search.duration')} icon={CalendarRange} value={len} onChange={setLen}>
            <option value="">{t('search.anyLength')}</option>
            {LENGTHS.map((l) => <option key={l.id} value={l.id}>{t(l.k)}</option>)}
          </Field>
          <button type="submit" className="mt-1 inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-[22px] bg-brand px-8 text-[15px] font-semibold text-white transition duration-300 hover:bg-brand-deep lg:mt-0">
            <Search className="h-[18px] w-[18px]" /> {t('search.submit')}
          </button>
        </motion.form>

        <motion.p {...rise(0.95)} className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-white/75 short:mt-4">
          <span className="text-white/55">{t('search.also')}</span>
          {([['nav.hotels', '/stays'], ['nav.flights', '/flights'], ['nav.carRentals', '/car-rentals'], ['nav.yatra', '/yatra']] as [Key, string][]).map(([k, to]) => (
            <Link key={to} to={to} className="link-underline font-semibold text-white/90 hover:text-white">{t(k)}</Link>
          ))}
        </motion.p>
      </div>
    </section>
  );
}
