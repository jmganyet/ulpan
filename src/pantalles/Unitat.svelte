<script lang="ts" module>
  import type { Unitat as UnitatT } from '../contingut/tipus'

  /** Un text per pàgina: el primer de cada pàgina (els enllaços van a la pàgina). */
  export function textosPerPagina(u: UnitatT): UnitatT['textos'] {
    const vistes = new Set<string>()
    return u.textos.filter((t) => (vistes.has(t.pagina) ? false : (vistes.add(t.pagina), true)))
  }
</script>

<script lang="ts">
  import { progresBuit, type Progres } from '../progres/srs'
  import Capcalera from '../peces/Capcalera.svelte'
  import Icona from '../peces/Icona.svelte'
  import Marques from '../peces/Marques.svelte'

  let { unitat: u, progres = progresBuit() }: { unitat: UnitatT; progres?: Progres } = $props()
  const esHebreu = (s: string) => /[֐-׿]/.test(s)
  const base = $derived(`#/u/${u.id}`)
  const total = $derived(u.vocabulari.length)
  const vistes = $derived(u.vocabulari.filter((p) => Object.hasOwn(progres.vist, p.id)).length)
  const pct = $derived(total ? Math.round((vistes / total) * 100) : 0)
</script>

{#snippet chev()}<Icona nom="ui/caret-right" mida="18px" />{/snippet}

<Capcalera color={u.color} enrere="#/" enrereText="Avui" titol="{u.num} · {u.titol}" titolAmagat />
<div class="banda" style:--u={u.color}>
  <span class="n">Unitat {u.num}</span>
  <h2>{u.titol}</h2>
  <span class="bb" role="meter" aria-label="Paraules vistes" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><b style:width="{pct}%"></b></span>
  <span class="bs">{vistes} de {total} paraules vistes · {pct} %</span>
</div>
<nav class="grup" aria-label="Pràctica">
  <a class="f fila" href="{base}/vocabulari"><span class="f-t">Vocabulari</span><span class="f-d">{u.vocabulari.length}</span>{@render chev()}</a>
  <a class="f fila" href="{base}/exercicis"><span class="f-t">Exercicis</span><span class="f-d">{u.exercicis.length}</span>{@render chev()}</a>
</nav>
{#if u.gramatica.length > 0}
  <h2 class="seccio">Gramàtica</h2>
  <nav class="grup" aria-label="Gramàtica">
    {#each u.gramatica as g, i (g.id)}
      <a class="f fila" href="{base}/gramatica/{i + 1}"><span class="f-t">{g.titol}</span><span class="f-d">{i + 1}/{u.gramatica.length}</span>{@render chev()}</a>
    {/each}
  </nav>
{/if}
{#if u.textos.length > 0}
  <h2 class="seccio">Diàlegs i textos</h2>
  <nav class="grup" aria-label="Diàlegs i textos">
    {#each textosPerPagina(u) as t (t.pagina)}
      <a href="{base}/text/{t.pagina}" class="f fila text-enllac">
        <span class="f-t">
          <span><span class:he={esHebreu(t.titol.u)} dir={esHebreu(t.titol.u) ? 'rtl' : undefined} lang={esHebreu(t.titol.u) ? 'he' : undefined}>{t.titol.u}</span><Marques perComprovar={t.titol.perComprovar} /></span>
          <span class="f-sec">{t.titol.ca}</span>
        </span>
        <span class="f-d">pàg. {Number(t.pagina.replace(/\D/g, ''))}</span>
        {@render chev()}
      </a>
    {/each}
  </nav>
{/if}

<style>
  .banda { border-radius: 16px; padding: 16px; color: var(--sobre-color); display: flex; flex-direction: column; gap: 6px; background: var(--u); background: linear-gradient(150deg, color-mix(in srgb, var(--u) 75%, white), color-mix(in srgb, var(--u) 82%, black)); animation: puja .4s var(--suau) both; }
  .n { font-size: var(--t-xs); font-weight: 600; opacity: .85; text-transform: uppercase; letter-spacing: .02em; }
  .banda h2 { font-size: var(--t-l); font-weight: 700; letter-spacing: -.3px; margin: 0; }
  .bb { display: block; height: 6px; border-radius: 6px; background: var(--blanc-30); overflow: hidden; }
  .bb b { display: block; height: 100%; background: var(--sobre-color); border-radius: 6px; transform-origin: left; animation: omple .9s var(--suau) .2s both; }
  .bs { font-size: var(--t-xs); opacity: .9; }
  .he { font-family: 'FrankRuehl', serif; font-size: var(--h-s); }
</style>
