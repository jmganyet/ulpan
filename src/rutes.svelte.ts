import { parseRuta, type Ruta } from './rutes'

/** La ruta del hash, al dia amb `hashchange`. Es crida en inicialitzar un component (fa servir $effect). */
export function segueixRuta(): { readonly actual: Ruta } {
  let hash = $state(window.location.hash)
  $effect(() => {
    const al = () => { hash = window.location.hash }
    window.addEventListener('hashchange', al)
    return () => window.removeEventListener('hashchange', al)
  })
  return { get actual() { return parseRuta(hash) } }
}
