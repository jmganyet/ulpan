// Avisos de tota l'app: el toast de baix (p. ex. «Aquest so encara no s'ha baixat») i l'estat de la connexió.

let toast = $state<string | null>(null)
let temps: ReturnType<typeof setTimeout> | undefined

let enLinia = $state(typeof navigator === 'undefined' ? true : navigator.onLine !== false)
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { enLinia = true })
  window.addEventListener('offline', () => { enLinia = false })
}

export const avisos = {
  get toast() { return toast },
  get enLinia() { return enLinia },
  /** Mostra un toast uns segons (un de nou substitueix el d'abans). */
  mostra(text: string, ms = 2600) {
    toast = text
    clearTimeout(temps)
    temps = setTimeout(() => { toast = null }, ms)
  },
}
