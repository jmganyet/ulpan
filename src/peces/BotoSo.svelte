<script lang="ts">
  import { untrack } from 'svelte'
  import type { Audio } from '../contingut/tipus'
  import { BASE } from '../contingut/index'
  import { reprodueix, VELOCITAT_LENTA } from './so'
  import { avisos } from '../avisos.svelte'
  import Icona from './Icona.svelte'

  type Props = {
    audio: Audio | undefined; /** Paraula o frase, per a l'etiqueta accessible. */ etiqueta?: string
    /** Sona tot sol en aparèixer (p. ex. a «Escolta i tria la paraula»). */ autoplay?: boolean
    /** Botó «lent» al costat: només per a frases llargues (les paraules no en porten). */ lent?: boolean
    /** Ms d'espera abans de l'autoplay (perquè no trepitgi el so d'encert). */ retard?: number
    /** Botó gran (l'enunciat d'un exercici). */ gran?: boolean
  }
  let { audio, etiqueta, autoplay = false, lent = false, retard = 0, gran = false }: Props = $props()

  let el: HTMLAudioElement | undefined = $state()
  let fallat = $state(false)
  // Sense connexió, un so que no s'ha baixat mai no és un error del fitxer: el botó queda gris i ho explica.
  let noBaixat = $state(false)
  const inactiu = $derived(!audio || fallat)
  const nom = $derived(etiqueta ? ` ${etiqueta}` : '')
  const NO_BAIXAT = 'Aquest so encara no s\'ha baixat'

  // Les ones que surten del botó mentre sona (dues vegades).
  let ones = $state(false)
  let tOnes: ReturnType<typeof setTimeout> | undefined
  let tInici: ReturnType<typeof setTimeout> | undefined
  // Es treu la classe i es torna a posar al cap d'un moment, perquè l'animació torni a començar.
  function fesOnes() {
    ones = false
    clearTimeout(tOnes)
    clearTimeout(tInici)
    tInici = setTimeout(() => { ones = true }, 10)
    tOnes = setTimeout(() => { ones = false }, 2300)
  }
  $effect(() => () => { clearTimeout(tOnes); clearTimeout(tInici) })

  function falla() {
    if (!avisos.enLinia) { noBaixat = true; avisos.mostra(NO_BAIXAT); return }
    fallat = true
  }

  function toca(fitxer: string, velocitat = 1) {
    const a = el
    if (!a) return
    if (noBaixat && !avisos.enLinia) { avisos.mostra(NO_BAIXAT); return }
    noBaixat = false
    fesOnes()
    try {
      const r = reprodueix(a, `${BASE}audio/${fitxer}`, velocitat)
      r?.catch?.((e: unknown) => {
        // Un toc ràpid (AbortError) o l'autoplay bloquejat (NotAllowedError) no vol dir que el fitxer falli.
        const n = (e as { name?: string })?.name
        if (n === 'AbortError' || n === 'NotAllowedError') return
        falla()
      })
    } catch {
      falla()
    }
  }

  // Sona en aparèixer; si el navegador no ho deixa (NotAllowedError), el botó continua disponible.
  $effect(() => {
    const fitxer = audio?.normal
    if (!autoplay || !fitxer) return
    if (!retard) { untrack(() => toca(fitxer)); return }
    const t = setTimeout(() => toca(fitxer), retard)
    return () => clearTimeout(t)
  })
</script>

<span class="so-grup">
  <audio bind:this={el} preload="none" onerror={falla}></audio>
  <button type="button" class="so pr" class:gran class:sona={ones} class:off={noBaixat}
    aria-label={noBaixat ? `So no disponible:${nom}` : `Escolta${nom}`} aria-disabled={noBaixat || undefined} disabled={inactiu}
    onclick={() => audio && toca(audio.normal)}><Icona nom="ui/speaker-high" /></button>
  {#if lent}
    <button type="button" class="so lent" aria-label="Escolta lent{nom}" disabled={inactiu}
      onclick={() => audio && toca(audio.normal, VELOCITAT_LENTA)}>lent</button>
  {/if}
</span>

<style>
  .so-grup { display: inline-flex; gap: 6px; align-items: center; }
  /* Botó rodó de so; en tocar-lo, n'hi surten dues ones (Main.dc.html) */
  .so { position: relative; border: 0; background: var(--accent-suau); border-radius: 99px; min-width: 44px; height: 44px; font-size: var(--ic); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; color: var(--accent); }
  .so.gran { width: 56px; height: 56px; }
  .so::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 2px solid var(--accent); opacity: 0; pointer-events: none; }
  .so.sona::after { animation: ona 1.1s var(--suau) 2; }
  .so.sona :global(.icona) { animation: batec .55s ease-in-out 2; }
  @keyframes ona { 0% { transform: scale(1); opacity: .6; } 100% { transform: scale(1.7); opacity: 0; } }
  @keyframes batec { 50% { opacity: .5; } }
  .so.lent { font-size: var(--t-xs); padding: 0 12px; }
  .so:disabled { opacity: .4; cursor: default; }
  .so.off { background: var(--gris-clar); color: var(--inactiu); }
  @media (hover: hover) { .so:not(:disabled):not(.off):hover { background: var(--filet); } }
</style>
