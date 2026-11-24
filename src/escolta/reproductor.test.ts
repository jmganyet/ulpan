import { describe, expect, it, vi } from 'vitest'
import { dues } from '../exercicis/fixtures'
import { episodiDeUnitat } from './episodi'
import { creaReproductor, type DepsEscolta } from './reproductor.svelte'

function deps(): DepsEscolta & { sonats: string[] } {
  const sonats: string[] = []
  let t = 0
  return {
    sonats,
    toca: vi.fn(async (f: string) => { sonats.push(f); t += 30_000 }),
    atura: vi.fn(),
    espera: vi.fn(async () => {}),
    ara: () => t,
  }
}

describe('reproductor de l\'Escolta', () => {
  const ep = episodiDeUnitat(dues()[1])
  it('recorre totes les línies i compta els minuts escoltats', async () => {
    const d = deps()
    const r = creaReproductor(d)
    const minuts = vi.fn()
    r.alMinut(minuts)
    r.carrega(ep)
    r.play()
    await vi.waitFor(() => expect(r.sonant).toBe(false))
    expect(d.sonats).toHaveLength(8) // 4 paraules a «Escolta i repeteix» i 4 al «Repàs»
    expect(minuts).toHaveBeenCalledTimes(4) // 8 línies de 30 s
  })
  it('pausa, salts i capítols', async () => {
    const d = deps()
    const r = creaReproductor(d)
    r.carrega(ep)
    r.salta(3)
    expect(r.i).toBe(3)
    r.saltaCapitol(1)
    expect(r.i).toBe(4)
    r.pause()
    expect(r.sonant).toBe(false)
    expect(d.atura).toHaveBeenCalled()
    r.canviaVel()
    expect(r.vel).toBe(1.25)
    r.setPausa('0')
    expect(r.pausa).toBe('0')
  })
})
