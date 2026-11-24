<script lang="ts">
  /** Fila amb un interruptor d'iOS (verd quan és encès; el botó llisca amb molla). */
  let { actiu, alCanviar, nom, explicacio }: { actiu: boolean; alCanviar: (v: boolean) => void; nom: string; explicacio?: string } = $props()
</script>

<div class="f">
  <span class="f-t"><span>{nom}</span>{#if explicacio}<span class="f-sec">{explicacio}</span>{/if}</span>
  <button type="button" class="sw" role="switch" aria-checked={actiu} aria-label={nom} onclick={() => alCanviar(!actiu)}></button>
</div>

<style>
  .f { cursor: default; }
  .sw { position: relative; width: 51px; height: 31px; flex: none; border-radius: 99px; border: 0; background: var(--gris-clar); cursor: pointer; transition: background-color .25s; }
  .sw::after { content: ''; position: absolute; top: 2px; left: 2px; width: 27px; height: 27px; border-radius: 50%; background: var(--sobre-color); box-shadow: 0 3px 8px var(--ombra-suau), 0 3px 1px var(--vora-suau); transition: transform .3s var(--molla); }
  .sw[aria-checked='true'] { background: var(--be); }
  .sw[aria-checked='true']::after { transform: translateX(20px); }
</style>
