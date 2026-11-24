import { teClau } from '../teClau'
import { CAMPS_DIA, DIA, INTERVALS, progresBuit, type Dia, type Fitxa, type Progres } from './srs'

export interface Magatzem {
  llegeix(): Progres
  desa(p: Progres): void
  disponible: boolean
  /** true si l'última llegeix() ha trobat dades corruptes i les ha apartat. */
  recuperat: boolean
}

export class ErrorImportacio extends Error {
  constructor(missatge: string) {
    super(missatge)
    this.name = 'ErrorImportacio'
  }
}

const esObjecte = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x)
const esNombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)

function esFitxa(x: unknown): x is Fitxa {
  return (
    esObjecte(x) &&
    Number.isInteger(x.caixa) && (x.caixa as number) >= 0 && (x.caixa as number) <= 6 &&
    esNombre(x.venc) && x.venc >= 0 &&
    Number.isInteger(x.encerts) && (x.encerts as number) >= 0 &&
    Number.isInteger(x.errors) && (x.errors as number) >= 0 &&
    (x.resposta === undefined || (esNombre(x.resposta) && x.resposta >= 0))
  )
}

const esComptador = (x: unknown) => Number.isInteger(x) && (x as number) >= 0

function esDia(x: unknown): x is Dia {
  return esObjecte(x) && CAMPS_DIA.every((c) => esComptador(x[c]))
}

/** Valida la forma d'un valor ja parsejat (format 1 o 2); retorna el progrés en el format 2 o null. */
function valida(x: unknown): Progres | null {
  if (!esObjecte(x) || (x.versio !== 1 && x.versio !== 2)) return null
  if (!esObjecte(x.fitxes) || !Object.values(x.fitxes).every(esFitxa)) return null
  if (!esObjecte(x.vist) || !Object.values(x.vist).every(esNombre)) return null
  let p: Progres
  if (x.versio === 1) p = migra(x.fitxes as Record<string, Fitxa>, x.vist as Record<string, number>)
  else {
    if (!esObjecte(x.dies) || !Object.values(x.dies).every(esDia)) return null
    if (!esObjecte(x.insignies) || !Object.values(x.insignies).every(esNombre)) return null
    p = {
      versio: 2, fitxes: x.fitxes as Record<string, Fitxa>, vist: x.vist as Record<string, number>,
      dies: x.dies as Record<string, Dia>, insignies: x.insignies as Record<string, number>,
    }
  }
  const d = x.darrera
  if (d !== undefined) {
    if (!esObjecte(d) || typeof d.unitat !== 'string' || typeof d.pas !== 'string') return null
    p.darrera = { unitat: d.unitat, pas: d.pas }
  }
  return p
}

/** Del format 1 al 2: les fitxes es queden igual i hi guanyen l'hora de la darrera resposta, que es dedueix
 *  exactament del venciment (venc = resposta + interval de la caixa). El registre per dies comença buit:
 *  el format 1 no en guardava res. */
function migra(fitxes: Record<string, Fitxa>, vist: Record<string, number>): Progres {
  const noves: Record<string, Fitxa> = {}
  for (const [id, f] of Object.entries(fitxes)) {
    const nova: Fitxa = { caixa: f.caixa, venc: f.venc, encerts: f.encerts, errors: f.errors }
    if (f.encerts + f.errors > 0) nova.resposta = Math.max(0, f.venc - INTERVALS[f.caixa] * DIA)
    Object.defineProperty(noves, id, { value: nova, enumerable: true, writable: true, configurable: true })
  }
  return { ...progresBuit(), fitxes: noves, vist: { ...vist } }
}

export function exporta(p: Progres): string {
  return JSON.stringify(p, null, 2)
}

export function importa(json: string): Progres {
  let valor: unknown
  try {
    valor = JSON.parse(json)
  } catch {
    throw new ErrorImportacio('El fitxer no és un JSON vàlid.')
  }
  if (esObjecte(valor) && valor.versio !== 1 && valor.versio !== 2) {
    throw new ErrorImportacio('El fitxer és d\'una altra versió i no es pot importar.')
  }
  const p = valida(valor)
  if (!p) throw new ErrorImportacio('El fitxer no té el format de progrés esperat.')
  return p
}

/** Registra el primer cop que s'ha vist un element (pur; no sobreescriu). */
export function marcaVist(p: Progres, id: string, ara: number): Progres {
  if (teClau(p.vist, id)) return p
  const vist = { ...p.vist }
  Object.defineProperty(vist, id, { value: ara, enumerable: true, writable: true, configurable: true })
  return { ...p, vist }
}

export function magatzemLocal(clau = 'ulpan:progres'): Magatzem {
  let disponible = false
  try {
    const sonda = `${clau}:sonda`
    localStorage.setItem(sonda, '1')
    disponible = localStorage.getItem(sonda) === '1'
    localStorage.removeItem(sonda)
  } catch {
    disponible = false
  }
  const magatzem: Magatzem = {
    disponible,
    recuperat: false,
    llegeix() {
      magatzem.recuperat = false
      if (!disponible) return progresBuit()
      let brut: string | null = null
      try {
        brut = localStorage.getItem(clau)
        if (brut === null) return progresBuit()
        const valor: unknown = JSON.parse(brut)
        const p = valida(valor)
        if (p) {
          // Un progrés antic es desa ja convertit (la còpia vella es guarda per si de cas).
          if (esObjecte(valor) && valor.versio === 1) {
            try {
              localStorage.setItem(`${clau}:v1`, brut)
              localStorage.setItem(clau, JSON.stringify(p))
            } catch {
              // sense espai: es tornarà a convertir la propera vegada
            }
          }
          return p
        }
      } catch {
        // cau a la còpia de seguretat
      }
      try {
        if (brut !== null) {
          let k = `${clau}:corrupte:${Date.now()}`
          for (let n = 1; localStorage.getItem(k) !== null; n++) k = `${clau}:corrupte:${Date.now()}-${n}`
          localStorage.setItem(k, brut)
          magatzem.recuperat = true
        }
      } catch {
        // sense espai: no es pot copiar
      }
      return progresBuit()
    },
    desa(p) {
      if (!disponible) return
      try {
        localStorage.setItem(clau, JSON.stringify(p))
      } catch {
        // quota o bloqueig: no es desa, però no es trenca l'app
      }
    },
  }
  return magatzem
}
