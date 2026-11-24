<script lang="ts">
  import { untrack } from 'svelte'
  import type { Audio } from '../contingut/tipus'
  import { BASE } from '../contingut/index'
  import { reprodueix, VELOCITAT_LENTA } from './so'
  import Icona from './Icona.svelte'

  type Props = {
    audio: Audio | undefined; /** Paraula o frase, per a l'etiqueta accessible. */ etiqueta?: string
    /** Sona tot sol en aparèixer (p. ex. a «Escolta i tria la paraula»). */ autoplay?: boolean
    /** Botó «lent» al costat: només per a frases llargues (les paraules no en porten). */ lent?: boolean
    /** Ms d'espera abans de l'autoplay (perquè no trepitgi el so d'encert). */ retard?: number
  }
  let { audio, etiqueta, autoplay = false, lent = false, retard = 0 }: Props = $props()

  let el: HTMLAudioElement | undefined = $state()
  let fallat = $state(false)
  const inactiu = $derived(!audio || fallat)
  const nom = $derived(etiqueta ? ` ${etiqueta}` : '')

  function toca(fitxer: string, velocitat = 1) {
    const a = el
    if (!a) return
    try {
      const r = reprodueix(a, `${BASE}audio/${fitxer}`, velocitat)
      r?.catch?.((e: unknown) => {
        // Un toc ràpid (AbortError) o l'autoplay bloquejat (NotAllowedError) no vol dir que el fitxer falli.
        const n = (e as { name?: string })?.name
        if (n === 'AbortError' || n === 'NotAllowedError') return
        fallat = true
      })
    } catch {
      fallat = true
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
  <audio bind:this={el} preload="none" onerror={() => { fallat = true }}></audio>
  <button type="button" class="so" aria-label="Escolta{nom}" disabled={inactiu}
    onclick={() => audio && toca(audio.normal)}><Icona nom="speaker-high" /></button>
  {#if lent}
    <button type="button" class="so lent" aria-label="Escolta lent{nom}" disabled={inactiu}
      onclick={() => audio && toca(audio.normal, VELOCITAT_LENTA)}>lent</button>
  {/if}
</span>

<style>
  .so-grup { display: inline-flex; gap: 6px; align-items: center; }
  .so { border: 0; background: var(--accent-suau); border-radius: 99px; min-width: 44px; height: 44px; font-size: var(--ic); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; color: var(--accent); }
  .so.lent { font-size: var(--t-xs); padding: 0 12px; }
  .so:disabled { opacity: .4; cursor: default; }
  @media (hover: hover) { .so:not(:disabled):hover { background: var(--filet); } }
</style>
