<script lang="ts">
  import type { Exercici } from '../contingut/tipus'
  import Hebreu from '../peces/Hebreu.svelte'
  import BotoSo from '../peces/BotoSo.svelte'

  /** Fas l'exercici pel teu compte, veus el model i et puntues tu. */
  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'autocorreccio' }>; onRespon: (encert: boolean) => void } = $props()
  let model = $state(false)
  let fet = $state(false)
  const puntua = (e: boolean) => { if (!fet) { fet = true; onRespon(e) } }
</script>

<div class="exercici">
  <p class="enunciat"><Hebreu valor={ex.enunciat} classe="gran" /></p>
  {#if !model}
    <button type="button" class="btn clar" onclick={() => { model = true }}>Mostra el model</button>
  {:else}
    <p class="model"><span class="petit">Model</span><br /><Hebreu valor={ex.model} classe="gran" /> <BotoSo audio={ex.audio} etiqueta={ex.model.u} autoplay lent /></p>
    <div class="duo">
      <button type="button" class="btn clar" disabled={fet} onclick={() => puntua(true)}>L'he encertat</button>
      <button type="button" class="btn clar" disabled={fet} onclick={() => puntua(false)}>M'he equivocat</button>
    </div>
  {/if}
</div>
