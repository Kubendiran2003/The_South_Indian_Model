import { track, whatsapp } from '../api'
import { useEffect, useState } from 'react';
import { FiCalendar, FiMenu, FiArrowUpRight, FiArrowUp } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import siteConfig from '../data/siteConfig';
import Overlay from './Overlay';

const sections = ['Home', 'About', 'Portfolio', 'Reels', 'Services', 'Testimonials', 'Contact'];

export default function Navbar({ looks, hasReels }) {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let observer;
    function observeSections() {
      observer?.disconnect();
      // Track a narrow band just below the fixed header.
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      }, { rootMargin: '-100px 0px ' + (102 - window.innerHeight) + 'px 0px' });
      document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
    }
    observeSections();
    window.addEventListener('resize', observeSections);
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observeSections);
      window.removeEventListener('scroll', onScroll);
    };
  }, [hasReels]);

  const links = sections.filter(label => hasReels || label !== 'Reels').map(label => (
    <a href={'#' + label.toLowerCase()} key={label} onClick={() => setOpen(false)}
      aria-current={active === label.toLowerCase() ? 'location' : undefined}>{label}</a>
  ));

  return <>
    <nav className={'masthead ' + (scrolled ? 'solid' : '')}>
      <a href="#home" className="brand">
        <svg viewBox="0 0 60 46" width="44" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M30 39Q10 22 30 3Q50 22 30 39ZM30 39Q10 38 7 12Q26 17 30 39Q34 17 53 12Q50 38 30 39ZM30 39Q9 48 1 24L11 27M30 39Q51 48 59 24L49 27"/>
          <path fill="currentColor" d="M30 17L32 23L30 29L28 23Z"/>
        </svg>
        {siteConfig.name}
      </a>
      <div className="nav-links">{links}</div>
      <a className="book-link" href="#booking">Book Now <FiArrowUpRight /></a>
      <button className="lg:hidden p-2" aria-label="Open navigation" onClick={() => setOpen(true)}><FiMenu size={24}/></button>
    </nav>
    {open && <Overlay title="Navigation" onClose={() => setOpen(false)}>
      <nav className="menu-links">{links}<a href="#booking" onClick={() => setOpen(false)}>Book Now</a></nav>
    </Overlay>}
    {scrolled && !['home', 'booking'].includes(active) && <div className="floating">
      <a className="circle" href="#booking" aria-label="Request a shoot"><FiCalendar/></a>
      <a className="circle" onClick={() => track('whatsapp')}
        href={whatsapp('Hi Prabavathi, I would like to discuss a shoot.' + (looks ? ' My favourite looks are ' + looks : ''))}
        aria-label="Chat on WhatsApp" target="_blank" rel="noreferrer"><FaWhatsapp size={22}/></a>
      <a className="circle" href="#home" aria-label="Back to top"><FiArrowUp/></a>
    </div>}
  </>;
}
