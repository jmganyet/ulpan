<script lang="ts">
  let { enrere = '#/' }: { enrere?: string } = $props()
</script>

<div class="aviat">
  <a class="enrere" href={enrere}>‹ Enrere</a>
  <h1>Aviat</h1>
  <p>Aquesta part de l'app encara no està feta.</p>
</div>

<style>
  .aviat { padding-top: 8px; }
</style>
