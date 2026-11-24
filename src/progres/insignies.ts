import { teClau } from '../teClau'
import { amb, type Progres } from './srs'
import { diesEstudi, paraulesDominades, ratxa, ratxaMaxima, teXabbat, total } from './diari'

/** El que les regles necessiten saber del contingut. */
export type Context = { /** Paraules de la unitat 1. */ paraulesU01: number }

/** Colors de les medalles: cada un és un parell de tokens (--med-<color>-a i -b, a base.css). */
export type ColorMedalla = 'blau' | 'rosa' | 'verd' | 'groc' | 'lila' | 'taronja' | 'cel'

export type Insignia = {
  id: string; nom: string; he: string; glif: string; desc: string; color: ColorMedalla
  /** Glif llarg (més d'una lletra) o en cursiva: es dibuixa més petit o en una altra lletra. */ forma?: 'llarg' | 'cursiva'
  /** Unitat del progrés («3 de 7 dies»). */ unitat: string
  max: (c: Context) => number
  /** Valor d'ara; la insígnia es guanya quan arriba al màxim. `guanyat` permet regles d'una sola vegada. */
  valor: (p: Progres, ara: number, c: Context) => number
  /** Si la condició es mira sobre el màxim històric i no sobre el valor d'ara (p. ex. les ratxes). */
  assolida?: (p: Progres, ara: number, c: Context) => boolean
}

const vistesU01 = (p: Progres) => Object.keys(p.vist).filter((k) => k.startsWith('u01-')).length

// Les dotze insígnies (Insignies.dc.html). Els noms en hebreu i el valor de les lletres, com a la maqueta.
export const INSIGNIES: Insignia[] = [
  { id: 'alef', nom: 'Alef', he: 'אָלֶף', glif: 'א', color: 'blau', unitat: 'sessions',
    desc: 'La primera sessió d’estudi. Tot comença per la primera lletra.',
    max: () => 1, valor: (p) => total(p, 'sessions') },
  { id: 'xalom', nom: 'Xalom', he: 'שָׁלוֹם', glif: 'שלום', forma: 'llarg', color: 'rosa', unitat: 'paraules',
    desc: 'Has vist totes les paraules de la unitat 1, Presentacions.',
    max: (c) => Math.max(1, c.paraulesU01), valor: (p) => vistesU01(p) },
  { id: 'hai', nom: 'Hai', he: 'חַי', glif: 'חי', color: 'verd', unitat: 'paraules',
    desc: '18 paraules dominades. En hebreu, חי val 18 i vol dir «vida».',
    max: () => 18, valor: (p) => paraulesDominades(p) },
  { id: 'mazal-tov', nom: 'Mazal tov', he: 'מַזָּל טוֹב', glif: 'מ״ט', forma: 'llarg', color: 'groc', unitat: 'sessions',
    desc: 'Una sessió sencera sense cap error.',
    max: () => 1, valor: (p) => total(p, 'perfectes') },
  { id: 'mitja-setmana', nom: 'Mitja setmana', he: 'שְׁלוֹשָׁה יָמִים', glif: 'ג׳', color: 'lila', unitat: 'dies',
    desc: '3 dies seguits estudiant (ג val 3).',
    max: () => 3, valor: (p, ara) => ratxa(p, ara), assolida: (p) => ratxaMaxima(p) >= 3 },
  { id: 'setmana', nom: 'Setmana', he: 'שָׁבוּעַ', glif: 'ז׳', color: 'taronja', unitat: 'dies',
    desc: '7 dies seguits estudiant (ז val 7).',
    max: () => 7, valor: (p, ara) => ratxa(p, ara), assolida: (p) => ratxaMaxima(p) >= 7 },
  { id: 'sense-vocals', nom: 'Sense vocals', he: 'בְּלִי נִקּוּד', glif: 'אבג', forma: 'llarg', color: 'cel', unitat: 'encerts',
    desc: '20 encerts amb les vocals amagades. Com es llegeix l’hebreu de debò.',
    max: () => 20, valor: (p) => total(p, 'senseVocals') },
  { id: 'cursiva', nom: 'Cursiva', he: 'כְּתַב יָד', glif: 'א', forma: 'cursiva', color: 'rosa', unitat: 'exercicis',
    desc: '10 exercicis fets en lletra cursiva, la que s’escriu a mà.',
    max: () => 10, valor: (p) => total(p, 'cursiva') },
  { id: 'orella', nom: 'Orella', he: 'אֹזֶן', glif: 'אוזן', forma: 'llarg', color: 'lila', unitat: 'minuts',
    desc: 'Una hora de pòdcast escoltada.',
    max: () => 60, valor: (p) => total(p, 'minuts') },
  { id: 'xabbat', nom: 'Xabbat', he: 'שַׁבָּת', glif: 'שבת', forma: 'llarg', color: 'blau', unitat: 'setmanes',
    desc: 'Sis dies d’estudi seguits i el setè, descans.',
    max: () => 1, valor: (p, ara) => (teXabbat(p, ara) ? 1 : 0) },
  { id: 'quaranta-dies', nom: 'Quaranta dies', he: 'אַרְבָּעִים יוֹם', glif: 'מ׳', color: 'cel', unitat: 'dies',
    desc: '40 dies d’estudi, com els quaranta dies de Moisès a la muntanya (מ val 40).',
    max: () => 40, valor: (p) => diesEstudi(p) },
  { id: 'fins-a-120', nom: 'Fins a 120', he: 'עַד מֵאָה וְעֶשְׂרִים', glif: 'קכ׳', forma: 'llarg', color: 'verd', unitat: 'paraules',
    desc: '120 paraules dominades. «Fins a 120 anys», el que es desitja en un aniversari.',
    max: () => 120, valor: (p) => paraulesDominades(p) },
]

export type EstatInsignia = { insignia: Insignia; v: number; max: number; pct: number; guanyada: number | null }

/** On és cada insígnia: guanyada (i quan) o el progrés fins a guanyar-la. */
export function estatInsignies(p: Progres, ara: number, c: Context): EstatInsignia[] {
  return INSIGNIES.map((insignia) => {
    const max = insignia.max(c)
    const v = Math.min(max, insignia.valor(p, ara, c))
    const guanyada = teClau(p.insignies, insignia.id) ? p.insignies[insignia.id] : null
    return { insignia, v: guanyada ? max : v, max, pct: guanyada ? 100 : Math.round((v / max) * 100), guanyada }
  })
}

/** Afegeix al progrés les insígnies que s'acaben de guanyar; torna també quines són (per celebrar-les). */
export function actualitzaInsignies(p: Progres, ara: number, c: Context): { progres: Progres; noves: string[] } {
  const noves: string[] = []
  let insignies = p.insignies
  for (const i of INSIGNIES) {
    if (teClau(p.insignies, i.id)) continue
    const fet = i.assolida ? i.assolida(p, ara, c) : i.valor(p, ara, c) >= i.max(c)
    if (!fet) continue
    insignies = amb(insignies, i.id, ara)
    noves.push(i.id)
  }
  return noves.length ? { progres: { ...p, insignies }, noves } : { progres: p, noves }
}

/** La propera per guanyar: la que hi és més a prop. */
export function propera(estat: EstatInsignia[]): EstatInsignia | undefined {
  return estat.filter((e) => !e.guanyada).sort((a, b) => b.pct - a.pct)[0]
}

const SINGULAR: Record<string, string> = { sessions: 'sessió', paraules: 'paraula', dies: 'dia', encerts: 'encert', exercicis: 'exercici', minuts: 'minut', setmanes: 'setmana' }
/** «3 de 7 dies», «0 d'1 sessió», «2 d'11 paraules»: apostrofa davant d'1 i d'11, i el singular quan el total és 1. */
export function textProgres(v: number, max: number, unitat: string): string {
  const de = /^(1|11)$/.test(String(max)) ? "d'" : 'de '
  return `${v} ${de}${max} ${max === 1 ? (SINGULAR[unitat] ?? unitat) : unitat}`
}
