import { MOTO_FESTA } from '../src/movimenti.js'
import { primaBosco63 } from './bosco63.js'
import { NEVE_CAMPO } from '../src/neve-campo.js'

export function variante63(s, prima, provaPose = false) {
  MOTO_FESTA.prima63 = !provaPose || prima
  primaBosco63(s.ap.boschi, prima)
  NEVE_CAMPO.prima63 = prima
}
