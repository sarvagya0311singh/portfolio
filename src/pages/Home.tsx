import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { personJsonLd } from '@/lib/jsonld';
import { Hero } from '@/components/sections/Hero';
import { WorkIndex } from '@/components/sections/WorkIndex';
import { Impact } from '@/components/sections/Impact';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { Skills } from '@/components/sections/Skills';
import { Approach } from '@/components/sections/Approach';
import { Signals } from '@/components/sections/Signals';
import { Contact } from '@/components/sections/Contact';

export default function Home() {
  return (
    <>
      <Seo meta={seo.home} jsonLd={personJsonLd()} />
      <Hero />
      <WorkIndex />
      <Impact />
      <ExperienceTimeline />
      <Skills />
      <Approach />
      <Signals />
      <Contact />
    </>
  );
}
