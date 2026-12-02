<script lang="ts">
  import type { Text } from '../contingut/tipus'
  import EnLletra from '../peces/EnLletra.svelte'
  import Hebreu from '../peces/Hebreu.svelte'
  import Icona from '../peces/Icona.svelte'
  import Interruptor from '../peces/Interruptor.svelte'
  import Marques from '../peces/Marques.svelte'
  import OpcionsLectura from '../peces/OpcionsLectura.svelte'
  import { pref } from '../preferencies.svelte'
  import { noms, quiDe, Reproductor, type Deps, type Mode } from './reproductor'
  import { transcriu } from '../transcripcio'

  // Triat a referencia/dialeg.html el 2026-11-04: `play=barra; info=qui; velocitat=so; controls=full; nom=niqqud;
  // traduccio=global; revela=so; estil=xat; colors=cadascun; midaHeb=28; fas=tots`, amb els noms de tots els
  // personatges a la vista en una sola línia (sense desplegable).

  let { text, deps, diccionari }: { text: Text; deps: Deps; /** Transcripcions del vocabulari (mot amb vocals → llatí). */ diccionari?: Map<string, string> } = $props()

  const esHebreu = (s: string) => /[֐-׿]/.test(s)
  /** Colors dels personatges (fons de la bombolla i tinta del nom), en ordre d'aparició. */
  const COLORS = 5

  let jo = $state(-1) // −1: escoltar; si no, el personatge que fas tu
  let tornVisible = $state(false)
  // El reproductor no és reactiu: cada canvi seu incrementa `versio`, i el que en depèn es torna a llegir.
  let versio = $state(0)
  const dialeg = $derived(text.tipus === 'dialeg')
  const r = $derived.by(() => {
    const mode: Mode = jo >= 0 ? { tipus: 'personatge', jo } : { tipus: pref.repetir ? 'repetir' : 'escoltar' }
    return new Reproductor(text, mode, deps, () => { versio++ })
  })
  $effect(() => {
    const actual = r
    return () => actual.stop()
  })
  /** L'estat del reproductor, llegit de nou a cada canvi. */
  const so = $derived.by(() => { void versio; return { sonant: r.sonant, linia: r.linia, passos: r.passos } })

  let xat: HTMLDivElement | undefined = $state()
  // Mentre sona, la línia que es diu no surt mai de la pantalla.
  $effect(() => {
    if (!so.sonant || so.linia < 0) return
    const el = xat?.querySelector<HTMLElement>(`[data-linia="${so.linia}"]`)
    const suau = typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollIntoView?.({ block: 'nearest', behavior: suau ? 'smooth' : 'auto' })
  })

  const persones = $derived(noms(text))
  const fesDe = (i: number) => { jo = i; tornVisible = false }
  const amagada = (i: number) => jo >= 0 && quiDe(text, i) === jo && !tornVisible
  const teCa = $derived(text.linies.some((l) => l.ca))
  // Línies que sonen (en mode repetir, cada línia té dos passos: compta un cop)
  const unica = $derived([...new Set(so.passos.map((p) => p.linia))])
  const posicio = $derived(Math.max(0, unica.indexOf(so.linia)))
  const quiAra = $derived.by(() => {
    if (!dialeg || !unica.length) return ''
    const l = unica[posicio]
    // Quan fas d'un personatge i li toca a ell, la barra t'ho diu.
    if (jo >= 0 && quiDe(text, l) === jo) return `Ara et toca a tu${text.linies[l]?.ca ? `: «${text.linies[l].ca}»` : ''}`
    return text.linies[l]?.qui ?? persones[quiDe(text, l)]
  })
</script>

<section class="bloc-conversa">
  <h2 class="titol-bloc">
    {#if esHebreu(text.titol.u)}<EnLletra lletra={pref.lletra === 'dues' ? 'quadrada' : pref.lletra}>{text.titol.u}</EnLletra>{:else}<span>{text.titol.u}</span>{/if}
    <Marques perComprovar={text.titol.perComprovar} />
    <span class="petit">{text.titol.ca}</span>
  </h2>
  {#if dialeg}
    <div class="personatges" role="group" aria-labelledby="fas-{text.id}">
      <span class="etiq fas-de" id="fas-{text.id}">Qui fas tu:</span>
      <button type="button" class="xip pr" aria-pressed={jo < 0} onclick={() => fesDe(-1)}>Ningú</button>
      {#each persones as n, i (n)}
        <button type="button" class="xip pr pc pc{i % COLORS}" aria-pressed={jo === i} aria-label="Fas de {n}" onclick={() => fesDe(i)}>
          <span dir="rtl" lang={esHebreu(n) ? 'he' : undefined}>{n}</span>
        </button>
      {/each}
    </div>
    <!-- Quan fas d'un personatge, es diu ben clar: les seves línies no sonen perquè les diguis tu -->
    {#if jo >= 0}
      <p class="fas-avis" role="status"><span dir="rtl" lang={esHebreu(persones[jo]) ? 'he' : undefined}>{persones[jo]}</span> ets tu: les seves línies no sonen, les dius tu. <button type="button" class="enllac-avis" onclick={() => fesDe(-1)}>Escolta-ho tot</button></p>
    {/if}
  {/if}
  <div class="xat" bind:this={xat}>
    {#each text.linies as l, i (l.id)}
      {#if l.nota}
        <p class="nota-linia petit" dir="ltr">{l.text.u}</p>
      {:else}
        {@const p = quiDe(text, i)}
        <div class="bomb {dialeg && p % 2 ? 'esq' : 'dreta'} {dialeg ? `pc${p % COLORS}` : ''}" class:amagat={amagada(i)}
          class:actual={so.sonant && so.linia === i} data-linia={i}>
          {#if dialeg}<span class="qui" dir="rtl">{persones[p] ?? `Persona ${'AB'[p % 2]}`}</span>{/if}
          {#if amagada(i)}
            <button type="button" class="torn" onclick={() => { tornVisible = true }}>
              El teu torn: digues-ho en veu alta <span class="petit">· toca per veure-ho</span>
            </button>
          {:else}
            <button type="button" class="bomb-text" disabled={!l.audio || l.perComprovar}
              aria-label="Escolta la línia {i + 1}" onclick={() => void r.playLinia(i)}>
              <Hebreu valor={l.text} subratllat={l.subratllat} />
            </button>
            <Marques extra={l.extra} perComprovar={l.perComprovar} />
            {#if pref.translit && transcriu(l.text.n, diccionari)}<span class="translit-linia" lang="he-Latn">{transcriu(l.text.n, diccionari)}</span>{/if}
            {#if l.ca && pref.traduccio}<span class="ca-linia">{l.ca}</span>{/if}
          {/if}
        </div>
      {/if}
    {/each}
  </div>
  <div class="barra-so">
    <button type="button" class="rodo pr" aria-label="Línia anterior" onclick={() => r.prev()}><Icona nom="ui/skip-back" /></button>
    <button type="button" class="rodo gran-play pr" aria-label={so.sonant ? 'Pausa' : 'Reprodueix'}
      disabled={so.passos.length === 0} onclick={() => (so.sonant ? r.pause() : void r.play())}>
      <Icona nom={so.sonant ? 'ui/pause' : 'ui/play'} />
    </button>
    <button type="button" class="rodo pr" aria-label="Línia següent" onclick={() => r.next()}><Icona nom="ui/skip-forward" /></button>
    <span class="info-so">
      {#if unica.length > 0}<b aria-label="Línia {posicio + 1} de {unica.length}">{posicio + 1} de {unica.length}</b>{/if}
      {#if quiAra}<span dir="auto" class="qui-ara">{quiAra}</span>{/if}
      {#if unica.length > 0}<span class="progres-so" aria-hidden="true"><i style:width="{Math.round(((posicio + 1) / unica.length) * 100)}%"></i></span>{/if}
    </span>
    <button type="button" class="velocitat" aria-pressed={pref.dialegLent} aria-label="A poc a poc"
      onclick={() => pref.setDialegLent(!pref.dialegLent)}>0,7×</button>
    <OpcionsLectura ambTraduccio={teCa} ambTranslit>
      {#if jo < 0}<Interruptor actiu={pref.repetir} alCanviar={pref.setRepetir} nom="Pausa per repetir" explicacio="Després de cada línia, temps per dir-la tu" />{/if}
    </OpcionsLectura>
  </div>
</section>

<style>
  .translit-linia { display: block; font-style: italic; font-size: var(--t-s); line-height: 1.35; color: var(--tinta); opacity: .7; direction: ltr; text-align: left; margin-top: 2px; }
  /* Conversa (triat a referencia/dialeg.html el 2026-11-04) */
  .bloc-conversa { margin: 14px 0 26px; }
  .titol-bloc { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--t-l); margin: 0 0 8px; text-wrap: balance; }
  .xip { border: 0; background: var(--gris-clar); color: var(--tinta); border-radius: 99px; padding: 7px 11px; font-size: var(--t-s); cursor: pointer; flex: none; }
  .xip[aria-pressed='true'] { background: var(--accent); color: var(--sobre-color); }
  .fas-avis { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px; margin: 0 0 8px; padding: 8px 12px; border-radius: 12px; background: var(--accent-suau); color: var(--tinta); font-size: var(--t-s); }
  .fas-avis [lang='he'] { font-family: 'FrankRuehl', serif; font-size: var(--h-s); font-weight: 600; }
  .enllac-avis { border: 0; background: none; padding: 0; color: var(--accent); font: inherit; font-weight: 600; cursor: pointer; margin-left: auto; min-height: 32px; }
  /* Qui fas tu: tots els personatges a la vista, en una línia */
  .fas-de { flex: none; margin-right: 4px; }
  .personatges { display: flex; align-items: center; gap: 5px; flex-wrap: nowrap; margin: 0 0 6px; min-width: 0; }
  .personatges .xip { padding: 7px 9px; flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .personatges [lang='he'] { font-family: 'FrankRuehl', serif; font-size: var(--h-s); }
  .xat { display: flex; flex-direction: column; gap: 8px; margin: 10px 0 14px; }
  .bomb { --pf: var(--blanc); --pt: var(--tinta); max-width: 88%; border-radius: 18px; padding: 8px 12px; font-size: var(--h-m); line-height: 1.35; background: var(--pf); scroll-margin: 90px 0; }
  .bomb.dreta { align-self: flex-end; border-bottom-right-radius: 6px; }
  .bomb.esq { align-self: flex-start; border-bottom-left-radius: 6px; }
  /* Un color per personatge (fons clar i tinta del nom) */
  .pc0 { --pf: var(--pc0-fons); --pt: var(--pc0-tinta); } .pc1 { --pf: var(--pc1-fons); --pt: var(--pc1-tinta); }
  .pc2 { --pf: var(--pc2-fons); --pt: var(--pc2-tinta); } .pc3 { --pf: var(--pc3-fons); --pt: var(--pc3-tinta); }
  .pc4 { --pf: var(--pc4-fons); --pt: var(--pc4-tinta); }
  .xip.pc { background: var(--pf); color: var(--pt); box-shadow: inset 0 0 0 1px var(--vora-suau); }
  .xip.pc[aria-pressed='true'] { background: var(--pt); color: var(--pf); }
  .bomb.actual { box-shadow: 0 0 0 3px var(--accent); }
  .bomb { animation: puja .35s var(--suau) both; transition: box-shadow .3s ease; }
  .qui { display: block; font-size: var(--t-xs); font-weight: 600; color: var(--pt); }
  .bomb-text { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; padding: 0; text-align: inherit; display: block; }
  .bomb-text:disabled { cursor: default; }
  .ca-linia { display: block; font-size: var(--t-s); line-height: 1.35; color: var(--tinta); opacity: .8; direction: ltr; text-align: left; margin-top: 2px; }
  .nota-linia { margin: 4px 0; text-align: left; font-style: italic; }
  .bomb.amagat { background: repeating-linear-gradient(45deg, var(--gris-clar), var(--gris-clar) 6px, var(--filet) 6px, var(--filet) 12px); }
  .torn { border: 0; background: none; color: var(--tinta); font-size: var(--t-s); padding: 4px 0; text-align: start; cursor: pointer; }
  /* Reproductor: barra fixa a baix mentre el bloc és a la vista */
  .barra-so { position: sticky; bottom: 0; z-index: 4; display: flex; align-items: center; gap: 10px; margin: 0 -16px; padding: 10px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--flotant); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: inset 0 .5px 0 var(--filet); }
  .rodo { border: 0; background: var(--gris-clar); color: var(--tinta); border-radius: 99px; width: 44px; height: 44px; flex: none; font-size: var(--ic); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .rodo.gran-play { width: 52px; height: 52px; background: var(--accent); color: var(--sobre-color); }
  .rodo:disabled { opacity: .4; cursor: default; }
  .info-so { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: var(--t-s); line-height: 1.3; }
  .info-so b { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .qui-ara { color: var(--gris); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: start; }
  .progres-so { display: block; height: 3px; border-radius: 3px; background: var(--gris-clar); margin-top: 4px; overflow: hidden; }
  .progres-so i { display: block; height: 100%; background: var(--accent); transition: width .4s var(--suau); }
  .velocitat { border: 1px solid var(--filet); background: var(--blanc); color: var(--tinta); border-radius: 99px; height: 36px; padding: 0 10px; font-size: var(--t-s); font-variant-numeric: tabular-nums; cursor: pointer; flex: none; }
  .velocitat[aria-pressed='true'] { background: var(--accent); color: var(--sobre-color); border-color: var(--accent); }
  @media (hover: hover) {
    .xip[aria-pressed='false']:hover, .rodo:not(.gran-play):not(:disabled):hover { background: var(--filet); }
    .xip.pc[aria-pressed='false']:hover { box-shadow: inset 0 0 0 2px var(--pt); }
    .rodo.gran-play:not(:disabled):hover, .velocitat[aria-pressed='true']:hover { background: var(--accent-fosc); }
    .velocitat[aria-pressed='false']:hover { background: var(--gris-clar); }
    .bomb-text:not(:disabled):hover { text-decoration: underline; text-decoration-color: var(--pt); text-underline-offset: 6px; }
  }
</style>
