<script lang="ts" generics="T">
  import type { Snippet } from 'svelte'
  import TextMixt from './TextMixt.svelte'

  type Props = {
    opcions: T[]; correcta: number; onRespon: (encert: boolean) => void
    /** Contingut de cada opció (per defecte, el text: hebreu o català). */ opcio?: Snippet<[T]>
    /** Nom accessible de cada opció, si el contingut no en té (p. ex. una imatge). */ etiqueta?: (o: T) => string
    /** Opcions amb imatge. */ imatges?: boolean
  }
  /** Llista d'opcions que respon una sola vegada: la bona fa un pop i s'hi dibuixa la marca, la dolenta tremola,
   *  les altres s'apaguen. En dues columnes, si les opcions són curtes. */
  let { opcions, correcta, onRespon, opcio, etiqueta, imatges = false }: Props = $props()

  let triada = $state<number | null>(null)
  const tria = (i: number) => {
    if (triada !== null) return
    triada = i
    onRespon(i === correcta)
  }
  const estat = (i: number) => (triada === null ? '' : i === correcta ? 'bona' : i === triada ? 'dolenta' : 'apagada')
  const llargues = $derived(!imatges && opcions.some((o) => String(o).length > 22))
</script>

<div class="opcions" class:una={llargues} class:imatges>
  {#each opcions as o, i (i)}
    <button type="button" class="opcio pr {estat(i)}" style:--j={i} disabled={triada !== null && estat(i) !== 'bona' && estat(i) !== 'dolenta'}
      aria-label={etiqueta?.(o)} onclick={() => tria(i)}>
      {#if opcio}{@render opcio(o)}{:else}<TextMixt s={String(o)} />{/if}
      {#if estat(i) === 'bona'}
        <svg class="marca" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>
      {/if}
    </button>
  {/each}
</div>

<style>
  .opcions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .opcions.una { grid-template-columns: 1fr; }
  .opcio { position: relative; min-height: 66px; border: 0; border-radius: 14px; background: var(--blanc); box-shadow: 0 0 0 .5px var(--filet); padding: 8px 12px; font-size: var(--t-m); font-weight: 500; font-family: inherit; color: var(--tinta); cursor: pointer; display: flex; align-items: center; justify-content: center; text-align: center; animation: entra .4s var(--suau) both; animation-delay: calc(var(--j) * 45ms); }
  @media (hover: hover) { .opcio:not(:disabled):not(.bona):not(.dolenta):hover { box-shadow: 0 0 0 2px var(--filet); } }
  /* Opcions d'imatge: rajoles quadrades, la il·lustració al centre i el nom a sota, que surt en respondre. */
  .imatges .opcio { aspect-ratio: 1; border-radius: 20px; flex-direction: column; gap: 6px; padding: 8px; }
  .opcio.bona { background: var(--be-fons); color: var(--be-text); box-shadow: 0 0 0 2px var(--be); animation: pop-bona .5s var(--molla); }
  .opcio.dolenta { background: var(--error-fons); color: var(--mal-text); box-shadow: 0 0 0 2px var(--mal); animation: sacseja .4s ease; }
  .opcio.apagada { opacity: .4; cursor: default; }
  .opcio:disabled { cursor: default; }
  @keyframes pop-bona { 40% { transform: scale(1.05); } }
  @keyframes sacseja { 20% { transform: translateX(-7px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(2px); } }
  .marca { position: absolute; top: 8px; left: 10px; width: 20px; height: 20px; }
  .marca path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: traca .35s ease .12s forwards; }
  /* L'hebreu de les opcions, prou gran per llegir-lo d'una ullada (2026-11-04) */
  .opcio :global([lang='he']) { font-size: var(--h-l); line-height: 1.25; font-weight: 400; }
  .opcio :global(.paraula-heb .cursiva:not(.gran)) { font-size: calc(var(--h-l) * .8); }
</style>
