import { Matrix4 } from 'three'
import { ALZA } from './rilievo.js'

const identita = new Matrix4()
export const NEVE_CAMPO = { prima63: false }

// La sfera dei tasselli larghi sporge molto sopra il terreno. Secondo
// controllo contro i sei piani, solo per la griglia in coordinate mondo.
// Il box comprende gli orli. In verticale ammettiamo rilievo e gobbe
// anche dove lo shader non li muove, più 15 cm per gli arrotondamenti.
export function neveInCampo(o, f) {
  const box = o.geometry.boundingBox
  if (NEVE_CAMPO.prima63 || !box || !o.matrixWorld.equals(identita)) return true
  const {min, max} = box
  for (let i = 0; i < 6; i++) {
    const {normal: {x,y,z}, constant} = f.planes[i]
    const limite = constant + x * (x > 0 ? max.x : min.x) +
      y * (y > 0 ? max.y : min.y) + z * (z > 0 ? max.z : min.z)
    if (limite < -0.15 - Math.abs(y) * (ALZA + 1)) return false
  }
  return true
}
