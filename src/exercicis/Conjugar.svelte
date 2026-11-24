<script lang="ts">
  import type { Exercici } from '../contingut/tipus'
  import Hebreu from '../peces/Hebreu.svelte'
  import BotoSo from '../peces/BotoSo.svelte'
  import AmbHebreu from './AmbHebreu.svelte'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'

  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'conjugar' }>; onRespon: (encert: boolean) => void } = $props()
  let encert = $state<boolean | null>(null)
</script>

<div class="exercici">
  <p class="enunciat"><Hebreu valor={ex.base} classe="gran" /> <BotoSo audio={ex.audio} etiqueta={ex.base.u} /></p>
  <p class="petit">Tria la forma: <AmbHebreu s={ex.demana} /></p>
  <Opcions opcions={ex.opcions} correcta={ex.correcta} onRespon={(e) => { encert = e; onRespon(e) }} />
  {#if encert !== null}<Retorn {encert} sub="la correcta és la verda" />{/if}
</div>
