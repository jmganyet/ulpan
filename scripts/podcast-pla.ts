// El guió de l'episodi de pòdcast d'una unitat: què sona, en quin ordre i què es mostra mentre sona.
// L'hebreu surt sempre del contingut (l'àudio que ja hi ha o trossos de frases del contingut); el català,
// d'aquest guió i de les traduccions del contingut.
import type { Exercici, Hebreu, Linia, Unitat } from '../src/contingut/tipus'
import { textParaula } from '../src/contingut/formes'
import { PAUSA_BASE, type CapitolPla, type Clip, type PlaEpisodi, type SegmentPla } from '../src/escolta/podcast'
import { pronunciaFrase } from './pronuncia'
import { pronunciaCa } from './pronuncia-ca'
import { VEU_BASE, veusDialeg } from './veus'

export const JOANA = 'ca-ES-JoanaNeural'
export const ENRIC = 'ca-ES-EnricNeural'
/** Paraules del repàs final (del català a l'hebreu). */
export const PARAULES_REPAS = 15

const he = (fitxer: string): Clip => ({ tipus: 'he', fitxer })
/** Català dit per la veu: el text del clip passa per pronunciaCa (el que es mostra, no). */
const ca = (text: string, veu = JOANA): Clip => ({ tipus: 'tts', text: pronunciaCa(text), veu })
/** Hebreu del contingut sense fitxer propi (un tros d'una frase): el genera la veu base. */
const heTts = (text: string): Clip => ({ tipus: 'tts', text: pronunciaFrase(text), veu: VEU_BASE })
const silenci = (s: number): Clip => ({ tipus: 'silenci', s })
const pausa = (): Clip => ({ tipus: 'silenci', s: PAUSA_BASE, pausa: true })
const vocals = (h: Hebreu) => h.n ?? h.u
const teHebreu = (s: string) => /[֐-׿]/.test(s)

/** El català del contingut, tal com l'ha de dir la veu: sense abreviatures ni parèntesis amb hebreu. */
export function caParlat(s: string): string {
  return s
    .replace(/\s*\([^)]*[֐-׿][^)]*\)/g, '')
    .replace(/\bmasc\.|\(m\.\)/g, (m) => (m.startsWith('(') ? '(masculí)' : 'masculí'))
    .replace(/\bfem\.|\(f\.\)/g, (m) => (m.startsWith('(') ? '(femení)' : 'femení'))
    .replace(/\s+—\s+/g, '. ')
    .replace(/;/g, ',')
    .trim()
}

/** La traducció d'una frase d'exercici del dossier («1. Ella és…? — Sí, ____ és…»), sense número ni forat. */
export function caDeForat(s: string): string | null {
  if (!s.includes('____')) return null
  const t = s.replace(/^\d+\.\s*/, '').replace(/_{3,}\s*/g, '').replace(/\s+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Parteix «pregunta? — resposta» (o «pregunta? resposta») en dos trossos; null si no es pot. */
export function preguntaResposta(s: string): [string, string] | null {
  const m = /^(.*?\?)\s*(?:—\s*)?(.+)$/.exec(s.trim())
  return m ? [m[1].trim(), m[2].trim()] : null
}

function dialegs(u: Unitat): SegmentPla[] {
  const out: SegmentPla[] = []
  const ds = u.textos.filter((t) => t.tipus === 'dialeg')
  for (const t of ds) {
    const linies = t.linies.filter((l): l is Linia & { audio: NonNullable<Linia['audio']> } => !!l.audio && !l.perComprovar && !l.nota)
    if (!linies.length) continue
    out.push({ he: vocals(t.titol), ca: `Diàleg: ${t.titol.ca}`, clips: [ca(`Diàleg: ${t.titol.ca}.`), silenci(0.8)] })
    for (const l of linies) out.push({ he: vocals(l.text), ca: l.ca ?? '', clips: [he(l.audio.normal), silenci(0.5)] })
    out.push({ he: '', ca: 'Frase a frase', clips: [silenci(1), ca('Ara, frase a frase, amb la traducció.'), silenci(0.8)] })
    const veus = veusDialeg(t)
    for (const l of linies) {
      // La traducció la diu una veu de l'home o de la dona, segons qui parla.
      const home = l.qui ? (veus.get(l.qui) ?? '').includes('Avri') : false
      const clips: Clip[] = [he(l.audio.normal), silenci(0.4)]
      if (l.ca) clips.push(ca(caParlat(l.ca), home ? ENRIC : JOANA))
      clips.push(silenci(0.9))
      out.push({ he: vocals(l.text), ca: l.ca ?? '', clips })
    }
  }
  return out
}

function paraules(u: Unitat) {
  return u.vocabulari.filter((p) => !p.perComprovar && p.audio)
}

function escoltaRepeteix(u: Unitat): SegmentPla[] {
  return paraules(u).map((p) => ({
    he: textParaula(p), ca: p.ca,
    clips: [he(p.audio!.normal), { tipus: 'eco', factor: 1.3, mes: 1 }, ca(caParlat(p.ca)), silenci(0.5), he(p.audio!.normal), silenci(1)],
  }))
}

/** La línia del dossier on és l'exercici (per la traducció catalana de la frase). */
function liniaDe(u: Unitat, ex: Exercici): Linia | undefined {
  if (ex.linies?.length !== 1) return undefined
  for (const t of u.textos) for (const l of t.linies) if (l.id === ex.linies[0]) return l
  return undefined
}

export type Descartat = { id: string; origen: string; motiu: string }

/** Un exercici convertit en pregunta i resposta d'orella; null (amb el motiu) si no funciona sense pantalla. */
export function preguntaDe(u: Unitat, ex: Exercici): SegmentPla[] | string {
  if (!ex.audio) return 'sense àudio de la frase resolta'
  const sencera = ex.audio.normal
  switch (ex.tipus) {
    case 'forat': {
      const pr = preguntaResposta(vocals(ex.frase))
      if (!pr) return 'no es pot partir en pregunta i resposta'
      const [q, r] = pr
      const caL = liniaDe(u, ex)?.ca
      const tr = caL ? caDeForat(caL) : null
      const resolta = vocals(ex.frase).replace(/_{3,}/, ex.opcions[ex.correcta])
      const fi: Clip[] = [he(sencera), ...(tr ? [silenci(0.4), ca(caParlat(tr))] : []), silenci(1.2)]
      if (!q.includes('____')) {
        return [
          { he: q, ca: 'Respon', clips: [ca('Respon.'), silenci(0.3), heTts(q), pausa()] },
          { he: resolta, ca: tr ?? '', clips: fi },
        ]
      }
      if (r.includes('____')) return 'el forat és a la pregunta i a la resposta'
      return [
        { he: r, ca: 'Quina és la pregunta?', clips: [ca('Escolta la resposta i fes la pregunta.'), silenci(0.3), heTts(r), pausa()] },
        { he: resolta, ca: tr ?? '', clips: fi },
      ]
    }
    case 'comprensio': {
      const resposta = ex.opcions[ex.correcta]
      return [
        { he: ex.text, ca: ex.pregunta, clips: [ca('Escolta i respon.'), silenci(0.3), he(sencera), silenci(0.5), ca(ex.pregunta), pausa()] },
        { he: '', ca: `${ex.pregunta} ${resposta}.`, clips: [ca(`${resposta}.`), silenci(1.2)] },
      ]
    }
    case 'construir': {
      const frase = ex.ordre.map((i) => ex.fitxes[i]).join(' ')
      return [
        { he: '', ca: ex.ca, clips: [ca('Com es diu en hebreu?'), silenci(0.3), ca(ex.ca), pausa()] },
        { he: frase, ca: ex.ca, clips: [he(sencera), silenci(1.2)] },
      ]
    }
    case 'conjugar': {
      const m = /^amb\s+(.+)$/.exec(ex.demana)
      if (!m || !teHebreu(m[1])) return 'la consigna no és «amb» + hebreu'
      const resposta = ex.opcions[ex.correcta]
      return [
        { he: vocals(ex.base), ca: 'Canvia el subjecte', clips: [ca('Canvia el subjecte de la frase.'), silenci(0.3), he(sencera), silenci(0.4), ca('Ara, amb:'), heTts(m[1]), pausa()] },
        { he: resposta, ca: '', clips: [heTts(resposta), silenci(1.2)] },
      ]
    }
    case 'autocorreccio': {
      const e = vocals(ex.enunciat)
      const [base, subj] = e.split('←').map((s) => s.trim())
      if (subj) {
        return [
          { he: base, ca: 'Canvia el subjecte', clips: [ca('Canvia el subjecte de la frase.'), silenci(0.3), heTts(base), silenci(0.4), ca('Ara, amb:'), heTts(subj), pausa()] },
          { he: vocals(ex.model), ca: '', clips: [he(sencera), silenci(1.2)] },
        ]
      }
      if (!e.includes('?')) return 'l\'enunciat no és una pregunta'
      return [
        { he: e, ca: 'Respon', clips: [ca('Respon.'), silenci(0.3), heTts(e), pausa()] },
        { he: vocals(ex.model), ca: '', clips: [he(sencera), silenci(1.2)] },
      ]
    }
  }
}

/** Una mostra repartida de paraules per al repàs: sense partícules (מִ־, וְ־…), que soles no es diuen. */
export function triaRepas<T extends { hebreu: string; funcio: boolean }>(ps: T[], n = PARAULES_REPAS): T[] {
  const bones = ps.filter((p) => !p.hebreu.includes('־'))
  if (bones.length <= n) return bones
  return Array.from({ length: n }, (_, k) => bones[Math.floor((k * bones.length) / n)])
}

function repas(u: Unitat): SegmentPla[] {
  return triaRepas(paraules(u)).flatMap((p) => [
    { he: '', ca: p.ca, clips: [ca(caParlat(p.ca)), pausa()] },
    { he: textParaula(p), ca: p.ca, clips: [he(p.audio!.normal), silenci(1.2)] },
  ])
}

/** El pla sencer de l'episodi i els exercicis que s'han deixat fora (amb el motiu). */
export function plaEpisodi(u: Unitat): { pla: PlaEpisodi; descartats: Descartat[] } {
  const descartats: Descartat[] = []
  const preguntes: SegmentPla[] = []
  for (const ex of u.exercicis) {
    const r = preguntaDe(u, ex)
    if (typeof r === 'string') descartats.push({ id: ex.id, origen: ex.origen, motiu: r })
    else preguntes.push(...r)
  }
  const intro: SegmentPla = {
    he: '', ca: `Bereixit · Unitat ${u.num} · ${u.titol}`,
    // Curta: el nom de la lliçó i què hi ha, i a dins de seguida (l'autor, 2026-11-24).
    clips: [silenci(0.3), ca(`Bereixit. Unitat ${u.num}: ${u.titol}. Diàlegs, paraules, preguntes i repàs.`), silenci(0.6)],
  }
  const cap = (titol: string, desc: string, entrada: string, segs: SegmentPla[]): CapitolPla => ({
    titol, desc, segments: [{ he: '', ca: titol, clips: [ca(entrada), silenci(1)] }, ...segs],
  })
  const caps: CapitolPla[] = [
    cap('Diàlegs seguits', 'Les converses, seguides i frase a frase', 'Primera part: diàlegs seguits. Escolta la conversa sencera.', dialegs(u)),
    cap('Escolta i repeteix', 'Cada paraula, una pausa i la traducció', 'Segona part: escolta i repeteix. Després de cada paraula, tens un moment per dir-la en veu alta.', escoltaRepeteix(u)),
    cap('Pregunta i resposta', 'Respon en veu alta abans de la solució', 'Tercera part: pregunta i resposta. Després de cada pregunta, respon en veu alta abans de sentir la solució.', preguntes),
    cap('Repàs', 'Del català a l’hebreu', 'Última part: repàs. Sentiràs la paraula en català. Intenta dir-la en hebreu abans que soni.', repas(u)),
  ].filter((c) => c.segments.length > 1)
  caps[0]?.segments.unshift(intro)
  caps[caps.length - 1]?.segments.push({
    he: '', ca: 'Fins a la propera',
    clips: [silenci(0.8), ca(`Aquí s'acaba l'episodi de la unitat ${u.num}, ${u.titol}. Molt bona feina. Fins a la propera!`), silenci(1.5)],
  })
  return { pla: { id: u.id, num: u.num, titol: u.titol, capitols: caps }, descartats }
}
