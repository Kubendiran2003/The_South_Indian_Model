import { randomUUID } from 'node:crypto'
import { chunkSize, endpoint, maxVideo } from '../src/data/studio.js'
import { read, check, change } from './store.js'

const url = key => endpoint + '?file=' + key
const signature = (bytes, offset, value) => Buffer.from(bytes, offset, value.length).toString('latin1') === value
const webp = bytes => bytes.byteLength >= 12 && signature(bytes, 0, 'RIFF') && signature(bytes, 8, 'WEBP')

export async function upload(store, request, params) {
  const kind = params.get('kind')
  const data = await request.arrayBuffer()
  check(data.byteLength > 0 && data.byteLength <= chunkSize, 'Invalid upload size.')
  if (kind === 'video') {
    const part = Number(params.get('part'))
    const id = part === 0 ? randomUUID() : params.get('id')
    check(/^[a-f0-9-]{36}$/.test(id) && Number.isInteger(part) && part >= 0 && part < maxVideo / chunkSize,
      'Invalid video chunk.')
    if (!part) check(data.byteLength > 12 && signature(data, 4, 'ftyp'), 'Please choose an MP4 file.')
    check((await store.set(id + '-' + part, data, { onlyIfNew: true })).modified, 'Please restart this upload.', 409)
    return { id }
  }
  check(webp(data), 'Please choose a valid photo.')
  const id = randomUUID()
  await store.set(id, data)
  return { id }
}

export async function publish(store, { title, category, id, thumbnail, size }) {
  check(typeof title === 'string' && title.trim() && title.length <= 70, 'A title is required.')
  check(['bridal', 'saree', 'jewelry', 'traditional', 'modern', 'reel'].includes(category), 'Invalid collection.')
  check([id, thumbnail].every(key => /^[a-f0-9-]{36}$/.test(key)), 'Invalid upload.')
  const item = { id, title: title.trim(), category, thumbnail: url(thumbnail) }
  check(await store.getMetadata(thumbnail), 'Missing cover.')
  if (category === 'reel') {
    check(Number.isInteger(size) && size > 0 && size <= maxVideo, 'Invalid video size.')
    for (let i = 0; i < Math.ceil(size / chunkSize); i++) {
      check(await store.getMetadata(id + '-' + i), 'Missing video chunk.')
    }
    item.size = size
    item.video = url(id)
  } else {
    check(await store.getMetadata(id), 'Missing photo.')
    Object.assign(item, { image: item.thumbnail, large: url(id), description: item.title })
  }
  await change(store, 'media', [], items => {
    check(!items.some(m => m.id === id), 'Already published.')
    items.unshift(item)
  })
}

export async function removeMedia(store, id) {
  const item = await change(store, 'media', [], items => {
    const i = items.findIndex(m => m.id === id)
    check(i >= 0, 'Media not found.', 404)
    return items.splice(i, 1)[0]
  })
  await store.delete(item.thumbnail.split('=')[1])
  if (!item.video) return store.delete(id)
  for (let i = 0; i < Math.ceil(item.size / chunkSize); i++) await store.delete(id + '-' + i)
}

export async function serve(store, id, range) {
  const items = await read(store, 'media') || []
  const item = items.find(m => m.id === id || m.thumbnail === url(id))
  check(item, 'File not found.', 404)
  const headers = { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=3600' }
  if (item.video !== url(id)) {
    const data = await store.get(id, { type: 'arrayBuffer' })
    return new Response(data, { headers: { ...headers, 'Content-Type': 'image/webp' } })
  }
  const match = range?.match(/^bytes=(\d+)-(\d*)$/)
  const start = Number(match?.[1] || 0)
  const end = Math.min(item.size - 1, Number(match?.[2] || item.size - 1))
  check(start <= end, 'Invalid range.', 416)
  let index = Math.floor(start / chunkSize)
  const body = new ReadableStream({
    async pull(controller) {
      const data = await store.get(id + '-' + index, { type: 'arrayBuffer' })
      const offset = index++ * chunkSize
      controller.enqueue(new Uint8Array(data.slice(Math.max(0, start - offset), end - offset + 1)))
      if (index * chunkSize > end) controller.close()
    }
  })
  if (match) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + item.size
  return new Response(body, { status: match ? 206 : 200, headers: {
    ...headers, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': String(end - start + 1)
  } })
}
