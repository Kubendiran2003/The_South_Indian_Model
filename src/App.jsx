import { useEffect, useState, useRef } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Portfolio from './components/Portfolio'
import Reels from './components/Reels'
import Services from './components/Services'
import BookingForm from './components/BookingForm'
import Testimonials from './components/Testimonials'
import Instagram from './components/Instagram'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Overlay from './components/Overlay'
import { library } from './data/library'
import { api, track } from './api'
import { services } from './data/studio'

export default function App() {
  const [video, setVideo] = useState(null)
  const [content, setContent] = useState(null)
  const [service, setService] = useState(services[0])
  const [saved, setSaved] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('savedLooks'))
      if (Array.isArray(ids)) return ids
    } catch { /* Storage can be disabled. */ }
    return []
  })
  const counted = useRef(false)
  const { gallery: photos, instagram, reels } = library(content?.media)
  const looks = photos.filter(photo => saved.includes(photo.id)).map(p => p.title).join(', ').slice(0, 500)

  useEffect(() => {
    let active = true
    const refresh = () => api().then(data => { if (active) setContent(data) }).catch(() => {
      if (active) setContent(current => current || { unavailable: null, media: [] })
    })
    refresh()
    window.addEventListener('focus', refresh)
    if (!counted.current) track('visits')
    counted.current = true
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [])

  function toggle(id) {
    const removing = saved.includes(id)
    const next = removing ? saved.filter(value => value !== id) : [...saved, id]
    setSaved(next)
    if (!removing) track('saves', id)
    try { localStorage.setItem('savedLooks', JSON.stringify(next)) } catch { /* Keep in memory. */ }
  }
  function play(item) {
    track('reels')
    setVideo(item)
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="progress" />
      <Navbar looks={looks} hasReels={!!reels.length} />
      <main className="relative overflow-hidden">
        <Hero onPlay={play} photos={photos} reel={reels[0]} />
        <About />
        <Portfolio photos={photos} saved={saved} toggle={toggle} />
        {reels.length > 0 && <Reels onPlay={play} videos={reels} />}
        <Services onSelect={setService}/>
        <BookingForm looks={looks} service={service} setService={setService}
          blocked={content?.blocked} unavailable={content?.unavailable} onRefresh={setContent}/>
        <Testimonials />
        <Contact />
        <Instagram posts={instagram} />
      </main>
      <Footer hasReels={!!reels.length} />
      {video && <Overlay title={video.title} onClose={() => setVideo(null)}>
        <video src={video.video} poster={video.thumbnail} aria-label={video.title}
          className="max-h-[80dvh] max-w-[94vw] rounded-lg" playsInline controls autoPlay />
      </Overlay>}
    </MotionConfig>
  )
}
