<script lang="ts">
  import type { Snippet } from 'svelte'
  import Icona from '../peces/Icona.svelte'

  /** Retorn d'un exercici, que puja des de baix: verd i «Correcte», o vermell i «Incorrecte» amb la resposta bona
   *  (`model`) i una nota. */
  let { encert, sub, nota, model }: { encert: boolean; sub?: string; nota?: string; model?: Snippet } = $props()
</script>

<div class="retorn" class:bo={encert} class:mal={!encert} role="status">
  <p class="ret-cap">
    <Icona nom={encert ? 'ui/check' : 'ui/x'} mida="18px" />
    {encert ? 'Correcte' : 'Incorrecte'}{#if !encert && sub}<span class="ret-sub"> · {sub}</span>{/if}
  </p>
  {#if model}<span class="model">{@render model()}</span>{/if}
  {#if nota}<p class="ret-t">{nota}</p>{/if}
</div>

<style>
  .retorn { border-radius: 14px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; animation: puja .35s var(--suau) both; }
  .bo { background: var(--be-fons); color: var(--be-text); }
  .mal { background: var(--error-fons); color: var(--mal-text); }
  .ret-cap { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: var(--t-m); margin: 0; }
  .ret-sub { font-weight: 400; font-size: var(--t-s); color: var(--tinta); }
  .model { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; font-size: var(--h-m); line-height: 1.3; color: var(--tinta); }
  .model :global(.cursiva) { font-size: .8em; }
  .ret-t { font-size: var(--t-s); color: var(--tinta); margin: 0; }
</style>
