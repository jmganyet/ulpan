<script lang="ts" module>
  import type { EntradaIndex } from '../contingut/index'
  import type { Progres } from '../progres/srs'

  export function percentVist(u: EntradaIndex, p: Progres): number {
    if (u.paraules === 0) return 0
    const vistes = Object.keys(p.vist).filter((k) => k.startsWith(`${u.id}-`)).length
    return Math.min(100, Math.round((vistes / u.paraules) * 100))
  }
</script>

<script lang="ts">
  import { idConegut } from '../contingut/index'
  import { pendents } from '../progres/srs'
  import Barra from '../peces/Barra.svelte'

  let { index, progres, ara = Date.now() }: { index: EntradaIndex[]; progres: Progres; ara?: number } = $props()
  const venc = $derived(pendents(progres, ara).filter((id) => idConegut(id, index)))
  const darrera = $derived(progres.darrera && index.find((u) => u.id === progres.darrera!.unitat))
</script>

<div class="inici">
  <h1 class="amagat-visual">Hebreu del màster</h1>
  <section class="gran-bloc">
    <div class="petit">Repàs ràpid</div>
    <div class="x">5 minuts</div>
    <div class="petit">{venc.length === 0 ? 'Res per repassar ara mateix' : `${venc.length} per repassar`}</div>
    <a class="btn clar" href="#/repas">Comença</a>
  </section>
  {#if darrera}
    <a class="continua" href="#/u/{darrera.id}/{progres.darrera!.pas}">
      <span class="pastilla" style:background={darrera.color}></span>
      <span class="continua-text">
        <span class="petit">On ho vas deixar</span>
        <strong>{darrera.num} · {darrera.titol}</strong>
      </span>
    </a>
  {/if}
  <section class="temari">
    <h2 class="petit">Temari</h2>
    {#each index as u (u.id)}
      <a class="unitat" href="#/u/{u.id}">
        <span class="pt" style:background={u.color}></span>
        <span class="nom">{u.num} · {u.titol}</span>
        <Barra valor={percentVist(u, progres)} color={u.color} etiqueta="Paraules vistes" amplada="70px" />
      </a>
    {/each}
  </section>
  <p class="petit"><a href="#/alefat">Alefat</a></p>
</div>

<style>
  .inici { display: flex; flex-direction: column; gap: 10px; padding-top: 22px; }
  .gran-bloc { background: var(--tinta); color: var(--blanc); border-radius: 22px; padding: 16px; }
  .gran-bloc .petit { color: var(--blanc-75); }
  .x { font-size: var(--t-l); font-weight: 600; }
  .continua { display: flex; gap: 10px; align-items: center; background: var(--blanc); border-radius: 18px; padding: 12px; text-decoration: none; }
  .continua-text { display: flex; flex-direction: column; }
  .pastilla { width: 44px; height: 44px; border-radius: 12px; flex: none; }
  .unitat { display: flex; gap: 10px; align-items: center; font-size: var(--t-m); padding: 8px 0; text-decoration: none; border-radius: 8px; }
  .pt { width: 12px; height: 12px; border-radius: 4px; flex: none; }
  .nom { flex: 1; }
  @media (hover: hover) {
    .continua:hover { box-shadow: inset 0 0 0 2px var(--filet); }
    /* El fons s'estén pels costats amb una ombra, sense moure res */
    .unitat:hover { background: var(--gris-clar); box-shadow: 0 0 0 6px var(--gris-clar); }
  }
</style>
