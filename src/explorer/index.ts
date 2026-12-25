import type { Index } from './lookup.ts'
let cache: Promise<Index> | undefined
export function loadIndex() {
  const form = document.querySelector<HTMLFormElement>('#lookup')!
  cache ??= fetch(form.dataset.url!, { signal: AbortSignal.timeout(45000) })
    .then(async (response) => {
      if (!response.ok) throw Error()
      const data: Index = await response.json()
      if (data.version !== Number(form.dataset.version)) throw Error()
      return data
    })
    .catch((error) => {
      cache = undefined
      throw error
    })
  return cache
}
