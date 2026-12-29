// I versi si calcolano qui, fuori dal filo del gioco: un canto lungo costa decine di millesimi e farebbe uno scatto.
import { R_VERSO, cuociVerso } from './uccelli-versi.js'
onmessage = ({ data: { specie, tipo } }) => { const y = cuociVerso(R_VERSO, specie, tipo); postMessage({ specie, tipo, y }, [y.buffer]) }
