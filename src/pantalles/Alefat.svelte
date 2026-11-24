<script lang="ts">
  import { dominiLletra, FINALS, LLETRES, type Lletra } from '../alefat'
  import { progresBuit, type Progres } from '../progres/srs'
  import GranCap from '../peces/GranCap.svelte'

  let { progres = progresBuit() }: { progres?: Progres } = $props()
  const COLOR = { reconeixes: 'var(--be)', dubtes: 'var(--taronja)', practicar: 'var(--filet)' }
  const NOM = { reconeixes: 'La reconeixes', dubtes: 'Encara dubtes', practicar: 'Per practicar' }
</script>

{#snippet lletra(l: Lletra, ambDomini: boolean)}
  {@const d = dominiLletra(progres, l)}
  <li class="ll" aria-label="{l.nom}{ambDomini ? `: ${NOM[d].toLowerCase()}` : ''}">
    {#if ambDomini}<span class="dom" style:background={COLOR[d]}></span>{/if}
    <span class="q" lang="he" aria-hidden="true">{l.g}</span><span class="c" lang="he" aria-hidden="true">{l.g}</span>
    <span class="nm" aria-hidden="true">{l.nom}</span>
  </li>
{/snippet}

<GranCap sobre="Aprèn" titol="Alefat" />
<a class="btn pr" href="#/alefat/practica">Practica les lletres</a>
<ul class="lletres" aria-label="Les 22 lletres">{#each LLETRES as l (l.nom)}{@render lletra(l, true)}{/each}</ul>
<div class="llegenda">
  {#each ['reconeixes', 'dubtes', 'practicar'] as const as k (k)}<span><i style:background={COLOR[k]}></i>{NOM[k]}</span>{/each}
</div>
<h2 class="seccio">Formes finals</h2>
<ul class="lletres" aria-label="Formes finals">{#each FINALS as l (l.nom)}{@render lletra(l, false)}{/each}</ul>

<style>
  .lletres { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 8px; }
  .ll { background: var(--blanc); border-radius: 12px; padding: 8px 4px 6px; display: flex; flex-direction: column; align-items: center; position: relative; animation: entra .4s var(--suau) both; }
  .q { font-family: 'FrankRuehl', serif; font-size: var(--h-l); line-height: 1.15; }
  .c { font-family: 'Gveret', cursive; font-size: var(--h-s); color: var(--gris); line-height: 1; }
  .nm { font-size: var(--t-xs); color: var(--gris); margin-top: 2px; }
  .dom { position: absolute; top: 7px; right: 7px; width: 7px; height: 7px; border-radius: 50%; }
  .llegenda { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--t-xs); color: var(--gris); }
  .llegenda span { display: flex; align-items: center; gap: 5px; }
  .llegenda i { width: 9px; height: 9px; border-radius: 3px; display: block; }
</style>
