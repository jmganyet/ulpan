<script lang="ts">
  import type { Unitat } from '../contingut/tipus'
  import type { Progres } from '../progres/srs'
  import Capcalera from '../peces/Capcalera.svelte'
  import SessioPantalla from '../exercicis/SessioPantalla.svelte'
  import { sessioUnitat } from '../exercicis/sessio'

  let { unitat: u, progres, canvia }: { unitat: Unitat; progres: Progres; canvia: (p: Progres) => void } = $props()
  // La sessió es tria un sol cop, en entrar.
  // svelte-ignore state_referenced_locally
  const passos = sessioUnitat(u, progres)
</script>

{#if passos.length === 0}
  <Capcalera color={u.color} enrere="#/u/{u.id}" enrereText="Unitat {u.num}" titol="Exercicis" />
  <p class="avis">No hi ha res per practicar en aquesta unitat ara mateix.</p>
{:else}
  <SessioPantalla titol={u.titol} color={u.color} enrere="#/u/{u.id}" {passos} unitats={[u]} {progres} {canvia} subtitol="{u.titol} · exercicis" />
{/if}
