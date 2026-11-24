import { teClau } from '../teClau'

/** `resposta`: quan es va contestar per última vegada (ms). */
export type Fitxa = { caixa: number; venc: number; encerts: number; errors: number; resposta?: number }

/** El que s'ha fet un dia (clau `AAAA-MM-DD`, hora local). */
export type Dia = {
  respostes: number; encerts: number
  /** Minuts escoltats a «Escolta». */ minuts: number
  /** Sessions acabades, i quantes sense cap error. */ sessions: number; perfectes: number
  /** Encerts amb les vocals amagades, i respostes amb la lletra cursiva. */ senseVocals: number; cursiva: number
}

export type Progres = {
  versio: 2
  fitxes: Record<string, Fitxa>
  vist: Record<string, number>
  darrera?: { unitat: string; pas: string }
  dies: Record<string, Dia>
  /** Insígnies guanyades: id → quan (ms). */
  insignies: Record<string, number>
}

export const DIA = 86_400_000
/** Dies fins al proper repàs, indexats per caixa (0 = mai contestada). */
export const INTERVALS = [0, 1, 2, 4, 8, 16, 32]
const CAIXA_MAX = INTERVALS.length - 1

export const progresBuit = (): Progres => ({ versio: 2, fitxes: {}, vist: {}, dies: {}, insignies: {} })
export const diaBuit = (): Dia => ({ respostes: 0, encerts: 0, minuts: 0, sessions: 0, perfectes: 0, senseVocals: 0, cursiva: 0 })
export const CAMPS_DIA = Object.keys(diaBuit()) as (keyof Dia)[]

const dos = (n: number) => String(n).padStart(2, '0')
/** Clau del dia (hora local) d'un instant. */
export function diaDe(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

/** Escriu una clau en un objecte nou sense passar pel prototip (ids com «constructor»). */
export function amb<T>(o: Record<string, T>, clau: string, valor: T): Record<string, T> {
  const nou = { ...o }
  Object.defineProperty(nou, clau, { value: valor, enumerable: true, writable: true, configurable: true })
  return nou
}

/** Suma els comptadors al registre del dia de `ara`. */
export function sumaDia(p: Progres, ara: number, canvi: Partial<Dia>): Progres {
  const k = diaDe(ara)
  const nou = { ...(teClau(p.dies, k) ? p.dies[k] : diaBuit()) }
  for (const c of CAMPS_DIA) nou[c] += canvi[c] ?? 0
  return { ...p, dies: amb(p.dies, k, nou) }
}

/** Com es llegia en contestar (per a les insígnies «Sense vocals» i «Cursiva»). */
export type Lectura = { senseVocals?: boolean; cursiva?: boolean }

export function respon(p: Progres, id: string, encert: boolean, ara: number, lectura: Lectura = {}): Progres {
  const f = teClau(p.fitxes, id) ? p.fitxes[id] : { caixa: 0, venc: ara, encerts: 0, errors: 0 }
  const caixa = encert ? Math.min(f.caixa + 1, CAIXA_MAX) : 1
  const nova: Fitxa = {
    caixa,
    venc: ara + INTERVALS[caixa] * DIA,
    encerts: f.encerts + (encert ? 1 : 0),
    errors: f.errors + (encert ? 0 : 1),
    resposta: ara,
  }
  return sumaDia({ ...p, fitxes: amb(p.fitxes, id, nova) }, ara, {
    respostes: 1,
    encerts: encert ? 1 : 0,
    senseVocals: encert && lectura.senseVocals ? 1 : 0,
    cursiva: lectura.cursiva ? 1 : 0,
  })
}

/** Una sessió acabada (perfecta si no hi ha hagut cap error i s'ha contestat alguna cosa). */
export function acabaSessio(p: Progres, ara: number, encerts: number, total: number): Progres {
  return sumaDia(p, ara, { sessions: 1, perfectes: total > 0 && encerts === total ? 1 : 0 })
}

export function pendents(p: Progres, ara: number): string[] {
  return Object.entries(p.fitxes)
    .filter(([, f]) => f.venc <= ara)
    .sort((a, b) => a[1].venc - b[1].venc || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([id]) => id)
}
