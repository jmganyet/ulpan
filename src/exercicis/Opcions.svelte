<script lang="ts" generics="T">
  import type { Snippet } from 'svelte'
  import TextMixt from './TextMixt.svelte'

  type Props = {
    opcions: T[]; correcta: number; onRespon: (encert: boolean) => void
    /** Contingut de cada opció (per defecte, el text: hebreu o català). */ opcio?: Snippet<[T]>
    /** Nom accessible de cada opció, si el contingut no en té (p. ex. una imatge). */ etiqueta?: (o: T) => string
    /** Opcions amb imatge: en dues columnes. */ imatges?: boolean
  }
  /** Llista d'opcions que respon una sola vegada i en marca la bona i la dolenta. */
  let { opcions, correcta, onRespon, opcio, etiqueta, imatges = false }: Props = $props()

  let triada = $state<number | null>(null)
  const tria = (i: number) => {
    if (triada !== null) return
    triada = i
    onRespon(i === correcta)
  }
  const estat = (i: number) => (triada === null ? '' : i === correcta ? 'bona' : i === triada ? 'dolenta' : '')
</script>

<div class="opcions" class:imatges>
  {#each opcions as o, i (i)}
    <button type="button" class="opcio {estat(i)}" disabled={triada !== null && estat(i) === ''}
      aria-label={etiqueta?.(o)} onclick={() => tria(i)}>
      {#if opcio}{@render opcio(o)}{:else}<TextMixt s={String(o)} />{/if}
    </button>
  {/each}
</div>

<style>
  .opcions { display: grid; grid-template-columns: 1fr; gap: 6px; }
  .opcions.imatges { grid-template-columns: 1fr 1fr; }
  .opcio { border: 2px solid var(--filet); background: var(--blanc); border-radius: 14px; padding: 8px 12px; font-size: var(--t-m); font-family: inherit; cursor: pointer; color: var(--tinta); min-height: 48px; }
  @media (hover: hover) { .opcio:not(:disabled):not(.bona):not(.dolenta):hover { border-color: var(--gris); background: var(--fons); } }
  .opcio.bona { border-color: var(--be); background: var(--be-fons); }
  .opcio.dolenta { border-color: var(--mal); background: var(--error-fons); }
  .opcio:disabled:not(.bona):not(.dolenta) { opacity: .5; }
  /* L'hebreu de les opcions, prou gran per llegir-lo d'una ullada (2026-11-04) */
  .opcio :global([lang='he']) { font-size: var(--h-l); line-height: 1.25; }
  .opcio :global(.paraula-heb .cursiva:not(.gran)) { font-size: calc(var(--h-l) * .8); }
</style>
