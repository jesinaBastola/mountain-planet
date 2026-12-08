import { DestinationGrid, Journey } from '../components/Destinations';
import { PageBand } from '../components/portal';
import { useT } from '../i18n';

export default function Destinations() {
  const tr = useT();
  return (
    <div className="pb-8">
      <PageBand
        title={tr('page.destinations.title')}
        sub={tr('page.destinations.sub')}
        crumbs={[{ label: tr('nav.destinations') }]}
        img="/img/annapurna.jpg"
      />
      <DestinationGrid />
      <Journey />
    </div>
  );
}
