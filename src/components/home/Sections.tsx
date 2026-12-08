/**
 * Home page sections below the hero. Everything shown comes from the site's own data (tours, guides,
 * stays, customer stories) or the language files: no invented reviews, statistics or availability.
 */
import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail, MapPin, Quote, Route, Send, Star, CheckCircle2, Loader2 } from 'lucide-react';
import { useI18n, type Key } from '../../i18n';
import { areaKey, catKey } from '../../i18n/labels';
import { tours, guides, CONTACT, type Category } from '../../data/tours';
import { waLink, WHATSAPP_DISPLAY } from '../../data/services';
import { useStories, type Story } from '../../lib/stories';
import { submitEnquiry } from '../../lib/backend';
import { supabaseEnabled } from '../../lib/supabase';
import { Heading, Reveal, ArrowLink } from '../ui';
import { TourCard } from '../portal';
import { WhatsAppIcon } from '../BookingWidget';
import { ShareStoryModal, StoryLightbox } from '../Stories';
import { HOME_DESTINATIONS, EXPERIENCES } from './data';

const wrap = 'mx-auto w-full max-w-[1280px] px-5 sm:px-6';
const section = 'py-20 sm:py-28';

/* ─────────────────────────────────────────────── 1 · Popular destinations */

export function Destinations() {
  const { t } = useI18n();
  return (
    <section id="destinations" aria-labelledby="dest-title" className={`${section} bg-paper`}>
      <div className={wrap}>
        <Heading id="dest-title" eyebrow={t('dest.eyebrow')} title={t('dest.title')} text={t('dest.text')} action={<ArrowLink to="/destinations">{t('dest.all')}</ArrowLink>} />
        <ul className="snap-row no-scrollbar -mx-5 mt-12 flex gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 lg:grid-cols-4">
          {HOME_DESTINATIONS.map((d, i) => (
            <Reveal as="li" key={d.id} delay={(i % 4) * 0.07} className="w-[78%] shrink-0 sm:w-[46%] md:w-auto">
              <Link to={d.to} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-canvas">
                  <img src={d.img} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#060D13]/75 via-transparent to-transparent" />
                  <span className="absolute start-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11.5px] font-semibold text-[#0F2230] backdrop-blur">{t(areaKey(d.area))}</span>
                  <span className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3 text-white">
                    <b className="font-display text-[26px] font-semibold leading-none">{t(d.name)}</b>
                    <span className="text-[12px] font-medium text-white/80" dir="ltr">{d.alt}</span>
                  </span>
                </span>
                <p className="mt-4 line-clamp-2 text-[14.5px] leading-relaxed text-muted">{t(d.text)}</p>
                <p className="mt-2 text-[12.5px] font-semibold text-ink-soft">{t(d.hl)}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent-deep">
                  <span className="link-underline">{t('common.exploreMore')}</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 2 · Featured experiences (dark band, bento grid) */

export function Experiences() {
  const { t } = useI18n();
  return (
    <section id="experiences" aria-labelledby="exp-title" className={`${section} relative overflow-hidden bg-night text-white`}>
      <div className={wrap}>
        <Heading id="exp-title" dark eyebrow={t('exp.eyebrow')} title={t('exp.title')} text={t('exp.text')} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:h-[600px] lg:grid-cols-4 lg:grid-rows-2">
          {EXPERIENCES.map((e, i) => (
            <Reveal as="li" key={e.k} delay={i * 0.08} className={i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}>
              <Link to={e.to} className="group relative flex h-full min-h-[260px] overflow-hidden rounded-[24px] bg-night-soft">
                <img src={e.img} alt="" loading="lazy" className="img-zoom absolute inset-0 h-full w-full object-cover opacity-90" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#060D13]/90 via-[#060D13]/25 to-transparent" />
                <span className="relative mt-auto flex w-full items-end justify-between gap-4 p-6">
                  <span>
                    <b className={`block font-display font-semibold leading-tight ${i === 0 ? 'text-[32px]' : 'text-[23px]'}`}>{t(`exp.${e.k}.title` as Key)}</b>
                    <span className="mt-2 block max-w-sm text-[14.5px] leading-relaxed text-white/75">{t(`exp.${e.k}.text` as Key)}</span>
                  </span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur transition duration-300 group-hover:bg-white group-hover:text-[#0F2230]">
                    <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 3 · Tour packages */

const FILTERS: { k: Category | 'All'; cats: Category[] }[] = [
  { k: 'All', cats: [] },
  { k: 'Trekking', cats: ['Trekking'] },
  { k: 'Culture', cats: ['Culture'] },
  { k: 'Wildlife', cats: ['Wildlife'] },
  { k: 'Adventure', cats: ['Adventure', 'Heli Tours'] },
  { k: 'Peak Climbing', cats: ['Peak Climbing'] },
];

export function Packages() {
  const { t } = useI18n();
  const [f, setF] = useState(0);
  const list = useMemo(() => {
    const cats = FILTERS[f].cats;
    return (cats.length ? tours.filter((x) => cats.includes(x.category)) : tours).slice(0, 6);
  }, [f]);
  return (
    <section id="packages" aria-labelledby="pkg-title" className={`${section} bg-canvas`}>
      <div className={wrap}>
        <Heading id="pkg-title" eyebrow={t('pkg.eyebrow')} title={t('pkg.title')} text={t('pkg.text')} action={<ArrowLink to="/explore">{t('pkg.all')}</ArrowLink>} />
        <div role="group" aria-label={t('pkg.filter')} className="no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {FILTERS.map((x, i) => (
            <button key={x.k} type="button" aria-pressed={f === i} onClick={() => setF(i)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-[14px] font-semibold transition duration-300 ${f === i ? 'bg-ink text-paper' : 'bg-surface text-ink-soft ring-1 ring-line hover:text-ink hover:ring-ink/30'}`}>
              {t(catKey(x.k))}
            </button>
          ))}
        </div>
        <div key={f} className="snap-row no-scrollbar -mx-5 mt-8 flex gap-6 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
          {list.map((tour, i) => (
            <Reveal key={tour.slug} delay={i * 0.06} className="flex w-[82%] shrink-0 sm:w-[46%] md:w-auto">
              <TourCard t={tour} className="w-full" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 4 · Hotels and homestays */

const STAY_ROWS: { k: Key; to: string; img: string }[] = [
  { k: 'stays.luxury', to: '/stays/luxury', img: '/img/hotels/dwarikas-hotel.jpg' },
  { k: 'stays.boutique', to: '/stays/boutique', img: '/img/bhaktapur.jpg' },
  { k: 'stays.resorts', to: '/stays/resorts', img: '/img/hotels/fish-tail-lodge.jpg' },
  { k: 'stays.lodges', to: '/stays/lodges', img: '/img/gokyo.jpg' },
];

export function Stays() {
  const { t } = useI18n();
  return (
    <section id="stays" aria-labelledby="stays-title" className={`${section} bg-paper`}>
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[5/5]">
            <img src="/img/hero/dhampus-village.webp" alt="" loading="lazy" className="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#060D13]/85 via-[#060D13]/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
              <p className="font-display text-[28px] font-semibold leading-tight">{t('stays.homestays')}</p>
              <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/80">{t('stays.homestaysText')}</p>
              <Link to="/homestays" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-[#0F2230] transition hover:-translate-y-0.5">
                {t('stays.browseHomestays')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </Reveal>
        <div>
          <Heading id="stays-title" eyebrow={t('stays.eyebrow')} title={t('stays.title')} text={t('stays.hotelsText')} />
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {STAY_ROWS.map((r, i) => (
              <Reveal as="li" key={r.to} delay={i * 0.06}>
                <Link to={r.to} className="group flex items-center gap-4 py-4">
                  <span className="h-16 w-20 shrink-0 overflow-hidden rounded-xl"><img src={r.img} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" /></span>
                  <span className="flex-1 font-display text-[21px] font-semibold text-ink transition group-hover:text-accent-deep">{t(r.k)}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-line transition duration-300 group-hover:bg-brand group-hover:text-white group-hover:ring-brand">
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
          <Link to="/stays" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-deep">
            {t('stays.browseHotels')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 6 · Janakpur and the Ramayana Circuit */

export function Janakpur() {
  const { t } = useI18n();
  return (
    <section id="janakpur" aria-labelledby="jk-title" className={`${section} relative overflow-hidden bg-canvas`}>
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-20`}>
        <Reveal className="relative order-last lg:order-first">
          <div aria-hidden className="absolute -inset-3 rounded-[34px] border border-sun/40 sm:-inset-4" />
          <div className="relative overflow-hidden rounded-[28px]">
            <img src="/img/places/janaki-mandir.jpg" alt={t('jk.p1.title')} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="absolute -bottom-6 end-6 hidden w-[42%] overflow-hidden rounded-2xl shadow-lift ring-4 ring-canvas sm:block">
            <img src="/img/festivals/chhath.jpg" alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow !text-sun">{t('jk.eyebrow')}</p>
            <h2 id="jk-title" className="mt-4 font-display text-[32px] leading-[1.08] text-ink sm:text-[42px] lg:text-[46px]">{t('jk.title')}</h2>
            <p className="mt-5 text-[16.5px] leading-relaxed text-muted">{t('jk.text')}</p>
          </Reveal>
          <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n, i) => (
              <Reveal key={n} delay={i * 0.06} className="border-s-2 border-sun/50 ps-4">
                <dt className="font-semibold text-ink">{t(`jk.p${n}.title` as Key)}</dt>
                <dd className="mt-1 text-[14.5px] leading-relaxed text-muted">{t(`jk.p${n}.text` as Key)}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
            <Link to="/yatra/janakpur-dham-yatra" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-deep">
              {t('jk.cta')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link to="/destinations/janakpur" className="inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3.5 text-[15px] font-semibold text-ink ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-accent/40">
              {t('jk.cta2')}
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 7 · Why travel with us */

export function WhyUs() {
  const { t } = useI18n();
  return (
    <section id="why-us" aria-labelledby="why-title" className={`${section} bg-paper`}>
      <div className={`${wrap} grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading id="why-title" eyebrow={t('why.eyebrow')} title={t('why.title')} text={t('why.text')} />
          <Reveal delay={0.1} className="mt-10 hidden overflow-hidden rounded-[28px] lg:block">
            <img src="/img/homestays/ghandruk-village.jpg" alt="" loading="lazy" className="aspect-[5/4] w-full object-cover" />
          </Reveal>
        </div>
        <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <Reveal as="li" key={n} delay={(i % 2) * 0.08} className="border-t border-line pt-6">
              <span className="font-display text-[15px] font-semibold text-forest" dir="ltr">0{n}</span>
              <h3 className="mt-3 font-display text-[22px] font-semibold leading-snug text-ink">{t(`why.${n}.title` as Key)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{t(`why.${n}.text` as Key)}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 8 · Customer experiences (real stories only) */

function Stars({ n }: { n: number }) {
  const { t } = useI18n();
  return (
    <span className="flex gap-0.5" role="img" aria-label={t('rev.rating', { n })}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= n ? 'fill-star text-star' : 'text-white/20'}`} />)}
    </span>
  );
}

export function Reviews() {
  const { t } = useI18n();
  const { stories, loading } = useStories();
  const [open, setOpen] = useState<Story | null>(null);
  const [sharing, setSharing] = useState(false);
  const shown = stories.slice(0, 3);
  return (
    <section id="reviews" aria-labelledby="rev-title" className={`${section} bg-night text-white`}>
      <div className={wrap}>
        <Heading id="rev-title" dark eyebrow={t('rev.eyebrow')} title={t('rev.title')} text={t('rev.text')}
          action={
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setSharing(true)} className="rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-[#0F2230] transition hover:-translate-y-0.5">{t('rev.share')}</button>
              <ArrowLink to="/stories" light>{t('rev.all')}</ArrowLink>
            </div>
          } />
        {loading ? (
          <div className="mt-12 grid gap-5 md:grid-cols-3">{[0, 1, 2].map((k) => <div key={k} className="h-72 animate-pulse rounded-[24px] bg-white/5" />)}</div>
        ) : shown.length === 0 ? (
          <p className="mt-12 text-white/70">{t('rev.empty')}</p>
        ) : (
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {shown.map((s, i) => (
              <Reveal as="li" key={s.id} delay={i * 0.08}>
                <button type="button" onClick={() => setOpen(s)} className="group flex h-full w-full flex-col rounded-[24px] bg-white/[.05] p-7 text-start ring-1 ring-white/10 transition duration-500 hover:bg-white/[.08]">
                  <div className="flex items-center justify-between">
                    <Quote className="h-7 w-7 text-[#F3D9A8]" />
                    <Stars n={s.rating} />
                  </div>
                  <p className="mt-5 line-clamp-6 font-display text-[18px] leading-relaxed text-white/90" lang="en" dir="ltr">{s.text}</p>
                  <div className="mt-auto flex items-center gap-3 pt-7">
                    {s.photos[0]
                      ? <img src={s.photos[0]} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover" />
                      : <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10 font-semibold">{s.name.trim()[0]?.toUpperCase()}</span>}
                    <span className="min-w-0 text-[14px] leading-tight">
                      <b className="block truncate font-semibold">{s.name}</b>
                      <span className="block truncate text-white/60">{[s.country, s.trip].filter(Boolean).join(' · ')}</span>
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </ul>
        )}
        <p className="mt-6 text-[12.5px] text-white/45">{t('rev.original')}</p>
      </div>
      <StoryLightbox story={open} onClose={() => setOpen(null)} />
      <ShareStoryModal open={sharing} onClose={() => setSharing(false)} />
    </section>
  );
}

/* ─────────────────────────────────────────────── 9 · Travel guides */

export function Inspiration() {
  const { t } = useI18n();
  return (
    <section id="inspiration" aria-labelledby="insp-title" className={`${section} bg-paper`}>
      <div className={wrap}>
        <Heading id="insp-title" eyebrow={t('insp.eyebrow')} title={t('insp.title')} text={t('insp.text')} action={<ArrowLink to="/explore?cat=Guides">{t('insp.all')}</ArrowLink>} />
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {guides.slice(0, 3).map((g, i) => (
            <Reveal as="li" key={g.slug} delay={i * 0.08}>
              <Link to={`/guide/${g.slug}`} className="group block">
                <span className="block aspect-[3/2] overflow-hidden rounded-[22px]"><img src={g.img} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" /></span>
                <span className="mt-5 flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-forest-deep">
                  <span lang="en">{g.kicker}</span><span className="h-1 w-1 rounded-full bg-line" /><span className="normal-case tracking-normal text-muted">{t('common.minRead', { n: g.minutes })}</span>
                </span>
                <b className="mt-2 block font-display text-[22px] font-semibold leading-snug text-ink transition group-hover:text-accent-deep" lang="en">{g.title}</b>
                <span className="mt-2 line-clamp-2 block text-[14.5px] leading-relaxed text-muted" lang="en">{g.intro}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 10 · Contact and newsletter */

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function Newsletter() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'mail' | 'error' | 'invalid'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) { setState('invalid'); return; }
    const message = 'Please add me to the Mountain Planet Nepal newsletter (travel ideas, festival dates and new journeys).';
    // Without the backend, hand the request to the visitor's email app (nothing is pretended to be sent).
    if (!supabaseEnabled) {
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Newsletter subscription')}&body=${encodeURIComponent(`${message}\n\n${email.trim()}`)}`;
      setState('mail');
      return;
    }
    setState('sending');
    try {
      await submitEnquiry({ name: 'Newsletter subscriber', email: email.trim(), message });
      setState('ok');
      setEmail('');
    } catch {
      setState('error');
    }
  };

  if (state === 'ok' || state === 'mail') {
    return (
      <p role="status" className="flex items-start gap-3 rounded-2xl bg-sage p-5 text-[15px] leading-relaxed text-ink">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" /> {t(state === 'ok' ? 'nl.ok' : 'nl.mail')}
      </p>
    );
  }
  const err = state === 'invalid' ? t('nl.invalid') : state === 'error' ? t('nl.error') : '';
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl-email" className="text-[13px] font-semibold text-ink-soft">{t('nl.label')}</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input id="nl-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state !== 'idle') setState('idle'); }}
          placeholder={t('nl.placeholder')} aria-invalid={Boolean(err)} aria-describedby={err ? 'nl-err' : undefined} dir="ltr"
          className="h-13 min-w-0 flex-1 rounded-full bg-canvas px-5 py-3.5 text-[15px] text-ink outline-none ring-1 ring-line transition focus:ring-2 focus:ring-accent" />
        <button type="submit" disabled={state === 'sending'} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-brand-deep disabled:opacity-70">
          {state === 'sending' ? <><Loader2 className="h-4 w-4 animate-spin" /> {t('nl.sending')}</> : <><Send className="h-4 w-4 rtl:-scale-x-100" /> {t('nl.submit')}</>}
        </button>
      </div>
      {err && <p id="nl-err" role="alert" className="mt-2 text-[13.5px] font-medium text-red-600 dark:text-red-400">{err}</p>}
    </form>
  );
}

export function Contact() {
  const { t } = useI18n();
  const hello = 'Hello Mountain Planet Nepal, I would like to plan a trip.';
  return (
    <section id="contact" aria-labelledby="ct-title" className="relative isolate overflow-hidden bg-night py-20 text-white sm:py-28">
      <img src="/img/hero/phewa-lake.webp" alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#060D13]/90 via-[#060D13]/70 to-[#060D13]/40 rtl:bg-gradient-to-l" />
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16`}>
        <div>
          <Heading id="ct-title" dark eyebrow={t('ct.eyebrow')} title={t('ct.title')} text={t('ct.text')} />
          <Reveal delay={0.1}>
            <ul className="mt-8 space-y-4 text-[15px]">
              <li><a href={waLink(hello)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 hover:underline"><span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><WhatsAppIcon className="h-5 w-5 text-[#25D366]" /></span><span dir="ltr">{WHATSAPP_DISPLAY}</span></a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-3 [overflow-wrap:anywhere] hover:underline"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10"><Mail className="h-5 w-5" /></span>{CONTACT.email}</a></li>
              <li className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10"><MapPin className="h-5 w-5" /></span><span><span className="block text-[12px] text-white/55">{t('ct.office')}</span>{CONTACT.address}</span></li>
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/plan" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-[#0F2230] transition hover:-translate-y-0.5">{t('ct.start')} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold ring-1 ring-white/40 transition hover:bg-white/10"><Route className="h-4 w-4" /> {t('ft.contactUs')}</Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15} className="rounded-[28px] bg-surface p-7 text-ink shadow-float sm:p-9">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky text-accent-deep"><Mail className="h-5 w-5" /></span>
          <h3 id="newsletter" className="mt-5 font-display text-[26px] font-semibold">{t('nl.title')}</h3>
          <p className="mb-6 mt-2 text-[15px] leading-relaxed text-muted">{t('nl.text')}</p>
          <Newsletter />
        </Reveal>
      </div>
    </section>
  );
}
