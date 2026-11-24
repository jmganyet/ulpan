import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Unitat } from '../src/contingut/tipus'
import { iguals, normalitza } from '../src/hebreu'
import type { Curat } from './genera-contingut'
import { fitxersFluent, llegeixImatge } from '../src/contingut/imatge'

export type ContextValida = { icones: Set<string>; imatges: Set<string>; fluent?: Set<string> }

/** Noms de les icones de Phosphor (duotone) que porta l'app: els SVG copiats a src/icones/. */
export function iconesPhosphor(): Set<string> {
  const d = join(process.cwd(), 'src/icones')
  return new Set(existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)) : [])
}

/** Si la icona és de Phosphor però encara no s'ha copiat a l'app, d'on s'ha de copiar. */
function origenPhosphor(nom: string): string | null {
  const f = join('node_modules/@phosphor-icons/core/assets/duotone', `${nom}-duotone.svg`)
  return existsSync(join(process.cwd(), f)) ? f : null
}

export function imatgesPropies(): Set<string> {
  const d = join(process.cwd(), 'public/imatges')
  return new Set(existsSync(d) ? readdirSync(d) : [])
}

export function imatgesFluent(): Set<string> {
  const d = join(process.cwd(), 'public/imatges/fluent')
  return new Set(existsSync(d) ? readdirSync(d) : [])
}

let ctxDefecte: ContextValida | undefined
const ctx = (): ContextValida => (ctxDefecte ??= { icones: iconesPhosphor(), imatges: imatgesPropies(), fluent: imatgesFluent() })

/** Errors d'una icona: format, i que hi hagi els fitxers. */
function erradaIcona(nom: string, id: string, context: ContextValida): string[] {
  const im = llegeixImatge(nom)
  if (!im) return [`icona «${nom}» (${id}): format desconegut`]
  if (im.tipus === 'fluent' || im.tipus === 'composta')
    return fitxersFluent(im).filter((f) => !context.fluent?.has(f))
      .map((f) => `icona «${nom}» (${id}): no hi ha ${f} a public/imatges/fluent/`)
  if (im.tipus === 'color') return []
  if (im.tipus === 'propia')
    return context.imatges.has(im.fitxer) ? [] : [`icona «${nom}» (${id}): no hi ha el fitxer a public/imatges/`]
  if (context.icones.has(nom)) return []
  const origen = origenPhosphor(nom)
  return [origen ? `icona «${nom}» (${id}): copia ${origen} a src/icones/${nom}.svg` : `icona «${nom}» (${id}): no és una icona de Phosphor`]
}

export function valida(u: Unitat, curat: Curat, context: ContextValida = ctx()): Error[] {
  const err: string[] = []

  // Claus de curat.textos: han de ser un id de Text o l'àlies «pag-NN» del bloc 0.
  const idsText = new Set(u.textos.map((t) => t.id))
  const alies = new Set(u.textos.filter((t) => t.id.endsWith('-b0')).map((t) => t.pagina))
  for (const clau of Object.keys(curat.textos ?? {})) {
    if (!idsText.has(clau) && !alies.has(clau)) err.push(`textos: la clau «${clau}» no correspon a cap text`)
    if (alies.has(clau) && idsText.has(`${clau}-b0`) && curat.textos?.[`${clau}-b0`])
      err.push(`textos: «${clau}» i «${clau}-b0» són el mateix text`)
  }

  const index = (j: string, n: number) => /^\d+$/.test(j) && Number(j) < n

  // Vocals: han de coincidir amb el text del dossier.
  for (const t of u.textos) {
    const nLinies = t.linies.length
    for (const [j, l] of t.linies.entries()) {
      if (l.text.n !== undefined && !iguals(l.text.n, l.text.u))
        err.push(`${t.pagina}, línia ${j + 1}: les vocals no coincideixen amb el dossier («${l.text.n}» / «${l.text.u}»)`)
    }
    const c = curat.textos?.[t.id] ?? (t.id.endsWith('-b0') ? curat.textos?.[t.pagina] : undefined)
    for (const camp of ['vocals', 'ca'] as const)
      for (const j of Object.keys(c?.[camp] ?? {}))
        if (!index(j, nLinies)) err.push(`${t.pagina}, ${camp}: la clau «${j}» no és una línia vàlida (0-${nLinies - 1})`)
    if (c?.qui) {
      const np = c.personatges?.length ?? 0
      if (!np) err.push(`${t.id}: qui sense personatges`)
      if (c.qui.length !== nLinies) err.push(`${t.id}: qui té ${c.qui.length} entrades i el text ${nLinies} línies`)
      for (const [j, q] of c.qui.entries())
        if (!Number.isInteger(q) || q < 0 || q >= np) err.push(`${t.pagina}, línia ${j + 1}: qui (${q}) fora dels personatges`)
    }
  }
  for (const g of u.gramatica)
    for (const [i, e] of g.exemples.entries())
      if (e.text.n !== undefined && !iguals(e.text.n, e.text.u))
        err.push(`gramàtica ${g.id}, exemple ${i + 1}: les vocals no coincideixen`)

  // Exercicis: només material comprovat i existent.
  const material = new Map<string, boolean>() // id → perComprovar
  for (const t of u.textos) for (const l of t.linies) material.set(l.id, l.perComprovar)
  for (const g of u.gramatica) for (const e of g.exemples) material.set(e.id, e.perComprovar)
  for (const p of u.vocabulari) material.set(p.id, p.perComprovar)
  for (const e of u.exercicis) {
    for (const id of e.linies ?? []) {
      if (!material.has(id)) err.push(`exercici ${e.id}: cita «${id}», que no existeix`)
      else if (material.get(id)) err.push(`exercici ${e.id}: cita «${id}», que és per comprovar`)
    }
    if (e.tipus === 'forat' || e.tipus === 'conjugar' || e.tipus === 'comprensio') {
      if (!Number.isInteger(e.correcta) || e.correcta < 0 || e.correcta >= e.opcions.length)
        err.push(`exercici ${e.id}: correcta (${e.correcta}) fora de rang (${e.opcions.length} opcions)`)
      // R23: sense vocals (com es veuen per defecte) les opcions han de ser distintes.
      const vistes = new Map<string, string>()
      for (const o of e.opcions) {
        const k = normalitza(o)
        const abans = vistes.get(k)
        if (abans !== undefined) err.push(`exercici ${e.id}: les opcions «${abans}» i «${o}» són iguals sense vocals`)
        else vistes.set(k, o)
      }
    }
    if (e.tipus === 'construir' && e.ordre.some((i) => !Number.isInteger(i) || i < 0 || i >= e.fitxes.length))
      err.push(`exercici ${e.id}: ordre fora de rang`)
  }

  // Icones.
  const ids = new Set(u.vocabulari.map((p) => p.id))
  for (const [id, nom] of Object.entries(curat.icones ?? {})) {
    if (!ids.has(id)) err.push(`icona de «${id}»: la paraula no existeix`)
    err.push(...erradaIcona(nom, id, context))
  }
  for (const p of u.vocabulari.filter((p) => p.extra || /-x\d+$/.test(p.id)))
    if (p.icona && !curat.icones?.[p.id]) err.push(...erradaIcona(p.icona, p.id, context))

  // Extres.
  for (const [i, p] of (curat.extres?.vocabulari ?? []).entries())
    // Una forma impresa al dossier fora del TSV (p. ex. el present d'una taula de verbs) porta la pàgina i extra: false.
    if (p.extra !== true && !/^pag-\d+$/.test(p.pagina ?? ''))
      err.push(`extres.vocabulari[${i}] («${p.hebreu}»): falta extra: true (o pagina: pag-NN si és del dossier)`)

  return err.map((m) => new Error(`${u.id}: ${m}`))
}
