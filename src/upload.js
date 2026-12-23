import { api } from './api'
import { chunkSize, maxVideo } from './data/studio'

function resize(image, width) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, width / Math.max(image.width, image.height))
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob(file => {
    if (!file || file.type !== 'image/webp' || file.size > chunkSize) reject(new Error('Choose a smaller photo or use Chrome.'))
    else resolve(file)
  }, 'image/webp', 0.84))
}

export async function uploadMedia(form) {
  const category = form.get('category')
  const file = form.get('photo')
  const video = form.get('video')
  if (video && video.size > maxVideo) throw new Error('Choose an MP4 up to 15 MB.')
  const image = await createImageBitmap(file)
  const cover = await resize(image, 760)
  let id
  if (video) {
    for (let i = 0; i * chunkSize < video.size; i++) {
      const result = await api('upload', { kind: 'video', part: i, id: id || '' },
        video.slice(i * chunkSize, (i + 1) * chunkSize))
      id = result.id
    }
  } else {
    id = (await api('upload', { kind: 'photo' }, await resize(image, 1800))).id
  }
  image.close()
  const thumbnail = (await api('upload', { kind: 'photo' }, cover)).id
  return api('publish', { category, title: form.get('title'), id, thumbnail, size: video?.size })
}
