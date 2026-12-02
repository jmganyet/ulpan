<script lang="ts">
  import { renderSVG } from 'uqr'
  import { BASE } from '../contingut/index'

  /** El QR de l'adreça de l'app, a pantalla completa, per projectar-lo a classe i que els companys hi entrin amb el mòbil. */
  let { obert, tanca }: { obert: boolean; tanca: () => void } = $props()

  const url = typeof location === 'undefined' ? '' : new URL(BASE, location.origin).href
  const svg = url ? renderSVG(url, { border: 2, ecc: 'M' }) : ''
  let dlg: HTMLDialogElement | undefined = $state()
  $effect(() => {
    if (!dlg) return
    if (obert && !dlg.open) dlg.showModal?.()
    else if (!obert && dlg.open) dlg.close()
  })
</script>

<dialog bind:this={dlg} class="qr" aria-label="QR de l'app" onclose={tanca} onclick={(e) => { if (e.target === dlg) tanca() }}>
  <div class="cos">
    <p class="titol">Bereixit</p>
    <p class="sub">Escaneja'l amb la càmera del mòbil</p>
    <div class="codi" role="img" aria-label="Codi QR de {url}">{@html svg}</div>
    <p class="url" translate="no">{url.replace(/^https?:\/\//, '')}</p>
    <button type="button" class="btn" onclick={tanca}>Fet</button>
  </div>
</dialog>

<style>
  .qr { border: 0; padding: 0; margin: auto; background: transparent; max-width: none; max-height: none; }
  .qr::backdrop { background: rgb(0 0 0 / .72); }
  .cos { background: #fff; color: #000; border-radius: 24px; padding: 24px 28px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .titol { margin: 0; font-size: var(--t-xl, 28px); font-weight: 700; }
  .sub { margin: 0; color: #555; }
  .codi { width: min(72vh, 82vw); aspect-ratio: 1; }
  .codi :global(svg) { width: 100%; height: 100%; display: block; }
  .url { margin: 0; font-size: var(--t-l, 18px); font-weight: 600; word-break: break-all; }
  .btn { margin-top: 6px; min-width: 160px; }
</style>
