/** Content choices for the home page. Text lives in the language files (src/i18n/locales). */
import type { Key } from '../../i18n';
import { destinations, slug, type Area } from '../../data/destinations';

export interface HomeDestination {
  id: string;
  name: Key;
  text: Key;
  hl: Key;
  img: string;
  to: string;
  /** Search words for the hero search (matched against tour titles, regions and tags). */
  q: string;
  /** Places without published packages open this page from the hero search instead. */
  only?: string;
  area: Area;
  alt: string;
}

const d = (name: string) => destinations.find((x) => x.name === name)!;
const make = (id: string, name: string, img: string, extra: Partial<HomeDestination> = {}): HomeDestination => ({
  id,
  name: `d.${id}.name` as Key,
  text: `d.${id}.text` as Key,
  hl: `d.${id}.hl` as Key,
  img,
  to: `/destinations/${slug(name)}`,
  q: d(name).q,
  area: d(name).area,
  alt: d(name).alt,
  ...extra,
});

export const HOME_DESTINATIONS: HomeDestination[] = [
  make('everest', 'Everest', '/img/ebc.jpg'),
  make('annapurna', 'Annapurna', '/img/annapurna.jpg'),
  make('kathmandu', 'Kathmandu', '/img/kathmandu.jpg'),
  make('pokhara', 'Pokhara', '/img/pokhara.jpg'),
  make('chitwan', 'Chitwan', '/img/chitwan.jpg'),
  make('lumbini', 'Lumbini', '/img/lumbini.jpg'),
  make('janakpur', 'Janakpur', '/img/places/janakpur-ram-mandir.jpg', { only: '/destinations/janakpur' }),
  make('mustang', 'Upper Mustang', '/img/mustang.jpg'),
];

export const EXPERIENCES: { k: 'trek' | 'culture' | 'heli' | 'adventure' | 'spiritual'; img: string; to: string }[] = [
  { k: 'trek', img: '/img/bridge.jpg', to: '/explore?cat=Trekking' },
  { k: 'culture', img: '/img/places/bhaktapur-durbar-square.jpg', to: '/explore?cat=Culture' },
  { k: 'heli', img: '/img/heli.jpg', to: '/explore?cat=Heli%20Tours' },
  { k: 'adventure', img: '/img/rafting.jpg', to: '/explore?cat=Adventure' },
  { k: 'spiritual', img: '/img/places/mount-kailash.jpg', to: '/yatra' },
];
