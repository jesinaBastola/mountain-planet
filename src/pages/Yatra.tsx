import { useEffect } from 'react';
import { PageBand } from '../components/portal';
import { KailashPackages, SpecialYatra, TalkToExpert } from '../components/yatraSections';
import { useT } from '../i18n';

/** All pilgrimage packages: Kailash Mansarovar and special yatras within Nepal. */
export default function Yatra() {
  const tr = useT();
  useEffect(() => { document.title = 'Kailash Mansarovar Yatra 2027 & Nepal Pilgrimage Packages · Mountain Planet Nepal'; }, []);
  return (
    <div className="-mb-24 bg-surface pb-24">
      <PageBand title={tr('page.yatra.title')} sub={tr('page.yatra.sub')} crumbs={[{ label: tr('nav.yatra') }]} />
      <KailashPackages />
      <SpecialYatra />
      <TalkToExpert />
    </div>
  );
}
