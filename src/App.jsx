import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Reels from './components/Reels';
import Services from './components/Services';
import BookingForm from './components/BookingForm';
import Testimonials from './components/Testimonials';
import Instagram from './components/Instagram';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Overlay from './components/Overlay';

export default function App() {
  const [video, setVideo] = useState(null);
  return (
    <MotionConfig reducedMotion="user">
      <div className="progress" />
      <Navbar />
      <main className="relative overflow-hidden">
        <Hero onPlay={setVideo} />
        <About />
        <Portfolio />
        <Reels onPlay={setVideo} />
        <Services />
        <BookingForm />
        <Testimonials />
        <Contact />
        <Instagram />
      </main>
      <Footer />
      {video && <Overlay title={video.title} onClose={() => setVideo(null)}>
        <video src={video.video} poster={video.thumbnail} aria-label={video.title}
          className="max-h-[80dvh] max-w-[94vw] rounded-lg" playsInline controls autoPlay />
      </Overlay>}
    </MotionConfig>
  );
}
