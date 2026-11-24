<script lang="ts">
  import type { Snippet } from 'svelte'
  import Icona from './Icona.svelte'

  // Barra de navegació d'Apple (Main.dc.html, 2026-11-24): «‹ enrere» en blau a l'esquerra, el títol al mig i
  // les eines (el botó Aa) a la dreta. `color`: el de la unitat, per al punt del botó Aa.
  type Props = {
    color?: string; enrere: string; enrereText: string; titol: string
    /** El títol només per als lectors de pantalla (la pantalla ja el mostra més avall). */ titolAmagat?: boolean
    /** Text petit a la dreta (p. ex. «2/5» o «pàg. 28»). */ nota?: string
    eines?: Snippet
  }
  let { color, enrere, enrereText, titol, titolAmagat = false, nota, eines }: Props = $props()
</script>

<header class="nav" style:--color-unitat={color}>
  <a class="enrere pr" href={enrere}><Icona nom="ui/caret-left" mida="22px" /><span>{enrereText}</span></a>
  <h1 class:amagat-visual={titolAmagat}>{titol}</h1>
  <span class="dreta">
    {#if nota}<span class="petit nota">{nota}</span>{/if}
    {@render eines?.()}
  </span>
</header>

<style>
  .nav { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; min-height: 44px; margin: 0 -8px 4px; padding-top: 6px; }
  .enrere { justify-self: start; display: flex; align-items: center; gap: 2px; min-height: 44px; max-width: 100%; padding-right: 8px; color: var(--accent); text-decoration: none; font-size: var(--t-m); }
  .enrere span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  h1 { font-size: var(--t-m); font-weight: 600; text-align: center; max-width: 52vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dreta { justify-self: end; display: flex; align-items: center; gap: 4px; min-height: 44px; }
  .nota { padding-right: 8px; font-variant-numeric: tabular-nums; }
  @media (hover: hover) { .enrere:hover { color: var(--accent-fosc); } }
  @media (min-width: 768px) { h1 { max-width: 360px; } }
</style>
