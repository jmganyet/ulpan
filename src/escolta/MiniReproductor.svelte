<script lang="ts">
  import Icona from '../peces/Icona.svelte'
  import { mmss } from './episodi'
  import { escolta as r } from './reproductor.svelte'

  /** El minireproductor, a sobre de la barra de pestanyes: l'episodi que sona, play/pausa i el progrés. */
  const pct = $derived(r.pista && r.pista.durada ? (r.temps / r.pista.durada) * 100 : 0)
  const cap = $derived(r.episodi?.capitols[r.capitol]?.titol ?? '')
</script>

{#if r.episodi}
  <div class="mini-rep">
    <a class="obre" href="#/escolta" aria-label="Obre l'Escolta: episodi {r.episodi.num}, {r.episodi.titol}">
      <span class="mini-art" lang="he" style:--u={r.episodi.color}>בּ</span>
      <span class="mini-t"><b>{r.episodi.num} · {r.episodi.titol}</b><span>{cap} · {mmss(r.temps)}</span></span>
    </a>
    <button type="button" class="mini-b pr" aria-label={r.sonant ? 'Pausa' : 'Reprodueix'} onclick={r.commuta}>
      <Icona nom={r.sonant ? 'ui/pause' : 'ui/play'} mida="var(--ic)" />
    </button>
    <span class="mini-prog" aria-hidden="true"><b style:width="{pct}%"></b></span>
  </div>
{/if}

<style>
  .mini-rep { position: fixed; left: 8px; right: 8px; bottom: calc(66px + env(safe-area-inset-bottom)); z-index: 9; height: 60px; border-radius: 14px; background: var(--flotant); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: 0 6px 20px var(--ombra-suau), 0 0 0 .5px var(--filet); display: flex; align-items: center; gap: 10px; padding: 0 6px 0 8px; animation: puja .35s var(--suau) both; }
  .obre { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit; border-radius: 10px; }
  .mini-art { width: 44px; height: 44px; flex: none; border-radius: 8px; display: grid; place-items: center; color: var(--sobre-color); font-family: 'FrankRuehl', serif; font-size: var(--h-m); background: var(--u); background: linear-gradient(150deg, var(--u), color-mix(in srgb, var(--u) 75%, black)); }
  .mini-t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .mini-t b { font-size: var(--t-s); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-t span { font-size: var(--t-xs); color: var(--gris); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-b { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border: 0; background: none; color: var(--tinta); cursor: pointer; border-radius: 50%; }
  .mini-prog { position: absolute; left: 12px; right: 12px; bottom: 0; height: 2px; border-radius: 2px; background: var(--gris-clar); overflow: hidden; }
  .mini-prog b { display: block; height: 100%; background: var(--tinta); }
  @media (min-width: 768px) {
    .mini-rep { left: calc(var(--lateral) + 24px); right: 24px; bottom: 20px; max-width: 560px; margin: 0 auto; }
  }
</style>
