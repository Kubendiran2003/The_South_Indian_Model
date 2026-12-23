import { useState, useRef } from 'react'
import { FiArrowLeft, FiArrowRight, FiDownload, FiHeart, FiZoomIn, FiZoomOut } from 'react-icons/fi'
import { categories } from '../data/portfolioData'
import { track } from '../api'
import Overlay from './Overlay'

function Heart({ saved, photo, toggle }) {
  return <button className="heart circle" aria-pressed={saved.includes(photo.id)}
    aria-label={'Favourite ' + photo.title} onClick={() => toggle(photo.id)}>
    <FiHeart fill={saved.includes(photo.id) ? 'currentColor' : 'none'} />
  </button>
}

export default function Portfolio({ photos, saved, toggle }) {
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [zoom, setZoom] = useState(false)
  const start = useRef(null)
  const favourites = photos.filter(p => saved.includes(p.id))
  const items = filter === 'saved' ? favourites : photos.filter(p => filter === 'all' || p.category === filter)
  const index = items.findIndex(p => p.id === selected?.id)

  function open(photo) {
    setZoom(false)
    setSelected(photo)
    if (photo) track('views', photo.id)
  }
  function move(step) {
    if (items.length) open(items[(index + step + items.length) % items.length])
  }
  function save(id) {
    if (filter === 'saved' && selected) open(items.length > 1 ? items[(index + 1) % items.length] : null)
    toggle(id)
  }
  function finishSwipe(event) {
    if (zoom || start.current === null || event.changedTouches.length !== 1) return
    const dx = event.changedTouches[0].clientX - start.current
    if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1)
    start.current = null
  }

  return (
    <section id="portfolio" className="section-padding bg-ivory-100">
      <div className="container-padding max-w-7xl mx-auto text-center">
        <span className="text-label">Portfolio</span>
        <h2 className="heading-section mt-4">Captured <span className="text-gradient">Moments</span></h2>
        <a className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
          href="/Prabavathi-Portfolio.pdf" download onClick={() => track('downloads')}><FiDownload/> Download portfolio (PDF)</a>
        <div className="flex flex-wrap justify-center gap-2 my-8">
          {[...categories, { id: 'saved', label: 'Favourites (' + favourites.length + ')' }].map(category => (
            <button key={category.id} aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
              className="rounded-full text-sm border border-maroon-200 px-4 py-3 hover:border-maroon-600 aria-pressed:bg-maroon-600 aria-pressed:text-white transition-colors">
              {category.label}
            </button>
          ))}
        </div>
        {filter === 'saved' && <p className="mb-6">{items.length
          ? <a className="underline" href="#booking">Include these looks in a booking request</a>
          : 'Tap a heart on any photo to save it on this device.'}</p>}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {items.map(item => (
            <div key={item.id} className="gallery-card relative aspect-[3/4]">
              <button className="group overflow-hidden rounded-lg w-full h-full"
                onClick={() => open(item)} aria-label={'View ' + item.title}>
                <img src={item.image} alt={item.description} loading="lazy" decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                <span className="absolute inset-0 rounded-lg bg-gradient-to-t from-black/80 via-transparent text-white flex items-end p-4 text-left font-display text-xl opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  {item.title}
                </span>
              </button>
              <Heart saved={saved} toggle={save} photo={item}/>
            </div>
          ))}
        </div>
      </div>
      {selected && <Overlay title="Portfolio viewer" onClose={() => open(null)}
        onKeyDown={event => {
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}>
        <figure className="text-center" onTouchStart={e => {
          start.current = e.touches.length === 1 ? e.touches[0].clientX : null
        }} onTouchEnd={finishSwipe}>
          <div className="absolute top-4 left-4 flex gap-3">
            <Heart saved={saved} toggle={save} photo={selected}/>
            <button className="circle" aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom(!zoom)}>
              {zoom ? <FiZoomOut/> : <FiZoomIn/>}
            </button>
          </div>
          <div className="viewer" key={selected.id}>
            <img src={selected.large} alt={selected.description} className={zoom ? 'enlarged' : ''}
              onClick={() => setZoom(!zoom)} />
          </div>
          <figcaption className="flex items-center justify-between max-w-md mx-auto mt-4 px-2 gap-3">
            <button className="circle" aria-label="Previous photo" onClick={() => move(-1)}><FiArrowLeft/></button>
            <span aria-live="polite"><span className="block text-xl font-display truncate max-w-[55vw]">{selected.title}</span>
              {index + 1} / {items.length}</span>
            <button className="circle" aria-label="Next photo" onClick={() => move(1)}><FiArrowRight/></button>
          </figcaption>
        </figure>
      </Overlay>}
    </section>
  )
}
