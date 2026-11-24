import { describe, expect, it } from 'vitest'
import { dues, par, unitat } from '../exercicis/fixtures'
import type { Text } from '../contingut/tipus'
import { episodiDeUnitat, liniaA, mmss, pista, SEGONS_LINIA, SEGONS_REPETIR } from './episodi'

const dialeg: Text = {
  id: 'pag-02-b0', pagina: 'pag-02', titol: { u: 'הכרות', ca: 'Coneixença', perComprovar: false }, tipus: 'dialeg',
  linies: [
    { id: 'l0', text: { u: 'שלום', n: 'שָׁלוֹם' }, ca: 'Hola', perComprovar: false, audio: { normal: 'a.m4a', lent: 'a-l.m4a' } },
    { id: 'l1', text: { u: 'דובטוס' }, perComprovar: true, audio: { normal: 'b.m4a', lent: 'b-l.m4a' } },
    { id: 'l2', text: { u: 'נעים' }, ca: 'Molt de gust', perComprovar: false },
  ],
}

describe('episodi', () => {
  it('capítols: diàlegs (només les línies amb so i comprovades), escolta i repeteix, repàs', () => {
    const u = { ...dues()[0], textos: [dialeg] }
    const ep = episodiDeUnitat(u)
    expect(ep.capitols.map((c) => c.titol)).toEqual(['Diàlegs seguits', 'Escolta i repeteix', 'Repàs'])
    expect(ep.capitols[0].linies).toEqual([{ he: 'שָׁלוֹם', ca: 'Hola', audio: 'a.m4a' }])
    // u01 té 8 paraules: una per comprovar i una sense àudio queden fora
    expect(ep.capitols[1].linies).toHaveLength(6)
    expect(ep.capitols[2].linies[0].primer).toBe('ca')
  })
  it('una unitat sense àudio no té capítols', () => {
    expect(episodiDeUnitat(unitat('u09', 9, [par('u09-0', 'x', { audio: undefined })])).capitols).toEqual([])
  })
  it('la pista estima on comença cada línia i troba la línia d\'un segon', () => {
    const ep = episodiDeUnitat({ ...dues()[1], textos: [dialeg] })
    const p = pista(ep)
    expect(p.inicis).toEqual([0, SEGONS_LINIA, SEGONS_LINIA + 4 * (SEGONS_LINIA + SEGONS_REPETIR)])
    expect(p.durada).toBe(SEGONS_LINIA + 8 * (SEGONS_LINIA + SEGONS_REPETIR))
    expect(liniaA(p, 0)).toBe(0)
    expect(liniaA(p, SEGONS_LINIA)).toBe(1)
    expect(liniaA(p, 9999)).toBe(p.linies.length - 1)
    expect(pista(ep, 5).durada).toBe(p.durada + 9 * 5)
  })
  it('mm:ss', () => {
    expect(mmss(192)).toBe('3:12')
    expect(mmss(5)).toBe('0:05')
  })
})
