import { untrack } from 'svelte'

export type Carregat<T> = { clau: string; valor?: T; error?: string }

/** Carrega un recurs cada cop que canvia la clau (null: res); torna el resultat només si és de la clau d'ara.
 *  Es crida en inicialitzar un component (fa servir $effect). */
export function carregador<T>(clau: () => string | null, carrega: () => Promise<T>): { readonly actual: Carregat<T> | null } {
  let estat = $state.raw<Carregat<T> | null>(null)
  $effect(() => {
    const c = clau()
    if (c === null) return
    let viu = true
    untrack(carrega).then(
      (valor) => { if (viu) estat = { clau: c, valor } },
      (e: Error) => { if (viu) estat = { clau: c, error: e.message } },
    )
    return () => { viu = false }
  })
  return { get actual() { return estat && estat.clau === clau() ? estat : null } }
}
