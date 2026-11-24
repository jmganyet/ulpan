<script lang="ts" module>
  import type { Unitat as UnitatT } from '../contingut/tipus'

  /** Un text per pàgina: el primer de cada pàgina (els enllaços van a la pàgina). */
  export function textosPerPagina(u: UnitatT): UnitatT['textos'] {
    const vistes = new Set<string>()
    return u.textos.filter((t) => (vistes.has(t.pagina) ? false : (vistes.add(t.pagina), true)))
  }
</script>

<script lang="ts">
  import Capcalera from '../peces/Capcalera.svelte'
  import Marques from '../peces/Marques.svelte'

  let { unitat: u }: { unitat: UnitatT } = $props()
  const esHebreu = (s: string) => /[֐-׿]/.test(s)
  const base = $derived(`#/u/${u.id}`)
</script>

<div class="unitat-pantalla">
  <Capcalera color={u.color} enrere="#/" enrereText="Inici" titol="{u.num} · {u.titol}" />
  <nav class="llista-enllacos" style:--color={u.color}>
    <a href="{base}/vocabulari">Vocabulari <span class="petit">{u.vocabulari.length} paraules</span></a>
    {#if u.gramatica.length > 0}
      <h2 class="petit">Gramàtica</h2>
      {#each u.gramatica as g, i (g.id)}
        <a href="{base}/gramatica/{i + 1}">{g.titol} <span class="petit">{i + 1}/{u.gramatica.length}</span></a>
      {/each}
    {/if}
    {#if u.textos.length > 0}
      <h2 class="petit">Diàlegs i textos</h2>
      {#each textosPerPagina(u) as t (t.pagina)}
        <a href="{base}/text/{t.pagina}" class="text-enllac">
          <span class="titol-text">
            <span dir={esHebreu(t.titol.u) ? 'rtl' : undefined} lang={esHebreu(t.titol.u) ? 'he' : undefined}>{t.titol.u}</span>
            <Marques perComprovar={t.titol.perComprovar} />
            <span class="petit">{t.titol.ca}</span>
          </span>
          <span class="petit">pàg. {Number(t.pagina.replace(/\D/g, ''))}</span>
        </a>
      {/each}
    {/if}
    <a href="{base}/exercicis">Exercicis</a>
  </nav>
</div>

<style>
  .llista-enllacos { display: flex; flex-direction: column; gap: 8px; }
  a { display: flex; justify-content: space-between; align-items: center; gap: 8px; background: var(--blanc); border-radius: 16px; padding: 14px; text-decoration: none; font-weight: 600; border-left: 6px solid var(--color); }
  a .petit { font-weight: 400; }
  a.text-enllac { font-weight: 400; }
  @media (hover: hover) { a:hover { background: var(--gris-clar); } }
  .titol-text { display: flex; flex-direction: column; gap: 2px; font-size: var(--t-m); }
  .titol-text [lang='he'] { font-family: 'FrankRuehl', serif; font-size: var(--h-s); }
</style>
