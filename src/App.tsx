import { useLocation, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useSiteData } from './context/SiteDataContext';
import { getBool } from './lib/siteContent';
import { Navbar } from './components/Navbar';
import { ScrollToTop } from './components/ScrollToTop';
import { ScrollProgress } from './components/ScrollProgress';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { FeatureShowcase } from './components/FeatureShowcase';
import { Projects } from './components/Projects';
import { Contact } from './components/Contact';
import TechMarquee from './components/TechMarquee';
import { PokemonCollectionPage } from './pages/PokemonCollectionPage';
import Footer from './components/Footer';
import { KanjiScrollbar } from './components/KanjiScrollbar';
import { GraphicDesignPortfolio } from './components/GraphicDesignPortfolio';
import { GraphicDesignKanjiNav } from './components/GraphicDesignKanjiNav';
import { ImageViewerPage } from './components/ImageViewerPage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsIndexPage } from './pages/ProjectsIndexPage';
import { ProjectCaseStudyPage } from './pages/ProjectCaseStudyPage';
import { DitherField } from './components/poster/DitherField';

function App() {
  const { pathname } = useLocation();
  const { siteContent } = useSiteData();

  const isGraphicDesignPage = pathname === '/graphic-design';
  const isImageViewerPage = pathname === '/image-viewer';
  const isCollectionPage = pathname === '/collection';
  const isBlogPage = pathname === '/blog' || pathname.startsWith('/blog/');
  const isAboutPage = pathname === '/about';
  const isProjectsPage = pathname === '/projects' || pathname.startsWith('/projects/');
  const isSpecialPage =
    isGraphicDesignPage ||
    isImageViewerPage ||
    isBlogPage ||
    isCollectionPage ||
    isAboutPage ||
    isProjectsPage;

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}>
      <div className="relative min-h-screen overflow-x-clip">
        <DitherField />

        {!isSpecialPage && <ScrollProgress />}
        {!isImageViewerPage && <Navbar />}

        <div id="main-content" className="relative z-20">
          {isImageViewerPage ? (
            <ImageViewerPage />
          ) : isGraphicDesignPage ? (
            <GraphicDesignPortfolio />
          ) : isCollectionPage ? (
            getBool(siteContent, 'feature.show_collection', true) ? (
              <PokemonCollectionPage />
            ) : (
              <Navigate to="/" replace />
            )
          ) : isAboutPage ? (
            <AboutPage />
          ) : isProjectsPage ? (
            <Routes>
              <Route path="/projects" element={<ProjectsIndexPage />} />
              <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
            </Routes>
          ) : isBlogPage ? (
            <Routes>
              <Route path="/blog" element={<BlogListPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
            </Routes>
          ) : (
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
                <section id="projects">
                  <Projects />
                </section>
              )}
              {getBool(siteContent, 'feature.show_contact', true) && (
                <section id="contact">
                  <Contact />
                </section>
              )}
            </>
          )}
        </div>

        {!isImageViewerPage && <ScrollToTop />}
        {!isSpecialPage && <KanjiScrollbar />}
        {isGraphicDesignPage && <GraphicDesignKanjiNav />}
        {!isImageViewerPage && <Footer />}
      </div>
    </MotionConfig>
  );
}

export default App;
