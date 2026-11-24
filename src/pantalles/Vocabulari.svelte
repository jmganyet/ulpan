<script lang="ts">
  import { untrack } from 'svelte'
  import type { Paraula, Unitat } from '../contingut/tipus'
  import { textParaula } from '../contingut/formes'
  import { pref } from '../preferencies.svelte'
  import BotoSo from '../peces/BotoSo.svelte'
  import Capcalera from '../peces/Capcalera.svelte'
  import Marques from '../peces/Marques.svelte'
  import OpcionsLectura from '../peces/OpcionsLectura.svelte'
  import Plafo from '../peces/Plafo.svelte'
  import Segments from '../peces/Segments.svelte'

  let { unitat: u, alVeure, ara = Date.now() }: { unitat: Unitat; alVeure?: (ids: string[]) => void; ara?: number } = $props()

  // Les paraules de la llista queden vistes (un cop per unitat).
  $effect(() => {
    const vocabulari = u.vocabulari
    untrack(() => alVeure?.(vocabulari.filter((p) => !p.perComprovar).map((p) => p.id)))
  })

  // Què es veu: l'hebreu (el català tapat), tots dos, o el català (l'hebreu tapat). Tocar una paraula la destapa.
  type Mode = 'heb' | 'tots' | 'ca'
  const NOMS: Record<Mode, string> = { heb: 'Hebreu', tots: 'Tots dos', ca: 'Català' }
  let mode = $state<Mode>('tots')
  let destapades = $state<Record<string, boolean>>({})
  const tria = (m: Mode) => { mode = m; destapades = {} }
  const tapatHe = (p: Paraula) => mode === 'ca' && !destapades[p.id]
  const tapatCa = (p: Paraula) => mode === 'heb' && !destapades[p.id]

  /** La paraula del dia: una de la unitat, la mateixa tot el dia. */
  const delDia = $derived.by(() => {
    const valides = u.vocabulari.filter((p) => !p.perComprovar)
    return valides.length ? valides[Math.floor(ara / 86_400_000) % valides.length] : undefined
  })
  const lletra = $derived(pref.lletra === 'cursiva' ? 'cursiva' : 'quadrada')
</script>

<Capcalera color={u.color} enrere="#/u/{u.id}" enrereText="Unitat {u.num}" titol="Vocabulari">
  {#snippet eines()}<OpcionsLectura />{/snippet}
</Capcalera>
<Segments opcions={['heb', 'tots', 'ca'] as Mode[]} valor={mode} etiqueta="Què es veu" {tria}>
  {#snippet opcio(m)}{NOMS[m]}{/snippet}
</Segments>
{#if delDia}
  <div class="dest">
    <span class="etiq">Paraula del dia</span>
    <span class="quadrada gros" lang="he" dir="rtl">{textParaula(delDia)}</span>
    <span class="cursiva" lang="he" dir="rtl">{textParaula(delDia)}</span>
    <span class="tr">{delDia.translit}</span>
    <span class="ca">{delDia.ca}</span>
  </div>
{/if}
<h2 class="seccio">{u.vocabulari.length} paraules{mode === 'tots' ? '' : ' · toca per destapar'}</h2>
<ul class="grup">
  {#each u.vocabulari as p (p.id)}
    <li class="par fila">
      <!-- La il·lustració delata el català; la primera lletra, l'hebreu: es tapa amb el que delata. -->
      <span class="tapa" class:tapat={p.icona ? tapatCa(p) : tapatHe(p)}><Plafo icona={p.icona} hebreu={p.hebreu} /></span>
      <button type="button" class="par-t" disabled={mode === 'tots'} onclick={() => { destapades = { ...destapades, [p.id]: !destapades[p.id] } }}
        aria-label={mode === 'tots' || destapades[p.id] ? `${p.translit}: ${p.ca}` : 'Destapa la paraula'}>
        <span class="par-he tapa {lletra}" class:tapat={tapatHe(p)} lang="he" dir="rtl">{textParaula(p)}</span>
        <span class="par-ca tapa" class:tapat={tapatCa(p)}>{p.ca}<Marques extra={p.extra} perComprovar={p.perComprovar} /></span>
        <span class="tr par-tr tapa" class:tapat={tapatCa(p)}>{p.translit}</span>
      </button>
      {#if !p.perComprovar}<BotoSo audio={p.audio} etiqueta={p.translit} />{/if}
    </li>
  {/each}
</ul>

<style>
  .dest { background: var(--blanc); border-radius: 14px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center; }
  .gros { font-size: var(--h-xl); line-height: 1.2; }
  .dest .cursiva { font-size: var(--h-m); color: var(--gris); }
  .tr { font-size: var(--t-xs); font-style: italic; color: var(--gris); }
  .ca { font-size: var(--t-s); }
  .par { display: flex; align-items: center; gap: 12px; padding: 0 12px 0 12px; min-height: 66px; position: relative; }
  .par + .par::before { content: ''; position: absolute; top: 0; left: 72px; right: 0; height: .5px; background: var(--filet); }
  .par-t { flex: 1; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 10px; text-align: left; min-height: 66px; border: 0; background: none; padding: 0; color: inherit; cursor: pointer; }
  .par-t:disabled { cursor: default; color: inherit; }
  .par-he { grid-row: 1 / 3; grid-column: 2; font-size: var(--h-m); }
  .par-ca { grid-column: 1; grid-row: 1; font-size: var(--t-m); }
  .par-tr { grid-column: 1; grid-row: 2; }
  .par > .tapa { display: flex; flex: none; }
  .tapa { transition: filter .35s ease, opacity .35s ease; }
  .tapat { filter: blur(7px); opacity: .55; }
  .par :global(.so) { width: 40px; min-width: 40px; height: 40px; font-size: var(--h-s); }
</style>
