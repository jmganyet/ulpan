<script lang="ts">
  import type { Insignia } from '../progres/insignies'

  // L'escut de les insígnies (Insignies.dc.html): la vora és el degradat i la cara, el degradat invertit, 4 px
  // endins; tots dos retallats amb la mateixa forma. Tancada: gris, amb el nivell del progrés pujant per dins.
  type Props = { insignia: Insignia; tancada?: boolean; /** Progrés (0-100) d'una tancada. */ pct?: number; mida?: 'mini' | 'llista' | 'gran' | 'celebra'; i?: number }
  let { insignia: g, tancada = false, pct = 0, mida = 'llista', i = 0 }: Props = $props()
</script>

<span class="escut-w {mida}" class:tancada-w={tancada} style:--i={i} aria-hidden="true">
  <span class="med" class:tancada style:--a="var(--med-{g.color}-a)" style:--b="var(--med-{g.color}-b)">
    <span class="cara" style:--p="{pct}%"><span class="glif {g.forma ?? ''}" lang="he">{g.glif}</span></span>
  </span>
</span>

<style>
  .escut-w { --escut: polygon(0% 8%, 25% 3%, 50% 0%, 75% 3%, 100% 8%, 100% 50%, 99.7% 55.2%, 98.6% 60.3%, 96.9% 65.1%, 94.4% 69.8%, 91.3% 74.2%, 87.5% 78.5%, 83% 82.6%, 77.8% 86.4%, 71.9% 90.1%, 65.3% 93.6%, 58% 96.9%, 50% 100%, 42% 96.9%, 34.7% 93.6%, 28.1% 90.1%, 22.2% 86.4%, 17% 82.6%, 12.5% 78.5%, 8.7% 74.2%, 5.6% 69.8%, 3.1% 65.1%, 1.4% 60.3%, 0.3% 55.2%);
    --w: 78px; display: block; flex: none; filter: drop-shadow(0 5px 8px var(--ombra)); animation: apareix .5s var(--molla) both; animation-delay: calc(var(--i) * 40ms); }
  .mini { --w: 48px; filter: drop-shadow(0 3px 5px var(--ombra-flotant)); animation-name: pop; animation-delay: calc(var(--i) * 60ms); }
  .gran { --w: 150px; animation: gira 1s var(--molla) both; }
  .celebra { --w: 170px; filter: drop-shadow(0 12px 20px var(--ombra)); animation: entra-med .9s var(--molla) .15s both; }
  .tancada-w { filter: drop-shadow(0 2px 3px var(--vora-suau)); }
  .med { position: relative; display: block; width: var(--w); height: calc(var(--w) * 1.155); clip-path: var(--escut); background: linear-gradient(160deg, var(--a), var(--b)); color: var(--sobre-color); }
  .cara { position: absolute; inset: calc(var(--w) * .05); clip-path: var(--escut); display: grid; place-items: center; padding-bottom: 12%; overflow: hidden;
    background: radial-gradient(circle at 30% 20%, var(--blanc-30), transparent 50%), linear-gradient(160deg, var(--b), var(--a)); }
  /* Una lluïssor que hi passa de tant en tant */
  .med:not(.tancada)::after { content: ''; position: absolute; inset: -20%; background: linear-gradient(115deg, transparent 40%, var(--blanc-30) 50%, transparent 60%); transform: translateX(-120%); animation: brilla 4.5s ease-in-out infinite; animation-delay: calc(var(--i) * 300ms + 1s); }
  .mini .med::after { display: none; }
  .glif { position: relative; z-index: 1; font-family: 'FrankRuehl', serif; font-size: calc(var(--w) * .41); line-height: 1; direction: rtl; text-shadow: 0 1px 2px var(--ombra); }
  .glif.llarg { font-size: calc(var(--w) * .26); }
  .glif.cursiva { font-family: 'Gveret', cursive; font-size: calc(var(--w) * .46); }
  .mini .glif.llarg { font-size: calc(var(--w) * .27); }
  .med.tancada { background: var(--filet); color: var(--gris); }
  .med.tancada .cara { background: var(--gris-clar); }
  .med.tancada .cara::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: var(--p); background: var(--accent-suau); transform-origin: bottom; animation: nivell 1s var(--suau) .3s both; }
  .med.tancada .glif { text-shadow: none; }
  @keyframes apareix { from { transform: scale(.5); opacity: 0; } }
  @keyframes brilla { 0%, 70% { transform: translateX(-120%); } 85%, 100% { transform: translateX(120%); } }
  @keyframes nivell { from { transform: scaleY(0); } }
  @keyframes gira { from { transform: perspective(600px) rotateY(-180deg) scale(.6); opacity: 0; } }
  @keyframes entra-med { 0% { transform: scale(0) rotate(-30deg); } 60% { transform: scale(1.12) rotate(6deg); } 100% { transform: scale(1) rotate(0); } }
</style>
