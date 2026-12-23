import { useState } from 'react';
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiInstagram, FiPlay, FiYoutube } from 'react-icons/fi';
import siteConfig from '../data/siteConfig';
import videoData from '../data/videoData';
import portfolio from '../data/portfolioData';
import portrait from '../assets/hero-bride1.webp';
import large from '../assets/hero-bride1-large.webp';

const slides = [
  { image: portrait, large, title: 'Prabavathi in a silk saree and temple jewelry' },
  portfolio.find(item => item.id === 3),
  portfolio.find(item => item.id === 6),
];

export default function Hero({ onPlay }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const change = step => setIndex(i => (i + step + slides.length) % slides.length);

  return (
    <section id="home" className="hero">
      <img className="portrait" key={index} src={slide.image} alt={slide.title}
        srcSet={slide.image + ' 640w, ' + slide.large + ' 1200w'}
        sizes="(max-width: 760px) 100vw, 62vw" fetchPriority="high" />
      <div className="hero-copy">
        <p className="eyebrow">{siteConfig.title}</p>
        <h1>{siteConfig.name}</h1>
        <p className="specialties">Bridal <span>✦</span> Saree <span>✦</span> Jewelry <span>✦</span> Fashion</p>
        <div className="hero-actions">
          <a href="#portfolio">View Portfolio <FiArrowRight size={19}/></a>
          <button onClick={() => onPlay(videoData[0])}><FiPlay fill="currentColor"/> Watch Reel</button>
        </div>
      </div>
      <div className="hero-foot">
        <div className="socials">
          <a href={siteConfig.contact.instagram} aria-label="Instagram" target="_blank" rel="noreferrer"><FiInstagram/></a>
          <a href={siteConfig.contact.youtube} aria-label="YouTube" target="_blank" rel="noreferrer"><FiYoutube/></a>
        </div>
        <a className="explore" href="#about"><FiArrowDown/> Scroll to explore</a>
        <div className="slider">
          <span aria-live="polite">0{index+1} <i/> 0{slides.length}</span>
          <button className="circle" aria-label="Previous portrait" onClick={() => change(-1)}><FiArrowLeft/></button>
          <button className="circle" aria-label="Next portrait" onClick={() => change(1)}><FiArrowRight/></button>
        </div>
      </div>
    </section>
  );
}
