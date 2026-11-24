// Ús: npm run podcast -- u01  → public/podcasts/<id>.m4a i public/podcasts/<id>.json
// Munta l'episodi de pòdcast d'una unitat: l'hebreu, de public/audio (o generat amb la veu base si és un tros
// de frase); el català, amb les veus de Microsoft (edge-tts). Tot el que es genera queda a .cache/podcast/
// (fora de git), indexat pel hash del text i la veu: tornar-lo a executar només refà el muntatge.
// Requisits: ffmpeg/ffprobe, edge-tts i macOS (afconvert) per a l'hebreu.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { Unitat } from '../src/contingut/tipus'
import { calculaTemps, MOSTREIG, type Clip } from '../src/escolta/podcast'
import { clauAudio } from './audio-clau'
import { generaAudio } from './genera-audio'
import { plaEpisodi } from './podcast-pla'

const exec = promisify(execFile)
const arrel = process.cwd()
const id = process.argv[2]
if (!id || !/^u\d+$/.test(id)) { console.error('Ús: npm run podcast -- u01'); process.exit(1) }

const dirAudio = join(arrel, 'public/audio')
const dirSortida = join(arrel, 'public/podcasts')
const cache = join(arrel, '.cache/podcast')
const dirCa = join(cache, 'ca'), dirHe = join(cache, 'he'), dirWav = join(cache, 'wav')
for (const d of [dirSortida, dirCa, dirHe, dirWav]) mkdirSync(d, { recursive: true })
/** Ritme de la narració catalana: una mica més pausat que el normal. */
const RITME_CA = '+8%' // la narració, una mica més viva (l'autor la trobava lenta)

const u = JSON.parse(readFileSync(join(arrel, 'public/contingut', `${id}.json`), 'utf8')) as Unitat
const { pla, descartats } = plaEpisodi(u)
const sonors = pla.capitols.flatMap((c) => c.segments.flatMap((s) => s.clips)).filter((c) => c.tipus !== 'silenci' && c.tipus !== 'eco')

const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 14)
const esCatala = (veu: string) => veu.startsWith('ca-ES-')

/** El fitxer d'origen de cada tros sonor (abans de passar-lo a wav). */
function origen(c: Clip): string {
  if (c.tipus === 'he') return join(dirAudio, c.fitxer)
  if (c.tipus !== 'tts') throw new Error('no és sonor')
  if (esCatala(c.veu)) return join(dirCa, `${hash(`${c.veu}|${RITME_CA}|${c.text}`)}.mp3`)
  const nom = clauAudio(c.text, 'normal', c.veu)
  return existsSync(join(dirAudio, nom)) ? join(dirAudio, nom) : join(dirHe, nom)
}

async function ambReintents<T>(f: () => Promise<T>, vegades = 4): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await f() } catch (e) {
      if (i >= vegades) throw e
      await new Promise((r) => setTimeout(r, 1500 * i))
    }
  }
}

async function enParallel<T>(feines: T[], f: (x: T) => Promise<void>, n = 4) {
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, feines.length) }, async () => { while (i < feines.length) await f(feines[i++]) }))
}

// 1. Català: edge-tts, un mp3 per text i veu.
const catalans = [...new Map(sonors.filter((c): c is Extract<Clip, { tipus: 'tts' }> => c.tipus === 'tts' && esCatala(c.veu))
  .map((c) => [origen(c), c])).entries()].filter(([f]) => !existsSync(f))
await enParallel(catalans, async ([f, c]) => {
  await ambReintents(() => exec('edge-tts', ['--voice', c.veu, `--rate=${RITME_CA}`, '--text', c.text, '--write-media', f + '.part']))
  renameSync(f + '.part', f)
})
console.log(`Català: ${catalans.length} trossos nous`)

// 2. Hebreu que no té fitxer a public/audio (trossos de frases): amb la veu base, a la memòria cau.
const hebreus = sonors.filter((c): c is Extract<Clip, { tipus: 'tts' }> => c.tipus === 'tts' && !esCatala(c.veu) && origen(c).startsWith(dirHe))
const rh = await generaAudio(hebreus.map((c) => ({ text: c.text, veu: c.veu })), dirHe)
console.log(`Hebreu: ${rh.generats} trossos nous`)
for (const c of sonors) if (c.tipus === 'he' && !existsSync(origen(c))) throw new Error(`Falta l'àudio ${c.fitxer}`)

// 3. Tot a wav mono amb el mateix mostreig, i la durada exacta (en mostres) de cadascun.
const fitxerDurades = join(cache, 'durades.json')
const durades: Record<string, number> = existsSync(fitxerDurades) ? JSON.parse(readFileSync(fitxerDurades, 'utf8')) : {}
const wavDe = (c: Clip) => join(dirWav, `${hash(origen(c))}.wav`)
await enParallel([...new Set(sonors.map(origen))].map((o) => sonors.find((c) => origen(c) === o)!), async (c) => {
  const w = wavDe(c)
  if (!existsSync(w)) await exec('ffmpeg', ['-v', 'error', '-y', '-i', origen(c), '-ac', '1', '-ar', String(MOSTREIG), '-c:a', 'pcm_s16le', '-map_metadata', '-1', w])
  if (durades[w] === undefined) {
    const { stdout } = await exec('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-count_packets', '-show_entries', 'stream=duration_ts', '-of', 'csv=p=0', w])
    durades[w] = Number(stdout.trim()) / MOSTREIG
  }
})
writeFileSync(fitxerDurades, JSON.stringify(durades))

// 4. Temps de tot l'episodi i llista de peces (els silencis, generats a mida).
const { podcast, peces } = calculaTemps(pla, (c) => durades[wavDe(c)])
const llista: string[] = []
for (const p of peces) {
  if (p.clip.tipus === 'he' || p.clip.tipus === 'tts') { llista.push(wavDe(p.clip)); continue }
  const mostres = Math.round(p.s * MOSTREIG)
  const w = join(dirWav, `silenci-${mostres}.wav`)
  if (!existsSync(w)) await exec('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=${MOSTREIG}:cl=mono`, '-t', String(mostres / MOSTREIG), '-c:a', 'pcm_s16le', '-map_metadata', '-1', w])
  llista.push(w)
}
const fitxerLlista = join(cache, `${id}-llista.txt`)
writeFileSync(fitxerLlista, llista.map((f) => `file '${f}'`).join('\n'))
const sencer = join(cache, `${id}-sencer.wav`)
await exec('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', fitxerLlista, '-c', 'copy', sencer])

// 5. Sonoritat EBU R128 (-16 LUFS, dues passades) i AAC mono.
const LN = 'loudnorm=I=-16:TP=-1.5:LRA=11'
const { stderr } = await exec('ffmpeg', ['-hide_banner', '-i', sencer, '-af', `${LN}:print_format=json`, '-f', 'null', '-'])
const m = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1)) as Record<string, string>
const filtre = `${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`
const desti = join(dirSortida, `${id}.m4a`)
await exec('ffmpeg', ['-v', 'error', '-y', '-i', sencer, '-af', filtre, '-ar', String(MOSTREIG), '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', desti + '.part.m4a'])
renameSync(desti + '.part.m4a', desti)
rmSync(sencer, { force: true })
writeFileSync(join(dirSortida, `${id}.json`), JSON.stringify(podcast, null, 1) + '\n')

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
console.log(`Episodi ${id}: ${mmss(podcast.durada)} · ${podcast.segments.length} segments · ${podcast.pauses.length} pauses per respondre`)
podcast.capitols.forEach((c, i) => console.log(`  ${i + 1}. ${c.titol} · ${mmss(c.inici)} (${mmss((podcast.capitols[i + 1]?.inici ?? podcast.durada) - c.inici)})`))
for (const d of descartats) console.log(`  Fora: ${d.id} (${d.origen}): ${d.motiu}`)
