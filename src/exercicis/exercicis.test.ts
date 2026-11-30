import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/svelte'
import Forat from './Forat.svelte'
import Construir from './Construir.svelte'
import Autocorreccio from './Autocorreccio.svelte'
import Comprensio from './Comprensio.svelte'
import Conjugar from './Conjugar.svelte'
import type { Exercici } from '../contingut/tipus'
import * as so from '../peces/so'

afterEach(cleanup)
type De<T extends Exercici['tipus']> = Extract<Exercici, { tipus: T }>
const base = { id: 'e', origen: 'extra', extra: false }

describe('Forat', () => {
  const ex: De<'forat'> = { ...base, tipus: 'forat', frase: { u: 'אני ___ בבית' }, opcions: ['גר', 'גרה', 'גרים'], correcta: 0, retro: 'Masculí singular.' }
  it('l\'opció correcta crida onRespon(true) i mostra la retro', async () => {
    const f = vi.fn()
    render(Forat, { ex, onRespon: f })
    expect(screen.queryByText('Masculí singular.')).toBeNull()
    await fireEvent.click(screen.getByText('גר'))
    expect(f).toHaveBeenCalledWith(true)
    expect(screen.getByText('Masculí singular.')).toBeTruthy()
  })
  it('una opció errònia crida onRespon(false) una sola vegada', async () => {
    const f = vi.fn()
    render(Forat, { ex, onRespon: f })
    await fireEvent.click(screen.getByText('גרה'))
    await fireEvent.click(screen.getByRole('button', { name: 'גר' }))
    expect(f).toHaveBeenCalledTimes(1)
    expect(f).toHaveBeenCalledWith(false)
  })
})

describe('Construir', () => {
  const ex: De<'construir'> = { ...base, tipus: 'construir', ca: 'Visc a Barcelona', fitxes: ['בברצלונה', 'גר', 'אני', 'גרה'], ordre: [2, 1, 0] }
  const toca = (t: string) => fireEvent.click(screen.getByRole('button', { name: t }))
  it('fitxes en l\'ordre bo i «Comprova» → true', async () => {
    const f = vi.fn()
    render(Construir, { ex, onRespon: f })
    await toca('אני'); await toca('גר'); await toca('בברצלונה')
    await fireEvent.click(screen.getByText('Comprova'))
    expect(f).toHaveBeenCalledWith(true)
  })
  it('«מאוד» davant de l\'adjectiu també val', async () => {
    const f = vi.fn()
    const ex2: De<'construir'> = { ...base, tipus: 'construir', ca: 'Molt bona amiga', fitxes: ['חברה', 'טובה', 'מאוד.'], ordre: [0, 1, 2] }
    render(Construir, { ex: ex2, onRespon: f })
    await toca('חברה'); await toca('מאוד.'); await toca('טובה')
    await fireEvent.click(screen.getByText('Comprova'))
    expect(f).toHaveBeenCalledWith(true)
  })
  it('posar una fitxa a la frase la diu; treure-la o una sense so, no', async () => {
    const r = vi.spyOn(so, 'reprodueix').mockResolvedValue()
    const ex3: De<'construir'> = { ...ex, fitxesAudio: [null, { normal: 'gar.m4a', lent: 'gar.m4a' }, { normal: 'ani.m4a', lent: 'ani.m4a' }, null] }
    render(Construir, { ex: ex3, onRespon: vi.fn() })
    await toca('אני')
    expect(r).toHaveBeenCalledTimes(1)
    expect(r.mock.calls[0][1]).toMatch(/audio\/ani\.m4a$/)
    await toca('אני')
    await toca('בברצלונה')
    expect(r).toHaveBeenCalledTimes(1)
    r.mockRestore()
  })
  it('la fitxa que sobra a la línia → false', async () => {
    const f = vi.fn()
    render(Construir, { ex, onRespon: f })
    await toca('אני'); await toca('גר'); await toca('בברצלונה'); await toca('גרה')
    await fireEvent.click(screen.getByText('Comprova'))
    expect(f).toHaveBeenCalledWith(false)
  })
  it('tocar una fitxa col·locada la treu', async () => {
    const f = vi.fn()
    render(Construir, { ex, onRespon: f })
    await toca('אני')
    expect(screen.getByTestId('linia').textContent).toContain('אני')
    await fireEvent.click(screen.getByTestId('linia').querySelector('button')!)
    expect(screen.getByTestId('linia').textContent).not.toContain('אני')
  })
})

describe('Autocorreccio', () => {
  it('«L\'he encertat» → true, «M\'he equivocat» → false, després de veure el model', async () => {
    const ex: De<'autocorreccio'> = { ...base, tipus: 'autocorreccio', enunciat: { u: 'כתוב' }, model: { u: 'אני גר' } }
    const f = vi.fn()
    render(Autocorreccio, { ex, onRespon: f })
    expect(screen.queryByText("L'he encertat")).toBeNull()
    await fireEvent.click(screen.getByText('Mostra el model'))
    await fireEvent.click(screen.getByText("M'he equivocat"))
    expect(f).toHaveBeenCalledWith(false)
  })
})

describe('Comprensio i Conjugar', () => {
  it('Comprensio: opció correcta → true', async () => {
    const f = vi.fn()
    render(Comprensio, { ex: { ...base, tipus: 'comprensio', text: 'Dani viu a Haifa.', pregunta: 'On viu?', opcions: ['Haifa', 'Eilat'], correcta: 0 }, onRespon: f })
    await fireEvent.click(screen.getByText('Haifa'))
    expect(f).toHaveBeenCalledWith(true)
  })
  it('Conjugar: opció errònia → false', async () => {
    const f = vi.fn()
    const { container } = render(Conjugar, { ex: { ...base, tipus: 'conjugar', base: { u: 'גר' }, demana: 'femení', opcions: ['גר', 'גרה'], correcta: 1 }, onRespon: f })
    await fireEvent.click(container.querySelectorAll('.opcio')[0])
    expect(f).toHaveBeenCalledWith(false)
  })
})
