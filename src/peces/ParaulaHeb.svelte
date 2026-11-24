<script lang="ts">
  import type { Paraula } from '../contingut/tipus'
  import { textParaula } from '../contingut/formes'
  import { treuVocals } from '../hebreu'
  import { pref } from '../preferencies.svelte'

  type Props = {
    paraula: Paraula
    /** Força el niqqud (vocabulari) o el treu; si no es diu, segueix la preferència. */ vocals?: boolean
    /** Mostra la transcripció si la preferència és activa (no a les opcions d'un exercici, que la regalarien). */ ambTranslit?: boolean
    /** Mida de les llistes (vocabulari en files): l'hebreu una mica més petit. */ compacta?: boolean
  }
  /** Una paraula en la lletra triada al full d'opcions (quadrada, cursiva o totes dues) i, si cal, amb la transcripció. */
  let { paraula: p, vocals, ambTranslit = true, compacta = false }: Props = $props()
  const text = $derived((vocals ?? pref.vocals) ? textParaula(p) : treuVocals(textParaula(p)))
</script>

<span class="paraula-heb" class:compacta>
  {#if pref.lletra !== 'cursiva'}<span dir="rtl" lang="he" class="quadrada gran">{text}</span>{/if}
  {#if pref.lletra !== 'quadrada'}<span dir="rtl" lang="he" class="cursiva" class:gran={pref.lletra === 'cursiva'}>{text}</span>{/if}
  {#if ambTranslit && pref.translit}<span class="translit">{p.translit}</span>{/if}
</span>

<style>
  /* Paraula en la lletra del full d'opcions (quadrada, cursiva o totes dues) i transcripció */
  .paraula-heb { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; line-height: 1.2; }
  .quadrada.gran, .cursiva.gran { font-size: var(--h-l); color: var(--tinta); }
  .cursiva { font-size: calc(var(--h-l) * .8); color: var(--gris); }
  .translit { font-style: italic; color: var(--gris); font-size: var(--t-s); }
  /* Llista de vocabulari: cada paraula en una fila */
  .compacta { align-items: flex-start; }
  .compacta .quadrada.gran, .compacta .cursiva.gran { font-size: var(--h-m); }
</style>
