import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/svelte'
import Hebreu from './Hebreu.svelte'
import { desaPreferencies } from '../preferencies'

beforeEach(() => {
  cleanup()
  desaPreferencies({ vocals: false, lletra: 'quadrada', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
})

describe('Hebreu', () => {
  it('sense vocals mostra u, amb dir=rtl i lang=he', async () => {
    render(Hebreu, { valor: { u: 'שלום', n: 'שָׁלוֹם' } })
    const e = screen.getByText('שלום')
    expect(e.getAttribute('dir')).toBe('rtl')
    expect(e.getAttribute('lang')).toBe('he')
  })
  it('amb vocals mostra n, o u si no n\'hi ha', async () => {
    desaPreferencies({ vocals: true, lletra: 'quadrada', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    const { unmount } = render(Hebreu, { valor: { u: 'שלום', n: 'שָׁלוֹם' } })
    expect(screen.getByText('שָׁלוֹם')).toBeTruthy()
    unmount()
    render(Hebreu, { valor: { u: 'אני' } })
    expect(screen.getByText('אני')).toBeTruthy()
  })
  it('les vocals afegides no porten marca: ho explica el full de Lectura', async () => {
    desaPreferencies({ vocals: true, lletra: 'quadrada', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    render(Hebreu, { valor: { u: 'שלום', n: 'שָׁלוֹם', extraVocals: true } })
    expect(screen.queryByText('extra')).toBeNull()
  })
  it('sense vocals visibles no hi ha marca extra', async () => {
    render(Hebreu, { valor: { u: 'שלום', n: 'שָׁלוֹם', extraVocals: true } })
    expect(screen.queryByText('extra')).toBeNull()
  })
  it('la preferència de lletra tria la classe', async () => {
    desaPreferencies({ vocals: false, lletra: 'cursiva', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    render(Hebreu, { valor: { u: 'שלום' } })
    expect(screen.getByText('שלום').className).toContain('cursiva')
  })
  it('subratlla els mots indicats, amb vocals i sense', async () => {
    const valor = { u: '3. מאין אתה? אני מרוסיה.', n: '3. מֵאַיִן אַתָּה? אֲנִי מֵרוּסְיָה.' }
    const { container, unmount } = render(Hebreu, { valor, subratllat: ['אתה'] })
    expect([...container.querySelectorAll('u')].map((e) => e.textContent)).toEqual(['אתה'])
    expect(container.textContent).toBe('3. מאין אתה? אני מרוסיה.')
    unmount()
    desaPreferencies({ vocals: true, lletra: 'quadrada', sons: true, translit: true, dialegLent: false, traduccio: false, repetir: false, objectiu: 20 })
    const r = render(Hebreu, { valor, subratllat: ['אתה'] })
    expect([...r.container.querySelectorAll('u')].map((e) => e.textContent)).toEqual(['אַתָּה'])
  })
})
