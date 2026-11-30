import { expect, it, vi } from 'vitest'

// L'element d'àudio de veritat no es pot fer sonar a jsdom: reprodueix() queda en mans de la prova.
let fesSonar: (() => void) | undefined
vi.mock('../peces/so', () => ({
  VELOCITAT_LENTA: 0.7,
  aturaSo: () => {},
  reprodueix: (el: HTMLAudioElement) => new Promise<void>((r) => {
    fesSonar = () => { Object.defineProperty(el, 'paused', { value: false, configurable: true }); el.dispatchEvent(new Event('play')); r() }
  }),
}))

const linia = (id: string) => ({ id, text: { u: 'א' }, perComprovar: false, audio: { normal: `${id}.m4a`, lent: `${id}.m4a` } })
const acaba = (el: HTMLAudioElement, t: string) => { Object.defineProperty(el, 'paused', { value: true, configurable: true }); el.dispatchEvent(new Event(t)) }

it('el «ended» de la línia d\'abans no dona per acabada la següent (diàleg que se saltava la persona B)', async () => {
  const els: HTMLAudioElement[] = []
  const Orig = globalThis.Audio
  globalThis.Audio = class extends Orig { constructor() { super(); els.push(this) } } as typeof Audio
  const { dependenciesAudio } = await import('./dependenciesAudio')
  const d = dependenciesAudio(10)
  const el = els[0]
  const a = d.toca(linia('a'))
  fesSonar!()
  await Promise.resolve()
  // Fi de la línia A: «pause» i, just després, «ended»; entremig ja s'ha demanat la B.
  acaba(el, 'pause')
  await a
  let bAcabada = false
  const b = d.toca(linia('b')).then(() => { bAcabada = true })
  acaba(el, 'ended')
  await new Promise((r) => setTimeout(r, 0))
  expect(bAcabada).toBe(false)
  fesSonar!()
  await new Promise((r) => setTimeout(r, 0))
  expect(bAcabada).toBe(false)
  acaba(el, 'ended')
  await b
  expect(bAcabada).toBe(true)
  globalThis.Audio = Orig
})
