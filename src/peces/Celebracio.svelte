<script lang="ts">
  import { tick } from 'svelte'
  import type { Insignia } from '../progres/insignies'
  import Medalla from './Medalla.svelte'

  /** Celebració d'una insígnia nova: raigs que giren, confeti i la medalla que entra amb molla. */
  /** `etiqueta`: «Insígnia nova» quan la guanyes; «Guanyada el …» quan la tornes a mirar des de les insígnies. */
  let { insignia, alAcabar, etiqueta = 'Insígnia nova' }: { insignia: Insignia; alAcabar: () => void; etiqueta?: string } = $props()

  const COLORS = ['var(--accent)', 'var(--be)', 'var(--taronja)', 'var(--rosa)', 'var(--cel)', 'var(--lila)']
  const confeti = Array.from({ length: 18 }, (_, k) => {
    const ang = (k / 18) * Math.PI * 2
    const dist = 140 + (k % 3) * 40
    return { x: Math.round(Math.cos(ang) * dist), y: Math.round(Math.sin(ang) * dist + 120), r: 180 + k * 40, col: COLORS[k % COLORS.length], d: 350 + (k % 4) * 30 }
  })

  // «Torna-ho a veure»: es desmunta un instant i es torna a muntar, perquè les animacions tornin a començar.
  let volta = $state(0)
  let boto: HTMLButtonElement | undefined = $state()
  $effect(() => { void tick().then(() => boto?.focus()) })
</script>

<div class="celebra" role="dialog" aria-modal="true" aria-labelledby="cel-titol">
  {#key volta}
    <span class="raigs" aria-hidden="true"></span>
    {#each confeti as k, i (i)}
      <span class="conf" aria-hidden="true" style:--x="{k.x}px" style:--y="{k.y}px" style:--r="{k.r}deg" style:background={k.col} style:animation-delay="{k.d}ms"></span>
    {/each}
    <Medalla {insignia} mida="celebra" />
    <span class="nova">{etiqueta}</span>
    <h1 id="cel-titol">{insignia.nom}</h1>
    <p>{insignia.desc}</p>
  {/key}
  <div class="peu-c">
    <button bind:this={boto} type="button" class="btn pr" onclick={alAcabar}>Continua</button>
    <button type="button" class="btn clar pr" onclick={() => volta++}>Torna-ho a veure</button>
  </div>
</div>

<style>
  .celebra { position: fixed; inset: 0; z-index: 40; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 30px 28px calc(30px + env(safe-area-inset-bottom)); text-align: center; overflow: hidden;
    background: radial-gradient(circle at 50% 38%, var(--accent-suau) 0%, var(--fons) 60%), var(--fons); animation: fon .3s ease both; }
  .raigs { position: absolute; top: calc(50% - 360px); left: 50%; width: 520px; height: 520px; margin-left: -260px; border-radius: 50%;
    background: repeating-conic-gradient(from 0deg, var(--accent-suau) 0deg 10deg, transparent 10deg 20deg);
    -webkit-mask: radial-gradient(circle, black 30%, transparent 70%); mask: radial-gradient(circle, black 30%, transparent 70%);
    animation: roda 30s linear infinite, fon .8s ease both; }
  @keyframes roda { to { transform: rotate(360deg); } }
  .conf { position: absolute; top: calc(50% - 180px); left: 50%; width: 8px; height: 12px; border-radius: 2px; opacity: 0; animation: esclata 1.4s var(--suau) .35s both; }
  @keyframes esclata { 0% { opacity: 1; transform: translate(0, 0) rotate(0); } 100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)); } }
  .nova { font-size: var(--t-xs); font-weight: 600; color: var(--accent); letter-spacing: .02em; text-transform: uppercase; animation: puja .5s var(--suau) .6s both; position: relative; }
  h1 { font-size: var(--t-xl); font-weight: 700; letter-spacing: -.4px; animation: puja .5s var(--suau) .7s both; position: relative; }
  p { font-size: var(--t-m); color: var(--tinta-clara); line-height: 1.4; max-width: 340px; margin: 0; animation: puja .5s var(--suau) .8s both; position: relative; }
  .peu-c { width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 8px; margin-top: 18px; animation: puja .5s var(--suau) .95s both; position: relative; }
</style>
