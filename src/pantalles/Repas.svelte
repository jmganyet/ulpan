<script lang="ts">
  import { untrack } from 'svelte'
  import { carregaUnitat, type EntradaIndex } from '../contingut/index'
  import type { Unitat } from '../contingut/tipus'
  import type { Progres } from '../progres/srs'
  import SessioPantalla from '../exercicis/SessioPantalla.svelte'
  import { sessioRepas, type Pas } from '../exercicis/sessio'

  type Props = {
    index: EntradaIndex[]; progres: Progres; canvia: (p: Progres) => void
    minuts?: number; ara?: number; carrega?: (id: string) => Promise<Unitat>
  }
  let { index, progres, canvia, minuts = 5, ara = Date.now(), carrega = carregaUnitat }: Props = $props()

  type Estat = { unitats: Unitat[]; passos: Pas[] } | { error: string } | null
  let estat = $state.raw<Estat>(null)
  // Es carreguen totes les unitats i es tria la sessió un sol cop, en entrar.
  $effect(() => {
    let viu = true
    untrack(() => Promise.all(index.map((u) => carrega(u.id)))).then(
      (unitats) => { if (viu) estat = { unitats, passos: untrack(() => sessioRepas(unitats, progres, ara, minuts)) } },
      (e: Error) => { if (viu) estat = { error: e.message } },
    )
    return () => { viu = false }
  })
</script>

{#if !estat}
  <p class="petit">Carregant…</p>
{:else if 'error' in estat}
  <p class="avis error" role="alert">{estat.error}</p>
{:else if estat.passos.length === 0}
  <div class="sessio">
    <a class="enrere" href="#/">‹ Inici</a>
    <h1>Repàs ràpid</h1>
    <p class="avis">Res per repassar ara mateix. Mira el vocabulari d'alguna unitat per començar.</p>
  </div>
{:else}
  <SessioPantalla titol="Repàs ràpid" color="var(--tinta)" enrere="#/" passos={estat.passos} unitats={estat.unitats} {progres} {canvia} />
{/if}

<style>
  .sessio { padding-top: 8px; }
</style>
