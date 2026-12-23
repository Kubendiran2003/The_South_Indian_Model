import portfolio from './portfolioData'
import videoData from './videoData'

// Separate keys let the same source portrait be changed independently in each section.
const originals = [
  ...portfolio,
  ...portfolio.slice(0, 6).map(photo => ({
    id: 'instagram-' + photo.id, category: 'instagram', image: photo.image, title: photo.title
  })),
  ...videoData.map(video => ({ ...video, id: 'reel-' + video.id, category: 'reel' }))
]

export function library(records = []) {
  const edits = new Map(records.map(item => [item.id, item]))
  const defaults = originals.map(item => ({ ...item, ...edits.get(item.id) }))
  const uploads = records.filter(record => !originals.some(item => item.id === record.id))
  const items = [...uploads, ...defaults].filter(item => !item.deleted)
  return {
    gallery: items.filter(item => !['reel', 'instagram'].includes(item.category)),
    instagram: items.filter(item => item.category === 'instagram'),
    reels: items.filter(item => item.category === 'reel')
  }
}
