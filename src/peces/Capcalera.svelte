<script lang="ts">
  import type { Snippet } from 'svelte'

  // Capçaleres: una sola barra baixa del color de la unitat per a totes les pantalles (2026-11-04):
  // enrere · títol · (nota, eines com el botó Aa).
  type Props = {
    color: string; enrere: string; enrereText: string; titol: string
    /** El títol només per als lectors de pantalla (la pantalla ja el mostra més avall). */ titolAmagat?: boolean
    /** Text petit a la dreta (p. ex. «2/5» o «pàg. 28»). */ nota?: string
    eines?: Snippet
  }
  let { color, enrere, enrereText, titol, titolAmagat = false, nota, eines }: Props = $props()
</script>

<header class="capcalera" class:linia={titolAmagat} style:background={color}>
  <a class="enrere" href={enrere}>‹ {enrereText}</a>
  <h1 class:amagat-visual={titolAmagat}>{titol}</h1>
  {#if nota}<span class="petit nota">{nota}</span>{/if}
  {@render eines?.()}
</header>

<style>
  .capcalera { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 4px 6px 4px 14px; margin: 0 0 8px; border-radius: 14px; color: var(--sobre-color); }
  .enrere { flex: 0 1 auto; max-width: 50%; margin: 0; font-size: var(--t-s); color: var(--blanc-85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .linia .enrere { flex: 1; max-width: none; }
  h1 { flex: 1; min-width: 0; font-size: var(--t-m); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .nota { flex: none; padding-right: 8px; color: var(--blanc-80); }
  @media (hover: hover) { .enrere:hover { color: var(--sobre-color); text-decoration: underline; } }
</style>
