// Le pose di figure-azione alzano gli sci nella caduta affinché le code
// non attraversino il pendio. Se la scarpa è ancora sull'attacco questo
// spostamento deve arrivare alla caviglia prima della cinematica inversa.
import { Quaternion, Vector3 } from 'three'
import { scarponiPista } from './corpi-pista.js'

const q = new Quaternion(), punto = new Vector3()

// Solo alla preparazione del costume, dopo aver scelto la statura.
export function calzaDivisa(spec) {
  const scarpone = spec.capi.find(c => c.n === 'scarponi')
  if (scarpone) Object.assign(scarpone, scarponiPista(spec.forma, spec.scala, 1, false))
  return spec
}

// Nei fotogrammi chiave si interpola la base di appoggio. A sci
// sganciato o in motoslitta si conserva la posizione libera del piede.
export function baseDivisa(piede, sci, suola, anca) {
  punto.set(0, -suola, 0).applyQuaternion(piede.q).add(piede.p)
  if (Math.abs(sci.q.dot(piede.q)) < .99999 ||
      Math.abs(punto.x - sci.p.x) > .00001 || Math.abs(punto.z - sci.p.z) > .00001) return punto

  // Nelle cadute da seduto e di schiena, la coda poggia sulla neve.
  // Alzare soltanto la caviglia porta il piede oltre il raggio della
  // gamba e solleva il bacino. Si richiama lo sci piegando il ginocchio.
  const alza = sci.p.y - punto.y
  if (alza > 0 && anca.y < .25) {
    const dx = piede.p.x - anca.x, dy = piede.p.y + alza - anca.y, dz = piede.p.z - anca.z
    const avanti = Math.sqrt(Math.max(0, .75 ** 2 - dx*dx - dy*dy))
    if (dz > avanti) sci.p.z += avanti - dz
  }
  return sci.p
}

// Dopo la fusione, si ricostruisce la posizione dai quaternioni
// normalizzati. Interpolare i due punti separatamente scorcia il raggio
// della rotazione e sgancia le suole anche nella curva normale.
export function ripristinaPiedi(X, suola) {
  for (let i=0; i<2; i++) {
    q.fromArray(X,33+i*4).normalize()
    punto.set(0,suola,0).applyQuaternion(q)
    const p=27+i*3
    X[p]+=punto.x
    X[p+1]+=punto.y
    X[p+2]+=punto.z
  }
}
