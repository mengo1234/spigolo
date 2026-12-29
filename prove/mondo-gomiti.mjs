// node prove/mondo-gomiti.mjs [--misura] dalla radice. Nessun renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Triangle } from 'three'
import { manicaSagoma } from '../src/maniche-sagome.js'

// Usa la stessa griglia di folla, anche su main prima dell'aggancio a braccio().
registerHooks({ load(url, ctx, next) {
  const r = next(url, ctx)
  if (url.endsWith('/src/folla.js')) r.source = r.source.toString() +
    '\nexport {tab,tubo,nuovoBanco,POSE,POSE_FESTA,mossePasso}'
  return r
} })
const { tab, tubo, nuovoBanco, POSE, POSE_FESTA, mossePasso, sarto, officina } = await import('../src/folla.js')
const stati = [...Object.values(POSE).flat(), ...POSE_FESTA, ...mossePasso(true), ...mossePasso(false)]
const banda = t => t < .24 ? 0 : t < .31 ? 1 : t < .58 ? 2 : t < .87 ? 3 : 4
const misura = process.argv.includes('--misura')
const v = new Vector3(), n = new Vector3(), tri = new Triangle()
const esiti = []
for (const lod of [0, 1, 2]) {
  let base, numero = 0, margine = Infinity, copertura = Infinity, picco = 0
  let angoli = 0, somma = 0, area = 0, sezioni = 0
  for (const C of officina.CORPI) {
    const pose = [...sarto.mosse(C.tavola, false), ...sarto.mosse(C.tavola, true), ...stati]
    for (const posa of pose) for (const i of [0, 1]) {
      const J = sarto.giunti(posa), m = manicaSagoma(J, C, i, lod, tab), A = nuovoBanco()
      const { tagli, lati } = m
      tubo(A, { ...m, zona: k => banda((tagli[k] + tagli[k+1])/2), uv: (u,t) => [u,1-t] })
      numero++
      base ??= A
      assert(A.P.every(Number.isFinite) && A.N.every(Number.isFinite))
      for (const k of ['I','Z','U']) {
        assert.equal(A[k].length, base[k].length)
        assert(A[k].every((x,j) => x === base[k][j]), 'indici, bande o UV diversi fra morph')
      }
      const P = A.Z.map((_,j) => new Vector3().fromArray(A.P, 3*j))
      const mano = J.mani[i], avanti = mano.clone().sub(J.gomiti[i]).normalize()
      let distanza = Infinity, segno
      for (let k = 0; k < A.I.length; k += 3) {
        const a = A.I[k], t = 1-A.U[2*a+1]
        tri.set(P[a], P[A.I[k+1]], P[A.I[k+2]])
        tri.getNormal(n)
        assert(n.dot(v.subVectors(P[a], m.centro(t))) > 0, 'faccia invertita')
        if (t > .31 && t < .75) {
          tri.closestPointToPoint(J.gomiti[i], v).sub(J.gomiti[i])
          if (v.length() < distanza) { distanza = v.length(); segno = n.dot(v) }
        }
      }
      copertura = Math.min(copertura, segno > 0 ? distanza : -distanza)
      for (let j = 0; j < P.length; j++) if (A.U[2*j+1] === 0) {
        v.subVectors(P[j],mano)
        assert(Math.abs(v.dot(avanti)+.044) < 1e-6)
        const r = (.056-.006*(.085-.044)/(.105*.45))*Math.cos(Math.PI/[8,6,4][lod])
        margine = Math.min(margine, r-v.addScaledVector(avanti,.044).length())
      }
      // Sulla parte esterna misura la svolta delle linee longitudinali alla punta.
      const k = tagli.indexOf(.54)
      const esterno = J.gomiti[i].clone().sub(m.centro(.54)).normalize()
      for (let j = 0; j < lati; j++) {
        const vertice = h => P[A.I[6*(h*lati+j)]]
        const p = vertice(k)
        v.subVectors(p,m.centro(.54))
        if (v.dot(esterno) < .7*v.length()) continue
        const a = v.subVectors(p,vertice(k-1)).angleTo(n.subVectors(vertice(k+1),p))
        somma += a; angoli++; picco = Math.max(picco,a)
      }
      // Area dei due anelli sui vertici effettivi della griglia.
      for (const t of [.54, .66]) {
        const h = tagli.indexOf(t), c = m.centro(t)
        for (let j = 0; j < lati; j++) {
          const a = 6*(h*lati+j)
          area += tri.set(c,P[A.I[a]],P[A.I[a+2]]).getArea()
        }
        sezioni++
      }
    }
  }
  assert.equal(numero, 2160)
  assert(margine > 0 && copertura > 0 && angoli > 0)
  const gradi = 180/Math.PI
  esiti.push({ lod, numero, media: somma*gradi/angoli, picco: picco*gradi,
    area: area*1e4/sezioni, gomitoMm: copertura*1000, guantoMm: margine*1000 })
}
console.table(esiti)

if (!misura) for (const e of esiti) {
  const l = e.lod
  assert(e.media < [19,22,37][l] && e.picco < [53,62,92][l])
  assert(e.area > [110,99,81][l] && e.area < [120,108,89][l])
  assert(e.gomitoMm > [35,24,5][l] && e.guantoMm > [9,7,1.5][l])
}

// Omero lungo X, flessione verso l'alto. L'asse trasportato a 0 radianti
// indica la parte interna del gomito. Stessa taglia nelle tre pose.
const sx = new Vector3(1,0,0), su = new Vector3(0,1,0), fr = new Vector3(0,0,1)
const g = new Vector3(.30,0,0)
const pieghe = [0,45,80].map(gradi => {
  const a = gradi*Math.PI/180
  const mano = g.clone().add(new Vector3(.27*Math.cos(a),.27*Math.sin(a),0))
  const J = { sx, su, fr, spalle:[new Vector3()], gomiti:[g], mani:[mano] }
  const m = manicaSagoma(J, { largo:1 }, 0, 0, tab)
  const r = t => m.raggi(t,0)[0]*1000
  return { gradi, internoMm:r(.54), piegaMm:(r(.47)+r(.58))/2-r(.54) }
})
console.table(pieghe)
for (let j = 1; j < pieghe.length; j++) {
  assert(pieghe[j].internoMm < pieghe[j-1].internoMm)
  assert(pieghe[j].piegaMm > pieghe[j-1].piegaMm)
}
