<script lang="ts">
  import { LLETRES, lletraDe } from '../alefat'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'
  import { barreja, type Rng } from './sessio'

  /** «Quina lletra és?»: la lletra gran i quatre noms per triar. */
  let { id, onRespon, rng = Math.random }: { id: string; onRespon: (encert: boolean) => void; rng?: Rng } = $props()
  // svelte-ignore state_referenced_locally
  const l = lletraDe(id)!
  // svelte-ignore state_referenced_locally
  const opcions = barreja([l, ...barreja(LLETRES.filter((x) => x !== l), rng).slice(0, 3)], rng)
  let triada = $state<boolean | null>(null)
</script>

<div class="exercici">
  <p class="enunciat petit">Quina lletra és?</p>
  <span class="lletra-gran quadrada" lang="he" dir="rtl">{l.g}</span>
  <Opcions opcions={opcions.map((o) => o.nom)} correcta={opcions.indexOf(l)} onRespon={(e) => { triada = e; onRespon(e) }} />
  {#if triada !== null}<Retorn encert={triada} sub="era aquesta:" nota="{l.g} {l.nom}, so {l.so}." />{/if}
</div>

<style>
  .lletra-gran { align-self: center; width: 180px; height: 180px; border-radius: 28px; background: var(--blanc); display: grid; place-items: center; font-size: calc(var(--h-xl) * 2.4); line-height: 1; animation: pop .5s var(--molla) both; }
</style>
