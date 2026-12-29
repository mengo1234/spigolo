// Nessun renderer. Verifica gli stessi stampi usati nel sentiero.
import assert from 'node:assert/strict'
import { Mesh, Raycaster, Triangle, Vector3 } from 'three'
import { appoggioCeppo, formaCeppo } from '../src/casette-gnomi.js'

const asse = new Vector3(0,1,0), raggio = new Raycaster(), triangolo = new Triangle()
const larghezze = [[],[],[]]
for (const [i,k] of [1,1.15,.95].entries()) {
  const x = 14, z = -93, giro = .63 + i * 1.7
  const mondo = (u,v) => new Vector3(u*k,0,v*k).applyAxisAngle(asse,giro).add(new Vector3(x,0,z))
  for (const [sx,sz] of [[0,0],[.22,.31],[-.35,.17],[.4,-.23]]) {
    const quota = (X,Z) => 11 + sx*(X-x) + sz*(Z-z)
    const {y,fondo} = appoggioCeppo(x,11,z,giro,k,quota)
    if (!sx && !sz) assert.equal(y,11)
    for (const u of [-.51,0,.51]) for (const [v,h] of [[1.14,.087],[1.26,.0435],[1.46,.0435]]) {
      const q = mondo(u,v)
      assert.ok(y+h*k-quota(q.x,q.z) > .01*k, 'gradino sepolto')
    }
    for (const [j,h] of fondo.entries()) {
      const a = j * Math.PI*2/fondo.length, q = mondo(1.82*Math.sin(a),1.82*Math.cos(a))
      assert.ok(y+h*k < quota(q.x,q.z)-.1*k, 'bordo sospeso')
    }
  }
  const {fondo} = appoggioCeppo(x,11,z,giro,k,(X,Z) => 11+.18*(X-x)-.25*(Z-z))
  for (let l=0;l<=2;l++) {
    const g = formaCeppo(i,l,fondo), o = new Mesh(g)
    const p = g.attributes.position, idx = g.index.array
    assert.ok(idx.length/3 < [3000,9000,16000][l])
    for (let j=0;j<p.count;j++) assert.ok(Math.hypot(p.getX(j),p.getZ(j)) < 1.9)
    for (let j=0;j<idx.length;j+=3) {
      triangolo.setFromAttributeAndIndices(p,idx[j],idx[j+1],idx[j+2])
      assert.ok(triangolo.getArea() > 1e-10)
    }
    const colpisci = (da,a) => {
      raggio.set(da,a.clone().sub(da).normalize())
      return raggio.intersectObject(o,false)[0]?.point
    }
    for (const lato of [-.29,0,.29]) for (const [d,su] of [[3.8,0],[4,.45],[8,-.4]]) {
      const occhi = new Vector3(d*Math.sin(lato),(1.62+su)/k,d*Math.cos(lato))
      for (const [u,h,v] of [[.224,.492,.99],[i===1 ? -.04 : 0,.805,.935],[0,.0435,1.36],[0,1.228,1.18]]) {
        const mira = new Vector3(u,h,v), q = colpisci(occhi,mira)
        assert.ok(q && q.distanceTo(mira)<.065, 'ingresso coperto '+[i,l,lato,u,h,q?.z])
      }
    }
    // Profilo del cappello all'altezza delle spalle della cupola, camino escluso.
    let a = Infinity, b = -Infinity
    // Taglio vero a quota 2,5, lato per lato: contare i soli vertici dipendeva da dove cadono gli anelli.
    for (let j=0;j<idx.length;j++) {
      const u = idx[j], v = idx[j%3===2 ? j-2 : j+1], h = p.getY(u), H = p.getY(v)
      if ((h-2.5)*(H-2.5) >= 0) continue
      const x = p.getX(u)+(p.getX(v)-p.getX(u))*(2.5-h)/(H-h)
      a = Math.min(a,x); b = Math.max(b,x)
    }
    larghezze[i].push(b-a)
    console.log(['Stella','Luna','Abete'][i],l,idx.length/3,'triangoli, larghezza', (b-a).toFixed(2))
    g.dispose(); o.material.dispose()
  }
}
for (const w of larghezze) assert.ok(Math.max(...w)-Math.min(...w)<.19,'salto di profilo')
for (let l=0;l<=2;l++) {
  assert.ok(larghezze[1][l]>larghezze[0][l]+.055,'Luna e Stella indistinte')
  assert.ok(larghezze[0][l]>larghezze[2][l]+.32,'Abete non si assottiglia')
}
