import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import { BlobsServer } from '@netlify/blobs/server'
import { getStore } from '@netlify/blobs'
import { handle } from './api.js'
import { endpoint } from '../src/data/studio.js'

export async function localStore(directory) {
  const token = randomUUID()
  const blobs = new BlobsServer({ directory, token })
  const { port } = await blobs.start()
  const url = 'http://localhost:' + port
  const store = getStore({ name: 'studio', siteID: 'local', apiURL: url, edgeURL: url, uncachedEdgeURL: url, token, consistency: 'strong' })
  // The on-disk emulator checks etags and writes files in separate steps.
  // Serialize its conditional writes to match production's atomic operations.
  let queue = Promise.resolve()
  const write = store.setJSON.bind(store)
  store.setJSON = (...args) => {
    const pending = queue.then(() => write(...args))
    queue = pending.catch(() => {})
    return pending
  }
  return { store, close: () => blobs.stop() }
}

export async function localApi(server, directory, mail) {
  const { store, close } = await localStore(directory)
  server.httpServer.once('close', close)
  server.middlewares.use(async (req, res, next) => {
    if (req.url.split('?')[0] !== endpoint) return next()
    const request = new Request('http://' + req.headers.host + req.url, {
      headers: req.headers, method: req.method, body: req.method === 'POST' ? Readable.toWeb(req) : undefined, duplex: 'half'
    })
    const response = await handle(request, { store, ip: req.socket.remoteAddress, mail })
    res.writeHead(response.status, Object.fromEntries(response.headers))
    Readable.fromWeb(response.body).pipe(res)
  })
}
