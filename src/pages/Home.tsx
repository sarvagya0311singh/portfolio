import { Seo } from '@/components/layout/Seo';
import { seo } from '@/content/seo';
import { personJsonLd } from '@/lib/jsonld';
import { Hero } from '@/components/sections/Hero';
import { AboutSection } from '@/components/sections/AboutSection';
import { Journey } from '@/components/sections/Journey';
import { Projects } from '@/components/sections/Projects';
import { SkillsPhysics } from '@/components/sections/SkillsPhysics';
import { Connect } from '@/components/sections/Connect';

export default function Home() {
  return (
    <>
      <Seo meta={seo.home} jsonLd={personJsonLd()} />
      <Hero />
      <AboutSection />
      <Journey />
      <Projects />
      <SkillsPhysics />
      <Connect />
    </>
  );
}
