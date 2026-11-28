import { MotionConfig } from 'motion/react';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Projects } from './components/Projects';
import { DesignGallery } from './components/DesignGallery';
import { AiStudioSection } from './components/AiStudioSection';
import { VideoGallery } from './components/VideoGallery';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
        <LoadingScreen />
        <Navbar />
        <main className="flex-1">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <DesignGallery />
          <AiStudioSection />
          <VideoGallery />
          <Contact />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
