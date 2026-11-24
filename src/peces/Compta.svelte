<script lang="ts">
  /** Un nombre que compta des de zero en aparèixer (1 s, amb sortida suau). Els lectors de pantalla en llegeixen
   *  només el valor final; sense moviment (o sense requestAnimationFrame), surt directament. */
  let { valor, durada = 1000 }: { valor: number; durada?: number } = $props()
  let vist = $state(0)

  $effect(() => {
    const fi = valor
    const quiet = typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches
    if (quiet || typeof requestAnimationFrame !== 'function') { vist = fi; return }
    let id = 0
    const inici = performance.now() + 150
    const pas = (t: number) => {
      const x = Math.min(1, Math.max(0, (t - inici) / durada))
      vist = Math.round(fi * (1 - Math.pow(1 - x, 3)))
      if (x < 1) id = requestAnimationFrame(pas)
    }
    id = requestAnimationFrame(pas)
    return () => cancelAnimationFrame(id)
  })
</script>

<span aria-hidden="true">{vist}</span><span class="amagat-visual">{valor}</span>
