<script lang="ts" generics="T extends string">
  import type { Snippet } from 'svelte'

  // Control segmentat (adaptat del panell de CAIO): un grup de botons, un de premut.
  type Props = { opcions: T[]; valor: T; etiqueta: string; tria: (o: T) => void; /** Contingut de cada botó (per defecte, el valor). */ opcio?: Snippet<[T]> }
  let { opcions, valor, etiqueta, tria, opcio }: Props = $props()
</script>

<span class="seg" role="group" aria-label={etiqueta}>
  {#each opcions as o (o)}
    <button type="button" aria-pressed={o === valor} onclick={() => tria(o)}>{#if opcio}{@render opcio(o)}{:else}{o}{/if}</button>
  {/each}
</span>

<style>
  .seg { display: inline-flex; flex: none; background: var(--gris-clar); border-radius: 10px; padding: 3px; gap: 2px; }
  button { border: 0; border-radius: 8px; padding: 7px 9px; font: inherit; font-size: var(--t-s); background: transparent; color: var(--tinta); cursor: pointer; }
  @media (hover: hover) { button[aria-pressed='false']:hover { background: var(--filet); } }
  button[aria-pressed='true'] { background: var(--blanc); box-shadow: 0 1px 2px var(--ombra-suau); }
  @media (prefers-reduced-motion: no-preference) { button { transition: background-color .15s, box-shadow .15s; } }
  /* Les mostres de lletra (א) dins dels botons, a la mida d'hebreu dins del text */
  button :global(.quadrada), button :global(.cursiva) { font-size: var(--h-s); }
</style>
