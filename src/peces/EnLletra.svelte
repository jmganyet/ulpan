<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { Lletra } from '../preferencies'

  /** Text hebreu en la lletra triada; amb «totes dues», la quadrada i, a sota, la cursiva. */
  let { lletra, classe = '', children }: { lletra: Lletra; classe?: string; children: Snippet } = $props()
</script>

{#if lletra === 'dues'}
  <span dir="rtl" lang="he" class="dues {classe}"><span class="quadrada">{@render children()}</span><span class="cursiva" aria-hidden="true">{@render children()}</span></span>
{:else}
  <span dir="rtl" lang="he" class="{lletra} {classe}">{@render children()}</span>
{/if}

<style>
  /* Lletra «totes dues»: la quadrada i, a sota, la cursiva */
  .dues { display: inline-flex; flex-direction: column; }
  .dues .cursiva { font-size: .78em; opacity: .75; }
</style>
