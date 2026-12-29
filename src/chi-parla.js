import { sottoVoce } from './incisioni.js'
// Chi sta parlando adesso. Musica, vento e neve si abbassano alla prima bocca che si apre e risalgono solo quando ha finito l'ultima:
// un passante interrotto non deve rialzare la musica mentre il maestro ha già cominciato.
const bocche = new WeakMap()
export function parlaOra(suono, chi, si) {
  const c = suono?.c; if (!c) return
  let B = bocche.get(c); if (!B) bocche.set(c, B = new Set())
  const prima = B.size > 0; si ? B.add(chi) : B.delete(chi); const ora = B.size > 0
  if (ora === prima) return
  sottoVoce(c, ora); suono.sottoVoce?.(ora)
}
