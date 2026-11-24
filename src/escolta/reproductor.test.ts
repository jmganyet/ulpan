import { describe, expect, it, vi } from 'vitest'
import { dues } from '../exercicis/fixtures'
import { episodiDeUnitat } from './episodi'
import { creaReproductor, type DepsEscolta } from './reproductor.svelte'
import { episodiDePodcast, type Podcast } from './podcast'

function deps(): DepsEscolta & { sonats: string[] } {
  const sonats: string[] = []
  let t = 0
  return {
    sonats,
    toca: vi.fn(async (f: string) => { sonats.push(f); t += 30_000 }),
    atura: vi.fn(),
    espera: vi.fn(async () => {}),
    ara: () => t,
    element: () => { throw new Error('sense pòdcast') },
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

/** Un <audio> de mentida: només el que fa servir el reproductor. */
class AudioFals extends EventTarget {
  src = ''; currentTime = 0; paused = true; preload = ''; playbackRate = 1; defaultPlaybackRate = 1
  play = vi.fn(async () => { this.paused = false })
  pause = vi.fn(() => { this.paused = true; this.dispatchEvent(new Event('pause')) })
  removeAttribute() { this.src = '' }
  load() {}
  /** Avança el temps de reproducció i avisa com ho faria el navegador. */
  avança(t: number) { this.currentTime = t; this.dispatchEvent(new Event('timeupdate')) }
}

describe('reproductor de l\'Escolta amb pòdcast', () => {
  const pod: Podcast = {
    id: 'u02', num: 2, titol: 'Unitat 2', fitxer: 'u02.m4a', durada: 100,
    capitols: [{ titol: 'A', desc: '', inici: 0 }, { titol: 'B', desc: '', inici: 40 }, { titol: 'C', desc: '', inici: 80 }],
    segments: [
      { inici: 0, fi: 40, he: 'א', ca: 'a', capitol: 0 },
      { inici: 40, fi: 80, he: 'ב', ca: 'b', capitol: 1 },
      { inici: 80, fi: 100, he: 'ג', ca: 'c', capitol: 2 },
    ],
    pauses: [{ inici: 50, fi: 53 }],
  }
  function amb() {
    const a = new AudioFals()
    let ara = 0
    const d = { ...deps(), element: () => a as unknown as HTMLAudioElement, ara: () => ara }
    const r = creaReproductor(d)
    r.carrega(episodiDePodcast(dues()[1], pod, 'ב'))
    return { a, r, tic: (ms: number, t: number) => { ara += ms; a.avança(t) } }
  }
  it('toca el fitxer, segueix la línia i el capítol, i compta els minuts', () => {
    const { a, r, tic } = amb()
    const minuts = vi.fn()
    r.alMinut(minuts)
    r.play()
    expect(a.src).toContain('podcasts/u02.m4a')
    expect(r.esPodcast).toBe(true)
    for (let k = 1; k <= 130; k++) tic(500, 41 + k * 0.001)
    expect(r.linia?.he).toBe('ב')
    expect(r.capitol).toBe(1)
    expect(minuts).toHaveBeenCalledTimes(1)
  })
  it('capítols, salts i pausa per respondre', () => {
    const { a, r, tic } = amb()
    r.play()
    r.saltaCapitol(2)
    expect(a.currentTime).toBe(80)
    r.saltaTemps(50.5)
    r.setPausa('0')
    tic(250, 50.6)
    expect(a.currentTime).toBe(53)
    r.saltaTemps(10)
    r.enrere15()
    expect(r.temps).toBe(0)
    r.endavant30()
    expect(r.temps).toBe(30)
    r.pause()
    expect(r.sonant).toBe(false)
    expect(a.pause).toHaveBeenCalled()
  })
})
