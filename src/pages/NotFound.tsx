import { Link } from 'react-router-dom';
import { useT } from '../i18n';

export default function NotFound() {
  const tr = useT();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-24 text-center">
      <span className="font-display text-8xl font-semibold text-accent-deep">404</span>
      <h1 className="mt-4 font-display text-3xl font-semibold">{tr('nf.title')}</h1>
      <p className="mt-2 text-muted">{tr('nf.text')}</p>
      <Link to="/" className="mt-8 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-deep">{tr('nf.cta')}</Link>
    </div>
  );
}
