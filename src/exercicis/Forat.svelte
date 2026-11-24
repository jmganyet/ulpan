<script lang="ts">
  import type { Exercici, Hebreu as HebreuT } from '../contingut/tipus'
  import Hebreu from '../peces/Hebreu.svelte'
  import BotoSo from '../peces/BotoSo.svelte'
  import { RETARD_ENCERT } from '../peces/sonsResposta'
  import { pref } from '../preferencies.svelte'
  import { treuVocals } from '../hebreu'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'

  /** Triar la forma: frase amb un forat i opcions. En respondre, el forat s'omple amb la bona (amb un pop). */
  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'forat' }>; onRespon: (encert: boolean) => void } = $props()

  const FORAT = /_{3,}/
  let respost = $state(false)
  let encert = $state(false)
  const tros = (s: string | undefined, k: 0 | 1) => (s === undefined ? undefined : (k === 0 ? s.split(FORAT)[0] : s.split(FORAT).slice(1).join('')))
  const abans = $derived<HebreuT>({ u: tros(ex.frase.u, 0)!, n: tros(ex.frase.n, 0) })
  const despres = $derived<HebreuT>({ u: tros(ex.frase.u, 1)!, n: tros(ex.frase.n, 1), extraVocals: ex.frase.extraVocals })
  const bona = $derived(ex.opcions[ex.correcta])
  const omplerta = $derived<HebreuT>({ ...ex.frase, u: ex.frase.u.replace(FORAT, bona), n: ex.frase.n?.replace(FORAT, bona) })
</script>

<div class="exercici">
  <p class="enunciat petit">Completa la resposta</p>
  <div class="frase" dir="rtl">
    <Hebreu valor={abans} /><span class="forat" class:ple={respost}>{respost ? (pref.vocals ? bona : treuVocals(bona)) : ' '}</span><Hebreu valor={despres} />
  </div>
  {#if ex.audio}<span class="so-centre"><BotoSo audio={ex.audio} etiqueta="la frase" gran /></span>{/if}
  <Opcions opcions={ex.opcions} correcta={ex.correcta} onRespon={(e) => { respost = true; encert = e; onRespon(e) }} />
  <!-- La frase sencera, quan ja s'ha respost (abans regalaria la resposta); si l'encertes, sona sola. -->
  {#if respost}
    <Retorn {encert} sub="la resposta correcta és:" nota={ex.retro || undefined}>
      {#snippet model()}{#if !encert}<Hebreu valor={omplerta} />{/if} <BotoSo audio={ex.audio} etiqueta={ex.frase.u} autoplay={encert} retard={RETARD_ENCERT} lent />{/snippet}
    </Retorn>
  {/if}
</div>

<style>
  .frase { background: var(--blanc); border-radius: 14px; padding: 16px; text-align: center; font-size: var(--h-l); line-height: 1.5; }
  .frase :global([lang='he']) { font-size: var(--h-l); }
  .forat { display: inline-block; min-width: 64px; border-bottom: 2.5px solid var(--filet); margin: 0 4px; font-family: 'FrankRuehl', serif; transition: border-color .3s; }
  .forat.ple { border-color: var(--accent); color: var(--accent); animation: pop .5s var(--molla); }
  .so-centre { align-self: center; }
</style>
