<script lang="ts">
  import { BASE, ESTATICS } from '../contingut/index'

  // Icones de Phosphor en SVG, copiades de @phosphor-icons/core: a src/icones/, les del vocabulari (pes duotone);
  // a src/icones/ui/, les de la interfície (pes regular, i fill per als controls de so), amb el prefix «ui/».
  // Agafen el color del text (currentColor) i la mida de la lletra del voltant (1em).
  const fitxers = import.meta.glob('../icones/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

  /** `nom`: icona de Phosphor (`house`, `ui/play`) o dibuix propi (`propia:<fitxer>.svg`). */
  let { nom, mida = '1em' }: { nom: string; mida?: string } = $props()
  const propia = $derived(nom.startsWith('propia:') ? `${ESTATICS}imatges/${nom.slice('propia:'.length)}` : null)
  const svg = $derived(fitxers[`../icones/${nom}.svg`] ?? '')
</script>

{#if propia}
  <img src={propia} alt="" style:width={mida} style:height={mida} />
{:else}
  <span class="icona" style:width={mida} style:height={mida} aria-hidden="true">{@html svg}</span>
{/if}

<style>
  .icona { display: inline-flex; flex: none; vertical-align: -0.125em; }
  .icona :global(svg) { width: 100%; height: 100%; }
  img { display: block; }
</style>
