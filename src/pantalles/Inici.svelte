<script lang="ts" module>
  import type { EntradaIndex } from '../contingut/index'
  import type { Progres } from '../progres/srs'

  export function percentVist(u: EntradaIndex, p: Progres): number {
    if (u.paraules === 0) return 0
    const vistes = Object.keys(p.vist).filter((k) => k.startsWith(`${u.id}-`)).length
    return Math.min(100, Math.round((vistes / u.paraules) * 100))
  }

  /** Rètol d'una subpantalla d'unitat per a «On ho vas deixar» (p. ex. «Vocabulari»). */
  export function nomPas(pas: string): string {
    if (pas === 'vocabulari') return 'Vocabulari'
    if (pas === 'exercicis') return 'Exercicis'
    if (pas.startsWith('gramatica/')) return 'Gramàtica'
    if (pas.startsWith('text/')) return 'Diàlegs i textos'
    return pas
  }
</script>

<script lang="ts">
  import { idConegut } from '../contingut/index'
  import { pendents } from '../progres/srs'
  import { minutsDe } from '../progres/diari'
  import GranCap from '../peces/GranCap.svelte'
  import Icona from '../peces/Icona.svelte'
  import Compta from '../peces/Compta.svelte'

  let { index, progres, ara = Date.now() }: { index: EntradaIndex[]; progres: Progres; ara?: number } = $props()
  const venc = $derived(pendents(progres, ara).filter((id) => idConegut(id, index)))
  const darrera = $derived(progres.darrera && index.find((u) => u.id === progres.darrera!.unitat))
  /** El primer dia: res vist ni contestat. */
  const primerDia = $derived(!progres.darrera && Object.keys(progres.vist).length === 0 && Object.keys(progres.fitxes).length === 0)
</script>

<GranCap titol="Avui">
  {#snippet accio()}<a class="boto-ic engr pr" href="#/ajustos" aria-label="Ajustos"><Icona nom="ui/gear-six" mida="var(--ic)" /></a>{/snippet}
</GranCap>

{#if primerDia}
  <section class="benv">
    <span class="ic-app" lang="he" aria-hidden="true">בּ</span>
    <h2>Benvingut a Bereixit</h2>
    <p>Hebreu des de l'alef, amb el dossier del màster: {index.length} unitats, vocabulari, diàlegs i exercicis.</p>
    <a class="btn pr" href="#/u/{index[0]?.id ?? 'u01'}">Comença per la unitat 1</a>
    <a class="enllac" href="#/alefat">Primer, l'alefat</a>
  </section>
{:else}
  <section class="repas">
    <p class="etiq">Repàs pendent</p>
    <p class="xifra"><Compta valor={venc.length} /> <span class="unitat-x">paraules</span></p>
    <p class="nota">{venc.length === 0 ? 'Ho tens tot al dia' : `Uns ${minutsDe(venc.length)} minuts`}</p>
    <a class="btn pr" href="#/repas/sessio">{venc.length === 0 ? 'Aprèn paraules noves' : 'Comença el repàs'}</a>
  </section>
  {#if darrera}
    <a class="continua pr fila" href="#/u/{darrera.id}/{progres.darrera!.pas}">
      <span class="num" style:--u={darrera.color}>{darrera.num}</span>
      <span class="ct"><span class="etiq">On ho vas deixar</span><span class="ctit">{darrera.titol} · {nomPas(progres.darrera!.pas)}</span></span>
      <Icona nom="ui/caret-right" mida="18px" />
    </a>
  {/if}
{/if}

<h2 class="seccio">Temari</h2>
<nav class="grup" aria-label="Temari">
  {#each index as u, i (u.id)}
    {@const pct = percentVist(u, progres)}
    <a class="f unitat fila" href="#/u/{u.id}" style:--u={u.color} style:--i={i}>
      <span class="num">{u.num}</span>
      <span class="nom">{u.titol}</span>
      {#if !primerDia}
        <span class="pct">{pct}%</span>
        <span class="barra" role="meter" aria-label="Paraules vistes" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><b style:width="{pct}%"></b></span>
      {:else}<Icona nom="ui/caret-right" mida="18px" />{/if}
    </a>
  {/each}
</nav>
<nav class="grup" aria-label="Consulta">
  <a class="f fila" href="#/alefat"><span class="num lletra" lang="he" aria-hidden="true">א</span><span class="nom">Alefat</span><Icona nom="ui/caret-right" mida="18px" /></a>
</nav>

<style>
  .engr :global(svg) { transition: transform .6s var(--molla); }
  .engr:active :global(svg) { transform: rotate(60deg); }
  .repas { background: var(--blanc); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 2px; }
  .repas p { margin: 0; }
  .xifra { font-size: var(--t-xifra); font-weight: 700; letter-spacing: -.5px; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .unitat-x { font-size: var(--t-m); font-weight: 400; color: var(--gris); letter-spacing: 0; }
  .nota { font-size: var(--t-s); color: var(--gris); margin-bottom: 10px !important; }
  .continua { display: flex; align-items: center; gap: 12px; background: var(--blanc); border-radius: 14px; padding: 10px 14px; min-height: 60px; text-decoration: none; color: inherit; }
  .continua :global(.icona) { color: var(--chev); margin-left: auto; }
  .ct { display: flex; flex-direction: column; min-width: 0; }
  .ctit { font-weight: 600; font-size: var(--t-m); }
  .unitat { --filet-esq: 56px; min-height: 50px; gap: 12px; }
  .nom { flex: 1; }
  .unitat :global(.icona), .grup :global(.icona) { color: var(--chev); }
  /* Rajola gris amb la lletra en tinta: abans, tinta sobre tinta en mode fosc (un quadrat buit). */
  .num.lletra { background: var(--gris-clar); color: var(--tinta); font-family: 'FrankRuehl', serif; font-size: var(--h-s); font-weight: 400; }
  .pct { font-size: var(--t-s); color: var(--gris); font-variant-numeric: tabular-nums; width: 40px; text-align: right; }
  .barra { width: 48px; height: 4px; border-radius: 4px; background: var(--gris-clar); overflow: hidden; flex: none; }
  .barra b { display: block; height: 100%; border-radius: 4px; background: var(--u); transform-origin: left; animation: omple .9s var(--suau) both; animation-delay: calc(var(--i) * 70ms + .2s); }
  .benv { background: var(--blanc); border-radius: 18px; padding: 22px 18px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .benv .ic-app { width: 84px; height: 84px; border-radius: 19px; display: grid; place-items: center; color: var(--sobre-color); font-family: 'FrankRuehl', serif; font-size: calc(var(--h-xl) * 1.25); line-height: 1; background: linear-gradient(180deg, var(--marca-a), var(--marca-b) 55%, var(--marca-c)); box-shadow: 0 8px 20px var(--accent-suau); animation: pop .6s var(--molla) both; }
  .benv h2 { font-size: var(--t-l); font-weight: 700; margin: 6px 0 0; }
  .benv p { margin: 0 0 8px; color: var(--tinta-clara); font-size: var(--t-m); line-height: 1.4; }
</style>
