import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe, Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { LANGUAGES, useI18n } from '../i18n';

/**
 * The Mountain Planet logo. `onDark` forces the white-lettered artwork (for photos and dark bands);
 * otherwise it follows the theme: dark lettering in light mode, white lettering in dark mode.
 */
export function Logo({ onDark = false, className = 'h-12 w-auto' }: { onDark?: boolean; className?: string }) {
  const alt = 'Mountain Planet Nepal';
  if (onDark) return <img src="/logo-full.webp" alt={alt} width="900" height="593" data-keep className={className} />;
  return (
    <>
      <img src="/logo-full-dark.webp" alt={alt} width="900" height="593" data-keep className={`${className} dark:hidden`} />
      <img src="/logo-full.webp" alt={alt} width="900" height="593" data-keep className={`${className} hidden dark:block`} />
    </>
  );
}

/**
 * Horizontal lockup for the header, built from the original logo artwork (each piece at its own proportions):
 * the mountain mark, the MOUNTAIN PLANET wordmark and, from tablet width, the "Heaven is a myth" tagline.
 * White lettering on photos and in dark mode. The stacked full logo is shown in the footer.
 */
export function LogoLockup({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  const word = compact ? 'h-[14px] w-auto' : 'h-[14px] w-auto sm:h-[16px] 2xl:h-[18px]';
  const pair = (light: string, dark: string, cls: string, w: number, h: number) =>
    onDark
      ? <img src={light} alt="" width={w} height={h} data-keep className={cls} />
      : <>
          <img src={dark} alt="" width={w} height={h} data-keep className={`${cls} dark:hidden`} />
          <img src={light} alt="" width={w} height={h} data-keep className={`${cls} hidden dark:block`} />
        </>;
  return (
    <span className="flex items-center gap-3" aria-hidden="true">
      <img src="/logo-mark.webp" alt="" width="440" height="258" data-keep
        className={compact ? 'h-9 w-auto' : 'h-9 w-auto sm:h-11 2xl:h-12'} />
      <span className="flex flex-col items-stretch gap-[3px]">
        {pair('/logo-wordmark.webp', '/logo-wordmark-dark.webp', word, 700, 53)}
        {!compact && <span className="hidden sm:block sm:w-[211px] 2xl:w-[238px]">{pair('/logo-tagline.webp', '/logo-tagline-dark.webp', 'h-auto w-full', 900, 86)}</span>}
      </span>
    </span>
  );
}

/** Sun / moon switch. The icon cross-fades and rotates when the theme changes. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  const dark = theme === 'dark';
  const label = dark ? t('theme.toLight') : t('theme.toDark');
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label}
      className={`relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full transition ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme} initial={{ opacity: 0, rotate: -90, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={{ opacity: 0, rotate: 90, scale: 0.6 }} transition={{ duration: 0.25 }} className="grid place-items-center">
          {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/** Language picker: a compact globe button with a dropdown of the 11 languages, each in its own script. */
export function LanguageMenu({ className = '', buttonClass = '' }: { className?: string; buttonClass?: string }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
        const i = items.indexOf(document.activeElement as HTMLElement);
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    const id = window.setTimeout(() => ref.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus(), 40);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); window.clearTimeout(id); };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button ref={btnRef} type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} aria-label={`${t('lang.label')}: ${LANGUAGES.find((l) => l.code === lang)?.english}`}
        className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold uppercase tracking-wide transition ${buttonClass}`}>
        <Globe className="h-[17px] w-[17px]" />
        {lang}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" aria-label={t('lang.choose')}
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.18 }}
            className="absolute end-0 top-[calc(100%+10px)] z-[90] w-60 origin-top-right overflow-hidden rounded-2xl bg-surface p-1.5 text-ink shadow-float ring-1 ring-line">
            <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('lang.choose')}</p>
            <div className="grid max-h-[60vh] overflow-y-auto">
              {LANGUAGES.map((l) => {
                const on = l.code === lang;
                return (
                  <button key={l.code} type="button" role="menuitemradio" aria-checked={on} lang={l.code} dir={l.code === 'ar' ? 'rtl' : 'ltr'}
                    onClick={() => { setLang(l.code); setOpen(false); btnRef.current?.focus(); }}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-start text-[14px] outline-none transition hover:bg-canvas focus-visible:bg-canvas ${on ? 'font-semibold text-accent-deep' : 'text-ink'}`}>
                    <span className="min-w-0"><span className="block truncate">{l.name}</span>{l.code !== 'en' && <span className="block text-[11.5px] font-normal text-muted" lang="en" dir="ltr">{l.english}</span>}</span>
                    {on && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Language choice as a simple grid (used inside the phone menu). */
export function LanguageGrid({ onPick }: { onPick?: () => void }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t('lang.choose')} className="grid grid-cols-3 gap-1.5">
      {LANGUAGES.map((l) => {
        const on = l.code === lang;
        return (
          <button key={l.code} type="button" role="radio" aria-checked={on} lang={l.code} onClick={() => { setLang(l.code); onPick?.(); }}
            className={`truncate rounded-xl px-2 py-2.5 text-[13.5px] transition ${on ? 'bg-brand font-semibold text-white' : 'bg-canvas text-ink hover:bg-sky'}`}>
            {l.name}
          </button>
        );
      })}
    </div>
  );
}
