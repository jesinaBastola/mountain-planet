import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STAY_CATEGORIES } from '../data/services';
import BookingWidget from '../components/BookingWidget';
import PageHeader from './PageHeader';
import { Title } from '../components/portal';
import { HotelsByStar, HotelsForEveryMood, PopularHotelDestinations } from '../components/portalSections';
import LiveStays from '../components/LiveStays';
import { wrap } from '../lib/portal';
import { useT } from '../i18n';

/** Hotels tab, travel-portal style: search band → hotels by star rating → moods → popular destinations → styles of stay. */
export default function Stays() {
  const tr = useT();
  useEffect(() => { document.title = 'Hotels in Nepal: 3, 4 & 5 Star · Mountain Planet Nepal'; }, []);
  return (
    <div className="-mb-24 bg-surface pb-24">
      <PageHeader bg="/img/hero/phewa-lake.jpg" search={<BookingWidget initial="hotels" overlap={false} portal title="Hotel enquiry" bare />} eyebrow={tr('nav.hotels')} title={tr('page.stays.title')} crumbs={[{ label: tr('nav.hotels') }]}
        text={tr('page.stays.sub')} />

      <LiveStays title="Book Online" sub="Hotels and homestays you can book here and in the Mountain Planet app" />
      <HotelsByStar />
      <HotelsForEveryMood />
      <PopularHotelDestinations />

      <section id="categories" aria-labelledby="styles-title" className={`${wrap} mt-12 md:mt-16`}>
        <Title id="styles-title" sub="Open a style to see where it’s found and what to ask for">Choose your style of stay</Title>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STAY_CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link id={c.id} to={c.id === 'homestays' ? '/homestays' : `/stays/${c.id}`} className="group flex h-full gap-4 rounded-xl bg-surface p-3 shadow-card ring-1 ring-line transition hover:ring-brand-bright/50">
                {c.img && <img src={c.img} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-lg object-cover" />}
                <span className="min-w-0 py-1">
                  <b className="block text-[16px] text-ink group-hover:text-brand">{c.title}</b>
                  <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-soft">{c.text}</span>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-bold text-brand">Explore <ArrowRight className="h-3.5 w-3.5" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
