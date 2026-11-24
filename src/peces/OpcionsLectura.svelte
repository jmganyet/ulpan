<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { Lletra } from '../preferencies'
  import { pref } from '../preferencies.svelte'
  import Icona from './Icona.svelte'
  import Interruptor from './Interruptor.svelte'
  import Segments from './Segments.svelte'

  // Un sol botó «Aa» obre un full amb totes les opcions de lectura (triat a referencia/dialeg.html el 2026-11-04:
  // `controls=full; nom=niqqud`). Les opcions valen per a tota l'app i es mantenen entre sessions.

  type Props = {
    /** Mostra l'interruptor de transcripció (on n'hi ha: vocabulari i exercicis). */ ambTranslit?: boolean
    /** Mostra l'interruptor de traducció (diàlegs i textos). */ ambTraduccio?: boolean
    /** Mida petita, dins d'una capçalera. */ petit?: boolean
    /** Opcions pròpies de la pantalla (p. ex. la pausa per repetir dels diàlegs). */ children?: Snippet
  }
  let { ambTranslit = false, ambTraduccio = false, petit = false, children }: Props = $props()

  const LLETRES: Lletra[] = ['quadrada', 'cursiva', 'dues']
  const NOMS: Record<Lletra, string> = { quadrada: 'Quadrada', cursiva: 'Cursiva', dues: 'Totes dues' }

  let obert = $state(false)
  let boto: HTMLButtonElement | undefined = $state()
  let full: HTMLDivElement | undefined = $state()

  // L'app deixa de ser inert abans de tornar el focus al botó (un element inert no el pot rebre).
  const tanca = () => { obert = false; document.querySelector('.app')?.removeAttribute('inert'); boto?.focus() }

  /** El full va al final del <body>, germà de l'app, perquè l'app es pugui fer inert mentre és obert. */
  function alCos(node: HTMLElement) {
    document.body.appendChild(node)
    return { destroy: () => node.remove() }
  }

  $effect(() => {
    if (!obert) return
    full?.querySelector<HTMLElement>('button')?.focus()
    // El fons no es pot tocar ni rebre el focus mentre el full és obert.
    const app = document.querySelector('.app')
    app?.setAttribute('inert', '')
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { tanca(); return }
      // El focus no surt del full (també als navegadors que no coneixen `inert`).
      if (e.key !== 'Tab' || !full) return
      const focusables = [...full.querySelectorAll<HTMLElement>('button:not(:disabled)')]
      const primer = focusables[0], darrer = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === primer) { e.preventDefault(); darrer?.focus() }
      else if (!e.shiftKey && document.activeElement === darrer) { e.preventDefault(); primer?.focus() }
    }
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('keydown', tecla); app?.removeAttribute('inert') }
  })

  // El punt diu que hi ha alguna ajuda encesa (o una lletra que no és la quadrada).
  const ajuda = $derived(pref.vocals || pref.lletra !== 'quadrada' || (ambTranslit && pref.translit) || (ambTraduccio && pref.traduccio))
</script>

<button bind:this={boto} type="button" class="boto-aa" class:petit aria-label="Opcions de lectura" aria-haspopup="dialog" aria-expanded={obert}
  onclick={() => { obert = true }}>
  <Icona nom="text-aa" />
  {#if ajuda}<span class="punt" aria-hidden="true"></span>{/if}
</button>
{#if obert}
  <div use:alCos>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (el vel és només per al ratolí: Escape i «Fet» tanquen) -->
    <div class="vel-full" onclick={tanca} aria-hidden="true"></div>
    <div bind:this={full} class="full-opcions" role="dialog" aria-modal="true" aria-label="Opcions de lectura">
      <div class="ansa" aria-hidden="true"></div>
      <div class="full-cap">
        <h2>Lectura</h2>
        <button type="button" class="tanca-full" onclick={tanca}>Fet</button>
      </div>
      <Interruptor actiu={pref.vocals} alCanviar={pref.setVocals} nom="Niqqud" explicacio="Els punts de les vocals" />
      <div class="opcio-full">
        <span>Lletra</span>
        <Segments opcions={LLETRES} valor={pref.lletra} etiqueta="Lletra" tria={pref.setLletra}>
          {#snippet opcio(v)}{#if v !== 'dues'}<span class={v} aria-hidden="true">א </span>{/if}{NOMS[v]}{/snippet}
        </Segments>
      </div>
      {#if ambTranslit}<Interruptor actiu={pref.translit} alCanviar={pref.setTranslit} nom="Transcripció" explicacio="En lletres llatines" />{/if}
      {#if ambTraduccio}<Interruptor actiu={pref.traduccio} alCanviar={pref.setTraduccio} nom="Traducció" explicacio="En català, sota cada línia" />{/if}
      {@render children?.()}
      <p class="petit">Es manté a tota l'app fins que ho tornis a canviar.</p>
    </div>
  </div>
{/if}

<style>
  /* Opcions de lectura: botó Aa i full que s'obre des de baix (triat a referencia/dialeg.html el 2026-11-04) */
  .boto-aa { position: relative; border: 1px solid var(--filet); background: var(--blanc); color: var(--accent); border-radius: 12px; width: 44px; height: 44px; flex: none; font-size: var(--ic); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .boto-aa.petit { width: 40px; height: 40px; border: 0; }
  @media (hover: hover) { .boto-aa:hover { background: var(--gris-clar); } }
  .punt { position: absolute; top: 7px; right: 7px; width: 7px; height: 7px; border-radius: 50%; background: var(--color-unitat, var(--tinta)); }
  .vel-full { position: fixed; inset: 0; background: var(--vel); z-index: 20; }
  .full-opcions { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 520px; margin: 0 auto; max-height: 85vh; overflow-y: auto; overscroll-behavior: contain; background: var(--blanc); color: var(--tinta); border-radius: 20px 20px 0 0; padding: 10px 18px calc(18px + env(safe-area-inset-bottom)); }
  .ansa { width: 36px; height: 4px; border-radius: 4px; background: var(--filet); margin: 0 auto 8px; }
  .full-cap { display: flex; align-items: center; justify-content: space-between; }
  .full-cap h2 { font-size: var(--t-m); margin: 0; }
  .tanca-full { border: 0; background: none; color: var(--accent); font-size: var(--t-m); font-weight: 600; padding: 10px 4px; cursor: pointer; }
  .opcio-full { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gris-clar); font-size: var(--t-m); }
  .full-opcions > .petit { margin: 12px 0 0; }
</style>
