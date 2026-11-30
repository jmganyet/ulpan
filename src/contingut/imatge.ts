// La il·lustració d'una paraula, segons el camp `icona`:
//   `fluent:<slug>[*2]`          un emoji Fluent pla (public/imatges/fluent/<slug>.svg); amb *2, dos (plurals)
//   `fluent:<mà>+<persona>[*2]`  rajola composta dels pronoms: la persona gran (dues si porta *2), la mà petita a un racó
//   `color:#rrggbb`              una mostra del color (paraules de colors)
//   `propia:<fitxer>.svg`, o el nom d'una icona de Phosphor (interfície i continguts antics)

export type Imatge =
  | { tipus: 'fluent'; slug: string; dues?: boolean }
  | { tipus: 'composta'; ma: string; persona: string; dues: boolean }
  | { tipus: 'color'; hex: string }
  | { tipus: 'propia'; fitxer: string }
  | { tipus: 'phosphor'; nom: string }

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Interpreta el camp `icona`; null si el format no és vàlid. */
export function llegeixImatge(nom: string): Imatge | null {
  if (nom.startsWith('fluent:')) {
    const parts = nom.slice(7).split('+')
    if (parts.length === 1) {
      const dues = parts[0].endsWith('*2')
      const slug = dues ? parts[0].slice(0, -2) : parts[0]
      return SLUG.test(slug) ? (dues ? { tipus: 'fluent', slug, dues } : { tipus: 'fluent', slug }) : null
    }
    if (parts.length !== 2) return null
    const [ma, p] = parts
    const dues = p.endsWith('*2')
    const persona = dues ? p.slice(0, -2) : p
    return SLUG.test(ma) && SLUG.test(persona) ? { tipus: 'composta', ma, persona, dues } : null
  }
  if (nom.startsWith('color:')) {
    const hex = nom.slice(6)
    return /^#[0-9a-fA-F]{6}$/.test(hex) ? { tipus: 'color', hex } : null
  }
  if (nom.startsWith('propia:')) return { tipus: 'propia', fitxer: nom.slice(7) }
  return SLUG.test(nom) ? { tipus: 'phosphor', nom } : null
}

/** Fitxers de public/imatges/fluent/ que necessita una imatge. */
export function fitxersFluent(i: Imatge | null): string[] {
  if (i?.tipus === 'fluent') return [`${i.slug}.svg`]
  if (i?.tipus === 'composta') return [`${i.ma}.svg`, `${i.persona}.svg`]
  return []
}

/** Té il·lustració (no una icona de traç): és la que surt a les preguntes d'imatge. */
export const ilustrada = (nom: string | undefined): boolean => {
  const t = nom ? llegeixImatge(nom)?.tipus : undefined
  return t === 'fluent' || t === 'composta' || t === 'color'
}
