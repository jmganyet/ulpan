import { describe, expect, it } from 'vitest'
import { capitolA, pistaDePodcast, saltDePausa, type Podcast } from './podcast'

const pod: Podcast = {
  id: 'u01', num: 1, titol: 'Presentacions', fitxer: 'u01.m4a', durada: 30,
  capitols: [{ titol: 'A', desc: '', inici: 0 }, { titol: 'B', desc: '', inici: 10 }],
  segments: [
    { inici: 0, fi: 10, he: 'א', ca: 'a', capitol: 0 },
    { inici: 10, fi: 20, he: 'ב', ca: 'b', capitol: 1 },
    { inici: 20, fi: 30, he: 'ג', ca: 'c', capitol: 1 },
  ],
  pauses: [{ inici: 12, fi: 15 }],
}

describe('pòdcast a l\'app', () => {
  it('la pista surt dels segments i els capítols', () => {
    const p = pistaDePodcast(pod)
    expect(p.durada).toBe(30)
    expect(p.inicis).toEqual([0, 10])
    expect(p.linies.map((l) => [l.inici, l.capitol])).toEqual([[0, 0], [10, 1], [20, 1]])
    expect(capitolA(pod, 9.9)).toBe(0)
    expect(capitolA(pod, 25)).toBe(1)
  })
  it('pausa per respondre: 3 s no toca res; «No» se la salta; «5 s» torna 2 s enrere un sol cop', () => {
    const fetes = new Set<number>()
    expect(saltDePausa(12.2, pod.pauses, '3', fetes)).toBeNull()
    expect(saltDePausa(12.2, pod.pauses, '0', fetes)).toBe(15)
    expect(saltDePausa(11, pod.pauses, '0', fetes)).toBeNull()
    expect(saltDePausa(13, pod.pauses, '5', fetes)).toBeNull()
    expect(saltDePausa(14.7, pod.pauses, '5', fetes)).toBeCloseTo(12.7)
    expect(saltDePausa(14.7, pod.pauses, '5', fetes)).toBeNull() // ja allargada
  })
})
