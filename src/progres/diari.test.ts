import { describe, expect, it } from 'vitest'
import { DIA, diaBuit, diaDe, progresBuit, respon, type Dia, type Progres } from './srs'
import {
  activitat, ajustaObjectiu, dominiUnitat, encertsSetmana, minutsDe, objectiuAvui, previsio, ratxa, ratxaMaxima, teXabbat,
} from './diari'
import { actualitzaInsignies, estatInsignies, propera } from './insignies'

const ara = new Date(2026, 10, 24, 10).getTime() // dimarts
const fa = (n: number) => ara - n * DIA
/** Un progrés amb dies d'estudi `n` dies enrere. */
function ambDies(dies: number[], dia: Partial<Dia> = { respostes: 5, encerts: 4 }): Progres {
  const p = progresBuit()
  for (const n of dies) p.dies[diaDe(fa(n))] = { ...diaBuit(), ...dia }
  return p
}

describe('objectiu diari', () => {
  it('compta les respostes d\'avui', () => {
    let p = respon(progresBuit(), 'a', true, fa(1))
    for (let i = 0; i < 3; i++) p = respon(p, `b${i}`, i > 0, ara)
    expect(objectiuAvui(p, ara, 20)).toEqual({ fet: 3, objectiu: 20, complet: false })
    expect(objectiuAvui(p, ara, 3).complet).toBe(true)
  })
  it('l\'objectiu es manté dins dels límits i al pas de 5', () => {
    expect(ajustaObjectiu(20)).toBe(20)
    expect(ajustaObjectiu(0)).toBe(5)
    expect(ajustaObjectiu(500)).toBe(100)
    expect(ajustaObjectiu(23)).toBe(25)
    expect(ajustaObjectiu(Number.NaN)).toBe(20)
    expect(minutsDe(20)).toBe(8)
  })
})

describe('ratxa', () => {
  it('compta fins avui, o fins ahir si avui encara no s\'ha fet res', () => {
    expect(ratxa(ambDies([0, 1, 2]), ara)).toBe(3)
    expect(ratxa(ambDies([1, 2]), ara)).toBe(2)
    expect(ratxa(ambDies([2, 3]), ara)).toBe(0)
    expect(ratxa(progresBuit(), ara)).toBe(0)
  })
  it('la màxima és la més llarga de la història', () => {
    expect(ratxaMaxima(ambDies([0, 5, 6, 7, 8, 20]))).toBe(4)
  })
  it('un dia només amb minuts escoltats també compta', () => {
    expect(ratxa(ambDies([0], { minuts: 3 }), ara)).toBe(1)
  })
})

describe('xifres', () => {
  it('encerts de la setmana', () => {
    expect(encertsSetmana(ambDies([0, 3, 10]), ara)).toBe(80)
    expect(encertsSetmana(progresBuit(), ara)).toBeNull()
  })
  it('xabbat: sis dies i el setè de descans, ja passat', () => {
    expect(teXabbat(ambDies([7, 6, 5, 4, 3, 2]), ara)).toBe(true)
    expect(teXabbat(ambDies([7, 6, 5, 4, 3, 2, 1]), ara)).toBe(false)
    expect(teXabbat(ambDies([6, 5, 4, 3, 2, 1]), ara)).toBe(false) // el setè és avui: encara no ha passat
  })
  it('domini per unitat i previsió dels repassos', () => {
    const p = progresBuit()
    p.fitxes['u01-0'] = { caixa: 5, venc: ara + 10 * DIA, encerts: 5, errors: 0 }
    p.fitxes['u01-1'] = { caixa: 2, venc: ara + DIA, encerts: 2, errors: 0 }
    p.fitxes['u01-2'] = { caixa: 1, venc: ara - DIA, encerts: 0, errors: 1 }
    p.fitxes['u02-0'] = { caixa: 1, venc: ara, encerts: 0, errors: 1 }
    expect(dominiUnitat(p, 'u01', 10)).toEqual({ dominada: 1, consolidant: 1, aprenent: 1, nova: 7 })
    expect(previsio(p, ara)).toEqual([2, 1, 0, 0, 0, 0, 0])
    expect(previsio(p, ara, 7, (id) => id.startsWith('u01'))).toEqual([1, 1, 0, 0, 0, 0, 0])
  })
  it('activitat: 12 setmanes de dilluns a diumenge, amb els dies que vénen buits', () => {
    const a = activitat(ambDies([0]), ara)
    expect(a).toHaveLength(84)
    // dimarts: el darrer dilluns és la penúltima casella plena
    expect(a.slice(-7)).toEqual([0, 1, -1, -1, -1, -1, -1])
  })
})

describe('insígnies', () => {
  const c = { paraulesU01: 3 }
  it('totes dotze, i cap de guanyada amb el progrés buit', () => {
    const e = estatInsignies(progresBuit(), ara, c)
    expect(e).toHaveLength(12)
    expect(e.every((x) => x.guanyada === null)).toBe(true)
    expect(actualitzaInsignies(progresBuit(), ara, c).noves).toEqual([])
  })
  it('alef amb la primera sessió; xalom amb totes les paraules de la unitat 1 vistes', () => {
    const p = ambDies([0], { sessions: 1, respostes: 1 })
    p.vist = { 'u01-0': 1, 'u01-1': 1, 'u01-2': 1 }
    const { progres, noves } = actualitzaInsignies(p, ara, c)
    expect(noves).toEqual(['alef', 'xalom'])
    expect(progres.insignies).toEqual({ alef: ara, xalom: ara })
    // ja guanyades: no es tornen a celebrar
    expect(actualitzaInsignies(progres, ara + 1, c).noves).toEqual([])
  })
  it('hai amb 18 paraules dominades, no amb exercicis', () => {
    const p = progresBuit()
    for (let i = 0; i < 18; i++) p.fitxes[`u02-${i}`] = { caixa: 4, venc: ara, encerts: 4, errors: 0 }
    p.fitxes['ex-1'] = { caixa: 6, venc: ara, encerts: 6, errors: 0 }
    expect(actualitzaInsignies(p, ara, c).noves).toEqual(['hai'])
  })
  it('mazal tov, ratxes, sense vocals, cursiva, orella i quaranta dies', () => {
    const p = ambDies(Array.from({ length: 40 }, (_, i) => i), { respostes: 1, perfectes: 1, senseVocals: 1, cursiva: 1, minuts: 2 })
    const noves = actualitzaInsignies(p, ara, c).noves
    expect(noves).toEqual(expect.arrayContaining(['mazal-tov', 'mitja-setmana', 'setmana', 'sense-vocals', 'cursiva', 'orella', 'quaranta-dies']))
    expect(noves).not.toContain('xabbat')
  })
  it('una ratxa trencada no treu la insígnia; el progrés de la pròxima', () => {
    const amb = actualitzaInsignies(ambDies([10, 11, 12]), ara, c).progres
    const e = estatInsignies(amb, ara, c)
    const mitja = e.find((x) => x.insignia.id === 'mitja-setmana')!
    expect(mitja.guanyada).toBe(ara)
    expect(mitja.pct).toBe(100)
    const setmana = e.find((x) => x.insignia.id === 'setmana')!
    expect(setmana).toMatchObject({ v: 0, max: 7, guanyada: null })
    const sis = actualitzaInsignies(ambDies([0, 1, 2, 3, 4, 5]), ara, c).progres
    expect(propera(estatInsignies(sis, ara, c))?.insignia.id).toBe('setmana')
  })
})
