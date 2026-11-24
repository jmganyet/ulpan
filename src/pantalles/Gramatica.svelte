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

{#if !punt}
  <div class="aviat">
    <a class="enrere" href={base}>‹ {u.titol}</a>
    <p class="avis">Aquest punt de gramàtica no existeix.</p>
  </div>
{:else}
  <div class="gramatica">
    <Capcalera color={u.color} enrere={base} enrereText={u.titol} titol={punt.titol} nota="{k}/{u.gramatica.length}">
      {#snippet eines()}<OpcionsLectura petit />{/snippet}
    </Capcalera>
    <p class="explicacio">{punt.explicacio}<Marques extra={punt.extra} /></p>
    <ul class="exemples">
      {#each punt.exemples as l (l.id)}
        <li>
          <span class="heb"><Hebreu valor={l.text} classe="gran" subratllat={l.subratllat} /></span>
          {#if l.extra || l.perComprovar}<span class="marques"><Marques extra={l.extra} perComprovar={l.perComprovar} /></span>{/if}
          {#if l.ca}<span class="ca">{l.ca}</span>{/if}
          {#if !l.perComprovar}<span class="so"><BotoSo audio={l.audio} etiqueta={l.text.u} /></span>{/if}
        </li>
      {/each}
    </ul>
    <a class="btn" href="{base}/exercicis">Practica-ho</a>
    <nav class="duo">
      {#if k > 1}<a class="btn clar" href="{base}/gramatica/{k - 1}">‹ Anterior</a>{:else}<span></span>{/if}
      {#if k < u.gramatica.length}<a class="btn clar" href="{base}/gramatica/{k + 1}">Següent ›</a>{:else}<span></span>{/if}
    </nav>
  </div>
{/if}

<style>
  .aviat { padding-top: 8px; }
  .explicacio { background: var(--blanc); border-radius: 16px; padding: 12px 14px; white-space: pre-line; }
  .exemples { list-style: none; padding: 0; margin: 0 0 8px; display: flex; flex-direction: column; gap: 8px; }
  /* Cada exemple: hebreu i traducció a l'esquerra, el so al costat (sense files buides) */
  li { background: var(--blanc); border-radius: 16px; display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'heb so' 'ca so'; align-items: center; gap: 2px 10px; padding: 8px 10px 8px 14px; }
  .heb { grid-area: heb; justify-self: end; }
  .marques { grid-column: 1; grid-row: 3; justify-self: start; margin: 2px 0 0; }
  .ca { grid-area: ca; margin: 0; font-size: var(--t-s); }
  .so { grid-area: so; }
</style>
