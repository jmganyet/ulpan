<script lang="ts">
  import { ESTATICS } from '../contingut/index'
  import { llegeixImatge } from '../contingut/imatge'

  // Icones de Phosphor en SVG, copiades de @phosphor-icons/core a src/icones/ui/ (interfície: pes regular,
  // i fill per als controls de so). Agafen el color del text (currentColor) i la mida de la lletra del voltant (1em).
  // Les il·lustracions del vocabulari són emojis Fluent plans (public/imatges/fluent/, MIT), rajoles compostes
  // de mà + persona per als pronoms, o una mostra de color: vegeu src/contingut/imatge.ts.
  const fitxers = import.meta.glob('../icones/**/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

  /** `nom`: icona de Phosphor (`ui/play`), `fluent:<slug>`, `fluent:<mà>+<persona>[*2]`, `color:#hex` o `propia:<fitxer>.svg`. */
  let { nom, mida = '1em' }: { nom: string; mida?: string } = $props()
  const im = $derived(llegeixImatge(nom))
  const fluent = (slug: string) => `${ESTATICS}imatges/fluent/${slug}.svg`
  const svg = $derived(im?.tipus === 'phosphor' || im === null ? (fitxers[`../icones/${nom}.svg`] ?? '') : '')
</script>

{#if im?.tipus === 'fluent' && im.dues}
  <!-- Plural: dues vegades la mateixa il·lustració, una darrere l'altra. -->
  <span class="parella" style:width={mida} style:height={mida} aria-hidden="true">
    <img class="darrere" src={fluent(im.slug)} alt="" width="32" height="32" />
    <img src={fluent(im.slug)} alt="" width="32" height="32" />
  </span>
{:else if im?.tipus === 'fluent'}
  <img src={fluent(im.slug)} alt="" width="32" height="32" style:width={mida} style:height={mida} />
{:else if im?.tipus === 'composta'}
  <!-- La persona (o dues) gran; la mà, petita al racó de baix a l'esquerra. -->
  <span class="composta" class:dues={im.dues} style:width={mida} style:height={mida} aria-hidden="true">
    {#if im.dues}<img class="persona darrere" src={fluent(im.persona)} alt="" width="32" height="32" />{/if}
    <img class="persona" src={fluent(im.persona)} alt="" width="32" height="32" />
    <img class="ma" src={fluent(im.ma)} alt="" width="32" height="32" />
  </span>
{:else if im?.tipus === 'color'}
  <span class="mostra-caixa" style:width={mida} style:height={mida} aria-hidden="true"><span class="mostra" style:background={im.hex}></span></span>
{:else if im?.tipus === 'propia'}
  <img src={`${ESTATICS}imatges/${im.fitxer}`} alt="" style:width={mida} style:height={mida} />
{:else}
  <span class="icona" style:width={mida} style:height={mida} aria-hidden="true">{@html svg}</span>
{/if}

<style>
  .icona { display: inline-flex; flex: none; vertical-align: -0.125em; }
  .icona :global(svg) { width: 100%; height: 100%; }
  img { display: block; flex: none; }

  .composta, .parella { position: relative; display: block; flex: none; }
  .parella img { position: absolute; width: 70%; height: 70%; right: 0; bottom: 0; }
  .parella img.darrere { left: 0; top: 0; right: auto; bottom: auto; }
  .composta img { position: absolute; }
  .persona { width: 80%; height: 80%; top: 0; right: 0; }
  .dues .persona { width: 66%; height: 66%; top: 6%; right: 0; }
  .dues .persona.darrere { top: 0; right: 30%; }
  .ma { width: 52%; height: 52%; left: 0; bottom: 0; }

  .mostra-caixa { display: grid; place-items: center; flex: none; }
  /* El filet fa visible el negre en mode fosc i el blanc en mode clar. */
  .mostra { width: 78%; height: 78%; border-radius: 24%; box-shadow: inset 0 0 0 1.5px var(--filet); }
</style>
