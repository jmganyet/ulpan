<script lang="ts">
  let { enrere = '#/' }: { enrere?: string } = $props()
</script>

<div class="buit">
  <h1>Aviat</h1>
  <p>Aquesta part de l'app encara no està feta.</p>
  <a class="btn sec pr" href={enrere}>Torna a l'inici</a>
</div>

<style>
  .buit { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 80px 24px 0; }
  h1 { font-size: var(--t-l); font-weight: 700; }
  p { margin: 0; color: var(--gris); }
  .btn { width: auto; }
</style>
