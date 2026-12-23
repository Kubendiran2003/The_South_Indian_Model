import { useState, useRef } from 'react';
import { FiArrowLeft, FiArrowRight, FiMaximize2 } from 'react-icons/fi';
import portfolioData, { categories } from '../data/portfolioData';
import Overlay from './Overlay';

export default function Portfolio() {
  const [filter, setFilter] = useState('all');
  const [index, setIndex] = useState(null);
  const start = useRef(null);
  const items = portfolioData.filter(item => filter === 'all' || item.category === filter);
  const selected = items[index];
  const move = step => setIndex(i => (i + step + items.length) % items.length);

  function finishSwipe(event) {
    if (start.current === null || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.current;
    if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
    start.current = null;
  }

  return (
    <section id="portfolio" className="section-padding bg-ivory-100">
      <div className="container-padding max-w-7xl mx-auto text-center">
        <span className="text-label">Portfolio</span>
        <h2 className="heading-section mt-4">Captured <span className="text-gradient">Moments</span></h2>
        <div className="flex flex-wrap justify-center gap-2 my-8">
          {categories.map(category => (
            <button key={category.id} aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
              className="rounded-full text-sm border border-maroon-200 px-4 py-3 hover:border-maroon-600 aria-pressed:bg-maroon-600 aria-pressed:text-white transition-colors">
              {category.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {items.map((item, i) => (
            <button key={item.id} className="gallery-card group relative overflow-hidden rounded-lg aspect-[3/4]"
              onClick={() => setIndex(i)} aria-label={'View ' + item.title}>
              <img src={item.image} alt={item.description} loading="lazy" decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent text-white flex items-end justify-between p-4 text-left font-display text-xl opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {item.title}<FiMaximize2/>
              </span>
            </button>
          ))}
        </div>
      </div>
      {selected && <Overlay title="Portfolio viewer" onClose={() => setIndex(null)}
        onKeyDown={event => {
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'ArrowLeft') move(-1);
        }}>
        <figure className="text-center" onTouchStart={e => {
          start.current = e.touches.length === 1 ? e.touches[0].clientX : null;
        }} onTouchEnd={finishSwipe}>
          <img key={selected.id} src={selected.large} alt={selected.description}
            className="w-[95vw] h-[67dvh] object-contain" />
          <figcaption className="flex items-center justify-between max-w-md mx-auto mt-4 px-2">
            <button className="circle" aria-label="Previous photo" onClick={() => move(-1)}><FiArrowLeft/></button>
            <span aria-live="polite"><span className="block text-xl font-display">{selected.title}</span>
              {index + 1} / {items.length}</span>
            <button className="circle" aria-label="Next photo" onClick={() => move(1)}><FiArrowRight/></button>
          </figcaption>
        </figure>
      </Overlay>}
    </section>
  );
}
