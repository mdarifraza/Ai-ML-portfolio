import {MotionConfig} from 'framer-motion';
import {About} from './components/About';
import {Chatbot} from './components/Chatbot';
import {Contact} from './components/Contact';
import {Experience} from './components/Experience';
import {Footer} from './components/Footer';
import {Hero} from './components/Hero';
import {Navbar} from './components/Navbar';
import {Projects} from './components/Projects';
import {Skills} from './components/Skills';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-slate-100">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Experience />
          <Skills />
          <Projects />
          <Contact />
        </main>
        <Footer />
        <Chatbot />
      </div>
    </MotionConfig>
  );
}
