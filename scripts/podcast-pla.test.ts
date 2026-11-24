import { describe, expect, it } from 'vitest'
import type { Exercici, Text } from '../src/contingut/tipus'
import { par, unitat } from '../src/exercicis/fixtures'
import { calculaTemps, PAUSA_BASE, type Clip } from '../src/escolta/podcast'
import { caDeForat, caParlat, ENRIC, JOANA, plaEpisodi, preguntaDe, preguntaResposta, triaRepas } from './podcast-pla'

const dialeg: Text = {
  id: 'pag-02-b0', pagina: 'pag-02', titol: { u: 'הכרות', ca: 'Coneixença', perComprovar: false }, tipus: 'dialeg',
  personatges: ['רוברטו', 'דוריס'],
  linies: [
    { id: 'l0', qui: 'רוברטו', text: { u: 'שלום' }, ca: 'Hola', perComprovar: false, audio: { normal: 'a.m4a', lent: 'a.m4a' } },
    { id: 'l1', qui: 'דוריס', text: { u: 'נעים' }, ca: 'Molt de gust', perComprovar: false, audio: { normal: 'b.m4a', lent: 'b.m4a' } },
    { id: 'l2', qui: 'דוריס', text: { u: 'דובטוס' }, perComprovar: true, audio: { normal: 'c.m4a', lent: 'c.m4a' } },
  ],
}
const linia08: Text = {
  id: 'pag-08-b1', pagina: 'pag-08', titol: { u: 'תרגיל 1', ca: 'Exercici 1', perComprovar: false }, tipus: 'text',
  linies: [{ id: 'x0', text: { u: '1. היא תלמידה? — כן, ____ תלמידה.' }, ca: '1. Ella és alumna? — Sí, ____ és alumna.', perComprovar: false }],
}
const forat = (frase: string, o: Partial<Exercici> = {}) => ({
  id: 'f', origen: 'pag-08 ex. 1.1', extra: false, tipus: 'forat', frase: { u: frase }, opcions: ['היא', 'הוא'], correcta: 0,
  retro: '', linies: ['x0'], audio: { normal: 'f.m4a', lent: 'f.m4a' }, ...o,
}) as Exercici
const u = { ...unitat('u01', 1, [par('u01-0', 'casa'), par('u01-1', 'tu, masc.'), par('u01-2', 'de', { hebreu: 'מִ־', funcio: true }), par('u01-3', 'dubte', { perComprovar: true })],
  [forat('היא תלמידה? — כן, ____ תלמידה.'), forat('____ תלמידה? — כן, היא תלמידה.'),
    { id: 'a', origen: 'extra', extra: true, tipus: 'autocorreccio', enunciat: { u: 'קצת הכל' }, model: { u: 'מודל' }, audio: { normal: 'm.m4a', lent: 'm.m4a' } } as Exercici]),
  textos: [dialeg, linia08], titol: 'Presentacions' }

const clips = (segs: { clips: Clip[] }[]) => segs.flatMap((s) => s.clips)

describe('guió del pòdcast', () => {
  it('quatre capítols, amb la introducció al primer i el comiat a l\'últim', () => {
    const { pla } = plaEpisodi(u)
    expect(pla.capitols.map((c) => c.titol)).toEqual(['Diàlegs seguits', 'Escolta i repeteix', 'Pregunta i resposta', 'Repàs'])
    expect(pla.capitols[0].segments[0].clips).toContainEqual({ tipus: 'tts', text: 'Bereixit. Unitat 1: Presentacions. Diàlegs, paraules, preguntes i repàs.', veu: JOANA })
    expect(pla.capitols[3].segments.at(-1)!.ca).toBe('Fins a la propera')
  })
  it('diàlegs: les línies comprovades seguides i després amb la traducció, amb la veu de qui parla', () => {
    const c = clips(plaEpisodi(u).pla.capitols[0].segments)
    expect(c.filter((x) => x.tipus === 'he').map((x) => (x as { fitxer: string }).fitxer)).toEqual(['a.m4a', 'b.m4a', 'a.m4a', 'b.m4a'])
    expect(c).toContainEqual({ tipus: 'tts', text: 'Hola', veu: ENRIC })
    expect(c).toContainEqual({ tipus: 'tts', text: 'Molt de gust', veu: JOANA })
  })
  it('escolta i repeteix: hebreu, pausa proporcional, català i hebreu un altre cop (sense les per comprovar)', () => {
    const segs = plaEpisodi(u).pla.capitols[1].segments.slice(1)
    expect(segs).toHaveLength(3)
    expect(segs[1].clips.map((c) => c.tipus)).toEqual(['he', 'eco', 'tts', 'silenci', 'he', 'silenci'])
    expect(segs[1].clips[2]).toEqual({ tipus: 'tts', text: 'tu, masculí', veu: JOANA })
  })
  it('pregunta i resposta: forat a la resposta i forat a la pregunta; descarta el que no funciona d\'orella', () => {
    const { pla, descartats } = plaEpisodi(u)
    const segs = pla.capitols[2].segments.slice(1)
    expect(segs.map((s) => s.ca)).toEqual(['Respon', 'Ella és alumna? — Sí, és alumna.', 'Quina és la pregunta?', 'Ella és alumna? — Sí, és alumna.'])
    expect(segs[0].clips.at(-1)).toEqual({ tipus: 'silenci', s: PAUSA_BASE, pausa: true })
    expect(segs[2].he).toBe('כן, היא תלמידה.')
    expect(descartats.map((d) => d.id)).toEqual(['a'])
  })
  it('repàs: català, pausa per respondre i hebreu; sense partícules', () => {
    const segs = plaEpisodi(u).pla.capitols[3].segments
    expect(segs[1]).toMatchObject({ he: '', ca: 'casa' })
    expect(segs[1].clips[1]).toMatchObject({ pausa: true })
    expect(segs.some((s) => s.he.includes('־'))).toBe(false)
  })
  it('auxiliars de text', () => {
    expect(caParlat('de, des de (davant de gutural o ר)')).toBe('de, des de')
    expect(caParlat('hola, adéu; pau')).toBe('hola, adéu, pau')
    expect(caDeForat('4. ____ són bones alumnes? — Sí, són bones alumnes.')).toBe('Són bones alumnes? — Sí, són bones alumnes.')
    expect(caDeForat('Sense forat')).toBeNull()
    expect(preguntaResposta('מאין אתם? ____ מרוסיה.')).toEqual(['מאין אתם?', '____ מרוסיה.'])
    expect(triaRepas(Array.from({ length: 30 }, (_, i) => ({ hebreu: `ה${i}`, funcio: false }))).length).toBe(15)
    expect(typeof preguntaDe(u, { ...u.exercicis[0], audio: undefined })).toBe('string')
  })
})

describe('temps del pòdcast', () => {
  it('capítols, segments i pauses a partir de les durades', () => {
    const { pla } = plaEpisodi(u)
    const { podcast, peces } = calculaTemps(pla, () => 1)
    const suma = peces.reduce((a, p) => a + p.s, 0)
    expect(podcast.durada).toBeCloseTo(suma, 2)
    expect(podcast.capitols[0].inici).toBe(0)
    podcast.capitols.slice(1).forEach((c, i) => expect(c.inici).toBeGreaterThan(podcast.capitols[i].inici))
    // Els segments són contigus i cada capítol comença amb el seu primer segment.
    podcast.segments.slice(1).forEach((s, i) => expect(s.inici).toBeCloseTo(podcast.segments[i].fi, 2))
    podcast.capitols.forEach((c, i) => expect(podcast.segments.find((s) => s.capitol === i)!.inici).toBe(c.inici))
    // Pauses de 3 s dins del seu segment; l'eco fa 1,3 × la paraula + 1 s.
    for (const p of podcast.pauses) {
      expect(p.fi - p.inici).toBeCloseTo(PAUSA_BASE, 2)
      expect(podcast.segments.some((s) => s.inici <= p.inici && p.fi <= s.fi + 1e-6)).toBe(true)
    }
    expect(peces.find((p) => p.clip.tipus === 'eco')!.s).toBeCloseTo(2.3, 3)
  })
})
