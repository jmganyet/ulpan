import type { Unitat } from '../contingut/tipus'
import { textParaula } from '../contingut/formes'
import { reproduible } from '../conversa/reproductor'
import type { Podcast } from './podcast'

// Model de l'«Escolta» (mode pòdcast): un episodi per unitat, en capítols. Encara no hi ha àudio de pòdcast:
// cada capítol encadena l'àudio per línies que ja té l'app (les rèpliques dels diàlegs i les paraules).

/** Una línia de l'episodi. `primer`: el català es mostra abans que soni l'hebreu (repàs del català a l'hebreu). */
export type LiniaEp = { he: string; ca: string; audio: string; primer?: 'ca' }
export type Capitol = { titol: string; desc: string; linies: LiniaEp[]; /** Pausa per repetir després de cada línia. */ repeteix?: boolean }
export type Episodi = { id: string; num: number; titol: string; color: string; /** La paraula de la portada. */ portada: string; capitols: Capitol[]
  /** Si la unitat té pòdcast generat, l'episodi sona d'aquest fitxer i no encadenant línies. */
  podcast?: Podcast }

/** Segons que es compten per línia (l'àudio d'una línia en fa entre 1 i 4) i de pausa per repetir. */
export const SEGONS_LINIA = 3
export const SEGONS_REPETIR = 3

export function episodiDeUnitat(u: Unitat): Episodi {
  const dialegs = u.textos.filter((t) => t.tipus === 'dialeg').flatMap((t) => t.linies.filter(reproduible).map((l) => ({
    he: l.text.n ?? l.text.u, ca: l.ca ?? '', audio: l.audio!.normal,
  })))
  const paraules = u.vocabulari.filter((p) => p.audio && !p.perComprovar)
  const capitols: Capitol[] = [
    { titol: 'Diàlegs seguits', desc: 'Les converses de la unitat, sense parar', linies: dialegs },
    { titol: 'Escolta i repeteix', desc: 'Cada paraula, una pausa i la traducció', repeteix: true,
      linies: paraules.map((p) => ({ he: textParaula(p), ca: `${p.ca} · repeteix-ho`, audio: p.audio!.normal })) },
    { titol: 'Repàs', desc: 'Del català a l’hebreu',
      linies: paraules.map((p) => ({ he: textParaula(p), ca: p.ca, audio: p.audio!.normal, primer: 'ca' as const })) },
  ]
  const portada = u.vocabulari.find((p) => !p.perComprovar)?.hebreu ?? ''
  return { id: u.id, num: u.num, titol: u.titol, color: u.color, portada, capitols: capitols.filter((c) => c.linies.length > 0) }
}

/** Totes les línies en ordre, amb el capítol de cadascuna i el segon (estimat) on comença. */
export type Pista = { linies: (LiniaEp & { capitol: number; inici: number })[]; durada: number; inicis: number[] }

export function pista(ep: Episodi, pausa = 0): Pista {
  const linies: Pista['linies'] = []
  const inicis: number[] = []
  let t = 0
  ep.capitols.forEach((c, capitol) => {
    inicis.push(t)
    for (const l of c.linies) {
      linies.push({ ...l, capitol, inici: t })
      t += SEGONS_LINIA + (c.repeteix || l.primer ? SEGONS_REPETIR : 0) + pausa
    }
  })
  return { linies, durada: t, inicis }
}

/** La línia que sona al segon `t`. */
export function liniaA(p: Pista, t: number): number {
  let i = 0
  while (i + 1 < p.linies.length && p.linies[i + 1].inici <= t) i++
  return i
}

export const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
