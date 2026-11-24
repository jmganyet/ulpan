/** Durada de la sortida d'un full: un petit salt amunt i avall (com quan entra, però a l'inrevés). */
export const SORTIDA_MS = 380

/** Tanca un full amb l'animació de sortida: marca `tancant`, i passat el temps crida `fi`.
 *  Amb «Reduir el moviment» (o sense matchMedia, com a les proves) tanca de seguida. */
export function tancaAmbSortida(marca: (b: boolean) => void, fi: () => void): void {
  const reduit = typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduit) { fi(); return }
  marca(true)
  setTimeout(() => { marca(false); fi() }, SORTIDA_MS)
}
