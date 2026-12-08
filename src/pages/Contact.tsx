import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WHATSAPP_DISPLAY, type ServiceId } from '../data/services';
import BookingWidget from '../components/BookingWidget';
import OfficeMap from '../components/OfficeMap';
import PageHeader from './PageHeader';
import { WhatsAppButton } from '../components/WhatsApp';
import ContactCards from '../components/ContactCards';
import { useT } from '../i18n';

const SERVICES: ServiceId[] = ['flights', 'hotels', 'homestays', 'packages', 'cars', 'tours'];

export default function Contact() {
  const tr = useT();
  const [params] = useSearchParams();
  const s = params.get('service') as ServiceId | null;
  useEffect(() => { document.title = 'Contact Us · Mountain Planet Nepal'; }, []);
  return (
    <div className="pb-8">
      <PageHeader eyebrow={tr('ft.contactUs')} title={tr('page.contact.title')} tone="bg-sage" img="/img/kathmandu.jpg"
        text={tr('page.contact.sub')}>
        <div className="mt-8 flex flex-wrap gap-3">
          <WhatsAppButton message="Hello Mountain Planet Nepal, I would like to plan a trip." label={`WhatsApp ${WHATSAPP_DISPLAY}`} />
          <Link to="/faq" className="inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3.5 font-semibold text-ink transition hover:text-forest-deep">{tr('ui.readFaqs')} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
        </div>
      </PageHeader>

      <section className="mx-auto mt-14 max-w-7xl px-5 sm:px-6">
        <ContactCards />
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-6">
        <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{tr('ui.quickEnquiry')}</h2>
        <p className="mt-2 text-muted">{tr('ui.quickEnquiryText')}</p>
      </section>
      <BookingWidget initial={s && SERVICES.includes(s) ? s : 'packages'} overlap={false} portal />

      <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-6">
        <h2 className="mb-5 font-display text-3xl font-semibold text-ink">{tr('ui.findOffice')}</h2>
        <OfficeMap />
      </section>
    </div>
  );
}
