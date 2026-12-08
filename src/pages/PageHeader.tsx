import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { wrap } from '../lib/portal';
import { useT } from '../i18n';

/**
 * Page header for the service pages: breadcrumb, serif title and a short line of text.
 * With `bg` a photograph fills the band (softly darkened so the text stays readable), and `search`
 * places the search panel inside the same band. Without `bg` it is a calm light band.
 * `title` and `accent` are shown as one sentence. `tone`, `img`, `imgAlt` and `media` are accepted
 * for compatibility with older pages but not shown.
 */
export default function PageHeader({ eyebrow, title, accent, text, children, crumbs, bg, search }: { eyebrow: string; title: string; accent?: string; text: string; tone?: string; img?: string; imgAlt?: string; children?: ReactNode; crumbs?: { label: string; to?: string }[]; media?: ReactNode; bg?: string; search?: ReactNode }) {
  const t = useT();
  const onPhoto = Boolean(bg);
  return (
    <section className={`relative overflow-hidden ${onPhoto ? 'bg-night text-white' : 'topo border-b border-line bg-canvas text-ink'}`}>
      {bg && (
        <>
          <motion.img src={bg} alt="" fetchPriority="high" data-keep initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060D13]/85 via-[#060D13]/50 to-[#060D13]/15 rtl:bg-gradient-to-l" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#060D13]/70 to-transparent" aria-hidden />
        </>
      )}
      <div className={`relative ${wrap} ${search ? 'pb-6' : 'pb-12 sm:pb-16'} ${onPhoto ? 'pt-14 sm:pt-20' : 'pt-10 sm:pt-14'}`}>
        <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-[13px] ${onPhoto ? 'text-white/70' : 'text-muted'}`}>
          <Link to="/" className={onPhoto ? 'hover:text-white' : 'hover:text-ink'}>{t('nav.home')}</Link>
          {(crumbs ?? [{ label: eyebrow }]).map((c) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 opacity-60 rtl:rotate-180" />
              {c.to ? <Link to={c.to} className="hover:underline">{c.label}</Link> : <span aria-current="page" className={`font-semibold ${onPhoto ? 'text-white' : 'text-ink-soft'}`}>{c.label}</span>}
            </span>
          ))}
        </nav>
        <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
          className={`mt-4 max-w-3xl font-display text-[34px] leading-[1.08] sm:text-[52px] ${onPhoto ? 'text-white drop-shadow-[0_2px_18px_rgba(0,0,0,.35)]' : 'text-ink'}`}>
          {accent ? `${title} ${accent}` : title}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
          className={`mt-4 max-w-2xl text-[16px] leading-relaxed sm:text-[17px] ${onPhoto ? 'text-white/85' : 'text-muted'}`}>{text}</motion.p>
        {children}
      </div>
      {search && <div className="relative pb-4">{search}</div>}
    </section>
  );
}
