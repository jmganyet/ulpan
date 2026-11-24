<script lang="ts">
  import { tick } from 'svelte'
  import type { Exercici, Paraula, Unitat } from '../contingut/tipus'
  import { marcaVist } from '../progres/magatzem'
  import { respon, type Progres } from '../progres/srs'
  import Capcalera from '../peces/Capcalera.svelte'
  import Barra from '../peces/Barra.svelte'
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
  import { esPregunta, type Pas } from './sessio'

  type Props = {
    titol: string; color: string; enrere: string; passos: Pas[]; unitats: Unitat[]
    progres: Progres; canvia: (p: Progres) => void; ara?: () => number
  }
  /** Pantalla de sessió (exercicis d'una unitat i repàs): un pas cada cop, retro, «Continua» i resum final. */
  let { titol, color, enrere, passos, unitats, progres, canvia, ara = Date.now }: Props = $props()

  type Estat = { cua: Pas[]; i: number; respost: boolean; encerts: number; total: number; reintents: Pas[]; enReintents: boolean }
  // svelte-ignore state_referenced_locally
  let e = $state.raw<Estat>({ cua: passos, i: 0, respost: false, encerts: 0, total: 0, reintents: [], enReintents: false })

  const paraules = $derived(unitats.flatMap((u) => u.vocabulari))
  const colorDe = (id: string) => unitats.find((u) => id.startsWith(`${u.id}-`))?.color ?? color
  const exercicis = $derived(new Map<string, Exercici>(unitats.flatMap((u) => u.exercicis).map((x) => [x.id, x])))
  const mapaParaules = $derived(new Map<string, Paraula>(paraules.map((p) => [p.id, p])))

  const pas = $derived(e.cua[e.i] as Pas | undefined)
  // Els errors que tornen al final són una fase a part: la barra no recula mai.
  const pct = $derived.by(() => {
    const nPrincipal = passos.length
    if (e.enReintents) return Math.round(((e.i - nPrincipal) / Math.max(1, e.cua.length - nPrincipal)) * 100)
    return e.cua.length === 0 ? 100 : Math.round((e.i / e.cua.length) * 100)
  })
  const par = $derived(pas ? mapaParaules.get(pas.ref) : undefined)
  const ex = $derived(pas ? exercicis.get(pas.ref) : undefined)

  let continuaBtn: HTMLButtonElement | undefined = $state()

  async function onRespon(encert: boolean) {
    if (!pas) return
    if (pref.sons) sonaResposta(encert)
    canvia(respon(progres, pas.ref, encert, ara()))
    const s = e
    e = {
      ...s, respost: true,
      encerts: s.encerts + (!s.enReintents && encert ? 1 : 0),
      total: s.total + (s.enReintents ? 0 : 1),
      reintents: !encert && !s.enReintents ? [...s.reintents, pas] : s.reintents,
    }
    // La resposta desactiva el botó tocat: el focus passa a «Continua», que acaba d'aparèixer.
    await tick()
    continuaBtn?.focus()
  }
  function continua() {
    if (pas?.tipus === 'paraula-nova') canvia(marcaVist(progres, pas.ref, ara()))
    const s = e
    const i = s.i + 1
    e = i >= s.cua.length && !s.enReintents && s.reintents.length > 0
      ? { ...s, cua: [...s.cua, ...s.reintents], i, respost: false, enReintents: true }
      : { ...s, i, respost: false }
  }
</script>

<div class="sessio">
  <Capcalera {color} {enrere} enrereText="Surt" {titol} />
  {#if !pas}
    <section class="resum">
      <h2>Sessió acabada</h2>
      <p class="resum-x">{e.encerts} / {e.total}</p>
      <p class="petit">{e.total === 0 ? 'Res per fer ara mateix.' : 'encerts a la primera'}</p>
      <a class="btn" href={enrere}>Torna</a>
    </section>
  {:else}
    <!-- Progrés i opcions de lectura en una sola fila, per deixar lloc a l'exercici -->
    <div class="fila-sessio">
      <Barra rol="progressbar" valor={pct} {color} etiqueta="Progrés de la sessió" gruix={8} />
      <OpcionsLectura ambTranslit />
    </div>
    {#if e.enReintents}<p class="petit">Repàs dels errors</p>{/if}
    {#key e.i}
      {#if pas.tipus === 'paraula-nova'}
        {#if par}<TargetaParaula paraula={par} color={colorDe(par.id)} vocals={pref.vocals} />{/if}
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
      <button bind:this={continuaBtn} type="button" class="btn continua-btn" onclick={continua}>Continua</button>
    {/if}
  {/if}
</div>

<style>
  .sessio { padding-top: 8px; }
  .fila-sessio { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
  .resum { text-align: center; padding: 24px 0; }
  .resum-x { font-size: var(--t-xl); font-weight: 600; margin: 4px 0; }

  /* La disposició dels exercicis, compartida per tots: tot ha de cabre en una pantalla de mòbil (2026-11-04) */
  .sessio :global(.exercici) { display: flex; flex-direction: column; gap: 6px; }
  .sessio :global(.enunciat) { text-align: center; margin: 4px 0; }
  .sessio :global(.exercici > .petit) { margin: 0; }
  /* L'enunciat en hebreu, a la mida de les opcions (no més petit que elles) */
  .sessio :global(.enunciat [lang='he'].gran), .sessio :global(.enunciat .gran [lang='he']) { font-size: var(--h-l); line-height: 1.25; }
  .sessio :global(.exercici .petit [lang='he']) { font-size: var(--h-s); color: var(--tinta); }
  /* «Continua» i «Comprova», sempre a la vista, enganxats a baix */
  .continua-btn, .sessio :global(.exercici > .btn) { position: sticky; bottom: calc(10px + env(safe-area-inset-bottom)); z-index: 5; box-shadow: 0 6px 16px var(--ombra-flotant); }
</style>
