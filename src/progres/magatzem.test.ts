import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorImportacio, exporta, importa, magatzemLocal, marcaVist } from './magatzem'
import { DIA, progresBuit, type Progres } from './srs'

const exemple: Progres = {
  versio: 2,
  fitxes: { a: { caixa: 2, venc: 5, encerts: 3, errors: 1, resposta: 4 } },
  vist: { a: 7 },
  darrera: { unitat: 'u1', pas: 'p2' },
  dies: { '2026-11-20': { respostes: 4, encerts: 3, minuts: 0, sessions: 1, perfectes: 0, senseVocals: 0, cursiva: 0 } },
  insignies: { alef: 9 },
}

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('magatzemLocal', () => {
  it('desa i llegeix', () => {
    const m = magatzemLocal()
    expect(m.disponible).toBe(true)
    m.desa(exemple)
    expect(magatzemLocal().llegeix()).toEqual(exemple)
  })
  it('amb localStorage que llança: no disponible, buit, desa no llança', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('x') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('x') })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error('x') })
    const m = magatzemLocal()
    expect(m.disponible).toBe(false)
    expect(m.llegeix()).toEqual(progresBuit())
    expect(() => m.desa(exemple)).not.toThrow()
  })
  it('JSON corrupte: buit i còpia a :corrupte', () => {
    localStorage.setItem('ulpan:progres', '{no json')
    const m = magatzemLocal()
    expect(m.llegeix()).toEqual(progresBuit())
    expect(m.recuperat).toBe(true)
    const copies = Object.keys(localStorage).filter((k) => k.startsWith('ulpan:progres:corrupte:'))
    expect(copies).toHaveLength(1)
    expect(localStorage.getItem(copies[0])).toBe('{no json')
  })
  it('dues corrupcions deixen dues còpies; recuperat és false amb dades netes', () => {
    const m = magatzemLocal()
    localStorage.setItem('ulpan:progres', '{a')
    m.llegeix()
    localStorage.setItem('ulpan:progres', '{b')
    m.llegeix()
    const copies = Object.keys(localStorage).filter((k) => k.startsWith('ulpan:progres:corrupte:'))
    expect(copies.map((k) => localStorage.getItem(k)).sort()).toEqual(['{a', '{b'])
    m.desa(exemple)
    m.llegeix()
    expect(m.recuperat).toBe(false)
  })
})

describe('importa / exporta', () => {
  it('ronda completa', () => {
    expect(importa(exporta(exemple))).toEqual(exemple)
  })
  it('rebutja versió o text invàlids', () => {
    expect(() => importa('{"versio":2}')).toThrow(ErrorImportacio)
    expect(() => importa('{"versio":3,"fitxes":{},"vist":{}}')).toThrow('altra versió')
    expect(() => importa('{"versio":2,"fitxes":{},"vist":{},"dies":{"x":{"respostes":-1}},"insignies":{}}')).toThrow(ErrorImportacio)
    expect(() => importa('no és json')).toThrow(ErrorImportacio)
    expect(() => importa('{"versio":1,"fitxes":{"a":{"caixa":"x"}},"vist":{}}')).toThrow(ErrorImportacio)
    expect(() => importa('{"versio":1,"fitxes":{},"vist":{"a":"x"}}')).toThrow(ErrorImportacio)
    expect(() => importa('{"versio":1,"fitxes":{"a":{"caixa":99,"venc":1,"encerts":0,"errors":0}},"vist":{}}')).toThrow(ErrorImportacio)
    expect(() => importa('{"versio":1,"fitxes":{"a":{"caixa":1,"venc":-1,"encerts":0,"errors":0}},"vist":{}}')).toThrow(ErrorImportacio)
  })
})

describe('marcaVist', () => {
  it('registra el primer cop i no el sobreescriu', () => {
    const p = marcaVist(progresBuit(), 'a', 10)
    expect(p.vist.a).toBe(10)
    expect(marcaVist(p, 'a', 99).vist.a).toBe(10)
  })
})

describe('ids com «constructor»', () => {
  it('marcaVist funciona', () => {
    const p = marcaVist(progresBuit(), 'constructor', 5)
    expect(Object.hasOwn(p.vist, 'constructor')).toBe(true)
    expect(p.vist.constructor).toBe(5)
  })
})

describe('migració del format 1 al 2', () => {
  const T = 1_800_000_000_000
  const v1 = {
    versio: 1,
    fitxes: { 'u01-0': { caixa: 3, venc: T + 4 * DIA, encerts: 3, errors: 0 }, constructor: { caixa: 1, venc: T + DIA, encerts: 0, errors: 1 } },
    vist: { 'u01-0': 5 },
    darrera: { unitat: 'u01', pas: 'vocabulari' },
  }
  it('es conserven les fitxes, les vistes i «darrera»; la darrera resposta es dedueix del venciment', () => {
    const p = importa(JSON.stringify(v1))
    expect(p.versio).toBe(2)
    expect(p.fitxes['u01-0']).toEqual({ caixa: 3, venc: T + 4 * DIA, encerts: 3, errors: 0, resposta: T })
    expect(Object.hasOwn(p.fitxes, 'constructor')).toBe(true)
    expect(p.fitxes['constructor'].resposta).toBe(T)
    expect(p.vist).toEqual({ 'u01-0': 5 })
    expect(p.darrera).toEqual({ unitat: 'u01', pas: 'vocabulari' })
    expect(p.dies).toEqual({})
    expect(p.insignies).toEqual({})
  })
  it('el magatzem el converteix en llegir-lo, el desa convertit i en guarda l\'original', () => {
    localStorage.setItem('ulpan:progres', JSON.stringify(v1))
    const m = magatzemLocal()
    const p = m.llegeix()
    expect(p.versio).toBe(2)
    expect(m.recuperat).toBe(false)
    expect(JSON.parse(localStorage.getItem('ulpan:progres')!).versio).toBe(2)
    expect(JSON.parse(localStorage.getItem('ulpan:progres:v1')!)).toEqual(v1)
    expect(magatzemLocal().llegeix()).toEqual(p)
  })
  it('un format 1 malmès es tracta com a corrupte', () => {
    localStorage.setItem('ulpan:progres', '{"versio":1,"fitxes":{"a":{"caixa":"x"}},"vist":{}}')
    const m = magatzemLocal()
    expect(m.llegeix()).toEqual(progresBuit())
    expect(m.recuperat).toBe(true)
  })
})
