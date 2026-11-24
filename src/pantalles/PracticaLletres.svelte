<script lang="ts">
  import type { Progres } from '../progres/srs'
  import { sessioLletres } from '../alefat'
  import SessioPantalla from '../exercicis/SessioPantalla.svelte'

  let { progres, canvia }: { progres: Progres; canvia: (p: Progres) => void } = $props()
  // La tanda es tria un sol cop, en entrar.
  // svelte-ignore state_referenced_locally
  const passos = sessioLletres(progres)
</script>

<SessioPantalla titol="Lletres" color="var(--accent)" enrere="#/alefat" {passos} unitats={[]} {progres} {canvia} subtitol="Alefat · lletres" />
