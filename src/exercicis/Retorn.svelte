<script lang="ts">
  import type { Snippet } from 'svelte'
  import Icona from '../peces/Icona.svelte'

  /** Retorn d'un exercici: verd i «Correcte», o vermell i «Incorrecte» amb la resposta bona (`model`) i una nota. */
  let { encert, sub, nota, model }: { encert: boolean; sub?: string; nota?: string; model?: Snippet } = $props()
</script>

<div class="retro" class:bona={encert} class:dolenta={!encert} role="status">
  <span class="retro-cap">
    <Icona nom={encert ? 'check-circle' : 'x-circle'} mida="20px" />
    {encert ? 'Correcte' : 'Incorrecte'}{#if !encert && sub}<span class="retro-sub"> · {sub}</span>{/if}
  </span>
  {#if model}<span class="model">{@render model()}</span>{/if}
  {#if nota}<span class="retro-nota">{nota}</span>{/if}
</div>

<style>
  /* Verd si l'encertes, vermell si no; la frase bona, gran i amb el so */
  .retro { display: flex; flex-direction: column; gap: 2px; border: 2px solid; border-radius: 14px; padding: 8px 12px; margin: 4px 0; font-size: var(--t-s); }
  .bona { background: var(--be-fons); border-color: var(--be); }
  .dolenta { background: var(--error-fons); border-color: var(--mal); }
  .retro-cap { display: flex; align-items: center; gap: 6px; font-size: var(--t-s); font-weight: 600; }
  .bona .retro-cap { color: var(--be-text); }
  .dolenta .retro-cap { color: var(--mal-text); }
  .retro-sub { font-weight: 400; font-size: var(--t-s); color: var(--tinta); }
  .model { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; font-size: var(--h-m); line-height: 1.3; }
  .model :global(.cursiva) { font-size: .8em; }
  .retro-nota { font-size: var(--t-s); color: var(--tinta); }
</style>
