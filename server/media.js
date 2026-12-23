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

const isUpload = key => typeof key === 'string' && /^[0-9a-f-]{36}$/.test(key)
function originalType(id) {
  if (Number.isInteger(id) && id >= 1 && id <= 12) return 'gallery'
  if (typeof id !== "string") return
  if (/^instagram-[1-6]$/.test(id)) return 'instagram'
  if (/^reel-[12]$/.test(id)) return 'reel'
}
const typeOf = category => ['instagram', 'reel'].includes(category) ? category : 'gallery'

function assetKeys(item) {
  const keys = new Set()
  for (const src of [item?.thumbnail, item?.large, item?.video]) {
    if (!src?.startsWith(url(''))) continue
    const key = src.slice(url('').length)
    if (!isUpload(key)) continue
    if (src === item.video) {
      for (let i = 0; i < Math.ceil(item.size / chunkSize); i++) keys.add(key + '-' + i)
    } else keys.add(key)
  }
  return keys
}

async function cleanUp(store, previous) {
  if (!previous) return
  const unused = assetKeys(previous)
  for (const item of await read(store, 'media') || []) {
    for (const key of assetKeys(item)) unused.delete(key)
  }
  await Promise.all([...unused].map(key => store.delete(key)))
}

export async function publish(store, { title, category, id, thumbnail, size, editId, link = '' }) {
  check(typeof title === 'string' && title.trim() && title.length <= 70, 'A title is required.')
  check(['bridal', 'saree', 'jewelry', 'traditional', 'modern', 'reel', 'instagram'].includes(category), 'Invalid collection.')
  const type = typeOf(category)
  const editing = editId !== undefined
  const patch = { category, title: title.trim() }
  if (type === 'instagram') {
    check(typeof link === 'string' && link.length <= 500 &&
      (!link || /^https:\/\/(www\.)?instagram\.com\/[^\s]+$/i.test(link)), 'Use a link from instagram.com.')
    patch.link = link
  }
  if (!editing || thumbnail) {
    check(isUpload(thumbnail) && await store.getMetadata(thumbnail), 'Missing cover.')
    patch.thumbnail = url(thumbnail)
    if (type !== 'reel') patch.image = patch.thumbnail
  }
  if (!editing || id) {
    check(isUpload(id), 'Missing upload.')
    if (type === 'reel') {
      check(Number.isInteger(size) && size > 0 && size <= maxVideo, 'Invalid video size.')
      for (let i = 0; i < Math.ceil(size / chunkSize); i++) {
        check(await store.getMetadata(id + '-' + i), 'Missing video chunk.')
      }
      Object.assign(patch, { size, video: url(id), duration: '' })
    } else {
      check(thumbnail && await store.getMetadata(id), 'Missing photo.')
      patch.large = url(id)
    }
  }
  if (type === 'gallery') patch.description = patch.title
  const previous = await change(store, 'media', [], items => {
    const key = editing ? editId : id
    const index = items.findIndex(m => m.id === key)
    const old = items[index]
    if (editing) {
      check(!old?.deleted && (old || originalType(key)), 'Media no longer available.', 404)
      check((old ? typeOf(old.category) : originalType(key)) === type, 'Select the same section.')
    } else check(!old, 'Already published.', 409)
    const item = { ...old, ...patch, id: key }
    if (old) items[index] = item
    else items.unshift(item)
    return old
  })
  await cleanUp(store, previous)
}

export async function removeMedia(store, id) {
  const previous = await change(store, 'media', [], items => {
    const index = items.findIndex(m => m.id === id)
    check(index >= 0 || originalType(id), 'Media not found.', 404)
    const old = index >= 0 ? items.splice(index, 1)[0] : null
    // Keep a deletion marker for assets bundled with the site.
    if (originalType(id)) items.push({ id, deleted: true })
    return old
  })
  await cleanUp(store, previous)
}

export async function serve(store, id, range) {
  const items = await read(store, 'media') || []
  check(isUpload(id), 'File not found.', 404)
  const item = items.find(m => [m.video, m.thumbnail, m.large].includes(url(id)))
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
