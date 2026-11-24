<script lang="ts">
  import type { Paraula } from '../contingut/tipus'
  import BotoSo from './BotoSo.svelte'
  import Marques from './Marques.svelte'
  import ParaulaHeb from './ParaulaHeb.svelte'
  import Plafo from './Plafo.svelte'

  /** `vocals` (per defecte, sí): a les sessions segueix el niqqud del full d'opcions. Lletra i transcripció, sempre les del full.
   *  `fila`: a la llista de vocabulari, cada paraula en una fila (icona · paraula i traducció · so). */
  let { paraula: p, vocals = true, fila = false }: { paraula: Paraula; color: string; vocals?: boolean; fila?: boolean } = $props()
</script>

<!-- La il·lustració (o la primera lletra) en una rajola gris; el color de la unitat ja no hi va al darrere. -->
<article class="targeta" class:fila>
  <div class="cap"><Plafo icona={p.icona} hebreu={p.hebreu} mida={fila ? 48 : 96} /></div>
  <div class="targeta-cos">
    <div class="heb"><ParaulaHeb paraula={p} {vocals} compacta={fila} /></div>
    <div class="ca">{p.ca}</div>
    <div class="targeta-peu">
      <Marques extra={p.extra} perComprovar={p.perComprovar} />
      {#if !p.perComprovar}<BotoSo audio={p.audio} etiqueta={p.hebreu} />{/if}
    </div>
  </div>
</article>

<style>
  .targeta { background: var(--blanc); border-radius: 20px; overflow: hidden; }
  .cap { display: flex; justify-content: center; padding: 16px 12px 4px; }
  .targeta-cos { padding: 8px 12px 10px; text-align: center; }
  .ca { font-size: var(--t-m); margin-top: 2px; }
  .targeta-peu { margin-top: 8px; display: flex; justify-content: center; align-items: center; gap: 6px; }

  /* Llista de vocabulari: cada paraula en una fila, perquè en càpiguen unes quantes */
  .fila { display: grid; grid-template-columns: 60px minmax(0, 1fr); border-radius: 16px; }
  .fila .cap { padding: 8px 0 8px 12px; align-items: center; }
  .fila .targeta-cos { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'heb peu' 'ca peu'; align-items: center; gap: 0 10px; padding: 6px 10px 6px 12px; text-align: start; }
  .fila .heb { grid-area: heb; }
  .fila .ca { grid-area: ca; margin: 0; font-size: var(--t-s); }
  .fila .targeta-peu { grid-area: peu; margin: 0; }
</style>
