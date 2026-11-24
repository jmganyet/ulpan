<script lang="ts">
  import type { Exercici } from '../contingut/tipus'
  import BotoSo from '../peces/BotoSo.svelte'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'
  import TextMixt from './TextMixt.svelte'

  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'comprensio' }>; onRespon: (encert: boolean) => void } = $props()
  let encert = $state<boolean | null>(null)
  // Una rèplica per fila: el text es parteix pels guions de diàleg (—).
  const repliques = $derived(ex.text.split(/\s*—\s*/).filter(Boolean))
  const ambGuio = $derived(ex.text.trim().startsWith('—'))
</script>

<div class="exercici">
  <blockquote class="text-comprensio">
    {#each repliques as r, i (i)}<p class="replica">{i > 0 || ambGuio ? '— ' : ''}<TextMixt s={r} /></p>{/each}
    <p class="so-comprensio"><BotoSo audio={ex.audio} etiqueta={ex.text} lent /></p>
  </blockquote>
  <p class="enunciat"><TextMixt s={ex.pregunta} /></p>
  <Opcions opcions={ex.opcions} correcta={ex.correcta} onRespon={(e) => { encert = e; onRespon(e) }} />
  {#if encert !== null}<Retorn {encert} sub="la correcta és la verda" />{/if}
</div>

<style>
  .text-comprensio { background: var(--blanc); border-radius: 14px; padding: 10px 14px; margin: 0; }
  .replica { margin: 0 0 6px; direction: rtl; text-align: right; font-size: var(--h-m); line-height: 1.4; }
  .text-comprensio :global([lang='he']) { font-size: var(--h-m); line-height: 1.4; }
  .so-comprensio { margin: 4px 0 0; }
</style>
