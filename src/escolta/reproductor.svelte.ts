import { BASE } from '../contingut/index'
import { aturaSo, reprodueix } from '../peces/so'
import { liniaA, pista, type Episodi, type Pista } from './episodi'

// El reproductor de l'«Escolta», un de sol per a tota l'app: continua sonant quan es canvia de pestanya
// (el minireproductor el mostra a sobre de la barra) i respon als AirPods i a la pantalla bloquejada
// (Media Session: play, pausa, següent, anterior i salts).

export const VELOCITATS = [1, 1.25, 0.8]
export type Pausa = '0' | '3' | '5'

/** Dependències del món real (injectables a les proves). */
export type DepsEscolta = {
  toca: (fitxer: string, velocitat: number) => Promise<void>
  atura: () => void
  espera: (ms: number) => Promise<void>
  ara: () => number
}

function depsReals(): DepsEscolta {
  let el: HTMLAudioElement | null = null
  return {
    toca: (fitxer, velocitat) => new Promise<void>((resolt) => {
      el ??= new Audio()
      const a = el
      const fi = () => { for (const e of ['ended', 'pause', 'error']) a.removeEventListener(e, fi); resolt() }
      for (const e of ['ended', 'pause', 'error']) a.addEventListener(e, fi)
      reprodueix(a, `${BASE}audio/${fitxer}`, velocitat).catch(fi)
    }),
    atura: aturaSo,
    espera: (ms) => new Promise((r) => setTimeout(r, ms)),
    ara: () => Date.now(),
  }
}

export function creaReproductor(deps: DepsEscolta = depsReals()) {
  let ep = $state.raw<Episodi | null>(null)
  let i = $state(0)
  let sonant = $state(false)
  let vel = $state(0)
  let pausa = $state<Pausa>('3')
  let text = $state(true)
  /** Mentre sona una línia que es mostra primer en català, l'hebreu encara no s'ensenya. */
  let amagaHe = $state(false)
  const p = $derived<Pista | null>(ep ? pista(ep, Number(pausa)) : null)
  let fil = 0
  let escoltat = 0 // ms escoltats que encara no fan un minut sencer
  let alMinut: () => void = () => {}

  const actual = () => p?.linies[i]

  async function bucle() {
    const meu = ++fil
    while (fil === meu && p && i < p.linies.length) {
      const l = p.linies[i]
      const inici = deps.ara()
      if (l.primer === 'ca') { amagaHe = true; await deps.espera(Math.max(2, Number(pausa)) * 1000); amagaHe = false }
      if (fil !== meu) return
      try { await deps.toca(l.audio, VELOCITATS[vel]) } catch { /* una línia que falla es salta */ }
      if (fil !== meu) return
      const cap = ep!.capitols[l.capitol]
      const espera = Number(pausa) * 1000 + (cap.repeteix ? 3000 : 0)
      if (espera) await deps.espera(espera)
      if (fil !== meu) return
      compta(deps.ara() - inici)
      i++
      actualitzaSessio()
    }
    if (fil === meu) { sonant = false; i = 0; actualitzaSessio() }
  }

  function compta(ms: number) {
    escoltat += ms
    while (escoltat >= 60_000) { escoltat -= 60_000; alMinut() }
  }

  function play() {
    if (!p || p.linies.length === 0) return
    sonant = true
    actualitzaSessio()
    void bucle()
  }
  function pause() {
    fil++
    sonant = false
    amagaHe = false
    deps.atura()
    actualitzaSessio()
  }
  function salta(nou: number) {
    if (!p) return
    const estava = sonant
    if (estava) pause()
    i = Math.max(0, Math.min(p.linies.length - 1, nou))
    actualitzaSessio()
    if (estava) play()
  }
  const saltaTemps = (t: number) => { if (p) salta(liniaA(p, Math.max(0, Math.min(p.durada, t)))) }

  // --- Media Session (AirPods, pantalla bloquejada) ---
  function actualitzaSessio() {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined
    if (!ms || !ep) return
    const l = actual()
    try {
      if (typeof MediaMetadata !== 'undefined') {
        ms.metadata = new MediaMetadata({
          title: l ? ep.capitols[l.capitol].titol : ep.titol,
          artist: 'Bereixit', album: `Episodi ${ep.num} · ${ep.titol}`,
          artwork: [{ src: `${BASE}icona-512.png`, sizes: '512x512', type: 'image/png' }],
        })
      }
      ms.playbackState = sonant ? 'playing' : 'paused'
    } catch { /* navegadors sense suport complet */ }
  }
  function registraAccions() {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined
    if (!ms) return
    const accions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => play()],
      ['pause', () => pause()],
      ['nexttrack', () => salta(i + 1)],
      ['previoustrack', () => salta(i - 1)],
      ['seekbackward', () => r.enrere15()],
      ['seekforward', () => r.endavant30()],
    ]
    for (const [a, f] of accions) {
      try { ms.setActionHandler(a, f) } catch { /* acció no suportada */ }
    }
  }

  const r = {
    get episodi() { return ep },
    get pista() { return p },
    get i() { return i },
    get sonant() { return sonant },
    get vel() { return VELOCITATS[vel] },
    get pausa() { return pausa },
    get text() { return text },
    get amagaHe() { return amagaHe },
    get linia() { return actual() },
    get capitol() { return actual()?.capitol ?? 0 },
    get temps() { return actual()?.inici ?? 0 },
    /** Carrega un episodi (si és un altre, atura el que sonava i torna al principi). */
    carrega(e: Episodi) {
      if (ep?.id === e.id) return
      pause()
      ep = e
      i = 0
      registraAccions()
      actualitzaSessio()
    },
    play, pause,
    commuta() { if (sonant) pause(); else play() },
    salta,
    saltaTemps,
    saltaCapitol(c: number) { if (p) { salta(p.linies.findIndex((l) => l.capitol === c)); if (!sonant) play() } },
    enrere15() { saltaTemps(r.temps - 15) },
    endavant30() { saltaTemps(r.temps + 30) },
    canviaVel() { vel = (vel + 1) % VELOCITATS.length },
    setPausa(v: Pausa) { pausa = v },
    commutaText() { text = !text },
    /** Qui s'apunta els minuts escoltats (l'app, per al registre del dia). */
    alMinut(f: () => void) { alMinut = f },
  }
  return r
}

export type ReproductorEscolta = ReturnType<typeof creaReproductor>

/** El reproductor de l'app. */
export const escolta = creaReproductor()
