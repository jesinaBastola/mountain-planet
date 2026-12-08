import { Link, useLocation } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { CONTACT, SOCIAL } from '../data/tours';
import { waLink, WHATSAPP_DISPLAY } from '../data/services';
import { useI18n, type Key } from '../i18n';
import { WhatsAppIcon } from './BookingWidget';
import { Logo } from './HeaderControls';

const WA_HELLO = 'Hello Mountain Planet Nepal, I would like to plan a trip.';

const columns: { h: Key; links: { k: Key; to: string }[] }[] = [
  {
    h: 'ft.explore',
    links: [
      { k: 'nav.destinations', to: '/destinations' },
      { k: 'nav.packages', to: '/explore' },
      { k: 'nav.yatra', to: '/yatra' },
      { k: 'nav.heritage', to: '/heritage' },
      { k: 'nav.festivals', to: '/festivals' },
      { k: 'nav.guides', to: '/explore?cat=Guides' },
    ],
  },
  {
    h: 'ft.services',
    links: [
      { k: 'nav.hotels', to: '/stays' },
      { k: 'nav.homestays', to: '/homestays' },
      { k: 'nav.flights', to: '/flights' },
      { k: 'nav.carRentals', to: '/car-rentals' },
      { k: 'nav.activities', to: '/activities' },
    ],
  },
  {
    h: 'ft.company',
    links: [
      { k: 'nav.about', to: '/about' },
      { k: 'nav.stories', to: '/stories' },
      { k: 'nav.partner', to: '/partner' },
      { k: 'nav.photoCredits', to: '/photo-credits' },
    ],
  },
  {
    h: 'ft.support',
    links: [
      { k: 'ft.contactUs', to: '/contact' },
      { k: 'nav.planTrip', to: '/plan' },
      { k: 'nav.faq', to: '/faq' },
      { k: 'nav.indiaTravel', to: '/nepal-travel-for-indians' },
      { k: 'nav.saved', to: '/saved' },
    ],
  },
];

export function FacebookIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21z" /></svg>;
}
export function InstagramIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>;
}

const social = 'grid h-10 w-10 place-items-center rounded-full bg-white/[.06] text-white/80 ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5 hover:bg-white/15 hover:text-white';

export default function Footer() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  // partner and staff portals are work tools: a slim footer is enough there
  const portal = /^\/(partner|admin)\b/.test(pathname);

  return (
    <footer className={`relative overflow-hidden bg-night text-white/70 ${portal ? 'mt-16' : 'mt-0'}`}>
      {!portal && (
        <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-6">
          <div className="grid gap-12 border-b border-white/10 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)] lg:gap-16">
            <div className="min-w-0">
              <Link to="/" aria-label={`Mountain Planet Nepal · ${t('nav.home')}`} className="inline-block">
                <Logo onDark className="h-auto w-44" />
              </Link>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/65">{t('ft.about')}</p>
              <ul className="mt-6 space-y-3 text-[14.5px]">
                <li>
                  <a href={waLink(WA_HELLO)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 transition hover:text-white" dir="ltr">
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> {WHATSAPP_DISPLAY}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-3 transition hover:text-white [overflow-wrap:anywhere]">
                    <Mail className="h-4 w-4 shrink-0 text-white/50" /> {CONTACT.email}
                  </a>
                </li>
                <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/50" /> <span>{CONTACT.address}</span></li>
              </ul>
              <div className="mt-7 flex gap-2" aria-label={t('ft.follow')}>
                {SOCIAL.facebook && <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className={social}><FacebookIcon className="h-[18px] w-[18px]" /></a>}
                {SOCIAL.instagram && <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className={social}><InstagramIcon className="h-[18px] w-[18px]" /></a>}
                <a href={waLink(WA_HELLO)} target="_blank" rel="noreferrer" aria-label={t('common.chatWhatsapp')} className={social}><WhatsAppIcon className="h-[18px] w-[18px]" /></a>
                <a href={`mailto:${CONTACT.email}`} aria-label={t('common.emailUs')} className={social}><Mail className="h-[18px] w-[18px]" /></a>
              </div>
            </div>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              {columns.map((c) => (
                <div key={c.h} className="min-w-0">
                  <h2 className="mb-5 text-[12px] font-bold uppercase tracking-[0.18em] text-white">{t(c.h)}</h2>
                  <ul className="space-y-3">
                    {c.links.map((l) => (
                      <li key={l.to}><Link to={l.to} className="link-underline text-[14.5px] text-white/65 transition hover:text-white">{t(l.k)}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-between gap-4 px-5 py-7 text-[13px] text-white/50 sm:px-6 md:flex-row">
        <span>{t('ft.rights', { year: new Date().getFullYear() })}</span>
        <span className="font-display text-[15px] text-white/70">{t('ft.tagline')}</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[.04] py-1 pe-1 ps-3 ring-1 ring-white/10">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/50">{t('ft.poweredBy')}</span>
          <img src="/boticx-logo.jpg" alt="Boticx Labs" data-keep className="h-7 w-auto rounded-full" loading="lazy" />
        </span>
      </div>
    </footer>
  );
}
