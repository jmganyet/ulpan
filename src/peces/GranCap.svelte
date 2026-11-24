<script lang="ts">
  import type { Snippet } from 'svelte'

  /** Capçalera de les pestanyes: «Bereixit» petit a sobre i el títol gran a sota, amb una acció a la dreta. */
  let { sobre = 'Bereixit', titol, accio }: { sobre?: string; titol: string; accio?: Snippet } = $props()
</script>

<header class="gran-cap">
  <div><p class="sobre">{sobre}</p><h1>{titol}</h1></div>
  {@render accio?.()}
</header>
