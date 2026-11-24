import type { Unitat } from '../contingut/tipus'
import type { Capitol, Episodi, Pista } from './episodi'

// L'episodi de pòdcast d'una unitat: un sol fitxer (public/podcasts/<id>.m4a) amb un JSON al costat
// (capítols, transcripció per segments i pauses per respondre). El genera scripts/genera-podcast.ts.

/** Un tros d'àudio del pla. `he`: fitxer de public/audio; `tts`: text que es diu amb una veu (catalana o hebrea);
 *  `silenci`: segons (pausa = per respondre, ajustable des de l'app); `eco`: silenci proporcional al tros anterior. */
export type Clip =
  | { tipus: 'he'; fitxer: string }
  | { tipus: 'tts'; text: string; veu: string }
  | { tipus: 'silenci'; s: number; pausa?: boolean }
  | { tipus: 'eco'; factor: number; mes: number }

/** El que es mostra mentre sonen els trossos del segment. */
export type SegmentPla = { he: string; ca: string; clips: Clip[] }
export type CapitolPla = { titol: string; desc: string; segments: SegmentPla[] }
export type PlaEpisodi = { id: string; num: number; titol: string; capitols: CapitolPla[] }

export type SegmentPod = { inici: number; fi: number; he: string; ca: string; capitol: number }
export type Podcast = {
  id: string; num: number; titol: string; fitxer: string; durada: number
  capitols: { titol: string; desc: string; inici: number }[]
  segments: SegmentPod[]
  /** Pauses per respondre (generades a PAUSA_BASE segons). */
  pauses: { inici: number; fi: number }[]
}

/** Segons de les pauses per respondre al fitxer; l'app les escurça («No») o les allarga («5 s»). */
export const PAUSA_BASE = 3
/** Freqüència de mostreig de tot el muntatge: els silencis s'arrodoneixen a mostres senceres. */
export const MOSTREIG = 24000

const arrodoneix = (s: number) => Math.round(s * MOSTREIG) / MOSTREIG
const r3 = (s: number) => Math.round(s * 1000) / 1000

/** Peça ja resolta del muntatge: un fitxer de so (clip) o un silenci de `s` segons. */
export type Peca = { clip: Clip; s: number }

/** Calcula els temps de tot l'episodi a partir de la durada (en segons) de cada tros sonor. */
export function calculaTemps(pla: PlaEpisodi, durada: (c: Clip) => number, fitxer = `${pla.id}.m4a`): { podcast: Podcast; peces: Peca[] } {
  const peces: Peca[] = []
  const capitols: Podcast['capitols'] = []
  const segments: SegmentPod[] = []
  const pauses: Podcast['pauses'] = []
  let t = 0
  pla.capitols.forEach((c, ci) => {
    capitols.push({ titol: c.titol, desc: c.desc, inici: r3(t) })
    for (const sg of c.segments) {
      const inici = t
      let anterior = 0
      for (const clip of sg.clips) {
        const s = clip.tipus === 'silenci' ? arrodoneix(clip.s)
          : clip.tipus === 'eco' ? arrodoneix(anterior * clip.factor + clip.mes)
          : durada(clip)
        if (clip.tipus === 'silenci' && clip.pausa) pauses.push({ inici: r3(t), fi: r3(t + s) })
        if (clip.tipus === 'he' || clip.tipus === 'tts') anterior = s
        peces.push({ clip, s })
        t += s
      }
      segments.push({ inici: r3(inici), fi: r3(t), he: sg.he, ca: sg.ca, capitol: ci })
    }
  })
  return { podcast: { id: pla.id, num: pla.num, titol: pla.titol, fitxer, durada: r3(t), capitols, segments, pauses }, peces }
}

/** La pista (línies i inicis de capítol) que fa servir la pantalla, a partir del JSON del pòdcast. */
export function pistaDePodcast(p: Podcast): Pista {
  return {
    linies: p.segments.map((s) => ({ he: s.he, ca: s.ca, audio: '', capitol: s.capitol, inici: s.inici })),
    durada: p.durada,
    inicis: p.capitols.map((c) => c.inici),
  }
}

/** L'episodi de l'app quan la unitat té pòdcast: els capítols i les línies surten del JSON. */
export function episodiDePodcast(u: Unitat, p: Podcast, portada: string): Episodi {
  const capitols: Capitol[] = p.capitols.map((c, i) => ({
    titol: c.titol, desc: c.desc,
    linies: p.segments.filter((s) => s.capitol === i).map((s) => ({ he: s.he, ca: s.ca, audio: '' })),
  }))
  return { id: u.id, num: u.num, titol: u.titol, color: u.color, portada, capitols, podcast: p }
}

export type ModePausa = '0' | '3' | '5'
/** Marge abans de la fi d'una pausa per allargar-la (el `timeupdate` arriba cada ~250 ms). */
const MARGE = 0.4

/** On s'ha de saltar quan el so passa per una pausa per respondre (null: no cal tocar res).
 *  «No»: se la salta. «5 s»: just abans d'acabar, torna 2 s enrere dins el mateix silenci (un cop per pausa,
 *  apuntat a `fetes`): l'àudio no s'atura mai i continua sonant amb la pantalla bloquejada. */
export function saltDePausa(t: number, pauses: Podcast['pauses'], mode: ModePausa, fetes: Set<number>): number | null {
  if (mode === '3') return null
  const k = pauses.findIndex((p) => t >= p.inici && t < p.fi)
  if (k < 0) return null
  const p = pauses[k]
  if (mode === '0') return p.fi
  if (!fetes.has(k) && t >= p.fi - MARGE) { fetes.add(k); return t - 2 }
  return null
}

/** El capítol que sona al segon `t`. */
export function capitolA(p: Podcast, t: number): number {
  let c = 0
  while (c + 1 < p.capitols.length && p.capitols[c + 1].inici <= t) c++
  return c
}

/** Baixa el JSON del pòdcast d'una unitat; null si no n'hi ha (o no hi ha connexió). */
export async function carregaPodcast(base: string, id: string): Promise<Podcast | null> {
  try {
    const r = await fetch(`${base}podcasts/${id}.json`)
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null
    return (await r.json()) as Podcast
  } catch {
    return null
  }
}
