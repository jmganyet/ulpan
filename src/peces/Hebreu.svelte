<script lang="ts">
  import type { Hebreu as HebreuT } from '../contingut/tipus'
  import { treuVocals } from '../hebreu'
  import { pref } from '../preferencies.svelte'
  import EnLletra from './EnLletra.svelte'
  import Marques from './Marques.svelte'

  type Props = {
    valor: HebreuT; /** Força les vocals (vocabulari) sense mirar la preferència. */ sempreVocals?: boolean; classe?: string
    /** Mots que s'han de subratllar (es comparen sense vocals, i per tant valen amb vocals o sense). */
    subratllat?: string[]
  }
  let { valor, sempreVocals = false, classe, subratllat }: Props = $props()

  const lletres = (s: string) => treuVocals(s).replace(/[^א-ת]/g, '')

  /** Parteix el text en mots i separa dels que hi ha a `clau` la puntuació del voltant (que no es subratlla). */
  function trossos(text: string, clau: Set<string>): (string | [string, string, string])[] {
    return text.split(/(\s+)/).map((tros) => {
      if (!clau.has(lletres(tros))) return tros
      const m = /^([^א-ת]*)(.*?)([^א-ת֑-ׇ]*)$/.exec(tros)!
      return [m[1], m[2], m[3]]
    })
  }

  const ambVocals = $derived(sempreVocals || pref.vocals)
  const text = $derived(ambVocals ? (valor.n ?? valor.u) : valor.u)
  const clau = $derived(new Set((subratllat ?? []).flatMap((s) => s.split(/\s+/)).map(lletres).filter(Boolean)))
</script>

{#snippet contingut()}{#if clau.size}{#each trossos(text, clau) as t}{#if typeof t === 'string'}{t}{:else}{t[0]}<u>{t[1]}</u>{t[2]}{/if}{/each}{:else}{text}{/if}{/snippet}

<EnLletra lletra={pref.lletra} {classe}>{@render contingut()}</EnLletra>{#if ambVocals && valor.n !== undefined}<Marques extra={valor.extraVocals} />{/if}
