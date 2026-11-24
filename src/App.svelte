<script lang="ts" module>
  import { magatzemLocal, type Magatzem } from './progres/magatzem'
  const MAGATZEM_PER_DEFECTE = magatzemLocal()
</script>

<script lang="ts">
  import { untrack } from 'svelte'
  import { carregaIndex, carregaUnitat, type EntradaIndex } from './contingut/index'
  import type { Unitat as UnitatT } from './contingut/tipus'
  import { marcaVist } from './progres/magatzem'
  import { sumaDia, type Progres } from './progres/srs'
  import { actualitzaInsignies, INSIGNIES } from './progres/insignies'
  import { ambPestanyes, pasDe, pestanyaDe } from './rutes'
  import { segueixRuta } from './rutes.svelte'
  import { carregador } from './carrega.svelte'
  import { avisos } from './avisos.svelte'
  import { escolta } from './escolta/reproductor.svelte'
  import Icona from './peces/Icona.svelte'
  import Pestanyes from './peces/Pestanyes.svelte'
  import Celebracio from './peces/Celebracio.svelte'
  import MiniReproductor from './escolta/MiniReproductor.svelte'
  import Inici from './pantalles/Inici.svelte'
  import Unitat from './pantalles/Unitat.svelte'
  import Vocabulari from './pantalles/Vocabulari.svelte'
  import Exercicis from './pantalles/Exercicis.svelte'
  import Gramatica from './pantalles/Gramatica.svelte'
  import Repas from './pantalles/Repas.svelte'
  import PestanyaRepas from './pantalles/PestanyaRepas.svelte'
  import Escolta from './pantalles/Escolta.svelte'
  import ProgresPantalla from './pantalles/Progres.svelte'
  import Insignies from './pantalles/Insignies.svelte'
  import Conversa from './pantalles/Conversa.svelte'
  import Aviat from './pantalles/Aviat.svelte'
  import Alefat from './pantalles/Alefat.svelte'
  import PracticaLletres from './pantalles/PracticaLletres.svelte'
  import Ajustos from './pantalles/Ajustos.svelte'

  let { magatzem = MAGATZEM_PER_DEFECTE }: { magatzem?: Magatzem } = $props()

  // El magatzem es llegeix un sol cop, en arrencar.
  // svelte-ignore state_referenced_locally
  let progres = $state.raw<Progres>(magatzem.llegeix())
  // svelte-ignore state_referenced_locally
  let recuperat = $state(magatzem.recuperat)
  const ruta = segueixRuta()
  const r = $derived(ruta.actual)
  const index = carregador(() => 'index', carregaIndex)
  const entrades = $derived((index.actual?.valor as EntradaIndex[] | undefined) ?? null)
  const idUnitat = $derived('id' in r ? r.id : null)
  const unitat = carregador(() => idUnitat, () => carregaUnitat(idUnitat!))
  const pestanyes = $derived(ambPestanyes(r))

  // Insígnies acabades de guanyar, per celebrar-les fora de les sessions.
  let perCelebrar = $state<string[]>([])
  const context = $derived({ paraulesU01: entrades?.find((u) => u.id === 'u01')?.paraules ?? 0 })

  /** Cada canvi del progrés es desa i, si ja se sap el contingut, mira si hi ha cap insígnia nova. */
  function canvia(p: Progres) {
    let nou = p
    if (context.paraulesU01 > 0) {
      const a = actualitzaInsignies(p, Date.now(), context)
      nou = a.progres
      if (a.noves.length) perCelebrar = [...perCelebrar, ...a.noves]
    }
    progres = nou
    magatzem.desa(nou)
  }
  // En saber-se el contingut, es miren les insígnies un cop (p. ex. les que ja es tenien abans de la versió 2).
  $effect(() => { if (context.paraulesU01 > 0) untrack(() => canvia(progres)) })
  // Els minuts escoltats a l'Escolta compten per al dia (i per a «Orella»).
  escolta.alMinut(() => canvia(sumaDia(progres, Date.now(), { minuts: 1 })))

  const pas = $derived(pasDe(r))
  // En entrar a una subpantalla d'una unitat, es desa per poder-hi tornar des de l'inici («On ho vas deixar»).
  $effect(() => {
    const id = idUnitat, p = pas
    untrack(() => {
      if (!id || p === null || (progres.darrera?.unitat === id && progres.darrera.pas === p)) return
      canvia({ ...progres, darrera: { unitat: id, pas: p } })
    })
  })
  // Una pantalla nova comença dalt de tot.
  $effect(() => {
    void r
    if (!navigator.userAgent.includes('jsdom')) untrack(() => window.scrollTo(0, 0))
  })

  const veure = (ids: string[]) => {
    const ara = Date.now()
    const p = ids.reduce((acc, id) => marcaVist(acc, id, ara), progres)
    if (p !== progres) canvia(p)
  }
  const celebrada = $derived(perCelebrar.length && pestanyes ? INSIGNIES.find((i) => i.id === perCelebrar[0]) : undefined)
</script>

{#snippet espera()}<p class="petit carregant">Carregant…</p>{/snippet}
{#snippet error(m: string)}<p class="avis error" role="alert">{m}</p>{/snippet}

<div class="marc" class:amb-pestanyes={pestanyes} class:amb-mini={pestanyes && !!escolta.episodi}>
  {#if pestanyes}<Pestanyes actual={pestanyaDe(r)} />{/if}
  <main class="app">
    {#if !magatzem.disponible}<p class="avis" role="status">El progrés no es pot desar en aquest navegador</p>{/if}
    {#if recuperat}<p class="avis" role="status">S'han trobat dades de progrés malmeses; se n'ha desat una còpia i es comença de nou</p>{/if}
    {#if !avisos.enLinia}
      <p class="avis xarxa" role="status"><Icona nom="ui/wifi-slash" mida="20px" />Sense connexió. El progrés es desa en aquest aparell i els sons que ja has escoltat funcionen igual.</p>
    {/if}

    {#if r.pantalla === 'ajustos'}
      <Ajustos {progres} alImportar={(p) => { canvia(p); recuperat = false }} />
    {:else if r.pantalla === 'alefat'}
      <Alefat {progres} />
    {:else if r.pantalla === 'alefat-practica'}
      <PracticaLletres {progres} {canvia} />
    {:else if r.pantalla === 'insignies'}
      <Insignies {progres} {context} />
    {:else if r.pantalla === 'desconeguda'}
      <Aviat />
    {:else if r.pantalla === 'repas' || r.pantalla === 'repas-sessio' || r.pantalla === 'inici' || r.pantalla === 'escolta' || r.pantalla === 'progres'}
      {#if !entrades}
        {#if index.actual?.error}{@render error(index.actual.error)}{:else}{@render espera()}{/if}
      {:else if r.pantalla === 'repas-sessio'}<Repas index={entrades} {progres} {canvia} dificils={r.dificils} />
      {:else if r.pantalla === 'repas'}<PestanyaRepas index={entrades} {progres} />
      {:else if r.pantalla === 'escolta'}<Escolta index={entrades} {progres} />
      {:else if r.pantalla === 'progres'}<ProgresPantalla index={entrades} {progres} {context} />
      {:else}<Inici index={entrades} {progres} />
      {/if}
    {:else if !unitat.actual}
      {@render espera()}
    {:else if unitat.actual.error}
      {@render error(unitat.actual.error)}
    {:else}
      {@const u = unitat.actual.valor as UnitatT}
      {#if r.pantalla === 'unitat'}<Unitat unitat={u} {progres} />
      {:else if r.pantalla === 'vocabulari'}<Vocabulari unitat={u} alVeure={veure} />
      {:else if r.pantalla === 'gramatica'}<Gramatica unitat={u} n={r.n} />
      {:else if r.pantalla === 'exercicis'}<Exercicis unitat={u} {progres} {canvia} />
      {:else if r.pantalla === 'text'}<Conversa unitat={u} pag={r.pag} />
      {/if}
    {/if}
  </main>
  {#if pestanyes && escolta.episodi && r.pantalla !== 'escolta'}<MiniReproductor />{/if}
  {#if avisos.toast}<p class="toast" role="status"><Icona nom="ui/speaker-slash" mida="18px" />{avisos.toast}</p>{/if}
  {#if celebrada}
    {#key celebrada.id}
      <Celebracio insignia={celebrada} alAcabar={() => { perCelebrar = perCelebrar.slice(1) }} />
    {/key}
  {/if}
</div>

<style>
  /* Mòbil: una columna amb la barra de pestanyes a baix. Amb pestanyes, es deixa lloc a sota per a la barra
     (i per al minireproductor, si n'hi ha). */
  .app { max-width: var(--columna); margin: 0 auto; padding: calc(4px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; position: relative; }
  .amb-pestanyes .app { padding-bottom: calc(100px + env(safe-area-inset-bottom)); }
  .amb-mini .app { padding-bottom: calc(170px + env(safe-area-inset-bottom)); }
  .carregant { padding-top: 40px; text-align: center; }
  .xarxa { display: flex; align-items: center; gap: 8px; animation: puja .35s var(--suau) both; }
  .toast { position: fixed; left: 50%; bottom: calc(104px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 30; margin: 0; display: flex; align-items: center; gap: 8px; white-space: nowrap; background: var(--toast); color: var(--sobre-color); border-radius: 99px; padding: 10px 16px; font-size: var(--t-s); animation: puja .35s var(--suau) both; }
  /* iPad i Mac: la barra lateral a l'esquerra i el contingut en una columna de lectura */
  @media (min-width: 768px) {
    .amb-pestanyes { padding-left: var(--lateral); }
    .app { padding-top: 24px; padding-left: 32px; padding-right: 32px; }
    .amb-pestanyes .app { padding-bottom: 60px; }
    .amb-mini .app { padding-bottom: 120px; }
    .toast { bottom: 40px; }
    .amb-pestanyes .toast { left: calc(50% + var(--lateral) / 2); }
  }
</style>
