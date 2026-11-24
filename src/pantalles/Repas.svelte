<script lang="ts">
  import { untrack } from 'svelte'
  import { carregaUnitat, type EntradaIndex } from '../contingut/index'
  import type { Unitat } from '../contingut/tipus'
  import type { Progres } from '../progres/srs'
  import Capcalera from '../peces/Capcalera.svelte'
  import SessioPantalla from '../exercicis/SessioPantalla.svelte'
  import { sessioDificils, sessioRepas, type Pas } from '../exercicis/sessio'

  type Props = {
    index: EntradaIndex[]; progres: Progres; canvia: (p: Progres) => void
    /** Només les paraules difícils (les fallades més d'un cop). */ dificils?: boolean
    minuts?: number; ara?: number; carrega?: (id: string) => Promise<Unitat>
  }
  let { index, progres, canvia, dificils = false, minuts = 5, ara = Date.now(), carrega = carregaUnitat }: Props = $props()

  type Estat = { unitats: Unitat[]; passos: Pas[] } | { error: string } | null
  let estat = $state.raw<Estat>(null)
  // Es carreguen totes les unitats i es tria la sessió un sol cop, en entrar.
  $effect(() => {
    let viu = true
    untrack(() => Promise.all(index.map((u) => carrega(u.id)))).then(
      (unitats) => {
        if (!viu) return
        const passos = untrack(() => (dificils ? sessioDificils(unitats, progres) : sessioRepas(unitats, progres, ara, minuts)))
        estat = { unitats, passos }
      },
      (e: Error) => { if (viu) estat = { error: e.message } },
    )
    return () => { viu = false }
  })
  const titol = $derived(dificils ? 'Paraules difícils' : 'Repàs')
</script>

{#if !estat}
  <p class="petit">Carregant…</p>
{:else if 'error' in estat}
  <p class="avis error" role="alert">{estat.error}</p>
{:else if estat.passos.length === 0}
  <Capcalera enrere="#/repas" enrereText="Repàs" {titol} />
  <p class="avis">Res per repassar ara mateix. Mira el vocabulari d'alguna unitat per començar.</p>
{:else}
  <SessioPantalla {titol} color="var(--accent)" enrere="#/repas" passos={estat.passos} unitats={estat.unitats} {progres} {canvia} subtitol="Repàs" />
{/if}
