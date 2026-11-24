<script lang="ts">
  import { tancaAmbSortida } from './sortida'
  import type { Snippet } from 'svelte'
  import type { Lletra } from '../preferencies'
  import { pref } from '../preferencies.svelte'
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
  let tancant = $state(false)
  const tanca = () => {
    if (tancant) return
    tancaAmbSortida((b) => { tancant = b }, () => { obert = false; document.querySelector('.app')?.removeAttribute('inert'); boto?.focus() })
  }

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

<button bind:this={boto} type="button" class="boto-aa pr" class:petit aria-label="Opcions de lectura" aria-haspopup="dialog" aria-expanded={obert}
  onclick={() => { obert = true }}>
  <span class="aa" aria-hidden="true">Aa</span>
  {#if ajuda}<span class="punt" aria-hidden="true"></span>{/if}
</button>
{#if obert}
  <div use:alCos>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (el vel és només per al ratolí: Escape i «Fet» tanquen) -->
    <div class="vel-full" class:surt-vel={tancant} onclick={tanca} aria-hidden="true"></div>
    <div bind:this={full} class="full-opcions" class:surt-full={tancant} role="dialog" aria-modal="true" aria-label="Opcions de lectura">
      <div class="ansa" aria-hidden="true"></div>
      <div class="full-cap">
        <h2>Lectura</h2>
        <button type="button" class="tanca-full" onclick={tanca}>Fet</button>
      </div>
      <div class="grup">
        <Interruptor actiu={pref.vocals} alCanviar={pref.setVocals} nom="Vocals (nikud)" explicacio="Als diàlegs i exercicis les afegeix l'app: no són al dossier" />
        <div class="f">
          <span class="f-t">Lletra</span>
          <Segments opcions={LLETRES} valor={pref.lletra} etiqueta="Lletra" tria={pref.setLletra}>
            {#snippet opcio(v)}{NOMS[v]}{/snippet}
          </Segments>
        </div>
        {#if ambTranslit}<Interruptor actiu={pref.translit} alCanviar={pref.setTranslit} nom="Transcripció" explicacio="En lletres llatines" />{/if}
        {#if ambTraduccio}<Interruptor actiu={pref.traduccio} alCanviar={pref.setTraduccio} nom="Traducció" explicacio="En català, sota cada línia" />{/if}
        {@render children?.()}
      </div>
      <p class="peu-seccio">Es manté a tota l'app fins que ho tornis a canviar.</p>
    </div>
  </div>
{/if}

<style>
  /* Opcions de lectura: botó «Aa» i full que puja des de baix amb molla */
  .boto-aa { position: relative; border: 0; background: none; color: var(--accent); border-radius: 12px; width: 44px; height: 44px; flex: none; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .aa { font-size: var(--t-m); font-weight: 600; }
  .punt { position: absolute; top: 8px; right: 6px; width: 7px; height: 7px; border-radius: 50%; background: var(--color-unitat, var(--accent)); }
  .vel-full { position: fixed; inset: 0; background: var(--vel); z-index: 20; animation: fon .25s ease both; }
  .full-opcions { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 520px; margin: 0 auto; max-height: 85vh; overflow-y: auto; overscroll-behavior: contain; background: var(--fons); color: var(--tinta); border-radius: 22px 22px 0 0; padding: 10px 16px calc(22px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; animation: full .45s var(--molla) both; }
  @keyframes full { from { transform: translateY(100%); } }
  .ansa { width: 36px; height: 5px; border-radius: 5px; background: var(--filet); margin: 0 auto; }
  .full-cap { display: flex; align-items: center; justify-content: space-between; padding: 0 4px; }
  .full-cap h2 { font-size: var(--t-m); margin: 0; }
  .tanca-full { border: 0; background: none; color: var(--accent); font-size: var(--t-m); font-weight: 600; min-height: 44px; padding: 0 4px; cursor: pointer; }
  .f { cursor: default; }
</style>
