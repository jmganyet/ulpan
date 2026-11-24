<script lang="ts">
  import { idConegut, type EntradaIndex } from '../contingut/index'
  import type { Progres } from '../progres/srs'
  import { activitat, dominiUnitat, encertsSetmana, objectiuAvui, paraulesApreses, previsio, ratxa } from '../progres/diari'
  import { estatInsignies, propera, textProgres, type Context } from '../progres/insignies'
  import { pref } from '../preferencies.svelte'
  import Compta from '../peces/Compta.svelte'
  import GranCap from '../peces/GranCap.svelte'
  import Icona from '../peces/Icona.svelte'
  import Medalla from '../peces/Medalla.svelte'

  let { index, progres, context, ara = Date.now() }: { index: EntradaIndex[]; progres: Progres; context: Context; ara?: number } = $props()

  const obj = $derived(objectiuAvui(progres, ara, pref.objectiu))
  const dies = $derived(ratxa(progres, ara))
  const encerts = $derived(encertsSetmana(progres, ara))
  const apreses = $derived(paraulesApreses(progres))
  // L'anell de l'objectiu: r = 44, circumferència 2πr
  const C = 2 * Math.PI * 44
  const offset = $derived(C * (1 - Math.min(1, obj.fet / Math.max(1, obj.objectiu))))

  const insignies = $derived(estatInsignies(progres, ara, context))
  const guanyades = $derived(insignies.filter((e) => e.guanyada).sort((a, b) => b.guanyada! - a.guanyada!))
  const seguent = $derived(propera(insignies))

  // Repassos dels propers set dies; avui inclou els endarrerits.
  const DIES = ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds']
  const prev = $derived(previsio(progres, ara, 7, (id) => idConegut(id, index)))
  const maxPrev = $derived(Math.max(1, ...prev))
  const nomDia = (i: number) => (i === 0 ? 'avui' : DIES[new Date(ara + i * 86_400_000).getDay()])
  let diaSel = $state(0)

  const NIVELLS: [keyof ReturnType<typeof dominiUnitat>, string, string][] = [
    ['dominada', 'Dominades', 'var(--accent)'], ['consolidant', 'Consolidant', 'var(--cel)'], ['aprenent', 'Aprenent', 'var(--taronja)'],
  ]
  const calor = $derived(activitat(progres, ara))
</script>

<GranCap titol="Progrés" />

<section class="bloc">
  <div class="anell-fila">
    <svg class="anell" viewBox="0 0 104 104" role="img" aria-label="Objectiu d'avui: {obj.fet} de {obj.objectiu} respostes">
      <circle class="pista-anell" cx="52" cy="52" r="44" fill="none" stroke-width="12"></circle>
      <circle class="arc" cx="52" cy="52" r="44" fill="none" stroke-width="12" stroke-linecap="round"
        style:stroke-dasharray={C} style:stroke-dashoffset={offset} style:--c={C}></circle>
      <text x="52" y="55" text-anchor="middle">{obj.fet}</text><text class="peti" x="52" y="71" text-anchor="middle">de {obj.objectiu}</text>
    </svg>
    <div class="xifres">
      <div class="xf"><b><Compta valor={dies} /> {dies === 1 ? 'dia' : 'dies'}</b><span>seguits estudiant</span></div>
      <div class="xf"><b>{encerts === null ? '—' : `${encerts} %`}</b><span>d'encerts aquesta setmana</span></div>
      <div class="xf"><b><Compta valor={apreses} /></b><span>paraules apreses</span></div>
    </div>
  </div>
</section>

<a href="#/progres/insignies" class="bloc ins-card fila">
  <span class="t-cap"><span class="t-tit">Insígnies</span><span class="t-sub">{guanyades.length} de {insignies.length} <Icona nom="ui/caret-right" mida="12px" /></span></span>
  {#if guanyades.length}
    <span class="mms">{#each guanyades.slice(0, 5) as g, i (g.insignia.id)}<Medalla insignia={g.insignia} mida="mini" {i} />{/each}</span>
  {/if}
  {#if seguent}<span class="t-sub">Pròxima: {seguent.insignia.nom} · {textProgres(seguent.v, seguent.max, seguent.insignia.unitat)}</span>{/if}
</a>

<section class="bloc">
  <div class="t-cap"><h2 class="t-tit">Repassos que vénen</h2><span class="t-sub" aria-live="polite">{prev[diaSel]} paraules {diaSel === 0 ? 'avui' : `el ${nomDia(diaSel)}`}</span></div>
  <div class="barres">
    {#each prev as v, i (i)}
      <button type="button" class="col" class:avui={i === 0} class:sel={i === diaSel} aria-pressed={i === diaSel} aria-label="{nomDia(i)}: {v} paraules" onclick={() => { diaSel = i }}>
        {#if i === diaSel}<span class="col-v">{v}</span>{/if}
        <span class="col-b" style:height="{Math.max(4, Math.round((v / maxPrev) * 100))}%" style:animation-delay="{150 + i * 60}ms"></span>
        <span class="col-d">{nomDia(i)}</span>
      </button>
    {/each}
  </div>
</section>

<section class="bloc">
  <div class="t-cap"><h2 class="t-tit">Domini per unitat</h2></div>
  <div class="dom">
    {#each index as u, i (u.id)}
      {@const d = dominiUnitat(progres, u.id, u.paraules)}
      <div class="dom-f">
        <span class="num petita" style:--u={u.color}>{u.num}</span>
        <span class="dom-b" role="img" style:animation-delay="{200 + i * 90}ms"
          aria-label="Unitat {u.num}: {d.dominada} dominades, {d.consolidant} consolidant, {d.aprenent} aprenent, de {u.paraules}">
          {#each NIVELLS as [k, , col] (k)}<i style:width="{u.paraules ? (d[k] / u.paraules) * 100 : 0}%" style:background={col}></i>{/each}
        </span>
        <span class="dom-n">{u.paraules}</span>
      </div>
    {/each}
  </div>
  <div class="llegenda">
    {#each NIVELLS as [k, nom, col] (k)}<span><i style:background={col}></i>{nom}</span>{/each}
    <span><i style:background="var(--gris-clar)"></i>Noves</span>
  </div>
</section>

<section class="bloc">
  <div class="t-cap"><h2 class="t-tit">Activitat</h2><span class="t-sub">12 setmanes</span></div>
  <div class="calor" role="img" aria-label="Dies d'estudi de les últimes 12 setmanes">
    {#each calor as n, k (k)}<span class="cel" style:background={n < 0 ? 'transparent' : `var(--calor-${n})`} style:animation-delay="{300 + Math.floor(k / 7) * 35}ms"></span>{/each}
  </div>
</section>

<style>
  .t-cap { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .t-tit { font-size: var(--t-m); font-weight: 600; margin: 0; }
  .t-sub { font-size: var(--t-xs); color: var(--gris); display: inline-flex; align-items: center; gap: 2px; }
  .anell-fila { display: flex; align-items: center; gap: 16px; }
  .anell { width: 104px; height: 104px; flex: none; }
  .pista-anell { stroke: var(--gris-clar); }
  .arc { stroke: var(--accent); transform: rotate(-90deg); transform-origin: center; transform-box: fill-box; animation: anell 1.3s var(--suau) .2s both; }
  @keyframes anell { from { stroke-dashoffset: var(--c); } }
  .anell text { font-size: var(--t-l); font-weight: 700; fill: var(--tinta); }
  .anell .peti { font-size: var(--t-xs); font-weight: 500; fill: var(--gris); }
  .xifres { display: grid; gap: 8px; flex: 1; }
  .xf { display: flex; flex-direction: column; }
  .xf b { font-size: var(--t-l); font-weight: 700; font-variant-numeric: tabular-nums; }
  .xf span { font-size: var(--t-xs); color: var(--gris); }
  .ins-card { text-decoration: none; color: inherit; }
  .mms { display: flex; gap: 10px; }
  .barres { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; height: 120px; align-items: end; }
  .col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; height: 100%; border: 0; background: none; padding: 0; cursor: pointer; border-radius: 8px; }
  .col-b { width: 100%; border-radius: 6px; background: var(--accent-clar); transform-origin: bottom; animation: creix .7s var(--molla) both; transition: background-color .25s; }
  @keyframes creix { from { transform: scaleY(0); } }
  .col.avui .col-b { background: var(--accent); }
  .col.sel .col-b { background: var(--accent-fosc); }
  .col-v { font-size: var(--t-xs); font-weight: 600; font-variant-numeric: tabular-nums; animation: pop .35s var(--molla); }
  .col-d { font-size: var(--t-xs); color: var(--gris); }
  .dom { display: flex; flex-direction: column; gap: 10px; }
  .dom-f { display: grid; grid-template-columns: 24px minmax(0, 1fr) 36px; align-items: center; gap: 8px; }
  .num.petita { width: 24px; height: 24px; font-size: var(--t-xs); border-radius: 6px; }
  .dom-b { display: flex; height: 10px; border-radius: 5px; overflow: hidden; background: var(--gris-clar); transform-origin: left; animation: omple .9s var(--suau) both; }
  .dom-b i { display: block; height: 100%; }
  .dom-n { font-size: var(--t-xs); color: var(--gris); text-align: right; font-variant-numeric: tabular-nums; }
  .llegenda { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--t-xs); color: var(--gris); }
  .llegenda span { display: flex; align-items: center; gap: 5px; }
  .llegenda i { width: 9px; height: 9px; border-radius: 3px; display: block; }
  .calor { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; gap: 3px; }
  .cel { aspect-ratio: 1; border-radius: 3px; animation: entra-c .4s var(--suau) both; }
  @keyframes entra-c { from { opacity: 0; transform: scale(.4); } }
  @media (min-width: 768px) { .calor { max-width: 420px; } }
</style>
