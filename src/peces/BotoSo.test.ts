import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { tick } from 'svelte'
import { render, screen, fireEvent, cleanup } from '@testing-library/svelte'
import BotoSo from './BotoSo.svelte'
import { VELOCITAT_LENTA } from './so'

const audio = { normal: 'a.m4a', lent: 'b.m4a' }
let play: ReturnType<typeof vi.fn>
beforeEach(() => {
  play = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('fetch', vi.fn(async (u: string) => new Response(new Blob([u]), { status: 200 })))
  let n = 0
  URL.createObjectURL = vi.fn(() => `blob:t${n++}`)
  vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementation(play as never)
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('BotoSo', () => {
  it('sense audio queda desactivat', async () => {
    render(BotoSo, { audio: undefined })
    for (const b of screen.getAllByRole('button')) expect((b as HTMLButtonElement).disabled).toBe(true)
  })
  it('el toc reprodueix a velocitat normal i el botó lent el mateix fitxer més a poc a poc, via blob', async () => {
    const { container } = render(BotoSo, { audio, lent: true })
    const el = () => container.querySelector('audio')!
    await fireEvent.click(screen.getByLabelText('Escolta'))
    await new Promise((r) => setTimeout(r, 0))
    expect(el().getAttribute('src')).toMatch(/^blob:/)
    expect(el().playbackRate).toBe(1)
    await fireEvent.click(screen.getByLabelText('Escolta lent'))
    await new Promise((r) => setTimeout(r, 0))
    expect(el().getAttribute('src')).toMatch(/^blob:/)
    expect(el().playbackRate).toBe(VELOCITAT_LENTA)
    expect(el().preservesPitch).toBe(true)
    const urls = (fetch as ReturnType<typeof vi.fn>).mock.calls.map((c) => String(c[0]))
    expect(urls.every((u) => u.endsWith('audio/a.m4a'))).toBe(true)
    expect(play).toHaveBeenCalledTimes(2)
  })
  it('si el fitxer no es pot baixar, desactiva els botons, sense llançar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    render(BotoSo, { audio: { normal: 'z.m4a', lent: 'zl.m4a' } })
    await fireEvent.click(screen.getByLabelText('Escolta'))
    await new Promise((r) => setTimeout(r, 0))
    expect((screen.getByLabelText('Escolta') as HTMLButtonElement).disabled).toBe(true)
  })
  it('un error de l\'element audio desactiva els botons, sense llançar', async () => {
    const { container } = render(BotoSo, { audio })
    await fireEvent.click(screen.getByLabelText('Escolta'))
    expect(() => fireEvent.error(container.querySelector('audio')!)).not.toThrow()
    await tick()
    for (const b of screen.getAllByRole('button')) expect((b as HTMLButtonElement).disabled).toBe(true)
  })
  it('un play rebutjat amb NotSupportedError no llança i desactiva', async () => {
    play.mockRejectedValue(new DOMException('no', 'NotSupportedError'))
    render(BotoSo, { audio })
    await fireEvent.click(screen.getByLabelText('Escolta'))
    await new Promise((r) => setTimeout(r, 0))
    expect((screen.getByLabelText('Escolta') as HTMLButtonElement).disabled).toBe(true)
  })
  it('AbortError (toc ràpid) i NotAllowedError no desactiven', async () => {
    render(BotoSo, { audio })
    for (const nom of ['AbortError', 'NotAllowedError']) {
      play.mockRejectedValue(new DOMException('x', nom))
      await fireEvent.click(screen.getByLabelText('Escolta'))
      await new Promise((r) => setTimeout(r, 0))
      expect((screen.getByLabelText('Escolta') as HTMLButtonElement).disabled).toBe(false)
    }
  })
  it('un so nou atura l\'anterior', async () => {
    const pause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    render(BotoSo, { audio, etiqueta: 'A' })
    render(BotoSo, { audio, etiqueta: 'B' })
    await fireEvent.click(screen.getByLabelText('Escolta A'))
    await new Promise((r) => setTimeout(r, 0))
    pause.mockClear()
    await fireEvent.click(screen.getByLabelText('Escolta B'))
    expect(pause).toHaveBeenCalledTimes(1)
  })
  it('l\'etiqueta inclou la paraula', async () => {
    render(BotoSo, { audio, etiqueta: 'שָׁלוֹם', lent: true })
    expect(screen.getByLabelText('Escolta שָׁלוֹם')).toBeTruthy()
    expect(screen.getByLabelText('Escolta lent שָׁלוֹם')).toBeTruthy()
  })
  it('per defecte (paraules) no porta botó lent', async () => {
    render(BotoSo, { audio, etiqueta: 'שָׁלוֹם' })
    expect(screen.queryByLabelText('Escolta lent שָׁלוֹם')).toBeNull()
  })
})

describe('BotoSo autoplay', () => {
  it('amb autoplay sona tot sol en aparèixer', async () => {
    render(BotoSo, { audio, autoplay: true })
    await new Promise((r) => setTimeout(r, 0))
    expect(play).toHaveBeenCalledTimes(1)
  })
  it('amb retard, l\'autoplay espera (perquè no trepitgi el so d\'encert)', async () => {
    render(BotoSo, { audio, autoplay: true, retard: 40 })
    await new Promise((r) => setTimeout(r, 0))
    expect(play).not.toHaveBeenCalled()
    await new Promise((r) => setTimeout(r, 60))
    expect(play).toHaveBeenCalledTimes(1)
  })
  it('sense autoplay no sona fins que es toca', async () => {
    render(BotoSo, { audio })
    await new Promise((r) => setTimeout(r, 0))
    expect(play).not.toHaveBeenCalled()
  })
})
