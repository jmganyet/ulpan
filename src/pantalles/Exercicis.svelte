<script lang="ts">
  import type { Unitat } from '../contingut/tipus'
  import type { Progres } from '../progres/srs'
  import SessioPantalla from '../exercicis/SessioPantalla.svelte'
  import { sessioUnitat } from '../exercicis/sessio'

  let { unitat: u, progres, canvia }: { unitat: Unitat; progres: Progres; canvia: (p: Progres) => void } = $props()
  // La sessió es tria un sol cop, en entrar.
  // svelte-ignore state_referenced_locally
  const passos = sessioUnitat(u, progres)
</script>

{#if passos.length === 0}
  <div class="sessio">
    <a class="enrere" href="#/u/{u.id}">‹ {u.titol}</a>
    <h1>Exercicis</h1>
    <p class="avis">No hi ha res per practicar en aquesta unitat ara mateix.</p>
  </div>
{:else}
  <SessioPantalla titol="Exercicis · {u.titol}" color={u.color} enrere="#/u/{u.id}" {passos} unitats={[u]} {progres} {canvia} />
{/if}

<style>
  .sessio { padding-top: 8px; }
</style>
