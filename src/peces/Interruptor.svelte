<script lang="ts">
  let { actiu, alCanviar, nom, explicacio }: { actiu: boolean; alCanviar: (v: boolean) => void; nom: string; explicacio?: string } = $props()
</script>

<div class="opcio-full">
  <span><span class="opcio-nom">{nom}</span>{#if explicacio}<small>{explicacio}</small>{/if}</span>
  <button type="button" class="commutador" role="switch" aria-checked={actiu} aria-label={nom} onclick={() => alCanviar(!actiu)}></button>
</div>

<style>
  .opcio-full { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gris-clar); font-size: var(--t-m); }
  small { display: block; color: var(--gris); font-size: var(--t-xs); }
  .commutador { position: relative; width: 50px; height: 30px; flex: none; border-radius: 99px; border: 0; background: var(--filet); cursor: pointer; }
  .commutador::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: var(--blanc); box-shadow: 0 1px 2px var(--ombra); }
  .commutador[aria-checked='true'] { background: var(--tinta); }
  .commutador[aria-checked='true']::after { transform: translateX(20px); }
  @media (hover: hover) { .commutador[aria-checked='false']:hover { background: var(--gris); } }
  @media (prefers-reduced-motion: no-preference) { .commutador::after { transition: transform .15s; } }
</style>
