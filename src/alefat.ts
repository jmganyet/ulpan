import type { Pas, Rng } from './exercicis/sessio'
import { barreja } from './exercicis/sessio'
import type { Progres } from './progres/srs'
import { teClau } from './teClau'

/** Les 22 lletres: glif, nom i so (amb la transcripció que fa servir l'app). */
export type Lletra = { g: string; nom: string; so: string }
export const LLETRES: Lletra[] = [
  { g: 'א', nom: 'alef', so: 'muda' }, { g: 'ב', nom: 'bet', so: '«b» o «v»' }, { g: 'ג', nom: 'guímel', so: '«g»' },
  { g: 'ד', nom: 'dàlet', so: '«d»' }, { g: 'ה', nom: 'he', so: '«h»' }, { g: 'ו', nom: 'vav', so: '«v»' },
  { g: 'ז', nom: 'zàin', so: '«z»' }, { g: 'ח', nom: 'het', so: '«kh»' }, { g: 'ט', nom: 'tet', so: '«t»' },
  { g: 'י', nom: 'iod', so: '«i»' }, { g: 'כ', nom: 'kaf', so: '«k» o «kh»' }, { g: 'ל', nom: 'làmed', so: '«l»' },
  { g: 'מ', nom: 'mem', so: '«m»' }, { g: 'נ', nom: 'nun', so: '«n»' }, { g: 'ס', nom: 'sàmekh', so: '«s»' },
  { g: 'ע', nom: 'àin', so: 'muda' }, { g: 'פ', nom: 'pe', so: '«p» o «f»' }, { g: 'צ', nom: 'tsadi', so: '«ts»' },
  { g: 'ק', nom: 'kof', so: '«k»' }, { g: 'ר', nom: 'reix', so: '«r»' }, { g: 'ש', nom: 'xin', so: '«sh» o «s»' },
  { g: 'ת', nom: 'tav', so: '«t»' },
]
export const FINALS: Lletra[] = [
  { g: 'ך', nom: 'kaf final', so: '«kh»' }, { g: 'ם', nom: 'mem final', so: '«m»' }, { g: 'ן', nom: 'nun final', so: '«n»' },
  { g: 'ף', nom: 'pe final', so: '«f»' }, { g: 'ץ', nom: 'tsadi final', so: '«ts»' },
]

/** Id de progrés d'una lletra (no és de cap unitat: el repàs i l'inici no el compten). */
export const idLletra = (l: Lletra) => `alefat-${l.nom.replace(/\s+/g, '-')}`
export const lletraDe = (id: string) => [...LLETRES, ...FINALS].find((l) => idLletra(l) === id)

/** Com la portes: la reconeixes (caixa 3 o més), encara dubtes (contestada), o per practicar. */
export function dominiLletra(p: Progres, l: Lletra): 'reconeixes' | 'dubtes' | 'practicar' {
  const id = idLletra(l)
  if (!teClau(p.fitxes, id)) return 'practicar'
  return p.fitxes[id].caixa >= 3 ? 'reconeixes' : 'dubtes'
}

/** Una tanda de `n` lletres: primer les que no reconeixes, barrejades. */
export function sessioLletres(p: Progres, n = 10, rng: Rng = Math.random): Pas[] {
  const ordre = (l: Lletra) => ({ practicar: 0, dubtes: 1, reconeixes: 2 })[dominiLletra(p, l)]
  const triades = barreja(LLETRES, rng).sort((a, b) => ordre(a) - ordre(b)).slice(0, n)
  return barreja(triades, rng).map((l) => ({ tipus: 'lletra', ref: idLletra(l) }))
}
