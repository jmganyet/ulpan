<script lang="ts" module>
  import { tancaAmbSortida } from '../peces/sortida'
  const MESOS = ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.']
  /** «21 nov.» */
  export const dataCurta = (ms: number): string => { const d = new Date(ms); return `${d.getDate()} ${MESOS[d.getMonth()]}` }
</script>

<script lang="ts">
  import { tick } from 'svelte'
  import type { Progres } from '../progres/srs'
  import { estatInsignies, textProgres, type Context, type EstatInsignia } from '../progres/insignies'
  import Capcalera from '../peces/Capcalera.svelte'
  import Medalla from '../peces/Medalla.svelte'
  import Celebracio from '../peces/Celebracio.svelte'

  let { progres, context, ara = Date.now() }: { progres: Progres; context: Context; ara?: number } = $props()
  const totes = $derived(estatInsignies(progres, ara, context))
  const guanyades = $derived(totes.filter((e) => e.guanyada))
  const tancades = $derived(totes.filter((e) => !e.guanyada))
  const prog = (e: EstatInsignia) => textProgres(e.v, e.max, e.insignia.unitat)

  // Full de detall: s'obre en tocar una insígnia; Escape, el vel o «D'acord» el tanquen i el focus torna on era.
  let obert = $state<EstatInsignia | null>(null)
  let origen: HTMLElement | null = null
  let dacord: HTMLButtonElement | undefined = $state()
  // Una insígnia guanyada es mostra en gran amb la mateixa animació de quan la vas guanyar.
  let celebrada = $state<EstatInsignia | null>(null)
  const tancaCelebracio = () => { celebrada = null; origen?.focus() }
  async function obre(e: EstatInsignia, ev: MouseEvent) {
    origen = ev.currentTarget as HTMLElement
    if (e.guanyada) { celebrada = e; return }
    obert = e
    await tick()
    dacord?.focus()
  }
  let tancant = $state(false)
  function tanca() {
    if (tancant) return
    tancaAmbSortida((b) => { tancant = b }, () => { obert = null; origen?.focus() })
  }
  $effect(() => {
    if (!celebrada) return
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') tancaCelebracio() }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  })
  $effect(() => {
    if (!obert) return
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') tanca() }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  })
</script>

<Capcalera enrere="#/progres" enrereText="Progrés" titol="Insígnies" />
<p class="resum"><b>{guanyades.length}</b><span>de {totes.length} guanyades</span></p>
{#if guanyades.length}
  <h2 class="seccio">Guanyades</h2>
  <div class="grid">
    {#each guanyades as e, i (e.insignia.id)}
      <button type="button" class="ins" onclick={(ev) => obre(e, ev)} aria-label="{e.insignia.nom}, guanyada el {dataCurta(e.guanyada!)}">
        <Medalla insignia={e.insignia} {i} />
        <span class="ins-n">{e.insignia.nom}</span><span class="ins-s">{dataCurta(e.guanyada!)}</span>
      </button>
    {/each}
  </div>
{/if}
{#if tancades.length}
  <h2 class="seccio">Per guanyar</h2>
  <div class="grid">
    {#each tancades as e, i (e.insignia.id)}
      <button type="button" class="ins" onclick={(ev) => obre(e, ev)} aria-label="{e.insignia.nom}, {prog(e)}">
        <Medalla insignia={e.insignia} tancada pct={e.pct} i={i + guanyades.length} />
        <span class="ins-n">{e.insignia.nom}</span><span class="ins-s">{prog(e)}</span>
      </button>
    {/each}
  </div>
{/if}

{#if celebrada}<Celebracio insignia={celebrada.insignia} etiqueta="Guanyada el {dataCurta(celebrada.guanyada!)}" alAcabar={tancaCelebracio} />{/if}

{#if obert}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (el vel és per al ratolí: Escape i «D'acord» tanquen) -->
  <div class="vel" class:surt-vel={tancant} onclick={tanca} aria-hidden="true"></div>
  <div class="full" class:surt-full={tancant} role="dialog" aria-modal="true" aria-labelledby="full-nom">
    <span class="ansa" aria-hidden="true"></span>
    <Medalla insignia={obert.insignia} tancada={!obert.guanyada} pct={obert.pct} mida="gran" />
    <h2 id="full-nom">{obert.insignia.nom}</h2>
    <span class="he-nom" lang="he" dir="rtl">{obert.insignia.he}</span>
    <p>{obert.insignia.desc}</p>
    {#if obert.guanyada}<span class="data">Guanyada el {dataCurta(obert.guanyada)}</span>
    {:else}
      <span class="barra-p" role="meter" aria-label="Progrés" aria-valuemin={0} aria-valuemax={obert.max} aria-valuenow={obert.v}><b style:width="{obert.pct}%"></b></span>
      <span class="data">{prog(obert)}</span>
    {/if}
    <button bind:this={dacord} type="button" class="btn clar pr" onclick={tanca}>D'acord</button>
  </div>
{/if}

<style>
  .resum { display: flex; align-items: baseline; gap: 8px; padding: 4px 4px 0; margin: 0; }
  .resum b { font-size: var(--t-titol); font-weight: 700; letter-spacing: -.4px; }
  .resum span { font-size: var(--t-s); color: var(--gris); }
  .grid { background: var(--blanc); border-radius: 14px; padding: 18px 10px; display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 18px 6px; }
  .ins { display: flex; flex-direction: column; align-items: center; gap: 6px; border: 0; background: none; padding: 4px 0; cursor: pointer; border-radius: 14px; transition: transform .45s var(--molla); }
  .ins:active { transform: scale(.93); transition-duration: .08s; }
  .ins-n { font-size: var(--t-xs); font-weight: 600; text-align: center; }
  .ins-s { font-size: var(--t-xs); color: var(--gris); text-align: center; font-variant-numeric: tabular-nums; }
  .vel { position: fixed; inset: 0; background: var(--vel); z-index: 20; animation: fon .25s ease both; }
  .full { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 520px; margin: 0 auto; background: var(--blanc); border-radius: 22px 22px 0 0; padding: 10px 24px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; overscroll-behavior: contain; animation: full .45s var(--molla) both; }
  @keyframes full { from { transform: translateY(100%); } }
  .ansa { width: 36px; height: 5px; border-radius: 5px; background: var(--gris-clar); margin-bottom: 10px; }
  .full h2 { font-size: var(--t-l); font-weight: 700; letter-spacing: -.3px; margin: 0; }
  .he-nom { font-family: 'FrankRuehl', serif; font-size: var(--h-m); color: var(--gris); }
  .full p { font-size: var(--t-m); color: var(--tinta-clara); line-height: 1.4; max-width: 300px; margin: 0; }
  .data { font-size: var(--t-xs); color: var(--gris); }
  .barra-p { width: 220px; height: 6px; border-radius: 6px; background: var(--gris-clar); overflow: hidden; }
  .barra-p b { display: block; height: 100%; background: var(--accent); border-radius: 6px; transform-origin: left; animation: omple .9s var(--suau) .3s both; }
  .full .btn { margin-top: 6px; }
</style>
