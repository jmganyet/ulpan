<script lang="ts">
  let { extra = false, perComprovar = false }: { extra?: boolean; perComprovar?: boolean } = $props()
</script>

{#if extra}<span class="marca extra">extra</span>{/if}
{#if perComprovar}<span class="marca comprova">⁇ per comprovar</span>{/if}

<style>
  .marca { font-size: var(--t-xs); border-radius: 6px; padding: 1px 5px; margin: 0 4px; }
  .extra { text-transform: uppercase; letter-spacing: .06em; color: var(--extra-text); background: var(--extra-fons); }
  .comprova { color: var(--comprova-text); background: var(--comprova-fons); }
</style>
