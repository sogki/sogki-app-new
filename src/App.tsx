import { useLocation, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useSiteData } from './context/SiteDataContext';
import { getBool } from './lib/siteContent';
import { Navbar } from './components/Navbar';
import { ScrollToTop } from './components/ScrollToTop';
import { ScrollProgress } from './components/ScrollProgress';
import { SiteLoader } from './components/SiteLoader';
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
import { PokemonCollectionPage } from './pages/PokemonCollectionPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { DitherField } from './components/poster/DitherField';
import { StampIdent } from './components/poster/StampIdent';

function App() {
  const { pathname } = useLocation();
  const { siteContent } = useSiteData();

  const isGraphicDesignPage = pathname === '/graphic-design';
  const isImageViewerPage = pathname === '/image-viewer';
  const isCollectionPage = pathname === '/collection';
  const isBlogPage = pathname === '/blog' || pathname.startsWith('/blog/');
  const isAboutPage = pathname === '/about';
  const isProjectsPage = pathname === '/projects' || pathname.startsWith('/projects/');
  const isHome = pathname === '/';
  const isKnown =
    isHome ||
    isGraphicDesignPage ||
    isImageViewerPage ||
    isCollectionPage ||
    isBlogPage ||
    isAboutPage ||
    isProjectsPage;
  const isNotFound = !isKnown;
  const isSpecialPage =
    isGraphicDesignPage ||
    isImageViewerPage ||
    isBlogPage ||
    isCollectionPage ||
    isAboutPage ||
    isProjectsPage ||
    isNotFound;

  return (
    <SiteLoader>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}>
        <div className="relative min-h-screen overflow-x-clip">
          <DitherField />
          <StampIdent enabled={isHome} />

          {!isSpecialPage && <ScrollProgress />}
          {!isImageViewerPage && <Navbar />}

          <div id="main-content" className="relative z-20">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsIndexPage />} />
              <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
              <Route path="/blog" element={<BlogListPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/graphic-design" element={<GraphicDesignPortfolio />} />
              <Route path="/image-viewer" element={<ImageViewerPage />} />
              <Route
                path="/collection"
                element={
                  getBool(siteContent, 'feature.show_collection', true) ? (
                    <PokemonCollectionPage />
                  ) : (
                    <Navigate to="/" replace />
                  )
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>

          {!isImageViewerPage && <ScrollToTop />}
          {!isSpecialPage && <KanjiScrollbar />}
          {isGraphicDesignPage && <GraphicDesignKanjiNav />}
          {!isImageViewerPage && <Footer />}
        </div>
      </MotionConfig>
    </SiteLoader>
  );
}

export default App;
