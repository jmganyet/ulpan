import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/svelte'
import TargetaParaula from './TargetaParaula.svelte'
import { desaPreferencies } from '../preferencies'
import type { Paraula } from '../contingut/tipus'

const p: Paraula = {
  id: 'u01-0', hebreu: 'שָׁלוֹם', translit: 'shalom', ca: 'hola, adéu', pagina: 'pag-02',
  icona: 'fluent:waving-hand', funcio: false, extra: false, perComprovar: false, audio: { normal: 'a.m4a', lent: 'b.m4a' },
}
beforeEach(() => desaPreferencies({ vocals: false, lletra: 'quadrada', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 }))
afterEach(cleanup)

describe('TargetaParaula', () => {
  it('segueix la lletra del full d\'opcions: quadrada, cursiva o totes dues', async () => {
    const { container, rerender } = render(TargetaParaula, { paraula: p, color: '#E35D8F' })
    expect(screen.getByText('שָׁלוֹם').className).toContain('quadrada')
    expect(container.querySelector('.cursiva')).toBeNull()
    expect(screen.getByText('shalom')).toBeTruthy()
    expect(screen.getByText('hola, adéu')).toBeTruthy()
    expect(container.querySelector('.plafo img')!.getAttribute('src')).toContain('imatges/fluent/waving-hand.svg')
    desaPreferencies({ vocals: false, lletra: 'cursiva', sons: true, translit: false, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    await rerender({ paraula: p, color: '#E35D8F' })
    expect(container.querySelector('.quadrada')).toBeNull()
    expect(container.querySelector('.cursiva')!.getAttribute('lang')).toBe('he')
    expect(screen.queryByText('shalom')).toBeNull()
    desaPreferencies({ vocals: false, lletra: 'dues', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    await rerender({ paraula: p, color: '#E35D8F' })
    expect(container.querySelectorAll('.quadrada, .cursiva').length).toBe(2)
    expect(screen.getByText('shalom')).toBeTruthy()
  })
  it('sense il·lustració, la primera lletra a la rajola (mai un quadrat buit)', async () => {
    const { container } = render(TargetaParaula, { paraula: { ...p, icona: undefined, funcio: true }, color: '#E35D8F' })
    const plafo = container.querySelector('.plafo') as HTMLElement
    expect(plafo.querySelector('svg, img')).toBeNull()
    expect(plafo.textContent).toBe('ש')
  })
  it('rajola composta (pronom) i mostra de color', async () => {
    const { container, rerender } = render(TargetaParaula, { paraula: { ...p, icona: 'fluent:index-pointing-at-the-viewer+woman*2' }, color: '#E35D8F' })
    expect(container.querySelectorAll('.composta img').length).toBe(3)
    await rerender({ paraula: { ...p, icona: 'color:#000000' }, color: '#E35D8F' })
    expect((container.querySelector('.mostra') as HTMLElement).style.background).toMatch(/rgb\(0, 0, 0\)|#000000/)
  })
  it('perComprovar mostra la marca i no té botó de so', async () => {
    render(TargetaParaula, { paraula: { ...p, perComprovar: true, audio: undefined }, color: '#E35D8F' })
    expect(screen.getByText('⁇ per comprovar')).toBeTruthy()
    expect(screen.queryByLabelText(/^Escolta/)).toBeNull()
  })
})

describe('TargetaParaula i la transcripció', () => {
  it('amb la transcripció amagada (preferència de tota l’app) no la mostra', async () => {
    desaPreferencies({ vocals: false, lletra: 'quadrada', sons: true, translit: false, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    const { container } = render(TargetaParaula, { paraula: p, color: '#E35D8F' })
    expect(container.querySelector('.translit')).toBeNull()
  })
})
