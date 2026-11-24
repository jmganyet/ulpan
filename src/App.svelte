<script lang="ts" module>
  import { magatzemLocal, type Magatzem } from './progres/magatzem'
  const MAGATZEM_PER_DEFECTE = magatzemLocal()
</script>

<script lang="ts">
  import { untrack } from 'svelte'
  import { carregaIndex, carregaUnitat, type EntradaIndex } from './contingut/index'
  import type { Unitat as UnitatT } from './contingut/tipus'
  import { marcaVist } from './progres/magatzem'
  import type { Progres } from './progres/srs'
  import { pasDe } from './rutes'
  import { segueixRuta } from './rutes.svelte'
  import { carregador } from './carrega.svelte'
  import Icona from './peces/Icona.svelte'
  import Inici from './pantalles/Inici.svelte'
  import Unitat from './pantalles/Unitat.svelte'
  import Vocabulari from './pantalles/Vocabulari.svelte'
  import Exercicis from './pantalles/Exercicis.svelte'
  import Gramatica from './pantalles/Gramatica.svelte'
  import Repas from './pantalles/Repas.svelte'
  import Conversa from './pantalles/Conversa.svelte'
  import Aviat from './pantalles/Aviat.svelte'
  import Alefat from './pantalles/Alefat.svelte'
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
  const idUnitat = $derived('id' in r ? r.id : null)
  const unitat = carregador(() => idUnitat, () => carregaUnitat(idUnitat!))

  const canvia = (p: Progres) => { progres = p; magatzem.desa(p) }
  const pas = $derived(pasDe(r))
  // En entrar a una subpantalla d'una unitat, es desa per poder-hi tornar des de l'inici («On ho vas deixar»).
  $effect(() => {
    const id = idUnitat, p = pas
    untrack(() => {
      if (!id || p === null || (progres.darrera?.unitat === id && progres.darrera.pas === p)) return
      canvia({ ...progres, darrera: { unitat: id, pas: p } })
    })
  })
  const veure = (ids: string[]) => {
    const ara = Date.now()
    const p = ids.reduce((acc, id) => marcaVist(acc, id, ara), progres)
    if (p !== progres) canvia(p)
  }
</script>

{#snippet espera()}<p class="petit">Carregant…</p>{/snippet}
{#snippet error(m: string)}<p class="avis error" role="alert">{m}</p>{/snippet}

<main class="app">
  {#if r.pantalla === 'inici'}<a class="engranatge" href="#/ajustos" aria-label="Ajustos"><Icona nom="gear-six" /></a>{/if}
  {#if !magatzem.disponible}<p class="avis" role="status">El progrés no es pot desar en aquest navegador</p>{/if}
  {#if recuperat}<p class="avis" role="status">S'han trobat dades de progrés malmeses; se n'ha desat una còpia i es comença de nou</p>{/if}

  {#if r.pantalla === 'ajustos'}
    <Ajustos {progres} alImportar={(p) => { canvia(p); recuperat = false }} />
  {:else if r.pantalla === 'alefat'}
    <Alefat />
  {:else if r.pantalla === 'desconeguda'}
    <Aviat />
  {:else if r.pantalla === 'repas' || r.pantalla === 'inici'}
    {#if !index.actual}{@render espera()}
    {:else if index.actual.error}{@render error(index.actual.error)}
    {:else if r.pantalla === 'repas'}<Repas index={index.actual.valor as EntradaIndex[]} {progres} {canvia} />
    {:else}<Inici index={index.actual.valor as EntradaIndex[]} {progres} />
    {/if}
  {:else if !unitat.actual}
    {@render espera()}
  {:else if unitat.actual.error}
    {@render error(unitat.actual.error)}
  {:else}
    {@const u = unitat.actual.valor as UnitatT}
    {#if r.pantalla === 'unitat'}<Unitat unitat={u} />
    {:else if r.pantalla === 'vocabulari'}<Vocabulari unitat={u} alVeure={veure} />
    {:else if r.pantalla === 'gramatica'}<Gramatica unitat={u} n={r.n} />
    {:else if r.pantalla === 'exercicis'}<Exercicis unitat={u} {progres} {canvia} />
    {:else if r.pantalla === 'text'}<Conversa unitat={u} pag={r.pag} />
    {/if}
  {/if}
</main>

<style>
  .engranatge { position: absolute; top: 18px; right: 16px; font-size: var(--ic); color: var(--gris); text-decoration: none; }
  @media (hover: hover) { .engranatge:hover { color: var(--tinta); } }
</style>
