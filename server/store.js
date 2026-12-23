export function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { httpStatus: status })
}

export const read = (store, key) => store.get(key, { type: 'json' })

// Re-evaluate the operation against the winning version if another invocation writes first.
export async function change(store, key, initial, mutate) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await store.getWithMetadata(key, { type: 'json' })
    const data = current?.data ?? structuredClone(initial)
    const result = mutate(data)
    const condition = current ? { onlyIfMatch: current.etag } : { onlyIfNew: true }
    if ((await store.setJSON(key, data, condition)).modified) return result
  }
  check(false, 'Please refresh and try again.', 409)
}

export function limit(store, key, count, windowMs) {
  return change(store, 'limit-' + key, {}, state => {
    if (!state.until || state.until <= Date.now()) {
      state.until = Date.now() + windowMs
      state.count = 0
    }
    check(state.count < count, 'Too many attempts. Please try again later.', 429)
    state.count++
  })
}
