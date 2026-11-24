// Què s'envia a la veu (edge-tts), que no sempre és el que es mostra a l'app.
// Triat d'orella a referencia/pronuncia/ el 2026-11-04:
// - Dins de les frases, la veu llegeix millor l'hebreu sense niqqud (amb niqqud deia «et» per at i errava hi).
// - Les paraules soles del vocabulari mantenen el niqqud, menys els pronoms que la veu llegia malament.
import { treuVocals } from '../src/hebreu'

/** Paraula sola amb niqqud → com l'ha d'escriure la veu perquè soni bé. */
export const PRONOMS: Record<string, string> = {
  'אַתְּ': 'אַת', // at: amb la shevà final deia «et»
  'אַתָּה': 'אתה', // ata
  'אַתֶּם': 'אתם', // atem
  'אַתֶּן': 'אתן', // aten
  'הִיא': 'הִיא', // hi: amb niqqud, totes dues veus; sense, l'Avri deia «ti»
}

/** Text que diu la veu per a una paraula (o diverses formes separades per comes) del vocabulari. */
export function pronunciaParaula(text: string): string {
  return text.split(/(,\s*)/).map((tros) => PRONOMS[tros.trim()] ?? tros).join('')
}

/** Formes separades per comes (p. ex. «מוֹרֶה, מוֹרָה») on n'hi ha dues que sense vocals s'escriuen igual:
 *  sense niqqud la veu les llegiria igual («moré, moré» per «moré, morà»). */
export function formesHomografes(text: string): boolean {
  const formes = text.split(/,\s*/).map((f) => f.trim()).filter(Boolean)
  if (formes.length < 2) return false
  return new Set(formes.map(treuVocals)).size < new Set(formes).size
}

/** Text que diu la veu per a una línia de diàleg, text o exemple: sense niqqud, llevat d'una llista de formes
 *  homògrafes (masculí i femení d'un exemple de gramàtica), que es diu amb niqqud com una paraula del vocabulari. */
export function pronunciaFrase(text: string): string {
  return formesHomografes(text) ? pronunciaParaula(text) : treuVocals(text)
}
