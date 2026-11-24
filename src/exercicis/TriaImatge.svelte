<script lang="ts">
  import type { Paraula } from '../contingut/tipus'
  import BotoSo from '../peces/BotoSo.svelte'
  import Icona from '../peces/Icona.svelte'
  import ParaulaHeb from '../peces/ParaulaHeb.svelte'
  import { RETARD_ENCERT } from '../peces/sonsResposta'
  import { pref } from '../preferencies.svelte'
  import Opcions from './Opcions.svelte'
  import Retorn from './Retorn.svelte'
  import { ambIconaDistinta, barreja, opcionsDistractores, type Rng, type TipusPregunta } from './sessio'

  type Props = { paraula: Paraula; totes: Paraula[]; color: string; tipus: TipusPregunta; onRespon: (encert: boolean) => void; rng?: Rng }
  /** Pregunta sobre una paraula: tria la imatge, tria la paraula (per imatge o per so) o tria la traducció. */
  let { paraula: p, totes, color, tipus, onRespon, rng }: Props = $props()

  const filtre = (c: Paraula) =>
    tipus === 'so-paraula' ? (x: Paraula) => !!x.audio
    : tipus === 'traduccio' ? () => true
    : ambIconaDistinta(c)

  // Les opcions es barregen un sol cop (el component es torna a crear per a cada pas).
  // svelte-ignore state_referenced_locally
  const opcions = barreja([p, ...opcionsDistractores(p, totes, 3, rng, filtre(p))], rng)
  // svelte-ignore state_referenced_locally
  const correcta = opcions.indexOf(p)
  let triada = $state<boolean | null>(null)
</script>

<!-- La paraula en la lletra i amb el niqqud del full d'opcions; la transcripció, a l'enunciat (a les opcions la regalaria). -->
<div class="exercici">
  {#if tipus === 'tria-imatge'}
    <p class="petit">Quina imatge és?</p>
    <p class="enunciat"><ParaulaHeb paraula={p} /> <BotoSo audio={p.audio} etiqueta={p.hebreu} /></p>
  {:else if tipus === 'imatge-paraula'}
    <p class="petit">Quina paraula és?</p>
    <div class="plafo gran-plafo" style:background={color}><Icona nom={p.icona!} /></div>
  {:else if tipus === 'so-paraula'}
    <p class="petit">Escolta i tria la paraula</p>
    <p class="enunciat"><BotoSo audio={p.audio} etiqueta={p.ca} autoplay /></p>
  {:else}
    <p class="petit">Què vol dir?</p>
    <p class="enunciat"><ParaulaHeb paraula={p} /> <BotoSo audio={p.audio} etiqueta={p.hebreu} /></p>
  {/if}
  <Opcions {opcions} {correcta} imatges={tipus === 'tria-imatge'} onRespon={(e) => { triada = e; onRespon(e) }}
    etiqueta={tipus === 'tria-imatge' ? (o) => o.ca : undefined}>
    {#snippet opcio(o)}
      {#if tipus === 'tria-imatge'}<span class="plafo" style:background={color}><Icona nom={o.icona!} /></span>
      {:else if tipus === 'traduccio'}{o.ca}
      {:else}<ParaulaHeb paraula={o} ambTranslit={false} />{/if}
    {/snippet}
  </Opcions>
  <!-- En encertar, la paraula sona sola, just després del so d'encert. -->
  {#if triada !== null}
    <Retorn encert={triada} sub="era aquesta:" nota={`${pref.translit ? `${p.translit} · ` : ''}${p.ca}`}>
      {#snippet model()}<ParaulaHeb paraula={p} ambTranslit={false} /> <BotoSo audio={p.audio} etiqueta={p.hebreu} autoplay={triada === true} retard={RETARD_ENCERT} />{/snippet}
    </Retorn>
  {/if}
</div>

<style>
  .plafo { display: flex; align-items: center; justify-content: center; color: var(--sobre-color); height: 60px; border-radius: 12px; font-size: 36px; }
  .gran-plafo { height: 92px; border-radius: 18px; font-size: 52px; }
</style>
