import { describe, expect, it } from 'vitest'
import { baixa, esborra, estatDe, mida, percentatge, CACHE_PODCAST, type DepsBaixada } from './baixada'

// Una Cache Storage de mentida: un Map per memòria cau, amb la URL com a clau.
function cachesFalses() {
  const totes = new Map<string, Map<string, Response>>()
  const caches = {
    async open(nom: string) {
      if (!totes.has(nom)) totes.set(nom, new Map())
      const m = totes.get(nom)!
      return {
        async match(u: string) { return m.get(u)?.clone() },
        async put(u: string, r: Response) { m.set(u, r) },
        async delete(u: string) { return m.delete(u) },
      } as unknown as Cache
    },
    async delete(nom: string) { return totes.delete(nom) },
  }
  return { caches, totes }
}

function respostaATrossos(trossos: number[][], status = 200, total = trossos.flat().length) {
  const cos = new ReadableStream<Uint8Array>({
    start(c) { for (const t of trossos) c.enqueue(new Uint8Array(t)); c.close() },
  })
  return new Response(cos, { status, headers: { 'Content-Type': 'audio/mp4', 'Content-Length': String(total) } })
}

const URL_EP = 'http://localhost/podcasts/u01.m4a'

describe('baixada del pòdcast', () => {
  it('format de mida i percentatge', () => {
    expect(mida(7_584_078)).toBe('7,6 MB')
    expect(mida(7_900_000)).toBe('7,9 MB')
    expect(mida(42_000)).toBe('42 kB')
    expect(percentatge(0, 0)).toBe(0)
    expect(percentatge(50, 200)).toBe(25)
    expect(percentatge(300, 200)).toBe(100)
  })

  it('cap → baixant (amb progrés) → baixat → esborrat', async () => {
    const { caches, totes } = cachesFalses()
    const deps: DepsBaixada = { caches, fetch: async () => respostaATrossos([[1, 2, 3], [4, 5], [6]]) }
    expect(await estatDe(URL_EP, deps)).toEqual({ fase: 'cap' })
    const vist: [number, number][] = []
    const n = await baixa(URL_EP, (f, t) => vist.push([f, t]), deps)
    expect(n).toBe(6)
    expect(vist).toEqual([[0, 6], [3, 6], [5, 6], [6, 6]])
    expect(totes.get(CACHE_PODCAST)?.has(URL_EP)).toBe(true)
    expect(await estatDe(URL_EP, deps)).toEqual({ fase: 'baixat', bytes: 6 })
    const desat = await (await caches.open(CACHE_PODCAST)).match(URL_EP)
    expect(desat!.status).toBe(200)
    expect([...new Uint8Array(await desat!.arrayBuffer())]).toEqual([1, 2, 3, 4, 5, 6])
    await esborra(URL_EP, deps)
    expect(await estatDe(URL_EP, deps)).toEqual({ fase: 'cap' })
  })

  it('una resposta parcial (206) o tallada no deixa res desat', async () => {
    const { caches, totes } = cachesFalses()
    await expect(baixa(URL_EP, () => {}, { caches, fetch: async () => respostaATrossos([[1]], 206) })).rejects.toThrow()
    await expect(baixa(URL_EP, () => {}, { caches, fetch: async () => respostaATrossos([[1, 2]], 200, 10) })).rejects.toThrow()
    expect(totes.get(CACHE_PODCAST)?.size ?? 0).toBe(0)
  })

  it('sense connexió, la baixada falla i l\'estat continua a «cap»', async () => {
    const { caches } = cachesFalses()
    const deps: DepsBaixada = { caches, fetch: async () => { throw new TypeError('Failed to fetch') } }
    await expect(baixa(URL_EP, () => {}, deps)).rejects.toThrow()
    expect(await estatDe(URL_EP, deps)).toEqual({ fase: 'cap' })
  })
})
