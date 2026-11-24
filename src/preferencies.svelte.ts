import { ajustaObjectiu } from './progres/diari'
import { desaPreferencies, escoltaPreferencies, preferenciesActuals, type Lletra, type Preferencies } from './preferencies'

// Les preferències com a estat de Svelte: una sola còpia per a tota l'app, al dia amb desaPreferencies().
let estat = $state.raw<Preferencies>(preferenciesActuals())
escoltaPreferencies(() => { estat = preferenciesActuals() })

const fixa = (canvi: Partial<Preferencies>) => desaPreferencies({ ...preferenciesActuals(), ...canvi })

/** Preferències de lectura i so, reactives (es llegeixen com a propietats dins dels components). */
export const pref = {
  get vocals() { return estat.vocals },
  get lletra() { return estat.lletra },
  get sons() { return estat.sons },
  get translit() { return estat.translit },
  get dialegLent() { return estat.dialegLent },
  get traduccio() { return estat.traduccio },
  get repetir() { return estat.repetir },
  get objectiu() { return estat.objectiu },
  setVocals: (vocals: boolean) => fixa({ vocals }),
  setLletra: (lletra: Lletra) => fixa({ lletra }),
  setSons: (sons: boolean) => fixa({ sons }),
  setTranslit: (translit: boolean) => fixa({ translit }),
  setDialegLent: (dialegLent: boolean) => fixa({ dialegLent }),
  setTraduccio: (traduccio: boolean) => fixa({ traduccio }),
  setRepetir: (repetir: boolean) => fixa({ repetir }),
  setObjectiu: (objectiu: number) => fixa({ objectiu: ajustaObjectiu(objectiu) }),
}
