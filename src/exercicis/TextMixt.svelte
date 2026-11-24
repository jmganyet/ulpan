<script lang="ts">
  import { treuVocals } from '../hebreu'
  import { pref } from '../preferencies.svelte'
  import EnLletra from '../peces/EnLletra.svelte'

  /** Text d'una opció o enunciat: hebreu a la dreta, amb vocals només si es demanen; si no, català. */
  let { s }: { s: string } = $props()
  const esHebreu = $derived(/[֐-׿]/.test(s))
</script>

{#if esHebreu}<EnLletra lletra={pref.lletra}>{pref.vocals ? s : treuVocals(s)}</EnLletra>{:else}<span>{s}</span>{/if}
