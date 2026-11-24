<script lang="ts">
  import { exporta, importa, ErrorImportacio } from '../progres/magatzem'
  import type { Progres } from '../progres/srs'
  import type { Lletra } from '../preferencies'
  import { pref } from '../preferencies.svelte'

  let { progres, alImportar }: { progres: Progres; alImportar: (p: Progres) => void } = $props()
  let entrada: HTMLInputElement | undefined = $state()
  let missatge = $state('')
  const LLETRES: [Lletra, string][] = [['quadrada', 'Quadrada'], ['cursiva', 'Cursiva'], ['dues', 'Totes dues']]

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
  const marcat = (e: Event) => (e.currentTarget as HTMLInputElement).checked
</script>

<div class="ajustos">
  <a class="enrere" href="#/">‹ Inici</a>
  <h1>Ajustos</h1>
  <h2>Lectura</h2>
  <label class="fila"><input type="checkbox" checked={pref.vocals} onchange={(e) => pref.setVocals(marcat(e))} /> Niqqud (els punts de les vocals) fora del vocabulari</label>
  <fieldset class="fila grup-lletra">
    <legend>Lletra</legend>
    {#each LLETRES as [v, nom] (v)}
      <label><input type="radio" name="lletra" checked={pref.lletra === v} onchange={() => pref.setLletra(v)} /> {nom}</label>
    {/each}
  </fieldset>
  <label class="fila"><input type="checkbox" checked={pref.translit} onchange={(e) => pref.setTranslit(marcat(e))} /> Transcripció</label>
  <label class="fila"><input type="checkbox" checked={pref.traduccio} onchange={(e) => pref.setTraduccio(marcat(e))} /> Traducció sota les línies dels diàlegs</label>
  <label class="fila"><input type="checkbox" checked={pref.sons} onchange={(e) => pref.setSons(marcat(e))} /> Sons d'encert i d'error</label>
  <h2>Progrés</h2>
  <button type="button" class="btn" onclick={baixa}>Exporta el progrés</button>
  <button type="button" class="btn" onclick={() => entrada?.click()}>Importa el progrés</button>
  <input bind:this={entrada} type="file" accept="application/json,.json" aria-label="Fitxer de progrés" onchange={carrega} hidden />
  {#if missatge}<p role="status" class="missatge">{missatge}</p>{/if}
</div>

<style>
  .ajustos { padding-top: 8px; }
  .fila { display: block; padding: 8px 0; }
  .grup-lletra { border: 0; margin: 0; padding: 8px 0; display: flex; gap: 14px; flex-wrap: wrap; }
  legend { padding: 0; margin-bottom: 4px; }
  .missatge { font-size: var(--t-s); }
</style>
