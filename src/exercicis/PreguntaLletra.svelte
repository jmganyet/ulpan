<script lang="ts">
  import { LLETRES, lletraDe } from '../alefat'
  import EnLletra from '../peces/EnLletra.svelte'
  import { pref } from '../preferencies.svelte'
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
  // Amb el nikud encès, les lletres que canvien de so amb un punt surten amb el punt (bet, kaf, pe amb dagueix; xin amb el punt de la dreta).
  const AMB_PUNT: Record<string, string> = { 'ב': 'בּ', 'כ': 'כּ', 'פ': 'פּ', 'ש': 'שׁ' }
  const glif = $derived(pref.vocals ? (AMB_PUNT[l.g] ?? l.g) : l.g)
</script>

<div class="exercici">
  <p class="enunciat petit">Quina lletra és?</p>
  <span class="lletra-gran"><EnLletra lletra={pref.lletra}>{glif}</EnLletra></span>
  <Opcions opcions={opcions.map((o) => o.nom)} correcta={opcions.indexOf(l)} onRespon={(e) => { triada = e; onRespon(e) }} />
  {#if triada !== null}<Retorn encert={triada} sub="era aquesta:" nota="{l.g} {l.nom}, so {l.so}." />{/if}
</div>

<style>
  .lletra-gran { align-self: center; width: 180px; height: 180px; border-radius: 28px; background: var(--blanc); display: grid; place-items: center; font-size: calc(var(--h-xl) * 2.4); line-height: 1; animation: pop .5s var(--molla) both; }
  .lletra-gran :global(.dues .cursiva) { font-size: .55em; opacity: .7; }
</style>
