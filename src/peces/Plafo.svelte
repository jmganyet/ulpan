<script lang="ts">
  import { treuVocals } from '../hebreu'
  import Icona from './Icona.svelte'

  /** Rajola gris amb la il·lustració de la paraula o, si no en té, la primera lletra en gran: mai un quadrat buit.
   *  `mida`: costat de la rajola en px (48 a les files, 96 a la targeta de paraula nova). */
  let { icona, hebreu, mida = 48 }: { icona?: string; hebreu: string; mida?: number } = $props()
  const lletra = $derived(treuVocals(hebreu).match(/[א-ת]/)?.[0] ?? '')
</script>

<span class="plafo" style:--m="{mida}px" aria-hidden="true">
  {#if icona}<Icona nom={icona} mida="{Math.round(mida * 0.84)}px" />{:else}<span class="lletra" lang="he">{lletra}</span>{/if}
</span>

<style>
  .plafo { width: var(--m); height: var(--m); flex: none; display: grid; place-items: center; border-radius: calc(var(--m) / 4); background: var(--gris-clar); }
  .lletra { font-family: 'FrankRuehl', serif; font-size: calc(var(--m) * .55); line-height: 1; color: var(--gris); }
</style>
