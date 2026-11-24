<script lang="ts">
  import type { Unitat } from '../contingut/tipus'
  import BotoSo from '../peces/BotoSo.svelte'
  import Capcalera from '../peces/Capcalera.svelte'
  import Hebreu from '../peces/Hebreu.svelte'
  import Marques from '../peces/Marques.svelte'
  import OpcionsLectura from '../peces/OpcionsLectura.svelte'

  let { unitat: u, n }: { unitat: Unitat; n: string } = $props()
  const k = $derived(Number(n))
  const punt = $derived(Number.isInteger(k) ? u.gramatica[k - 1] : undefined)
  const base = $derived(`#/u/${u.id}`)
</script>

<Capcalera color={u.color} enrere={base} enrereText="Unitat {u.num}" titol="Gramàtica" nota={punt ? `${k}/${u.gramatica.length}` : undefined}>
  {#snippet eines()}{#if punt}<OpcionsLectura />{/if}{/snippet}
</Capcalera>
{#if !punt}
  <p class="avis">Aquest punt de gramàtica no existeix.</p>
{:else}
  <h2 class="titol-gran">{punt.titol}</h2>
  <p class="explica">{punt.explicacio}<Marques extra={punt.extra} /></p>
  {#if punt.exemples.length}
    <ul class="grup taula">
      {#each punt.exemples as l (l.id)}
        <li class="tf">
          {#if !l.perComprovar}<BotoSo audio={l.audio} etiqueta={l.text.u} />{:else}<span></span>{/if}
          <span class="ca">{l.ca ?? ''}<Marques extra={l.extra} perComprovar={l.perComprovar} /></span>
          <span class="heb"><Hebreu valor={l.text} subratllat={l.subratllat} /></span>
        </li>
      {/each}
    </ul>
  {/if}
  <a class="btn sec pr" href="{base}/exercicis">Practica-ho</a>
  <nav class="passos" aria-label="Punts de gramàtica">
    {#if k > 1}<a class="enllac" href="{base}/gramatica/{k - 1}">‹ Anterior</a>{:else}<span></span>{/if}
    <span class="punts" aria-hidden="true">{#each u.gramatica as g, i (g.id)}<i class:act={i === k - 1}></i>{/each}</span>
    {#if k < u.gramatica.length}<a class="enllac" href="{base}/gramatica/{k + 1}">Següent ›</a>{:else}<span></span>{/if}
  </nav>
{/if}

<style>
  .titol-gran { font-size: var(--t-xl); margin-top: 4px; }
  .explica { background: var(--blanc); border-radius: 14px; padding: 14px 16px; font-size: var(--t-m); line-height: 1.45; white-space: pre-line; margin: 0; }
  .explica :global([lang='he']) { font-size: var(--h-s); }
  .tf { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 56px; padding: 6px 12px 6px 12px; position: relative; }
  .tf + .tf::before { content: ''; position: absolute; top: 0; left: 16px; right: 0; height: .5px; background: var(--filet); }
  .ca { font-size: var(--t-m); }
  .heb { justify-self: end; font-size: var(--h-m); text-align: right; }
  .tf :global(.so) { width: 40px; min-width: 40px; height: 40px; font-size: var(--h-s); }
  .passos { display: flex; justify-content: space-between; align-items: center; }
  .punts { display: flex; gap: 6px; }
  .punts i { width: 7px; height: 7px; border-radius: 50%; background: var(--filet); }
  .punts i.act { background: var(--accent); }
</style>
