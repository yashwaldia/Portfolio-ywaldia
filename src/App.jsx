import { lazy, Suspense, useEffect } from 'react';
import Navbar       from './components/layout/Navbar/Navbar';
import Footer       from './components/layout/Footer/Footer';
import ScrollToTop  from './components/layout/ScrollToTop/ScrollToTop';
import Hero         from './components/sections/Hero/Hero';
import About        from './components/sections/About/About';
// import Services  from './components/sections/Services/Services';

const loadQualification = () => import('./components/sections/Qualification/Qualification');
const loadProjects      = () => import('./components/sections/Projects/Projects');
const loadCrowdScene    = () => import('./components/sections/CrowdScene/CrowdScene');
const loadSkills        = () => import('./components/sections/Skills/Skills');
const loadCTABanner     = () => import('./components/sections/CTABanner/CTABanner');
const loadContact       = () => import('./components/sections/Contact/Contact');

const Qualification = lazy(loadQualification);
const Projects      = lazy(loadProjects);
const CrowdScene    = lazy(loadCrowdScene);
const Skills        = lazy(loadSkills);
const CTABanner     = lazy(loadCTABanner);
const Contact       = lazy(loadContact);

function App() {
  // Fetch the below-the-fold chunks while the browser is idle,
  // so they are ready by the time the user scrolls.
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    idle(() => {
      loadQualification();
      loadProjects();
      loadCrowdScene();
      loadSkills();
      loadCTABanner();
      loadContact();
    });
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Suspense fallback={null}>
          <Qualification />
          <Projects />
          <CTABanner />
          <Skills />
          {/* <Services /> */}
          <CrowdScene />
          <Contact />
        </Suspense>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}

export default App;
