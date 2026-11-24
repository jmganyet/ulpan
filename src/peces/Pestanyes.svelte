<script lang="ts">
  import type { Pestanya } from '../rutes'
  import Icona from './Icona.svelte'

  // Mòbil: la barra de pestanyes d'iOS, a baix i translúcida. iPad i Mac (≥ 768 px): la barra lateral de les apps
  // d'Apple, amb les mateixes seccions i Ajustos a sota.
  let { actual }: { actual: Pestanya } = $props()
  const PESTANYES: [Pestanya, string, string, string][] = [
    ['apren', 'Aprèn', 'ui/book-open', '#/'],
    ['repas', 'Repàs', 'ui/arrows-clockwise', '#/repas'],
    ['escolta', 'Escolta', 'ui/headphones', '#/escolta'],
    ['progres', 'Progrés', 'ui/trend-up', '#/progres'],
  ]
</script>

<nav class="pestanyes" aria-label="Seccions">
  <p class="marca" aria-hidden="true"><span class="ic-app" lang="he">בּ</span>Bereixit</p>
  {#each PESTANYES as [id, nom, icona, href] (id)}
    <a class="pest" class:act={actual === id} {href} aria-current={actual === id ? 'page' : undefined}>
      <Icona nom={icona} mida="var(--ic)" /><span>{nom}</span>
    </a>
  {/each}
  <a class="pest ajustos" href="#/ajustos"><Icona nom="ui/gear-six" mida="var(--ic)" /><span>Ajustos</span></a>
</nav>

<style>
  .pestanyes { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 6px 0 env(safe-area-inset-bottom); min-height: calc(56px + env(safe-area-inset-bottom)); background: var(--barra); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: inset 0 .5px 0 var(--filet); }
  .pest { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 50px; font-size: var(--t-xs); font-weight: 500; color: var(--pest); text-decoration: none; }
  .pest.act { color: var(--accent); }
  .marca, .ajustos { display: none; }
  @media (hover: hover) { .pest:not(.act):hover { color: var(--tinta); } }

  /* Barra lateral */
  @media (min-width: 768px) {
    .pestanyes { top: 0; right: auto; width: var(--lateral); display: flex; flex-direction: column; gap: 2px; padding: 18px 12px; box-shadow: inset -.5px 0 0 var(--filet); }
    .marca { display: flex; align-items: center; gap: 10px; margin: 0 0 18px 6px; font-size: var(--t-l); font-weight: 700; letter-spacing: -.3px; }
    .ic-app { width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; background: linear-gradient(180deg, var(--marca-a), var(--marca-b) 55%, var(--marca-c)); color: var(--sobre-color); font-family: 'FrankRuehl', serif; font-size: var(--h-m); font-weight: 400; line-height: 1; }
    .pest { flex-direction: row; justify-content: flex-start; gap: 12px; min-height: 44px; padding: 0 12px; border-radius: 10px; font-size: var(--t-m); color: var(--tinta); }
    .pest :global(.icona) { color: var(--accent); }
    .pest.act { background: var(--accent); color: var(--sobre-color); }
    .pest.act :global(.icona) { color: var(--sobre-color); }
    .ajustos { display: flex; margin-top: auto; }
    @media (hover: hover) { .pest:not(.act):hover { background: var(--gris-clar); color: var(--tinta); } }
  }
</style>
