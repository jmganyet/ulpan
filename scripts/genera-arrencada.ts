/**
 * Pantalles d'arrencada per a l'iPhone i l'iPad (apple-touch-startup-image), com demana Apple: l'inici de l'app
 * sense text ni contingut (fons, targetes buides i barra de pestanyes), perquè l'app sembli que obre a l'instant.
 * Ús: npx tsx scripts/genera-arrencada.ts → public/arrencada/*.png i les <link> d'index.html entre els marcadors.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

// Els colors de l'estil Apple de l'app: si canvien a base.css, cal tornar a generar les pantalles.
type Tema = { sufix: string; media: string; fons: string; targeta: string; pestanyes: string; filet: string }
const TEMES: Tema[] = [
  { sufix: '', media: ' and (prefers-color-scheme: light)', fons: '#f2f2f7', targeta: '#ffffff', pestanyes: '#f9f9f9', filet: '#d1d1d6' },
  { sufix: '-fosc', media: ' and (prefers-color-scheme: dark)', fons: '#000000', targeta: '#1c1c1e', pestanyes: '#161616', filet: '#38383a' },
]

type Aparell = { w: number; h: number; r: number; dalt: number; baix: number }

// Mides en punts CSS (retrat), densitat i zones segures de dalt i de baix.
const APARELLS: Aparell[] = [
  { w: 440, h: 956, r: 3, dalt: 62, baix: 34 }, // iPhone 16 Pro Max
  { w: 402, h: 874, r: 3, dalt: 62, baix: 34 }, // iPhone 16 Pro
  { w: 430, h: 932, r: 3, dalt: 59, baix: 34 }, // iPhone 14 Pro Max, 15 Plus/Pro Max, 16 Plus
  { w: 393, h: 852, r: 3, dalt: 59, baix: 34 }, // iPhone 14 Pro, 15, 15 Pro, 16
  { w: 428, h: 926, r: 3, dalt: 47, baix: 34 }, // iPhone 12/13 Pro Max, 14 Plus
  { w: 390, h: 844, r: 3, dalt: 47, baix: 34 }, // iPhone 12, 13, 14
  { w: 414, h: 896, r: 3, dalt: 44, baix: 34 }, // iPhone XS Max, 11 Pro Max
  { w: 414, h: 896, r: 2, dalt: 48, baix: 34 }, // iPhone XR, 11
  { w: 375, h: 812, r: 3, dalt: 50, baix: 34 }, // iPhone X, XS, 11 Pro, 12/13 mini
  { w: 414, h: 736, r: 3, dalt: 20, baix: 0 }, // iPhone 8 Plus
  { w: 375, h: 667, r: 2, dalt: 20, baix: 0 }, // iPhone SE (2a i 3a), 8
  { w: 1024, h: 1366, r: 2, dalt: 24, baix: 20 }, // iPad Pro 12,9"
  { w: 834, h: 1194, r: 2, dalt: 24, baix: 20 }, // iPad Pro 11"
  { w: 820, h: 1180, r: 2, dalt: 24, baix: 20 }, // iPad Air
  { w: 834, h: 1112, r: 2, dalt: 20, baix: 0 }, // iPad Air 3
  { w: 810, h: 1080, r: 2, dalt: 20, baix: 0 }, // iPad 10,2"
  { w: 768, h: 1024, r: 2, dalt: 20, baix: 0 }, // iPad mini 5, iPad 9,7"
  { w: 744, h: 1133, r: 2, dalt: 24, baix: 20 }, // iPad mini 6
]

/** L'inici buit, en punts CSS: les mateixes caixes que l'inici, sense res a dins. */
function svg({ w, h, dalt, baix }: Aparell, { fons: FONS, targeta: TARGETA, pestanyes: PESTANYES, filet: FILET }: Tema): string {
  const ample = Math.min(w, 520) - 32
  const x = (w - ample) / 2
  const caixa = (y: number, alt: number) => `<rect x="${x}" y="${y}" width="${ample}" height="${alt}" rx="14" fill="${TARGETA}"/>`
  const y0 = dalt + 64 // sota el títol gran
  const pest = 49 + baix
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="${FONS}"/>
${caixa(y0, 168)}
${caixa(y0 + 180, 60)}
${caixa(y0 + 274, 200)}
<rect y="${h - pest}" width="${w}" height="${pest}" fill="${PESTANYES}"/>
<rect y="${h - pest}" width="${w}" height="0.5" fill="${FILET}"/>
</svg>`
}

mkdirSync('public/arrencada', { recursive: true })
const links: string[] = []
for (const t of TEMES) for (const a of APARELLS) {
  const nom = `arrencada-${a.w * a.r}x${a.h * a.r}${t.sufix}.png`
  await sharp(Buffer.from(svg(a, t)), { density: 72 * a.r }).resize(a.w * a.r, a.h * a.r).png().toFile(`public/arrencada/${nom}`)
  links.push(
    `    <link rel="apple-touch-startup-image" href="/arrencada/${nom}" media="(device-width: ${a.w}px) and (device-height: ${a.h}px) and (-webkit-device-pixel-ratio: ${a.r}) and (orientation: portrait)${t.media}" />`,
  )
}

const INICI = '<!-- arrencada:inici -->'
const FI = '<!-- arrencada:fi -->'
const html = readFileSync('index.html', 'utf8')
const i = html.indexOf(INICI)
const j = html.indexOf(FI)
if (i < 0 || j < 0) throw new Error(`Falten els marcadors ${INICI} i ${FI} a index.html`)
writeFileSync('index.html', html.slice(0, i + INICI.length) + '\n' + links.join('\n') + '\n    ' + html.slice(j))
console.log(`${APARELLS.length * TEMES.length} pantalles d'arrencada a public/arrencada/`)
