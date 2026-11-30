<script lang="ts">
  import type { Exercici } from '../contingut/tipus'
  import { frasesAcceptades, iguals } from '../hebreu'
  import BotoSo from '../peces/BotoSo.svelte'
  import { RETARD_ENCERT } from '../peces/sonsResposta'
  import { BASE } from '../contingut/index'
  import { reprodueix } from '../peces/so'
  import Retorn from './Retorn.svelte'
  import TextMixt from './TextMixt.svelte'

  /** Construir frases: fitxes de dreta a esquerra; una sobra. */
  let { ex, onRespon }: { ex: Extract<Exercici, { tipus: 'construir' }>; onRespon: (encert: boolean) => void } = $props()

  let col = $state<number[]>([])
  let resultat = $state<boolean | null>(null)
  const frase = (idx: number[]) => idx.map((i) => ex.fitxes[i]).join(' ')
  const bloquejat = $derived(resultat !== null)
  // En posar una fitxa a la frase, la diu (si en té el so).
  let veu: HTMLAudioElement | undefined
  const diu = (i: number) => {
    const a = ex.fitxesAudio?.[i]
    if (!a || typeof Audio === 'undefined') return
    veu ??= new Audio()
    reprodueix(veu, `${BASE}audio/${a.normal}`).catch(() => { /* sense so, no passa res */ })
  }
  const posa = (i: number) => { if (!bloquejat) { col = [...col, i]; diu(i) } }
  const treu = (i: number) => { if (!bloquejat) col = col.filter((x) => x !== i) }
  const comprova = () => {
    // Es compara l'ordre dels mots, no la puntuació (el punt va enganxat a una fitxa)
    const sensePunt = (t: string) => t.replace(/[.,?!]/g, '')
    const ok = frasesAcceptades(frase(ex.ordre)).some((f) => iguals(sensePunt(frase(col)), sensePunt(f)))
    resultat = ok
    onRespon(ok)
  }
</script>

<div class="exercici">
  <p class="enunciat">{ex.ca}</p>
  <div class="linia-construir" class:bona={resultat === true} class:dolenta={resultat === false} data-testid="linia" dir="rtl">
    {#each col as i (i)}
      <button type="button" class="fitxa col" onclick={() => treu(i)}><TextMixt s={ex.fitxes[i]} /></button>
    {/each}
  </div>
  <div class="fitxes" dir="rtl">
    {#each ex.fitxes as f, i (i)}
      {#if !col.includes(i)}<button type="button" class="fitxa" onclick={() => posa(i)}><TextMixt s={f} /></button>{/if}
    {/each}
  </div>
  {#if !bloquejat}<button type="button" class="btn" disabled={col.length === 0} onclick={comprova}>Comprova</button>{/if}
  {#if resultat !== null}
    <Retorn encert={resultat} sub="la frase correcta és:">
      {#snippet model()}<TextMixt s={frase(ex.ordre)} /> <BotoSo audio={ex.audio} etiqueta={frase(ex.ordre)} autoplay={resultat === true} retard={RETARD_ENCERT} lent />{/snippet}
    </Retorn>
  {/if}
</div>

<style>
  .linia-construir { min-height: 56px; border-bottom: 2px solid var(--filet); display: flex; flex-wrap: wrap; gap: 6px; padding: 6px 0; }
  .linia-construir.bona { border-bottom-color: var(--be); }
  .linia-construir.dolenta { border-bottom-color: var(--mal); }
  .fitxes { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 0; }
  .fitxa { border: 0; background: var(--blanc); border-radius: 12px; padding: 8px 14px; font-size: var(--h-m); cursor: pointer; box-shadow: 0 1px 0 var(--filet); color: var(--tinta); font-family: inherit; }
  .fitxa.col { background: var(--gris-clar); }
  @media (hover: hover) { .fitxa:hover { box-shadow: 0 0 0 2px var(--filet); } .fitxa.col:hover { background: var(--filet); } }
</style>
