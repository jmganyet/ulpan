// Baixar l'episodi del pòdcast per escoltar-lo sense connexió (al cotxe, sense cobertura).
// El fitxer sencer es desa a Cache Storage (memòria cau «ulpan-podcast»); el service worker el serveix
// d'allà i talla els trossos que l'<audio> demana amb Range (RangeRequestsPlugin de Workbox, vite.config.ts).

export const CACHE_PODCAST = 'ulpan-podcast'

export type EstatBaixada =
  | { fase: 'cap' }
  | { fase: 'baixant'; fet: number; total: number }
  | { fase: 'baixat'; bytes: number }
  | { fase: 'error'; missatge: string }

/** El que fa servir la baixada del món real (injectable a les proves). */
export type DepsBaixada = { caches: Pick<CacheStorage, 'open' | 'delete'>; fetch: typeof fetch }

const depsReals = (): DepsBaixada => ({ caches: globalThis.caches, fetch: (...a) => globalThis.fetch(...a) })

/** Hi ha Cache Storage? (no n'hi ha en un origen no segur ni en alguns navegadors privats) */
export const potBaixar = (): boolean => typeof globalThis.caches !== 'undefined'

/** Adreça absoluta: és la clau amb què el service worker buscarà el fitxer. */
export const urlAbsoluta = (url: string): string => new URL(url, globalThis.location?.href ?? 'http://localhost/').href

/** Si l'episodi ja és baixat, quants bytes fa. */
export async function estatDe(url: string, deps: DepsBaixada = depsReals()): Promise<EstatBaixada> {
  try {
    const c = await deps.caches.open(CACHE_PODCAST)
    const r = await c.match(urlAbsoluta(url))
    if (!r || r.status !== 200) return { fase: 'cap' }
    const mida = Number(r.headers.get('content-length'))
    return { fase: 'baixat', bytes: mida > 0 ? mida : (await r.blob()).size }
  } catch {
    return { fase: 'cap' }
  }
}

/** Percentatge sencer (0-100) d'una baixada; 0 si encara no se sap la mida. */
export const percentatge = (fet: number, total: number): number => (total > 0 ? Math.min(100, Math.floor((fet / total) * 100)) : 0)

/** «7,9 MB» (megabytes decimals, com els mostra iOS). */
export function mida(bytes: number): string {
  if (bytes < 1e6) return `${Math.max(1, Math.round(bytes / 1e3))} kB`
  return `${(bytes / 1e6).toFixed(1).replace('.', ',')} MB`
}

/** Baixa el fitxer sencer (sense Range: una resposta 200) llegint-lo a trossos per mostrar el progrés,
 *  i el desa a la memòria cau. Si falla, no hi deixa res a mitges. */
export async function baixa(url: string, progres: (fet: number, total: number) => void, deps: DepsBaixada = depsReals()): Promise<number> {
  const clau = urlAbsoluta(url)
  const r = await deps.fetch(clau, { cache: 'no-store' })
  if (r.status !== 200) throw new Error(`El servidor ha respost ${r.status}`)
  const total = Number(r.headers.get('content-length')) || 0
  const trossos: Uint8Array[] = []
  let fet = 0
  progres(0, total)
  if (r.body) {
    const lector = r.body.getReader()
    for (;;) {
      const { done, value } = await lector.read()
      if (done) break
      trossos.push(value)
      fet += value.byteLength
      progres(fet, total)
    }
  } else {
    const b = new Uint8Array(await r.arrayBuffer())
    trossos.push(b)
    fet = b.byteLength
    progres(fet, total)
  }
  if (total && fet !== total) throw new Error('La baixada no s’ha completat')
  const tipus = r.headers.get('content-type') ?? 'audio/mp4'
  // Tot en un sol bloc de bytes (un Blob també aniria bé al navegador, però no a les proves amb jsdom).
  const cos = new Uint8Array(fet)
  let k = 0
  for (const t of trossos) { cos.set(t, k); k += t.byteLength }
  const desat = new Response(cos, { status: 200, headers: { 'Content-Type': tipus, 'Content-Length': String(fet) } })
  const c = await deps.caches.open(CACHE_PODCAST)
  await c.put(clau, desat)
  return fet
}

/** Treu l'episodi baixat. */
export async function esborra(url: string, deps: DepsBaixada = depsReals()): Promise<void> {
  const c = await deps.caches.open(CACHE_PODCAST)
  await c.delete(urlAbsoluta(url))
}
