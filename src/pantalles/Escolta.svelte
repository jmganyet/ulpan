<script lang="ts">
  import { untrack } from 'svelte'
  import { BASE, carregaUnitat, type EntradaIndex } from '../contingut/index'
  import type { Unitat } from '../contingut/tipus'
  import type { Progres } from '../progres/srs'
  import { episodiDeUnitat, mmss } from '../escolta/episodi'
  import { escolta as r, type Pausa } from '../escolta/reproductor.svelte'
  import { carregaPodcast, episodiDePodcast, type Podcast } from '../escolta/podcast'
  import { baixa, esborra, estatDe, mida, percentatge, potBaixar, type EstatBaixada } from '../escolta/baixada'
  import { avisos } from '../avisos.svelte'
  import GranCap from '../peces/GranCap.svelte'
  import Icona from '../peces/Icona.svelte'
  import EnLletra from '../peces/EnLletra.svelte'
  import { pref } from '../preferencies.svelte'
  import { treuVocals } from '../hebreu'
  import Segments from '../peces/Segments.svelte'

  type Props = { index: EntradaIndex[]; progres: Progres; carrega?: (id: string) => Promise<Unitat>; podcast?: (id: string) => Promise<Podcast | null> }
  let { index, progres, carrega = carregaUnitat, podcast = (id: string) => carregaPodcast(BASE, id) }: Props = $props()

  // L'episodi: el que ja sona o, si no n'hi ha cap, el de la unitat on ho vas deixar.
  // svelte-ignore state_referenced_locally
  let triat = $state(r.episodi?.id ?? progres.darrera?.unitat ?? index[0]?.id ?? 'u01')
  let error = $state('')
  let llista = $state(false)
  /** El pòdcast de l'episodi triat (si en té) i si és baixat per escoltar-lo sense connexió. */
  let pod = $state.raw<Podcast | null>(null)
  let baixada = $state<EstatBaixada>({ fase: 'cap' })
  const urlPod = (p: Podcast) => `${BASE}podcasts/${p.fitxer}`
  // Sense connexió i sense l'episodi baixat, el fitxer no sonaria: sonen les línies encadenades.
  const senseFitxer = $derived(!!pod && !avisos.enLinia && baixada.fase !== 'baixat')
  $effect(() => {
    const id = triat
    const senseAra = senseFitxer
    let viu = true
    // Si la unitat té pòdcast generat (i es pot sentir), sona el fitxer; si no, les línies encadenades.
    untrack(() => Promise.all([carrega(id), podcast(id)])).then(
      async ([u, pd]) => {
        if (!viu) return
        let sense = senseAra
        if (pd && pd !== untrack(() => pod)) {
          const b = untrack(() => baixada.fase) === 'baixant' ? null : await estatDe(urlPod(pd))
          if (!viu) return
          if (b) baixada = b
          pod = pd
          sense = !avisos.enLinia && untrack(() => baixada.fase) !== 'baixat'
        }
        if (!pd) { pod = null; baixada = { fase: 'cap' } }
        const ep = episodiDeUnitat(u)
        r.carrega(pd && !sense ? episodiDePodcast(u, pd, ep.portada) : ep)
        error = ''
      },
      (e: Error) => { if (viu) error = e.message },
    )
    return () => { viu = false }
  })

  async function baixaEpisodi() {
    if (!pod) return
    const url = urlPod(pod)
    baixada = { fase: 'baixant', fet: 0, total: 0 }
    try {
      const bytes = await baixa(url, (fet, total) => { baixada = { fase: 'baixant', fet, total } })
      baixada = { fase: 'baixat', bytes }
    } catch {
      baixada = { fase: 'error', missatge: avisos.enLinia ? 'No s’ha pogut baixar. Torna-ho a provar.' : 'Cal connexió per baixar l’episodi.' }
    }
  }
  async function treuEpisodi() {
    if (!pod) return
    await esborra(urlPod(pod))
    baixada = { fase: 'cap' }
  }

  const ep = $derived(r.episodi?.id === triat ? r.episodi : null)
  const p = $derived(r.pista)
  const pct = $derived(p && p.durada ? (r.temps / p.durada) * 100 : 0)
  const PAUSES: Pausa[] = ['0', '3', '5']
  const NOM_PAUSA: Record<Pausa, string> = { '0': 'No', '3': '3 s', '5': '5 s' }
  const durada = (c: number) => (p ? (p.inicis[c + 1] ?? p.durada) - p.inicis[c] : 0)
  const vel = $derived(`${String(r.vel).replace('.', ',')}×`)

  function teclaPista(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); r.saltaTemps(r.temps - 15) }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); r.saltaTemps(r.temps + 15) }
    else if (e.key === 'Home') { e.preventDefault(); r.salta(0) }
  }
  function clicPista(e: MouseEvent) {
    if (!p) return
    const caixa = (e.currentTarget as HTMLElement).getBoundingClientRect()
    r.saltaTemps(((e.clientX - caixa.left) / caixa.width) * p.durada)
  }
</script>

<GranCap titol="Escolta">
  {#snippet accio()}
    <button type="button" class="boto-ic pr" aria-label="Episodis" aria-expanded={llista} onclick={() => { llista = !llista }}><Icona nom="ui/list-dashes" mida="var(--ic)" /></button>
  {/snippet}
</GranCap>

{#if llista}
  <nav class="grup" aria-label="Episodis">
    {#each index as u (u.id)}
      <button type="button" class="f fila" aria-current={u.id === triat ? 'true' : undefined} onclick={() => { triat = u.id; llista = false }}>
        <span class="num" style:--u={u.color}>{u.num}</span><span class="f-t">Episodi {u.num} · {u.titol}</span>
        {#if u.id === triat}<Icona nom="ui/check" mida="18px" />{/if}
      </button>
    {/each}
  </nav>
{/if}

{#if error}
  <p class="avis error" role="alert">{error}</p>
{:else if !ep || !p}
  <p class="petit">Carregant…</p>
{:else if p.linies.length === 0}
  <div class="buit">
    <span class="ic-buit" aria-hidden="true"><Icona nom="ui/headphones" mida="36px" /></span>
    <h2>Aviat</h2>
    <p>Aquest episodi encara no té àudio.</p>
  </div>
{:else}
  <div class="portada" class:pausat={!r.sonant} style:--u={ep.color}>
    <small>Bereixit · Unitat {ep.num}</small>
    <span class="he" lang="he" dir="rtl">{ep.portada}</span>
    <strong>{ep.titol}</strong>
  </div>
  <div class="ep-t"><b>Episodi {ep.num} · {ep.titol}</b><span>{r.esPodcast ? 'Diàlegs, vocabulari, preguntes i repàs' : 'Diàlegs, vocabulari i repàs'} · {Math.round(p.durada / 60)} min</span></div>
  {#if pod && potBaixar()}
    <div class="baixada" aria-live="polite">
      {#if baixada.fase === 'baixat'}
        <span class="b-estat"><Icona nom="ui/check" mida="18px" />Baixat · {mida(baixada.bytes)}</span>
        <button type="button" class="b-treu pr" onclick={treuEpisodi}><Icona nom="ui/trash" mida="18px" />Treu</button>
      {:else if baixada.fase === 'baixant'}
        {@const pc = percentatge(baixada.fet, baixada.total)}
        <span class="b-estat">Baixant… {pc} %</span>
        <span class="b-barra" role="progressbar" aria-label="Baixada de l'episodi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc}><b style:width="{pc}%"></b></span>
      {:else}
        <button type="button" class="b-baixa pr" onclick={baixaEpisodi} disabled={!avisos.enLinia}><Icona nom="ui/download-simple" mida="18px" />Baixa per escoltar sense connexió</button>
        {#if baixada.fase === 'error'}<span class="b-error" role="alert">{baixada.missatge}</span>{/if}
      {/if}
    </div>
    {#if senseFitxer}
      <p class="avis"><Icona nom="ui/wifi-slash" mida="16px" /> Aquest episodi no és baixat i ara no hi ha connexió. Mentrestant, sonen les frases una per una.</p>
    {/if}
  {/if}
  <div class="linia" class:amagat={!r.text} aria-live="polite">
    {#key r.i}
      <EnLletra lletra={pref.lletra} classe="he{r.amagaHe ? ' tapat' : ''}">{pref.vocals ? r.linia?.he : treuVocals(r.linia?.he ?? '')}</EnLletra>
      <span class="ca">{r.linia?.ca}</span>
    {/key}
  </div>
  <div class="temps">
    <!-- svelte-ignore a11y_click_events_have_key_events (el teclat va per onkeydown) -->
    <div class="pista" role="slider" tabindex="0" aria-label="Posició de l'episodi" aria-valuemin={0} aria-valuemax={p.durada}
      aria-valuenow={r.temps} aria-valuetext={mmss(r.temps)} onkeydown={teclaPista} onclick={clicPista}>
      <b style:width="{pct}%"></b>
      {#each p.inicis.slice(1) as t (t)}<i style:left="{(t / p.durada) * 100}%"></i>{/each}
    </div>
    <div class="temps-n"><span>{mmss(r.temps)}</span><span>−{mmss(p.durada - r.temps)}</span></div>
  </div>
  <div class="controls">
    <button type="button" class="vel pr" aria-label="Velocitat: {vel}" onclick={r.canviaVel}>{vel}</button>
    <button type="button" class="ctl pr" aria-label="Enrere 15 segons" onclick={r.enrere15}><Icona nom="ui/arrow-counter-clockwise" mida="34px" /><small aria-hidden="true">15</small></button>
    <button type="button" class="ctl-play pr" aria-label={r.sonant ? 'Pausa' : 'Reprodueix'} onclick={r.commuta}><Icona nom={r.sonant ? 'ui/pause' : 'ui/play'} mida="34px" /></button>
    <button type="button" class="ctl pr" aria-label="Endavant 30 segons" onclick={r.endavant30}><Icona nom="ui/arrow-clockwise" mida="34px" /><small aria-hidden="true">30</small></button>
    <button type="button" class="vel pr" class:act={r.text} aria-pressed={r.text} aria-label="Mostra el text" onclick={r.commutaText}>Text</button>
  </div>
  <div class="opcio-esc">
    <span>Pausa per respondre</span>
    <Segments opcions={PAUSES} valor={r.pausa} etiqueta="Pausa per respondre" tria={r.setPausa}>{#snippet opcio(v)}{NOM_PAUSA[v]}{/snippet}</Segments>
  </div>
  <h2 class="seccio">Capítols</h2>
  <div class="grup">
    {#each ep.capitols as c, i (c.titol)}
      <button type="button" class="f fila cap-f" class:act={i === r.capitol} aria-current={i === r.capitol ? 'true' : undefined} onclick={() => r.saltaCapitol(i)}>
        <span class="cap-n">
          {#if i === r.capitol}<span class="eq" class:quiet={!r.sonant} aria-hidden="true"><i></i><i></i><i></i></span><span class="amagat-visual">{i + 1}</span>
          {:else}{i + 1}{/if}
        </span>
        <span class="f-t"><b>{c.titol}</b><span class="f-sec">{c.desc}</span></span>
        <span class="f-sec">{mmss(durada(i))}</span>
      </button>
    {/each}
  </div>
  <p class="nota-airpods">Amb els AirPods: un toc, pausa; dos tocs, {r.esPodcast ? 'capítol' : 'frase'} següent. També des de la pantalla bloquejada.</p>
{/if}

<style>
  .portada { align-self: center; width: 250px; height: 250px; border-radius: 18px; display: flex; flex-direction: column; justify-content: space-between; padding: 18px; color: var(--sobre-color);
    background: var(--u); background: linear-gradient(150deg, color-mix(in srgb, var(--u) 75%, white) 0%, var(--u) 45%, color-mix(in srgb, var(--u) 65%, black) 100%);
    box-shadow: 0 18px 40px color-mix(in srgb, var(--u) 35%, transparent); transition: transform .5s var(--molla), box-shadow .5s ease; }
  .portada.pausat { transform: scale(.86); box-shadow: 0 8px 20px color-mix(in srgb, var(--u) 20%, transparent); }
  .portada small { font-size: var(--t-xs); font-weight: 600; opacity: .85; text-transform: uppercase; }
  .portada .he { font-family: 'FrankRuehl', serif; font-size: calc(var(--h-xl) * 1.4); line-height: 1; align-self: flex-end; }
  .portada strong { font-size: var(--t-l); font-weight: 700; letter-spacing: -.3px; line-height: 1.1; }
  .ep-t { display: flex; flex-direction: column; min-width: 0; }
  .ep-t b { font-size: var(--t-l); font-weight: 700; letter-spacing: -.2px; }
  .ep-t span { font-size: var(--t-s); color: var(--gris); }
  .baixada { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-height: 34px; font-size: var(--t-s); }
  .baixada :global(.icona) { color: inherit; }
  .b-baixa, .b-treu { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border-radius: 99px; border: 0; background: var(--accent-suau); color: var(--accent); font-size: var(--t-s); font-weight: 600; cursor: pointer; }
  .b-baixa:disabled { background: var(--gris-clar); color: var(--inactiu); cursor: default; }
  .b-treu { background: none; color: var(--mal-text); padding: 0 6px; }
  .b-estat { display: inline-flex; align-items: center; gap: 6px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .b-barra { flex: 1 1 120px; height: 4px; border-radius: 4px; background: var(--gris-clar); overflow: hidden; }
  .b-barra b { display: block; height: 100%; background: var(--accent); transition: width .2s linear; }
  .b-error { width: 100%; color: var(--mal-text); font-size: var(--t-xs); }
  .linia { background: var(--blanc); border-radius: 14px; padding: 14px 16px; min-height: 96px; display: flex; flex-direction: column; justify-content: center; gap: 4px; text-align: center; }
  .linia :global(.he) { font-size: var(--h-m); line-height: 1.35; animation: puja .4s var(--suau) both; transition: filter .35s ease, opacity .35s ease; }
  .linia .ca { color: var(--gris); animation: puja .4s var(--suau) .08s both; }
  .linia.amagat :global(.he), .linia.amagat .ca, .linia :global(.tapat) { filter: blur(8px); opacity: .5; }
  .temps { display: flex; flex-direction: column; gap: 6px; }
  .pista { position: relative; height: 6px; border-radius: 6px; background: var(--gris-clar); cursor: pointer; margin: 10px 0; }
  .pista::before { content: ''; position: absolute; inset: -12px 0; }
  .pista b { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 6px; background: var(--tinta); transition: width .5s linear; }
  .pista i { position: absolute; top: -1px; bottom: -1px; width: 2px; background: var(--blanc); }
  .temps-n { display: flex; justify-content: space-between; font-size: var(--t-xs); color: var(--gris); font-variant-numeric: tabular-nums; }
  .controls { display: flex; align-items: center; justify-content: space-between; padding: 0 6px; }
  .ctl { width: 56px; height: 56px; display: grid; place-items: center; border: 0; background: none; color: var(--tinta); border-radius: 50%; position: relative; cursor: pointer; }
  .ctl small { position: absolute; font-size: 10px; font-weight: 700; top: 22px; }
  .ctl-play { width: 76px; height: 76px; border-radius: 50%; border: 0; background: var(--tinta); color: var(--fons); display: grid; place-items: center; cursor: pointer; }
  .vel { min-width: 56px; height: 34px; border-radius: 99px; border: 0; background: var(--gris-clar); color: var(--tinta); font-size: var(--t-s); font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; }
  .vel.act { background: var(--accent-suau); color: var(--accent); }
  .opcio-esc { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 4px; font-size: var(--t-s); }
  .cap-f { min-height: 56px; --filet-esq: 50px; }
  .cap-n { width: 24px; text-align: center; font-size: var(--t-s); color: var(--gris); font-variant-numeric: tabular-nums; display: flex; justify-content: center; }
  .cap-f b { font-size: var(--t-m); font-weight: 500; }
  .cap-f.act b { color: var(--accent); font-weight: 600; }
  .eq { display: flex; gap: 2px; align-items: flex-end; height: 14px; width: 24px; justify-content: center; }
  .eq i { width: 3px; height: 100%; background: var(--accent); border-radius: 1px; transform-origin: bottom; animation: eq .9s ease-in-out infinite; }
  .eq i:nth-child(2) { animation-delay: -.3s; } .eq i:nth-child(3) { animation-delay: -.6s; }
  .eq.quiet i { animation-play-state: paused; transform: scaleY(.35); }
  @keyframes eq { 0%, 100% { transform: scaleY(.3); } 50% { transform: scaleY(1); } }
  .nota-airpods { font-size: var(--t-xs); color: var(--gris); text-align: center; padding: 0 10px; margin: 0; }
  .grup :global(.icona) { color: var(--accent); }
  .buit { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 48px 24px 24px; }
  .ic-buit { width: 72px; height: 72px; border-radius: 50%; background: var(--accent-suau); color: var(--accent); display: grid; place-items: center; }
  .buit h2 { font-size: var(--t-l); font-weight: 700; margin: 0; }
  .buit p { margin: 0; color: var(--gris); }
</style>
