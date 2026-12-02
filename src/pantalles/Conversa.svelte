<script lang="ts">
  import type { Text, Unitat } from '../contingut/tipus'
  import BlocText from '../conversa/BlocText.svelte'
  import { diccionariDe } from '../transcripcio'
  import { dependenciesAudio } from '../conversa/dependenciesAudio'
  import type { Deps } from '../conversa/reproductor'
  import Capcalera from '../peces/Capcalera.svelte'

  /** Tots els textos (blocs) d'una pàgina, cadascun amb el seu reproductor. */
  let { unitat, pag, deps }: { unitat: Unitat; pag: string; /** Injectable als tests. */ deps?: Deps } = $props()
  const reals = $derived(deps ?? dependenciesAudio())
  const diccionari = $derived(diccionariDe(unitat.vocabulari))
  const blocs = $derived(unitat.textos.filter((t) => t.pagina === pag))
  const titol = (t: Text) => t.titol.u || t.titol.ca
</script>

<div class="conversa-pantalla" style:--color-unitat={unitat.color}>
  <!-- Capçalera d'una línia: el títol del text ja hi és, al bloc (no es repeteix a la vista) -->
  <Capcalera color={unitat.color} enrere="#/u/{unitat.id}" enrereText="Unitat {unitat.num}" titolAmagat
    titol={blocs[0] ? titol(blocs[0]) : unitat.titol} nota="pàg. {Number(pag.replace(/\D/g, '')) || pag}" />
  {#if blocs.length === 0}<p class="petit">No hi ha cap text en aquesta pàgina.</p>{/if}
  {#each blocs as t (t.id)}<BlocText text={t} deps={reals} {diccionari} />{/each}
</div>
