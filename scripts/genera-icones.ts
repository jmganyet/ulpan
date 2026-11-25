/**
 * Icones de Bereixit: la bet amb dagueix (בּ, U+FB31) de Frank Ruehl, en blanc sobre el degradat blau.
 * Ús: npx tsx scripts/genera-icones.ts  → public/icona.svg, icona-192/512.png, icona-maskable-512.png, apple-touch-icon.png
 */
import { writeFileSync } from 'node:fs'
import opentype from 'opentype.js'
import sharp from 'sharp'

const FONT = opentype.loadSync('public/fonts/FrankRuehlCLM-Medium.otf')
const BET = FONT.charToGlyph('בּ')
const UPM = FONT.unitsPerEm

/** Camí de la lletra, centrat a (cx, cy) amb una alçada donada. */
function lletra(costat: number, alcada: number): string {
  const b = BET.getBoundingBox()
  const mida = (alcada / (b.y2 - b.y1)) * UPM
  const k = mida / UPM
  const x = costat / 2 - ((b.x1 + b.x2) / 2) * k
  const y = costat / 2 + ((b.y2 + b.y1) / 2) * k
  return BET.getPath(x, y, mida).toPathData(2)
}

/** Icona SVG. `arrodonida`: amb les cantonades (web i Android); sense, a sang (iOS i maskable, que ja la retallen). */
function svg(costat: number, { arrodonida, proporcio }: { arrodonida: boolean; proporcio: number }): string {
  const r = arrodonida ? ` rx="${Math.round(costat * 0.225)}"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${costat}" height="${costat}" viewBox="0 0 ${costat} ${costat}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a95ff"/><stop offset=".55" stop-color="#0a6cf0"/><stop offset="1" stop-color="#0057d1"/></linearGradient></defs>
<rect width="${costat}" height="${costat}"${r} fill="url(#g)"/>
<path d="${lletra(costat, costat * proporcio)}" fill="#fff"/>
</svg>`
}

const png = (s: string, sortida: string) => sharp(Buffer.from(s)).png().toFile(sortida)

writeFileSync('public/icona.svg', svg(512, { arrodonida: true, proporcio: 0.52 }))
await png(svg(192, { arrodonida: true, proporcio: 0.52 }), 'public/icona-192.png')
await png(svg(512, { arrodonida: true, proporcio: 0.52 }), 'public/icona-512.png')
// La zona segura d'una icona maskable és el cercle del 80 %: la lletra, més petita.
await png(svg(512, { arrodonida: false, proporcio: 0.42 }), 'public/icona-maskable-512.png')
await png(svg(180, { arrodonida: false, proporcio: 0.52 }), 'public/apple-touch-icon.png')
// Caràtula del pòdcast: Apple la vol quadrada, de 1400 a 3000 px i sense cantons arrodonits.
await png(svg(3000, { arrodonida: false, proporcio: 0.52 }), 'public/caratula-podcast.png')
console.log('Icones fetes a public/')
