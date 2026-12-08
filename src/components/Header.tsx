import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X, Mail, ArrowRight, ArrowUpRight, Plane, House, Car, Compass, Mountain, Landmark, PartyPopper, Route, BookOpen, Camera, Plus, Heart, Sparkles, Store, CircleUser,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { useI18n } from '../i18n';
import type { Key } from '../i18n';
import { CONTACT } from '../data/tours';
import { waLink, WHATSAPP_DISPLAY } from '../data/services';
import { WhatsAppIcon } from './BookingWidget';
import { Logo, LanguageMenu, LanguageGrid, ThemeToggle } from './HeaderControls';

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

/** The six main pages, always visible on desktop. */
const MAIN: { k: Key; to: string; end?: boolean }[] = [
  { k: 'nav.home', to: '/', end: true },
  { k: 'nav.destinations', to: '/destinations' },
  { k: 'nav.packages', to: '/explore' },
  { k: 'nav.hotels', to: '/stays' },
  { k: 'nav.about', to: '/about' },
  { k: 'nav.contact', to: '/contact' },
];

/** Everything else: in the phone/tablet drawer and the footer (the desktop bar keeps only the six main pages). */
type Item = { k: Key; d: Key; to?: string; icon: Icon; action?: 'ai' };
const GROUPS: { k: Key; items: Item[] }[] = [
  {
    k: 'nav.groupServices',
    items: [
      { k: 'nav.activities', d: 'navd.activities', to: '/activities', icon: Compass },
      { k: 'nav.flights', d: 'navd.flights', to: '/flights', icon: Plane },
      { k: 'nav.homestays', d: 'navd.homestays', to: '/homestays', icon: House },
      { k: 'nav.carRentals', d: 'navd.carRentals', to: '/car-rentals', icon: Car },
    ],
  },
  {
    k: 'nav.groupInspiration',
    items: [
      { k: 'nav.yatra', d: 'navd.yatra', to: '/yatra', icon: Mountain },
      { k: 'nav.heritage', d: 'navd.heritage', to: '/heritage', icon: Landmark },
      { k: 'nav.festivals', d: 'navd.festivals', to: '/festivals', icon: PartyPopper },
      { k: 'nav.indiaTravel', d: 'navd.indiaTravel', to: '/nepal-travel-for-indians', icon: Route },
      { k: 'nav.guides', d: 'navd.guides', to: '/explore?cat=Guides', icon: BookOpen },
    ],
  },
  {
    k: 'nav.groupYou',
    items: [
      { k: 'nav.stories', d: 'navd.stories', to: '/stories', icon: Camera },
      { k: 'nav.shareStory', d: 'navd.stories', to: '/stories?share=1', icon: Plus },
      { k: 'nav.saved', d: 'navd.saved', to: '/saved', icon: Heart },
      { k: 'nav.planetAi', d: 'navd.planetAi', icon: Sparkles, action: 'ai' },
      { k: 'nav.partner', d: 'navd.partner', to: '/partner', icon: Store },
    ],
  },
];

/** Active test that ignores the query string (e.g. /stories?share=1 → /stories). */
function useIsActive() {
  const { pathname } = useLocation();
  return (to: string) => {
    const path = to.split('?')[0];
    return path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(path + '/');
  };
}

/** One link of the Experiences menu (desktop panel and phone drawer). */
function MenuItem({ item, onNavigate }: { item: Item; onNavigate: () => void }) {
  const { t } = useI18n();
  const { saved, setAgentOpen } = useStore();
  const isActive = useIsActive();
  const I = item.icon;
  const active = item.to ? isActive(item.to) && !item.to.includes('?') : false;
  const inner = (
    <>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${active ? 'bg-brand text-white' : 'bg-canvas text-accent-deep group-hover:bg-sky'}`}><I className="h-[17px] w-[17px]" strokeWidth={1.8} /></span>
      <span className="min-w-0 text-start">
        <span className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
          {t(item.k)}
          {item.to === '/saved' && saved.length > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-forest px-1 text-[10.5px] font-bold text-white">{saved.length}</span>}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{t(item.d)}</span>
      </span>
    </>
  );
  const cls = 'group flex w-full items-center gap-3 rounded-xl p-2 outline-none transition hover:bg-canvas/70 focus-visible:bg-canvas';
  if (item.action === 'ai') return <button type="button" onClick={() => { onNavigate(); setAgentOpen(true); }} className={cls}>{inner}</button>;
  return <Link to={item.to!} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={cls}>{inner}</Link>;
}

/** Account icon: initials when signed in, a person outline when not (hidden if accounts are switched off). */
function AccountLink({ className = '' }: { className?: string }) {
  const { enabled, user, loading } = useAuth();
  const { t } = useI18n();
  if (!enabled || loading) return null;
  const label = user ? t('nav.account') : t('nav.loginSignup');
  return (
    <Link to={user ? '/account' : '/login'} aria-label={label} title={label} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${className}`}>
      {user ? <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-[12px] font-bold text-white">{user.name.trim()[0]?.toUpperCase()}</span> : <CircleUser className="h-[19px] w-[19px]" strokeWidth={1.8} />}
    </Link>
  );
}

export default function Header() {
  const { pathname, hash } = useLocation();
  const { t } = useI18n();
  const isActive = useIsActive();
  const [drawer, setDrawer] = useState(false); // phone / tablet drawer
  const [scrolled, setScrolled] = useState(false);
  const drawerBtn = useRef<HTMLButtonElement>(null);

  // over the home page photo the bar is transparent until the visitor scrolls
  const overHero = pathname === '/';
  const solid = !overHero || scrolled || drawer;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // close menus whenever the page changes
  const here = pathname + hash;
  const [lastHere, setLastHere] = useState(here);
  if (here !== lastHere) {
    setLastHere(here);
    setDrawer(false);
  }

  // drawer: lock page scroll, Esc closes
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDrawer(false); drawerBtn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [drawer]);

  const close = () => setDrawer(false);
  const hello = 'Hello Mountain Planet Nepal, I would like to plan a trip.';

  // colours for the transparent (over photo) and solid states
  const text = solid ? 'text-ink' : 'text-white';
  const ctrl = solid ? 'text-ink-soft hover:bg-canvas hover:text-ink' : 'text-white/90 hover:bg-white/15 hover:text-white';
  const link = (a: boolean) =>
    `relative whitespace-nowrap rounded-full px-2.5 py-2 text-[14.5px] font-medium transition xl:px-3 ${a ? (solid ? 'text-ink' : 'text-white') : solid ? 'text-ink-soft hover:text-ink' : 'text-white/85 hover:text-white'}`;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-float">{t('common.skip')}</a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500 ${
          solid ? 'border-b border-line/80 bg-paper/90 shadow-[0_10px_30px_-24px_rgba(15,34,48,.5)] backdrop-blur-xl supports-[backdrop-filter]:bg-paper/80' : 'border-b border-transparent bg-gradient-to-b from-black/35 to-transparent'
        } ${text}`}
      >
        <div className="relative mx-auto flex h-[96px] w-full max-w-[1360px] items-center gap-2 px-4 sm:px-6 lg:gap-4">
          <Link to="/" className="flex shrink-0 items-center" aria-label={`Mountain Planet Nepal · ${t('nav.home')}`}>
            <Logo onDark={!solid} className="h-[70px] w-auto sm:h-[84px]" />
          </Link>

          {/* desktop navigation */}
          <nav aria-label={t('nav.mainMenu')} className="ms-auto hidden items-center xl:flex">
            {MAIN.map(({ k, to, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive: a }) => link(a)}>
                {({ isActive: a }) => (
                  <>
                    {t(k)}
                    {a && <span aria-hidden="true" className={`absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full ${solid ? 'bg-forest' : 'bg-white'}`} />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-0.5 xl:ms-2">
            <LanguageMenu className="hidden sm:block" buttonClass={ctrl} />
            <ThemeToggle className={ctrl} />
            <AccountLink className={`hidden sm:grid ${ctrl}`} />
            <Link to="/plan" className={`ms-2 hidden items-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-semibold transition duration-300 md:inline-flex ${
              solid ? 'bg-brand text-white shadow-[0_10px_24px_-12px_rgba(23,74,110,.8)] hover:bg-brand-deep' : 'bg-white text-[#0F2230] hover:bg-white/90'
            }`}>
              {t('nav.enquire')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <button ref={drawerBtn} type="button" onClick={() => setDrawer(true)} aria-expanded={drawer} aria-controls="site-drawer" aria-label={t('common.openMenu')}
              className={`ms-1 grid h-10 w-10 place-items-center rounded-full xl:hidden ${ctrl}`}>
              <span className="relative block h-3 w-[18px]" aria-hidden="true">
                <span className="absolute inset-x-0 top-0 h-[1.8px] rounded-full bg-current" />
                <span className="absolute bottom-0 end-0 h-[1.8px] w-3/4 rounded-full bg-current" />
              </span>
            </button>
          </div>

        </div>
      </header>
      {/* keeps inner pages clear of the fixed bar; the home hero sits underneath it on purpose */}
      {!overHero && <div aria-hidden="true" className="h-[96px]" />}

      {/* phone / tablet drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[80] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-[#060D13]/50 backdrop-blur-sm" onClick={close} aria-label={t('common.closeMenu')} tabIndex={-1} />
            <motion.aside id="site-drawer" role="dialog" aria-modal="true" aria-label={t('nav.mainMenu')}
              initial={{ x: 'var(--drawer-from)' }} animate={{ x: 0 }} exit={{ x: 'var(--drawer-from)' }} transition={{ type: 'tween', duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
              className="absolute inset-y-0 end-0 flex w-[min(94vw,430px)] flex-col overflow-y-auto bg-paper text-ink shadow-2xl [--drawer-from:100%] rtl:[--drawer-from:-100%]">
              <div className="sticky top-0 z-10 flex h-[72px] shrink-0 items-center justify-between border-b border-line bg-paper/95 px-5 backdrop-blur">
                <Logo className="h-[56px] w-auto" />
                <div className="flex items-center gap-1">
                  <ThemeToggle className="text-ink-soft hover:bg-canvas" />
                  <button onClick={() => { close(); drawerBtn.current?.focus(); }} autoFocus className="grid h-10 w-10 place-items-center rounded-full bg-canvas text-ink hover:bg-sky" aria-label={t('common.closeMenu')}>
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-7 px-5 py-6">
                <nav aria-label={t('nav.mainMenu')}>
                  <ul className="divide-y divide-line border-y border-line">
                    {MAIN.map(({ k, to }, i) => {
                      const a = isActive(to);
                      return (
                        <motion.li key={to} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.035 }}>
                          <Link to={to} onClick={close} aria-current={a ? 'page' : undefined}
                            className={`flex items-center justify-between py-3.5 font-display text-[22px] transition ${a ? 'text-forest-deep' : 'text-ink hover:text-accent-deep'}`}>
                            {t(k)} <ArrowUpRight className="h-4 w-4 text-muted rtl:-scale-x-100" />
                          </Link>
                        </motion.li>
                      );
                    })}
                  </ul>
                </nav>

                {GROUPS.map((g) => (
                  <div key={g.k}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t(g.k)}</p>
                    <div className="grid gap-0.5 sm:grid-cols-2">{g.items.map((it) => <MenuItem key={it.k} item={it} onNavigate={close} />)}</div>
                  </div>
                ))}

                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('lang.label')}</p>
                  <LanguageGrid />
                </div>
              </div>

              <div className="mt-auto space-y-3 border-t border-line bg-canvas/60 p-5">
                <Link to="/plan" onClick={close} className="flex items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-semibold text-white hover:bg-brand-deep">
                  {t('nav.enquire')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] text-muted">
                  <a href={waLink(hello)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-forest-deep" dir="ltr">
                    <WhatsAppIcon className="h-4 w-4 text-[#1DA851]" /> {WHATSAPP_DISPLAY}
                  </a>
                  <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-1.5 hover:text-forest-deep">
                    <Mail className="h-4 w-4" /> {t('common.emailUs')}
                  </a>
                  <AccountLink className="text-ink-soft hover:bg-surface" />
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
