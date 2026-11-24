import { teClau } from '../teClau'
import { CAMPS_DIA, DIA, diaBuit, diaDe, type Dia, type Progres } from './srs'

// Xifres que es treuen del registre per dies i de les fitxes: objectiu, ratxa, previsió i domini.

export const OBJECTIU_PER_DEFECTE = 20
export const OBJECTIU_MIN = 5
export const OBJECTIU_MAX = 100
export const OBJECTIU_PAS = 5
/** Respostes per minut, per passar d'un nombre de respostes als minuts que costen (20 → uns 8). */
export const RESPOSTES_PER_MINUT = 2.5

export const minutsDe = (respostes: number): number => Math.max(1, Math.round(respostes / RESPOSTES_PER_MINUT))

/** L'objectiu diari dins dels límits i arrodonit al pas. */
export function ajustaObjectiu(n: number): number {
  if (!Number.isFinite(n)) return OBJECTIU_PER_DEFECTE
  return Math.min(OBJECTIU_MAX, Math.max(OBJECTIU_MIN, Math.round(n / OBJECTIU_PAS) * OBJECTIU_PAS))
}

export const diaRegistre = (p: Progres, clau: string): Dia => (teClau(p.dies, clau) ? p.dies[clau] : diaBuit())
export const avui = (p: Progres, ara: number): Dia => diaRegistre(p, diaDe(ara))

/** Respostes d'avui respecte de l'objectiu. */
export function objectiuAvui(p: Progres, ara: number, objectiu: number): { fet: number; objectiu: number; complet: boolean } {
  const fet = avui(p, ara).respostes
  return { fet, objectiu, complet: fet >= objectiu }
}

/** Un dia compta com a dia d'estudi si s'hi ha contestat o escoltat alguna cosa. */
export const estudiat = (d: Dia): boolean => d.respostes > 0 || d.minuts > 0

/** El dia `n` dies abans d'`ara` (migdia, per no ensopegar amb els canvis d'hora). */
function clauDiesAbans(ara: number, n: number): string {
  const d = new Date(ara)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return diaDe(d.getTime())
}

/** Dies seguits estudiant fins avui (o fins ahir, si avui encara no s'ha fet res). */
export function ratxa(p: Progres, ara: number): number {
  const fet = (n: number) => estudiat(diaRegistre(p, clauDiesAbans(ara, n)))
  let n = fet(0) ? 0 : 1
  let r = 0
  while (fet(n)) { r++; n++ }
  return r
}

/** La ratxa més llarga de la història. */
export function ratxaMaxima(p: Progres): number {
  const dies = Object.entries(p.dies).filter(([, d]) => estudiat(d)).map(([k]) => dataDe(k)).sort((a, b) => a - b)
  let max = 0, r = 0, abans = -Infinity
  for (const t of dies) {
    r = Math.round((t - abans) / DIA) === 1 ? r + 1 : 1
    max = Math.max(max, r)
    abans = t
  }
  return max
}

/** Migdia d'una clau de dia (hora local). */
export function dataDe(clau: string): number {
  const [a, m, d] = clau.split('-').map(Number)
  return new Date(a, m - 1, d, 12).getTime()
}

export const diesEstudi = (p: Progres): number => Object.values(p.dies).filter(estudiat).length

export function total(p: Progres, camp: keyof Dia): number {
  return Object.values(p.dies).reduce((s, d) => s + d[camp], 0)
}

/** Suma dels darrers `n` dies (avui inclòs). */
export function darrersDies(p: Progres, ara: number, n: number): Dia {
  const s = diaBuit()
  for (let i = 0; i < n; i++) {
    const d = diaRegistre(p, clauDiesAbans(ara, i))
    for (const c of CAMPS_DIA) s[c] += d[c]
  }
  return s
}

/** Percentatge d'encerts dels darrers set dies (null si no s'ha contestat res). */
export function encertsSetmana(p: Progres, ara: number): number | null {
  const s = darrersDies(p, ara, 7)
  return s.respostes === 0 ? null : Math.round((s.encerts / s.respostes) * 100)
}

/** Sis dies seguits d'estudi i el setè, ja passat, de descans. */
export function teXabbat(p: Progres, ara: number): boolean {
  const avuiClau = diaDe(ara)
  for (const k of Object.keys(p.dies)) {
    const t = dataDe(k)
    const sis = [0, 1, 2, 3, 4, 5].every((i) => estudiat(diaRegistre(p, diaDe(t + i * DIA))))
    if (!sis) continue
    const setè = diaDe(t + 6 * DIA)
    if (setè < avuiClau && !estudiat(diaRegistre(p, setè))) return true
  }
  return false
}

// --- Domini de les paraules ---

export type Nivell = 'dominada' | 'consolidant' | 'aprenent' | 'nova'
const esParaula = (id: string) => /^u\d+-/.test(id)

/** Caixa 4 o més (8 dies o més fins al repàs): dominada; 2 o 3: consolidant; 1: aprenent. */
export function nivellDe(caixa: number | undefined): Nivell {
  if (caixa === undefined || caixa === 0) return 'nova'
  return caixa >= 4 ? 'dominada' : caixa >= 2 ? 'consolidant' : 'aprenent'
}

export function paraulesDominades(p: Progres): number {
  return Object.entries(p.fitxes).filter(([id, f]) => esParaula(id) && nivellDe(f.caixa) === 'dominada').length
}

/** Paraules apreses: les dominades i les que es consoliden. */
export function paraulesApreses(p: Progres): number {
  return Object.entries(p.fitxes).filter(([id, f]) => esParaula(id) && f.caixa >= 2).length
}

/** Paraules d'una unitat per nivell (les que no tenen fitxa són noves). */
export function dominiUnitat(p: Progres, unitat: string, paraules: number): Record<Nivell, number> {
  const r: Record<Nivell, number> = { dominada: 0, consolidant: 0, aprenent: 0, nova: 0 }
  for (const [id, f] of Object.entries(p.fitxes)) if (id.startsWith(`${unitat}-`)) r[nivellDe(f.caixa)]++
  r.nova = Math.max(0, paraules - r.dominada - r.consolidant - r.aprenent)
  return r
}

/** Quantes fitxes vencen cada un dels propers `n` dies; avui inclou les endarrerides. */
export function previsio(p: Progres, ara: number, n = 7, valid: (id: string) => boolean = () => true): number[] {
  const r = Array.from({ length: n }, () => 0)
  const claus = Array.from({ length: n }, (_, i) => clauDiesAbans(ara, -i))
  for (const [id, f] of Object.entries(p.fitxes)) {
    if (!valid(id)) continue
    const k = diaDe(f.venc)
    if (k <= claus[0]) r[0]++
    else { const i = claus.indexOf(k); if (i > 0) r[i]++ }
  }
  return r
}

/** Activitat de les darreres `setmanes` setmanes, en columnes de dilluns a diumenge: un nivell de 0 a 4 per dia
 *  (−1 per als dies que encara han de venir). */
export function activitat(p: Progres, ara: number, setmanes = 12): number[] {
  const hui = new Date(ara)
  const dl = (hui.getDay() + 6) % 7 // 0 = dilluns
  const dies = setmanes * 7
  const inici = dies - 7 + dl // dies enrere fins al dilluns de fa `setmanes − 1` setmanes
  const r: number[] = []
  for (let i = 0; i < dies; i++) {
    const enrere = inici - i
    if (enrere < 0) { r.push(-1); continue }
    const d = diaRegistre(p, clauDiesAbans(ara, enrere))
    const v = d.respostes + d.minuts * 2
    r.push(v === 0 ? 0 : v < 10 ? 1 : v < 20 ? 2 : v < 40 ? 3 : 4)
  }
  return r
}
