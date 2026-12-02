<script lang="ts">
  import { exporta, importa, ErrorImportacio } from '../progres/magatzem'
  import type { Progres } from '../progres/srs'
  import type { Lletra } from '../preferencies'
  import { pref } from '../preferencies.svelte'
  import { progresBuit } from '../progres/srs'
  import { minutsDe, OBJECTIU_MAX, OBJECTIU_MIN, OBJECTIU_PAS } from '../progres/diari'
  import { VELOCITAT_LENTA } from '../peces/so'
  import Capcalera from '../peces/Capcalera.svelte'
  import Icona from '../peces/Icona.svelte'
  import Interruptor from '../peces/Interruptor.svelte'
  import Segments from '../peces/Segments.svelte'
  import QrApp from '../peces/QrApp.svelte'

  let { progres, alImportar }: { progres: Progres; alImportar: (p: Progres) => void } = $props()
  let entrada: HTMLInputElement | undefined = $state()
  let missatge = $state('')
  const LLETRES: Lletra[] = ['quadrada', 'cursiva', 'dues']
  const NOMS: Record<Lletra, string> = { quadrada: 'Quadrada', cursiva: 'Cursiva', dues: 'Totes dues' }

  function baixa() {
    const url = URL.createObjectURL(new Blob([exporta(progres)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'ulpan-progres.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function carrega(e: Event) {
    const camp = e.currentTarget as HTMLInputElement
    const fitxer = camp.files?.[0]
    if (!fitxer) return
    try {
      alImportar(importa(await fitxer.text()))
      missatge = 'Progrés importat.'
    } catch (err) {
      missatge = err instanceof ErrorImportacio ? err.message : 'No s\'ha pogut llegir el fitxer.'
    }
    camp.value = ''
  }

  // Esborrar demana confirmació: el primer toc arma el botó, el segon esborra.
  let qr = $state(false)
  let armat = $state(false)
  function esborra() {
    if (!armat) { armat = true; missatge = ''; return }
    alImportar(progresBuit())
    armat = false
    missatge = 'S\'ha esborrat tot el progrés.'
  }
</script>

{#snippet chev()}<Icona nom="ui/caret-right" mida="18px" />{/snippet}

<Capcalera enrere="#/" enrereText="Avui" titol="Ajustos" />
<h2 class="seccio">Comparteix</h2>
<div class="grup">
  <button type="button" class="f fila" onclick={() => { qr = true }}><span class="f-t">Mostra el QR de l'app</span>{@render chev()}</button>
</div>
<p class="peu-seccio">Per projectar-lo a classe: amb la càmera del mòbil, s'obre l'app.</p>
<QrApp obert={qr} tanca={() => { qr = false }} />

<h2 class="seccio">Lectura</h2>
<div class="grup">
  <Interruptor actiu={pref.vocals} alCanviar={pref.setVocals} nom="Vocals (nikud)" />
  <div class="f">
    <span class="f-t">Lletra</span>
    <Segments opcions={LLETRES} valor={pref.lletra} etiqueta="Lletra" tria={pref.setLletra}>{#snippet opcio(v)}{NOMS[v]}{/snippet}</Segments>
  </div>
  <Interruptor actiu={pref.translit} alCanviar={pref.setTranslit} nom="Transcripció" />
  <Interruptor actiu={pref.traduccio} alCanviar={pref.setTraduccio} nom="Traducció als diàlegs" />
</div>
<p class="peu-seccio">Sense vocals, l'hebreu es llegeix com als diaris: és el pas que ve després.</p>

<h2 class="seccio">So</h2>
<div class="grup">
  <Interruptor actiu={pref.sons} alCanviar={pref.setSons} nom="Sons d'encert i d'error" />
  <button type="button" class="f fila" aria-label="Velocitat de les frases: {pref.dialegLent ? 'lenta' : 'normal'}" onclick={() => pref.setDialegLent(!pref.dialegLent)}>
    <span class="f-t">Velocitat de les frases</span><span class="f-d">{pref.dialegLent ? `${String(VELOCITAT_LENTA).replace('.', ',')}×` : '1×'}</span>{@render chev()}
  </button>
</div>

<h2 class="seccio">Objectiu</h2>
<div class="grup">
  <div class="f">
    <span class="f-t"><span>Respostes al dia</span><span class="f-sec" aria-live="polite">{pref.objectiu} · uns {minutsDe(pref.objectiu)} minuts</span></span>
    <span class="pas" role="group" aria-label="Respostes al dia">
      <button type="button" aria-label="Menys respostes" disabled={pref.objectiu <= OBJECTIU_MIN} onclick={() => pref.setObjectiu(pref.objectiu - OBJECTIU_PAS)}><Icona nom="ui/minus" /></button>
      <i aria-hidden="true"></i>
      <button type="button" aria-label="Més respostes" disabled={pref.objectiu >= OBJECTIU_MAX} onclick={() => pref.setObjectiu(pref.objectiu + OBJECTIU_PAS)}><Icona nom="ui/plus" /></button>
    </span>
  </div>
</div>

<h2 class="seccio">Dades</h2>
<div class="grup">
  <button type="button" class="f fila" onclick={baixa}><span class="f-t">Exporta el progrés</span>{@render chev()}</button>
  <button type="button" class="f fila" onclick={() => entrada?.click()}><span class="f-t">Importa un progrés</span>{@render chev()}</button>
  <button type="button" class="f fila perill" onclick={esborra}><span class="f-t">{armat ? 'Toca un altre cop per esborrar-ho tot' : 'Esborra tot el progrés'}</span></button>
</div>
<input bind:this={entrada} type="file" accept="application/json,.json" aria-label="Fitxer de progrés" onchange={carrega} hidden />
{#if missatge}<p role="status" class="peu-seccio">{missatge}</p>{/if}

<style>
  .grup :global(.icona) { color: var(--chev); }
  .pas { display: flex; align-items: center; border-radius: 9px; background: var(--seg-fons); overflow: hidden; flex: none; }
  .pas button { width: 48px; height: 36px; display: grid; place-items: center; border: 0; background: none; color: var(--tinta); font-size: var(--t-l); cursor: pointer; }
  .pas button:disabled { color: var(--inactiu); cursor: default; }
  .pas :global(.icona) { color: inherit; }
  .pas i { width: .5px; height: 18px; background: var(--chev); }
  @media (hover: hover) { .pas button:not(:disabled):hover { background: var(--gris-clar); } }
</style>
