<script lang="ts" module>
  import type { EntradaIndex } from '../contingut/index'

  /** La unitat d'un id de progrés (paraula «uNN-…» o exercici d'una pàgina de la unitat). */
  export function unitatDe(id: string, index: EntradaIndex[]): EntradaIndex | undefined {
    return index.find((u) => id.startsWith(`${u.id}-`) || u.pagines.some((p) => id === p || id.startsWith(`${p}-`)))
  }

  /** «d'unitat 1 (8) i unitat 2 (4)»: d'on surten les fitxes que toquen. */
  export function procedencia(ids: string[], index: EntradaIndex[]): string {
    const n = new Map<EntradaIndex, number>()
    for (const id of ids) { const u = unitatDe(id, index); if (u) n.set(u, (n.get(u) ?? 0) + 1) }
    const parts = [...n].sort((a, b) => a[0].num - b[0].num).map(([u, k]) => `unitat ${u.num} (${k})`)
    if (parts.length === 0) return ''
    return `d'${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} i ${parts.at(-1)}` : parts[0]}`
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte'
  import { carregaUnitat, idConegut } from '../contingut/index'
  import type { Paraula, Unitat } from '../contingut/tipus'
  import { textParaula } from '../contingut/formes'
  import { pendents, type Progres } from '../progres/srs'
  import { minutsDe, previsio } from '../progres/diari'
  import { esDificil } from '../exercicis/sessio'
  import Compta from '../peces/Compta.svelte'
  import GranCap from '../peces/GranCap.svelte'
  import Icona from '../peces/Icona.svelte'
  import Interruptor from '../peces/Interruptor.svelte'

  type Props = { index: EntradaIndex[]; progres: Progres; ara?: number; carrega?: (id: string) => Promise<Unitat> }
  let { index, progres, ara = Date.now(), carrega = carregaUnitat }: Props = $props()

  const venc = $derived(pendents(progres, ara).filter((id) => idConegut(id, index)))
  const dema = $derived(previsio(progres, ara, 2, (id) => idConegut(id, index))[1])
  let nomesDificils = $state(false)
  /** Les paraules difícils, de més errors a menys. */
  const dificils = $derived(Object.entries(progres.fitxes).filter(([id, f]) => /^u\d+-/.test(id) && idConegut(id, index) && esDificil(f))
    .sort((a, b) => b[1].errors - a[1].errors).slice(0, 8))

  // Per escriure les difícils cal el vocabulari de les seves unitats.
  let paraules = $state.raw<Map<string, Paraula>>(new Map())
  $effect(() => {
    const ids = [...new Set(dificils.map(([id]) => id.split('-')[0]))]
    if (ids.length === 0) return
    let viu = true
    untrack(() => Promise.all(ids.map((id) => carrega(id)))).then(
      (us) => { if (viu) paraules = new Map(us.flatMap((u) => u.vocabulari).map((p) => [p.id, p])) },
      () => { /* sense xarxa: la llista no es pot escriure */ },
    )
    return () => { viu = false }
  })
</script>

<GranCap titol="Repàs" />
{#if venc.length === 0 && !nomesDificils}
  <div class="buit">
    <span class="ic-buit" aria-hidden="true"><Icona nom="ui/check" mida="36px" /></span>
    <h2>Ho tens tot al dia</h2>
    <p>{dema > 0 ? (dema === 1 ? 'Demà en tornarà una. ' : `Demà en tornaran ${dema}. `) : ''}Mentrestant, pots aprendre'n de noves.</p>
    <a class="btn sec pr" href="#/repas/sessio">Aprèn paraules noves</a>
  </div>
{:else}
  <section class="repas">
    <p class="etiq">{nomesDificils ? 'Paraules difícils' : 'Toca repassar avui'}</p>
    <p class="xifra"><Compta valor={nomesDificils ? dificils.length : venc.length} /> <span>paraules</span></p>
    <p class="nota">Uns {minutsDe(nomesDificils ? dificils.length : venc.length)} minuts{!nomesDificils && procedencia(venc, index) ? ` · ${procedencia(venc, index)}` : ''}</p>
    <a class="btn pr" href={nomesDificils ? '#/repas/dificils' : '#/repas/sessio'}>Comença el repàs</a>
  </section>
{/if}
{#if dificils.length > 0}
  <div class="grup"><Interruptor actiu={nomesDificils} alCanviar={(v) => { nomesDificils = v }} nom="Només les difícils" explicacio="Les que has fallat més d'un cop" /></div>
  <h2 class="seccio">Paraules difícils</h2>
  <ul class="grup">
    {#each dificils as [id, f] (id)}
      {@const w = paraules.get(id)}
      {@const u = unitatDe(id, index)}
      <li><a class="f fila" href="#/u/{u?.id}/vocabulari">
        <span class="f-t">
          {#if w}<span><span class="he" lang="he" dir="rtl">{textParaula(w)}</span> · {w.ca}</span>{:else}<span>Unitat {u?.num}</span>{/if}
          <span class="f-sec">{f.errors} errors de {f.encerts + f.errors}</span>
        </span>
      </a></li>
    {/each}
  </ul>
{/if}
<p class="peu-seccio">El repàs tria les paraules segons quan les vas encertar per última vegada: com més les encertes, més tarden a tornar.</p>

<style>
  .repas { background: var(--blanc); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 2px; }
  .repas p { margin: 0; }
  .xifra { font-size: var(--t-xifra); font-weight: 700; letter-spacing: -.5px; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .xifra > span:last-child { font-size: var(--t-m); font-weight: 400; color: var(--gris); letter-spacing: 0; }
  .nota { font-size: var(--t-s); color: var(--gris); margin-bottom: 10px !important; }
  li + li .f::before { content: ''; position: absolute; top: 0; left: 14px; right: 0; height: .5px; background: var(--filet); }
  .he { font-family: 'FrankRuehl', serif; font-size: var(--h-s); }
  .buit { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 48px 24px 24px; }
  .ic-buit { width: 72px; height: 72px; border-radius: 50%; background: var(--accent-suau); color: var(--accent); display: grid; place-items: center; animation: pop .6s var(--molla) both; }
  .buit h2 { font-size: var(--t-l); font-weight: 700; margin: 0; }
  .buit p { margin: 0; color: var(--gris); font-size: var(--t-m); line-height: 1.4; }
  .buit .btn { width: auto; margin-top: 8px; padding: 0 20px; }
</style>
