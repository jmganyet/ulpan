<script lang="ts" generics="T extends string">
  import type { Snippet } from 'svelte'

  // Control segmentat d'iOS: les opcions en una pista grisa i una peça blanca que hi llisca amb molla.
  type Props = { opcions: T[]; valor: T; etiqueta: string; tria: (o: T) => void; /** Contingut de cada botó (per defecte, el valor). */ opcio?: Snippet<[T]> }
  let { opcions, valor, etiqueta, tria, opcio }: Props = $props()
  const i = $derived(Math.max(0, opcions.indexOf(valor)))
</script>

<span class="seg" role="group" aria-label={etiqueta} style:--n={opcions.length}>
  <span class="thumb" aria-hidden="true" style:transform="translateX({i * 100}%)"></span>
  {#each opcions as o (o)}
    <button type="button" aria-pressed={o === valor} onclick={() => tria(o)}>{#if opcio}{@render opcio(o)}{:else}{o}{/if}</button>
  {/each}
</span>

<style>
  .seg { position: relative; display: inline-grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); flex: none; background: var(--seg-fons); border-radius: 9px; padding: 2px; }
  .thumb { position: absolute; top: 2px; bottom: 2px; left: 2px; width: calc((100% - 4px) / var(--n)); background: var(--seg-thumb); border-radius: 7px; box-shadow: 0 3px 8px var(--ombra-suau), 0 3px 1px var(--vora-suau); transition: transform .4s var(--molla); }
  button { position: relative; border: 0; border-radius: 7px; min-height: 32px; padding: 4px 10px; font: inherit; font-size: var(--t-xs); font-weight: 500; background: transparent; color: var(--tinta); cursor: pointer; white-space: nowrap; }
  button[aria-pressed='true'] { font-weight: 600; }
  /* Les mostres de lletra (א) dins dels botons, a la mida d'hebreu dins del text */
  button :global(.quadrada), button :global(.cursiva) { font-size: var(--h-s); }
</style>
