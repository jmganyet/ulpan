<script lang="ts">
  import { untrack } from 'svelte'
  import type { Unitat } from '../contingut/tipus'
  import Capcalera from '../peces/Capcalera.svelte'
  import OpcionsLectura from '../peces/OpcionsLectura.svelte'
  import TargetaParaula from '../peces/TargetaParaula.svelte'

  let { unitat: u, alVeure }: { unitat: Unitat; alVeure?: (ids: string[]) => void } = $props()

  // Les paraules de la llista queden vistes (un cop per unitat).
  $effect(() => {
    const vocabulari = u.vocabulari
    untrack(() => alVeure?.(vocabulari.filter((p) => !p.perComprovar).map((p) => p.id)))
  })
</script>

<div>
  <Capcalera color={u.color} enrere="#/u/{u.id}" enrereText={u.titol} titol="Vocabulari">
    {#snippet eines()}<OpcionsLectura ambTranslit petit />{/snippet}
  </Capcalera>
  <div class="targetes">
    {#each u.vocabulari as p (p.id)}<TargetaParaula paraula={p} color={u.color} fila />{/each}
  </div>
</div>

<style>
  .targetes { display: flex; flex-direction: column; gap: 8px; }
</style>
