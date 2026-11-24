<script lang="ts">
  import { tick, untrack } from 'svelte'
  import type { Exercici, Paraula, Unitat } from '../contingut/tipus'
  import { textParaula } from '../contingut/formes'
  import { marcaVist } from '../progres/magatzem'
  import { acabaSessio, respon, type Progres } from '../progres/srs'
  import { avui, ratxa } from '../progres/diari'
  import Capcalera from '../peces/Capcalera.svelte'
  import TargetaParaula from '../peces/TargetaParaula.svelte'
  import OpcionsLectura from '../peces/OpcionsLectura.svelte'
  import { sonaResposta } from '../peces/sonsResposta'
  import { pref } from '../preferencies.svelte'
  import Autocorreccio from './Autocorreccio.svelte'
  import Comprensio from './Comprensio.svelte'
  import Conjugar from './Conjugar.svelte'
  import Construir from './Construir.svelte'
  import Forat from './Forat.svelte'
  import TriaImatge from './TriaImatge.svelte'
  import PreguntaLletra from './PreguntaLletra.svelte'
  import { lletraDe } from '../alefat'
  import { esPregunta, type Pas } from './sessio'

  type Props = {
    titol: string; color: string; enrere: string; passos: Pas[]; unitats: Unitat[]
    progres: Progres; canvia: (p: Progres) => void; ara?: () => number
    /** Subtítol del resum (p. ex. «Presentacions · exercicis»). */ subtitol?: string
  }
  /** Pantalla de sessió (exercicis d'una unitat i repàs): un pas cada cop, retro, «Continua» i resum final. */
  let { titol, color, enrere, passos, unitats, progres, canvia, ara = Date.now, subtitol }: Props = $props()

  type Estat = { cua: Pas[]; i: number; respost: boolean; encerts: number; total: number; reintents: Pas[]; enReintents: boolean; errors: string[]; noves: number }
  const inicial = (cua: Pas[]): Estat => ({ cua, i: 0, respost: false, encerts: 0, total: 0, reintents: [], enReintents: false, errors: [], noves: 0 })
  // svelte-ignore state_referenced_locally
  let e = $state.raw<Estat>(inicial(passos))
  // svelte-ignore state_referenced_locally
  let inici = $state(ara())
  // Abans de la sessió: si avui encara no s'havia fet res, la sessió allarga la ratxa (+1 dia seguit).
  // svelte-ignore state_referenced_locally
  const primeraDelDia = avui(progres, ara()).respostes === 0

  const paraules = $derived(unitats.flatMap((u) => u.vocabulari))
  const colorDe = (id: string) => unitats.find((u) => id.startsWith(`${u.id}-`))?.color ?? color
  const exercicis = $derived(new Map<string, Exercici>(unitats.flatMap((u) => u.exercicis).map((x) => [x.id, x])))
  const mapaParaules = $derived(new Map<string, Paraula>(paraules.map((p) => [p.id, p])))

  const pas = $derived(e.cua[e.i] as Pas | undefined)
  const acabada = $derived(!pas)
  // Els errors que tornen al final són una fase a part: la barra no recula mai.
  const pct = $derived.by(() => {
    const nPrincipal = e.cua.length - (e.enReintents ? e.reintents.length : 0)
    if (e.enReintents) return Math.round(((e.i - nPrincipal) / Math.max(1, e.cua.length - nPrincipal)) * 100)
    return e.cua.length === 0 ? 100 : Math.round(((e.i + (e.respost ? 1 : 0)) / e.cua.length) * 100)
  })
  const par = $derived(pas ? mapaParaules.get(pas.ref) : undefined)
  const ex = $derived(pas ? exercicis.get(pas.ref) : undefined)

  let continuaBtn: HTMLButtonElement | undefined = $state()

  async function onRespon(encert: boolean) {
    if (!pas) return
    if (pref.sons) sonaResposta(encert)
    canvia(respon(progres, pas.ref, encert, ara(), { senseVocals: !pref.vocals, cursiva: pref.lletra === 'cursiva' }))
    const s = e
    e = {
      ...s, respost: true,
      encerts: s.encerts + (!s.enReintents && encert ? 1 : 0),
      total: s.total + (s.enReintents ? 0 : 1),
      reintents: !encert && !s.enReintents ? [...s.reintents, pas] : s.reintents,
      errors: !encert && !s.errors.includes(pas.ref) ? [...s.errors, pas.ref] : s.errors,
    }
    // La resposta desactiva el botó tocat: el focus passa a «Continua», que acaba d'aparèixer.
    await tick()
    continuaBtn?.focus()
  }
  function continua() {
    const s = e
    if (pas?.tipus === 'paraula-nova') canvia(marcaVist(progres, pas.ref, ara()))
    const noves = s.noves + (pas?.tipus === 'paraula-nova' ? 1 : 0)
    const i = s.i + 1
    e = i >= s.cua.length && !s.enReintents && s.reintents.length > 0
      ? { ...s, cua: [...s.cua, ...s.reintents], i, respost: false, enReintents: true, noves }
      : { ...s, i, respost: false, noves }
  }
  // En acabar, la sessió es registra al dia (per a les insígnies «Alef» i «Mazal tov»), un sol cop.
  $effect(() => {
    if (!acabada) return
    untrack(() => { if (e.total > 0 || e.noves > 0) canvia(acabaSessio(progres, ara(), e.encerts, e.total)) })
  })
  // «Repeteix els errors»: una sessió nova només amb els passos fallats.
  function repeteix() {
    const errors = e.errors
    e = inicial(errors.map((ref) => passos.find((p) => p.ref === ref) ?? { tipus: 'traduccio', ref }))
    inici = ara()
  }
  const minuts = $derived(Math.max(1, Math.round((ara() - inici) / 60_000)))
</script>

{#if !pas}
  <section class="resum" aria-labelledby="resum-titol">
    <span class="cercle-ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></span>
    <div class="centre"><h1 id="resum-titol">Sessió acabada</h1><p class="petit">{subtitol ?? titol}</p></div>
    {#if e.total > 0}
      <div class="centre"><span class="xifra-gran">{e.encerts}/{e.total}</span><span class="petit">encerts a la primera</span></div>
    {:else}
      <p class="petit centre">{e.noves > 0 ? 'Paraules noves vistes.' : 'Res per fer ara mateix.'}</p>
    {/if}
    <div class="tres">
      <div><b>{minuts} min</b><span>de sessió</span></div>
      <div><b>{e.noves}</b><span>{e.noves === 1 ? 'paraula nova' : 'paraules noves'}</span></div>
      {#if primeraDelDia}<div><b>+1</b><span>dia seguit</span></div>
      {:else}<div><b>{ratxa(progres, ara())}</b><span>dies seguits</span></div>{/if}
    </div>
    {#if e.errors.length}
      <h2 class="seccio">Per repassar</h2>
      <ul class="grup">
        {#each e.errors as ref (ref)}
          {@const w = mapaParaules.get(ref)}
          {@const l = lletraDe(ref)}
          <li class="f"><span class="f-t">
            {#if w}<span><span class="quadrada" lang="he" dir="rtl">{textParaula(w)}</span> · {w.ca}</span>
            {:else if l}<span><span class="quadrada" lang="he" dir="rtl">{l.g}</span> · {l.nom}</span>
            {:else}<span>Un exercici</span>{/if}
            <span class="f-sec">Tornarà demà</span>
          </span></li>
        {/each}
      </ul>
    {/if}
    <div class="botons">
      <a class="btn pr" href={enrere}>Continua</a>
      {#if e.errors.length}<button type="button" class="btn sec pr" onclick={repeteix}>Repeteix els errors</button>{/if}
    </div>
  </section>
{:else}
  <div class="sessio" style:--color-unitat={color}>
    <Capcalera {color} {enrere} enrereText="Surt" {titol}>
      {#snippet eines()}<OpcionsLectura ambTranslit />{/snippet}
    </Capcalera>
    <div class="progres" role="progressbar" aria-label="Progrés de la sessió" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><b style:width="{pct}%"></b></div>
    {#if e.enReintents}<p class="petit centre">Repàs dels errors</p>{/if}
    {#key e.i}
      {#if pas.tipus === 'paraula-nova'}
        {#if par}<TargetaParaula paraula={par} color={colorDe(par.id)} vocals={pref.vocals} />{/if}
      {:else if pas.tipus === 'lletra'}
        <PreguntaLletra id={pas.ref} {onRespon} />
      {:else if par && esPregunta(pas.tipus)}
        <TriaImatge paraula={par} totes={paraules} color={colorDe(par.id)} tipus={pas.tipus} {onRespon} />
      {:else if !ex}
        <p class="avis">Aquest exercici ja no existeix.</p>
      {:else if ex.tipus === 'forat'}<Forat {ex} {onRespon} />
      {:else if ex.tipus === 'construir'}<Construir {ex} {onRespon} />
      {:else if ex.tipus === 'conjugar'}<Conjugar {ex} {onRespon} />
      {:else if ex.tipus === 'comprensio'}<Comprensio {ex} {onRespon} />
      {:else if ex.tipus === 'autocorreccio'}<Autocorreccio {ex} {onRespon} />
      {/if}
    {/key}
    {#if e.respost || pas.tipus === 'paraula-nova'}
      <div class="peu"><button bind:this={continuaBtn} type="button" class="btn pr continua-btn" onclick={continua}>Continua</button></div>
    {/if}
  </div>
{/if}

<style>
  .sessio { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 60px); }
  .progres { height: 4px; border-radius: 4px; background: var(--gris-clar); overflow: hidden; margin-top: -4px; }
  .progres b { display: block; height: 100%; background: var(--accent); border-radius: 4px; transition: width .6s var(--molla); }
  .centre { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 0; }
  .peu { margin-top: auto; position: sticky; bottom: calc(10px + env(safe-area-inset-bottom)); z-index: 5; }

  /* Resum de la sessió */
  .resum { display: flex; flex-direction: column; gap: 18px; padding-top: 48px; }
  .resum h1 { font-size: var(--t-xl); font-weight: 700; letter-spacing: -.3px; }
  .resum .petit { margin: 0; }
  .cercle-ok { align-self: center; width: 96px; height: 96px; border-radius: 50%; background: var(--be); color: var(--sobre-color); display: grid; place-items: center; animation: pop .6s var(--molla) both; }
  .cercle-ok svg { width: 52px; height: 52px; }
  .cercle-ok path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: traca .45s ease .3s forwards; }
  .xifra-gran { font-size: var(--t-xifra); font-weight: 700; letter-spacing: -1px; font-variant-numeric: tabular-nums; line-height: 1; }
  .tres { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .tres div { background: var(--blanc); border-radius: 14px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .tres b { font-size: var(--t-l); font-variant-numeric: tabular-nums; }
  .tres span { font-size: var(--t-xs); color: var(--gris); text-align: center; }
  .resum .quadrada { font-size: var(--h-s); }
  .resum li + li::before { content: ''; position: absolute; top: 0; left: 14px; right: 0; height: .5px; background: var(--filet); }
  .botons { display: flex; flex-direction: column; gap: 8px; }

  /* La disposició dels exercicis, compartida per tots: tot ha de cabre en una pantalla de mòbil (2026-11-04) */
  .sessio :global(.exercici) { display: flex; flex-direction: column; gap: 14px; }
  .sessio :global(.enunciat) { text-align: center; margin: 4px 0 0; }
  .sessio :global(.exercici > .petit) { margin: 0; text-align: center; }
  /* L'hebreu de l'enunciat, a la mida de les opcions (no més petit que elles) */
  .sessio :global(.enunciat [lang='he'].gran), .sessio :global(.enunciat .gran [lang='he']) { font-size: var(--h-l); line-height: 1.25; }
  .sessio :global(.exercici .petit [lang='he']) { font-size: var(--h-s); color: var(--tinta); }
  /* «Comprova», sempre a la vista, enganxat a baix */
  .sessio :global(.exercici > .btn) { position: sticky; bottom: calc(10px + env(safe-area-inset-bottom)); z-index: 5; }
  .continua-btn, .sessio :global(.exercici > .btn) { box-shadow: 0 6px 16px var(--ombra-flotant); }
</style>
