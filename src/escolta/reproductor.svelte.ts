import { BASE, ESTATICS } from '../contingut/index'
import { aturaSo, reprodueix } from '../peces/so'
import { liniaA, pista, type Episodi, type Pista } from './episodi'
import { capitolA, pistaDePodcast, saltDePausa } from './podcast'

// El reproductor de l'«Escolta», un de sol per a tota l'app: continua sonant quan es canvia de pestanya
// (el minireproductor el mostra a sobre de la barra) i respon als AirPods i a la pantalla bloquejada
// (Media Session: play, pausa, següent, anterior i salts).
// Dos modes: si la unitat té pòdcast generat, sona aquest fitxer amb un sol <audio> (continua amb la pantalla
// bloquejada); si no, s'encadena l'àudio de cada línia.

export const VELOCITATS = [1, 1.25, 0.8]
export type Pausa = '0' | '3' | '5'

/** Dependències del món real (injectables a les proves). */
export type DepsEscolta = {
  toca: (fitxer: string, velocitat: number) => Promise<void>
  atura: () => void
  espera: (ms: number) => Promise<void>
  ara: () => number
  /** L'element <audio> del pòdcast (un de sol, creat el primer cop que cal). */
  element: () => HTMLAudioElement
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
    element: () => new Audio(),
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
  const pod = $derived(ep?.podcast ?? null)
  const p = $derived<Pista | null>(ep ? (ep.podcast ? pistaDePodcast(ep.podcast) : pista(ep, Number(pausa))) : null)
  /** Mode pòdcast: el segon on és el fitxer. */
  let t = $state(0)
  let el: HTMLAudioElement | null = null
  let font = '' // el fitxer carregat a l'element
  const fetes = new Set<number>() // pauses ja allargades («5 s»)
  let darrer = 0 // darrer timeupdate mentre sona (per comptar els minuts)
  let capSessio = -1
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

  // --- Mode pòdcast ---
  function element(): HTMLAudioElement {
    if (el) return el
    const a = deps.element()
    a.preload = 'metadata'
    a.addEventListener('timeupdate', () => {
      if (!pod) return
      if (sonant && !a.paused) {
        const ara = deps.ara()
        if (darrer) compta(Math.min(ara - darrer, 2000))
        darrer = ara
      }
      const s = saltDePausa(a.currentTime, pod.pauses, pausa, fetes)
      if (s !== null) a.currentTime = s
      posa(s ?? a.currentTime)
    })
    a.addEventListener('ended', () => { sonant = false; darrer = 0; fetes.clear(); posa(0); a.currentTime = 0; actualitzaSessio() })
    // Una pausa que no ve de l'app (una trucada, els auriculars que es treuen).
    a.addEventListener('pause', () => { if (sonant) { sonant = false; darrer = 0; actualitzaSessio() } })
    el = a
    return a
  }
  function posa(x: number) {
    t = x
    if (p) i = liniaA(p, t)
    if (pod && capitolA(pod, t) !== capSessio) actualitzaSessio()
    else actualitzaPosicio()
  }
  function playPodcast() {
    if (!pod) return
    deps.atura() // cap altre so de l'app alhora
    const a = element()
    const url = `${BASE}podcasts/${pod.fitxer}`
    if (font !== url) {
      font = url
      const desde = t
      a.src = url
      if (desde > 0) a.addEventListener('loadedmetadata', () => { a.currentTime = desde }, { once: true })
    }
    a.defaultPlaybackRate = VELOCITATS[vel]
    a.playbackRate = VELOCITATS[vel]
    sonant = true
    darrer = deps.ara()
    actualitzaSessio()
    a.play().catch(() => { sonant = false; actualitzaSessio() })
  }
  function saltaPodcast(x: number) {
    if (!pod) return
    const nou = Math.max(0, Math.min(pod.durada - 0.1, x))
    fetes.clear()
    if (el && font) el.currentTime = nou
    posa(nou)
  }
  const capitolActual = () => (pod ? capitolA(pod, t) : (actual()?.capitol ?? 0))
  function saltaCapitolPod(c: number) {
    if (!pod) return
    saltaPodcast(pod.capitols[Math.max(0, Math.min(pod.capitols.length - 1, c))].inici)
  }
  /** «Anterior»: al principi del capítol; si ja hi ets (3 s), al capítol d'abans. */
  function anteriorPod() {
    if (!pod) return
    const c = capitolActual()
    saltaCapitolPod(t - pod.capitols[c].inici > 3 ? c : c - 1)
  }

  function play() {
    if (pod) { playPodcast(); return }
    if (!p || p.linies.length === 0) return
    sonant = true
    actualitzaSessio()
    void bucle()
  }
  function pause() {
    fil++
    sonant = false
    amagaHe = false
    darrer = 0
    if (el && !el.paused) el.pause()
    deps.atura()
    actualitzaSessio()
  }
  function salta(nou: number) {
    if (!p) return
    if (pod) { saltaPodcast(p.linies[Math.max(0, Math.min(p.linies.length - 1, nou))].inici); return }
    const estava = sonant
    if (estava) pause()
    i = Math.max(0, Math.min(p.linies.length - 1, nou))
    actualitzaSessio()
    if (estava) play()
  }
  const saltaTemps = (x: number) => { if (pod) saltaPodcast(x); else if (p) salta(liniaA(p, Math.max(0, Math.min(p.durada, x)))) }

  // --- Media Session (AirPods, pantalla bloquejada) ---
  function actualitzaSessio() {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined
    if (!ms || !ep) return
    const l = actual()
    const c = pod ? capitolActual() : l?.capitol
    capSessio = pod ? capitolActual() : -1
    try {
      if (typeof MediaMetadata !== 'undefined') {
        ms.metadata = new MediaMetadata({
          title: c !== undefined ? ep.capitols[c]?.titol ?? ep.titol : ep.titol,
          artist: 'Bereixit', album: `Unitat ${ep.num} · ${ep.titol}`,
          artwork: [{ src: `${ESTATICS}icona-512.png`, sizes: '512x512', type: 'image/png' }],
        })
      }
      ms.playbackState = sonant ? 'playing' : 'paused'
    } catch { /* navegadors sense suport complet */ }
    actualitzaPosicio()
  }
  /** La barra de progrés de la pantalla bloquejada (només amb el pòdcast, que té durada real). */
  function actualitzaPosicio() {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined
    if (!ms || !pod || typeof ms.setPositionState !== 'function') return
    try { ms.setPositionState({ duration: pod.durada, playbackRate: VELOCITATS[vel], position: Math.min(t, pod.durada) }) } catch { /* valors fora de rang */ }
  }
  function registraAccions() {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined
    if (!ms) return
    const accions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => play()],
      ['pause', () => pause()],
      // Amb el pòdcast, «següent» i «anterior» van de capítol en capítol; si no, de línia en línia.
      ['nexttrack', () => (pod ? saltaCapitolPod(capitolActual() + 1) : salta(i + 1))],
      ['previoustrack', () => (pod ? anteriorPod() : salta(i - 1))],
      ['seekbackward', () => r.enrere15()],
      ['seekforward', () => r.endavant30()],
      ['seekto', (d) => { if (d.seekTime !== undefined) saltaTemps(d.seekTime) }],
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
    /** Sona un pòdcast generat (un sol fitxer) i no línies encadenades. */
    get esPodcast() { return !!pod },
    get text() { return text },
    get amagaHe() { return amagaHe },
    get linia() { return actual() },
    get capitol() { return capitolActual() },
    get temps() { return pod ? t : (actual()?.inici ?? 0) },
    /** Carrega un episodi (si és un altre, atura el que sonava i torna al principi). */
    carrega(e: Episodi) {
      // El mateix episodi no es torna a carregar, llevat que canviï de mode: arriba el seu pòdcast,
      // o sense connexió i sense baixar-lo es passa a les línies encadenades.
      if (ep?.id === e.id && !!ep.podcast === !!e.podcast) return
      pause()
      ep = e
      i = 0
      t = 0
      font = ''
      fetes.clear()
      if (el) { el.removeAttribute('src'); el.load() }
      registraAccions()
      actualitzaSessio()
    },
    play, pause,
    commuta() { if (sonant) pause(); else play() },
    salta,
    saltaTemps,
    saltaCapitol(c: number) {
      if (pod) saltaCapitolPod(c)
      else if (p) salta(p.linies.findIndex((l) => l.capitol === c))
      if (!sonant) play()
    },
    enrere15() { saltaTemps(r.temps - 15) },
    endavant30() { saltaTemps(r.temps + 30) },
    canviaVel() {
      vel = (vel + 1) % VELOCITATS.length
      if (el) { el.defaultPlaybackRate = VELOCITATS[vel]; el.playbackRate = VELOCITATS[vel] }
      actualitzaPosicio()
    },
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
