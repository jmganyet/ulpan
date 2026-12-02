/**
 * Transcripció en lletres llatines d'un text hebreu amb vocals (nikud), amb la convenció del vocabulari de l'app:
 * ḥ per a ח, kh per a la כ sense dagueix, sh, ts; sense marcar l'accent. Si un mot és al vocabulari (amb les
 * mateixes vocals), se n'agafa la transcripció del dossier. Sense vocals no es pot transcriure: torna ''.
 */
const SHVA = 'ְ', HATAF_A = 'ֲ', HATAF_E = 'ֱ', HATAF_O = 'ֳ', HIRIQ = 'ִ', TSERE = 'ֵ', SEGOL = 'ֶ', PATAH = 'ַ'
const KAMATS = 'ָ', HOLAM = 'ֹ', HOLAM_V = 'ֺ', KUBUTS = 'ֻ', DAGUEIX = 'ּ', SHIN = 'ׁ', SIN = 'ׂ'
const VOCAL: Record<string, string> = { [PATAH]: 'a', [KAMATS]: 'a', [HATAF_A]: 'a', [TSERE]: 'e', [SEGOL]: 'e', [HATAF_E]: 'e', [HIRIQ]: 'i', [HOLAM]: 'o', [HOLAM_V]: 'o', [HATAF_O]: 'o', [KUBUTS]: 'u' }
const LLETRA = /[א-ת]/
const NIKUD = /[֑-ׇ]/

type Sil = { c: string; marques: string }

function lletres(mot: string): Sil[] {
  const out: Sil[] = []
  for (const ch of mot) {
    if (LLETRA.test(ch)) out.push({ c: ch, marques: '' })
    else if (NIKUD.test(ch) && out.length) out[out.length - 1].marques += ch
  }
  return out
}

/** Consonant (o vocal, per a la ו i la י que en fan) de cada lletra. */
function consonant(s: Sil, i: number, ls: Sil[]): string {
  const m = s.marques
  const dag = m.includes(DAGUEIX)
  const darrera = i === ls.length - 1
  switch (s.c) {
    case 'א': case 'ע': return ''
    case 'ב': return dag ? 'b' : 'v'
    case 'ג': return 'g'
    case 'ד': return 'd'
    case 'ה': return darrera && !dag ? '' : 'h'
    case 'ו': return 'v'
    case 'ז': return 'z'
    case 'ח': return 'ḥ'
    case 'ט': return 't'
    case 'י': return 'y'
    case 'כ': case 'ך': return dag ? 'k' : 'kh'
    case 'ל': return 'l'
    case 'מ': case 'ם': return 'm'
    case 'נ': case 'ן': return 'n'
    case 'ס': return 's'
    case 'פ': case 'ף': return dag ? 'p' : 'f'
    case 'צ': case 'ץ': return 'ts'
    case 'ק': return 'k'
    case 'ר': return 'r'
    case 'ש': return m.includes(SIN) ? 's' : 'sh'
    case 'ת': return 't'
    default: return ''
  }
}

/** Mots que les regles no resolen (kamats katan…). */
const EXCEPCIONS: Record<string, string> = { 'כָּל': 'kol', 'כׇּל': 'kol' }

const vocalDe = (m: string) => [...m].map((c) => VOCAL[c]).find(Boolean) ?? ''

/** Transcriu un sol mot (amb vocals). */
export function transcriuMot(mot: string): string {
  if (EXCEPCIONS[mot]) return EXCEPCIONS[mot]
  const ls = lletres(mot)
  let r = ''
  for (let i = 0; i < ls.length; i++) {
    const s = ls[i]
    const m = s.marques
    const seg = ls[i + 1]
    // ו amb holam (וֹ) o xuruk (וּ sense vocal): és una vocal.
    if (s.c === 'ו' && i > 0 && (m.includes(HOLAM) || m.includes(HOLAM_V))) { r += 'o'; continue }
    if (s.c === 'ו' && m.includes(DAGUEIX) && !vocalDe(m.replace(DAGUEIX, '')) && !m.includes(SHVA)) { r += 'u'; continue }
    // יי (la י doble de l'escriptura sense vocals): una sola y.
    if (s.c === 'י' && seg?.c === 'י' && !vocalDe(m) && !m.includes(SHVA)) continue
    const segOVocal = !!seg && seg.c === 'ו' && (seg.marques.includes(HOLAM) || seg.marques.includes(DAGUEIX))
    // ָיו al final: -av (עַכְשָׁיו).
    if (s.c === 'י' && seg?.c === 'ו' && i === ls.length - 2 && !vocalDe(m) && !vocalDe(seg.marques) && !seg.marques.includes(DAGUEIX)) { r += 'v'; i++; continue }
    // י sense vocal darrere i: allarga la vocal (no sona); darrere e, fa el diftong ei (אֵיזֶה). Si després ve וֹ, sona (-iyot).
    if (s.c === 'י' && i > 0 && !vocalDe(m) && !m.includes(SHVA) && !segOVocal) {
      if (/i$/.test(r)) continue
      if (/e$/.test(r) && ls[i - 1].marques.includes(TSERE)) { r += 'i'; continue }
    }
    // ה al final i א o ה sense vocal enmig: no sonen (llevat que la vocal sigui la ו següent: יְהוּדִי).
    if (s.c === 'ה' && i === ls.length - 1 && i > 0) continue
    if ((s.c === 'א' || s.c === 'ה') && !vocalDe(m) && !m.includes(DAGUEIX) && i > 0 && !segOVocal) continue
    let v = vocalDe(m)
    // La vocal de la lletra següent quan és una וֹ (holam sobre la ו que segueix una consonant sense vocal).
    if (!v && seg?.c === 'ו' && (seg.marques.includes(HOLAM) || seg.marques.includes(HOLAM_V)) && !vocalDe(seg.marques.replace(HOLAM, '').replace(HOLAM_V, ''))) v = ''
    // Xevà: a l'inici sona (e) davant d'una gutural o de la mateixa lletra, i sota י ל מ נ ר; al mig, no.
    if (m.includes(SHVA)) v = i === 0 && ls.length > 2 && ('ילמנר'.includes(s.c) || 'אהע'.includes(seg?.c ?? '') || seg?.c === s.c) ? 'e' : ''
    // Pàtah furtiu: ח, ע al final amb pàtah es diu abans de la consonant.
    if (i === ls.length - 1 && (s.c === 'ח' || s.c === 'ע') && m.includes(PATAH)) { r += 'a' + consonant(s, i, ls); continue }
    r += consonant(s, i, ls) + v
  }
  return r
}

/** Transcriu una línia; `diccionari` (mot amb vocals → transcripció) té prioritat. */
export function transcriu(text: string | undefined, diccionari?: Map<string, string>): string {
  if (!text || !NIKUD.test(text)) return ''
  return text.split(/(\s+|[־-])/).map((tros) => {
    if (!LLETRA.test(tros)) return tros === '־' ? ' ' : tros
    const m = /^([^א-ת]*)(.*?)([^א-ת֑-ׇ]*)$/.exec(tros)!
    const net = m[2]
    const del = diccionari?.get(net)
    return m[1].replace(/[—–]/g, '—') + (del ?? transcriuMot(net)) + m[3]
  }).join('').replace(/\s+/g, ' ').trim()
}

/** Diccionari del vocabulari: només mots sols, amb vocals, i en minúscules (sense marcar l'accent). */
export function diccionariDe(vocabulari: { hebreu: string; translit: string }[]): Map<string, string> {
  const d = new Map<string, string>()
  for (const p of vocabulari) {
    if (!p.translit || /\s|[?·,]/.test(p.hebreu.trim()) || !NIKUD.test(p.hebreu)) continue
    d.set(p.hebreu.trim(), p.translit.toLowerCase().replace(/-/g, ''))
  }
  return d
}
