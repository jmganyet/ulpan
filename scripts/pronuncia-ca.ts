// Què s'envia a la veu catalana (edge-tts, Joana i Enric), que no sempre és el que es mostra:
// només el text dels trossos en català del pòdcast (podcast-pla.ts), mai la transcripció ni l'app.
// Per afegir-hi un nom: la forma escrita (paraula sencera, amb majúscula) → com s'ha d'escriure perquè soni bé.

/** Noms estrangers que la veu llegeix amb la vocalització del català central (o àtona → [u]). */
export const NOMS_CA: Record<string, string> = {
  // «Doris» deia «Duris». L'accent obert força l'o tònica i oberta [ˈdɔ.ɾis], que és com es diu en català
  // (com «Bòris»); «Dóris» la faria tancada [o], que sona estrany. Triat el 2026-11-24.
  Doris: 'Dòris',
}

const patro = new RegExp(`(?<![\\p{L}])(${Object.keys(NOMS_CA).join('|')})(?![\\p{L}])`, 'gu')

/** El text català tal com l'ha de llegir la veu. */
export function pronunciaCa(text: string): string {
  return text.replace(patro, (m) => NOMS_CA[m] ?? m)
}
