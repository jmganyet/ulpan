<script lang="ts">
  /** Text català amb mots hebreus: cada tros hebreu, en quadrada i a la mida d'hebreu dins del text. */
  let { s }: { s: string } = $props()
  const HEBREU = /([֐-׿][֐-׿\s'"״׳־-]*[֐-׿]|[֐-׿])/
</script>

{#each s.split(HEBREU) as t}{#if HEBREU.test(t)}<span dir="rtl" lang="he" class="quadrada">{t}</span>{:else}{t}{/if}{/each}
