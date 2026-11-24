<script lang="ts">
  import type { Exercici } from '../contingut/tipus'
  import Hebreu from '../peces/Hebreu.svelte'
  import BotoSo from '../peces/BotoSo.svelte'
  import { RETARD_ENCERT } from '../peces/sonsResposta'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'

  /** Triar la forma: frase amb un forat i opcions. */
  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'forat' }>; onRespon: (encert: boolean) => void } = $props()

  const FORAT = /_{3,}/
  let respost = $state(false)
  let encert = $state(false)
  const omple = (s: string | undefined) => (s === undefined ? undefined : s.replace(FORAT, respost ? ex.opcions[ex.correcta] : '＿＿＿'))
  const frase = $derived({ ...ex.frase, u: omple(ex.frase.u)!, n: omple(ex.frase.n) })
</script>

<div class="exercici">
  <p class="enunciat"><Hebreu valor={frase} classe="gran" /></p>
  <Opcions opcions={ex.opcions} correcta={ex.correcta} onRespon={(e) => { respost = true; encert = e; onRespon(e) }} />
  <!-- La frase sencera, quan ja s'ha respost (abans regalaria la resposta); si l'encertes, sona sola. -->
  {#if respost}
    <Retorn {encert} sub="la resposta correcta és:" nota={ex.retro || undefined}>
      {#snippet model()}<Hebreu valor={frase} /> <BotoSo audio={ex.audio} etiqueta={ex.frase.u} autoplay={encert} retard={RETARD_ENCERT} lent />{/snippet}
    </Retorn>
  {/if}
</div>
