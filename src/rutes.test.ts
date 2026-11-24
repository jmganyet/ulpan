import { describe, it, expect } from 'vitest'
import { ambPestanyes, parseRuta, pestanyaDe } from './rutes'

describe('parseRuta', () => {
  it('reconeix totes les rutes', () => {
    expect(parseRuta('')).toEqual({ pantalla: 'inici' })
    expect(parseRuta('#/u/u01')).toEqual({ pantalla: 'unitat', id: 'u01' })
    expect(parseRuta('#/u/u01/vocabulari')).toEqual({ pantalla: 'vocabulari', id: 'u01' })
    expect(parseRuta('#/u/u01/gramatica/2')).toEqual({ pantalla: 'gramatica', id: 'u01', n: '2' })
    expect(parseRuta('#/u/u01/text/pag-02')).toEqual({ pantalla: 'text', id: 'u01', pag: 'pag-02' })
    expect(parseRuta('#/u/u01/exercicis')).toEqual({ pantalla: 'exercicis', id: 'u01' })
    expect(parseRuta('#/repas').pantalla).toBe('repas')
    expect(parseRuta('#/repas/sessio')).toEqual({ pantalla: 'repas-sessio', dificils: false })
    expect(parseRuta('#/repas/dificils')).toEqual({ pantalla: 'repas-sessio', dificils: true })
    expect(parseRuta('#/escolta').pantalla).toBe('escolta')
    expect(parseRuta('#/progres').pantalla).toBe('progres')
    expect(parseRuta('#/progres/insignies').pantalla).toBe('insignies')
    expect(parseRuta('#/alefat').pantalla).toBe('alefat')
    expect(parseRuta('#/alefat/practica').pantalla).toBe('alefat-practica')
    expect(parseRuta('#/ajustos').pantalla).toBe('ajustos')
    expect(parseRuta('#/xx').pantalla).toBe('desconeguda')
    expect(parseRuta('#/constructor').pantalla).toBe('desconeguda')
  })
  it('cada pantalla sap la seva pestanya i si porta la barra', () => {
    expect(pestanyaDe(parseRuta('#/u/u01/vocabulari'))).toBe('apren')
    expect(pestanyaDe(parseRuta('#/repas/sessio'))).toBe('repas')
    expect(pestanyaDe(parseRuta('#/progres/insignies'))).toBe('progres')
    expect(ambPestanyes(parseRuta('#/u/u01/exercicis'))).toBe(false)
    expect(ambPestanyes(parseRuta('#/u/u01/vocabulari'))).toBe(true)
  })
})
