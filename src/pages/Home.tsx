import Hero from '../components/home/Hero';
import { Destinations, Experiences, Packages, Stays, Janakpur, WhyUs, Reviews, Inspiration, Contact } from '../components/home/Sections';

/**
 * Home page, in reading order: hero photo slider with search → popular destinations → featured tour packages →
 * hotels and homestays → travel experiences → Janakpur and the Ramayana Circuit → why choose us →
 * genuine customer stories → travel stories and guides → contact and newsletter (the footer follows).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Destinations />
      <Packages />
      <Stays />
      <Experiences />
      <Janakpur />
      <WhyUs />
      <Reviews />
      <Inspiration />
      <Contact />
    </>
  );
}
