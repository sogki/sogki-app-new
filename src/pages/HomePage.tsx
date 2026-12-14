import { useSiteData } from '../context/SiteDataContext';
import { getBool } from '../lib/siteContent';
import { Hero } from '../components/Hero';
import { About } from '../components/About';
import { FeatureShowcase } from '../components/FeatureShowcase';
import WorkFrequency from '../components/WorkFrequency';
import { Projects } from '../components/Projects';
import { Contact } from '../components/Contact';
import TechMarquee from '../components/TechMarquee';

export function HomePage() {
  const { siteContent } = useSiteData();

  return (
    <>
      {getBool(siteContent, 'feature.show_hero', true) && (
        <section id="home">
          <Hero />
          <TechMarquee />
        </section>
      )}
      {getBool(siteContent, 'feature.show_about', true) && (
        <section id="about">
          <About />
        </section>
      )}
      {getBool(siteContent, 'feature.show_features', true) && (
        <section id="features">
          <FeatureShowcase />
        </section>
      )}
      {getBool(siteContent, 'feature.show_projects', true) && (
        <>
          <WorkFrequency />
          <section id="projects">
            <Projects />
          </section>
        </>
      )}
      {getBool(siteContent, 'feature.show_contact', true) && (
        <section id="contact">
          <Contact />
        </section>
      )}
    </>
  );
}
