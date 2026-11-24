<script lang="ts">
  // Barra de progrés (el patró de Comptador del panell de CAIO): `meter` per a una mesura (p. ex. les paraules
  // vistes d'una unitat) i `progressbar` per a una feina que avança (una sessió).
  type Props = {
    valor: number; /** Color del farciment. */ color: string; etiqueta: string
    rol?: 'meter' | 'progressbar'; /** Alçada en px. */ gruix?: number; /** Amplada fixa; si no, ocupa el que quedi. */ amplada?: string
  }
  let { valor, color, etiqueta, rol = 'meter', gruix = 6, amplada }: Props = $props()
  const v = $derived(Math.max(0, Math.min(100, Math.round(valor))))
</script>

<span class="barra" class:fixa={!!amplada} role={rol} aria-label={etiqueta} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}
  aria-valuetext="{v} %" style:height="{gruix}px" style:width={amplada}><span style:width="{v}%" style:background={color}></span></span>

<style>
  .barra { display: block; flex: 1; background: var(--filet); border-radius: 9px; overflow: hidden; }
  .barra.fixa { flex: none; }
  span span { display: block; height: 100%; border-radius: 9px; }
  @media (prefers-reduced-motion: no-preference) { span span { transition: width .3s; } }
</style>
