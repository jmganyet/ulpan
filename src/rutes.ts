export type Ruta =
  | { pantalla: 'inici' }
  | { pantalla: 'unitat'; id: string }
  | { pantalla: 'vocabulari'; id: string }
  | { pantalla: 'gramatica'; id: string; n: string }
  | { pantalla: 'exercicis'; id: string }
  | { pantalla: 'text'; id: string; pag: string }
  | { pantalla: 'repas' }
  | { pantalla: 'repas-sessio'; dificils: boolean }
  | { pantalla: 'escolta' }
  | { pantalla: 'progres' }
  | { pantalla: 'insignies' }
  | { pantalla: 'alefat' }
  | { pantalla: 'alefat-practica' }
  | { pantalla: 'ajustos' }
  | { pantalla: 'desconeguda' }

/** Rutes d'una sola peça (o dues) sense paràmetres. */
const FIXES: Record<string, Ruta> = {
  repas: { pantalla: 'repas' },
  'repas/sessio': { pantalla: 'repas-sessio', dificils: false },
  'repas/dificils': { pantalla: 'repas-sessio', dificils: true },
  escolta: { pantalla: 'escolta' },
  progres: { pantalla: 'progres' },
  'progres/insignies': { pantalla: 'insignies' },
  alefat: { pantalla: 'alefat' },
  'alefat/practica': { pantalla: 'alefat-practica' },
  ajustos: { pantalla: 'ajustos' },
}

export function parseRuta(hash: string): Ruta {
  const t = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (t.length === 0) return { pantalla: 'inici' }
  const fixa = FIXES[t.join('/')]
  if (fixa && Object.hasOwn(FIXES, t.join('/'))) return fixa
  if (t[0] === 'u' && t[1]) {
    const id = t[1]
    if (t.length === 2) return { pantalla: 'unitat', id }
    if (t[2] === 'vocabulari' && t.length === 3) return { pantalla: 'vocabulari', id }
    if (t[2] === 'exercicis' && t.length === 3) return { pantalla: 'exercicis', id }
    if (t[2] === 'gramatica' && t[3] && t.length === 4) return { pantalla: 'gramatica', id, n: t[3] }
    if (t[2] === 'text' && t[3] && t.length === 4) return { pantalla: 'text', id, pag: t[3] }
  }
  return { pantalla: 'desconeguda' }
}

/** Camí d'una subpantalla d'unitat (p. ex. «text/pag-28»), o null si no n'és cap. */
export function pasDe(r: Ruta): string | null {
  switch (r.pantalla) {
    case 'vocabulari': case 'exercicis': return r.pantalla
    case 'gramatica': return `gramatica/${r.n}`
    case 'text': return `text/${r.pag}`
    default: return null
  }
}

export type Pestanya = 'apren' | 'repas' | 'escolta' | 'progres'

/** La pestanya on viu cada pantalla (la que queda marcada a la barra). */
export function pestanyaDe(r: Ruta): Pestanya {
  switch (r.pantalla) {
    case 'repas': case 'repas-sessio': return 'repas'
    case 'escolta': return 'escolta'
    case 'progres': case 'insignies': return 'progres'
    default: return 'apren'
  }
}

/** Les pantalles d'exercici i els diàlegs (amb la seva barra de so) van sense barra de pestanyes, com a la maqueta. */
export function ambPestanyes(r: Ruta): boolean {
  return !['exercicis', 'repas-sessio', 'alefat-practica', 'text'].includes(r.pantalla)
}
