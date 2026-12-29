// node prove/scale-rifugi.mjs [--solo-forma]
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'
import { STRATI } from '../src/disegni-misure.js'
import { suoli } from './slitte-terra.mjs'

// Intercetta gli argomenti effettivi anche se cambia il singolo rifugio.
const accessi = []
const gancio = registerHooks({ load(url, contesto, poi) {
  const r = poi(url, contesto)
  if (url.endsWith('/scale-rifugi.js')) return { ...r, source: r.source.toString().replace(
    /(export function scalaRifugio\(.*\) \{)/, '$1\n if (globalThis.rilevaScala) return globalThis.rilevaScala(...arguments)'
  ) }
  return r
} })
const { costruisci, rifinisci } = await import('../src/officina-case.js')
const { VERI } = await import('../src/rifugi-veri.js')
const { Cantiere } = await import('../src/edile.js')
const { scalaRifugio } = await import('../src/scale-rifugi.js')
gancio.deregister()
const suolo = process.argv.includes('--solo-forma') ? null : await suoli()
const mm = x => Math.round(x*1000)
const P = new T.Triangle(), punti = [P.a,P.b,P.c], n = new T.Vector3(), N = new T.Vector3()
const raggio = new T.Ray(new T.Vector3(), new T.Vector3(0,-1,0)), punto = new T.Vector3()
let viste = 0

for (const nome of Object.keys(VERI)) {
  accessi.length = 0
  globalThis.rilevaScala = (C,...dati) => {
    // Lascia in vista gli arredi originari senza la scala. Qui misuriamo
    // se il loro ingombro interferisce con i nuovi volumi.
    accessi.push([dati, C.M4.clone()]) // la scala può essere girata: sotto si misura nel suo sistema
    C.n += 3
    C.nc += 3
  }
  const edificio = costruisci({tipo:'rifugio',nome})
  delete globalThis.rilevaScala
  if (nome !== 'Enzianhütte') assert(accessi.length <= 1)
  for (const [accesso, M4] of accessi) {
  const C = new Cantiere(), inverso = M4.clone().invert()
  scalaRifugio(C,...accesso)
  assert.equal(C.n,3)
  assert.equal(C.nc,3)
  assert.equal(C.commesse.length,0)
  assert.deepEqual(C.M4,new T.Matrix4())
  const dati = C.chiudi(), {maglie} = dati, [,,a,b,z,y,piano,recinto,{quota=.1,pilastro=0}={}] = accesso
  const sale = quota > y, h = sale ? y : y-.012, x = (a+b)/2
  const gradini = Math.ceil(Math.abs(quota-h)/.19)
  const passo = gradini === 1 || sale ? .48 : gradini === 2 ? .39 : .33
  const ringhiera = recinto && Math.abs(y-quota) > .25
  // Corridoio di passaggio, soglia interna, corrimano e basette.
  const spazio = (sx,dx,da,a,y0,y1) => new T.Box3(new T.Vector3(sx,y0,da),new T.Vector3(dx,y1,a))
  const liberi = [spazio(a+.09,b-.09,z+(sale ? -passo : .11),z+1,Math.max(y,quota)+.09,y+1.9)]
  if (sale) liberi.push(spazio(a-.02,b+.02,z-passo-.005,z,y+.035,quota))
  if (ringhiera) for (const v of [-1,1]) {
    const d = (v<0 ? a : b) + v*(pilastro ? .09 : .05)
    liberi.push(spazio(d-.076,d+.076,z+(pilastro ? pilastro+.02 : .14),z+1,quota+.12,y+1))
  }
  for (const {v} of edificio.maglie) for (let k=0; k<v.length; k+=39) {
    punti.forEach((p,j) => p.fromArray(v,k+j*13).applyMatrix4(inverso))
    if (Math.max(P.a.z,P.b.z,P.c.z)<z-.5 || Math.min(P.a.z,P.b.z,P.c.z)>z+1) continue
    assert(liberi.every(q => !q.intersectsTriangle(P)), 'ostacolo nel varco ' + nome + ' ' + P.a.toArray())
  }
  const s = new Set(), lati = new Set(), facce = []
  assert.equal(maglie.length,2)
  for (const {tipo,v,g} of maglie) {
    assert.equal(tipo,'muratura')
    assert(v.every(Number.isFinite))
    assert(v.length / 39 <= (g === 1 ? 1100 : 1200))
    for (let k=0; k<v.length; k+=39) {
      punti.forEach((p,j) => p.fromArray(v,k+j*13))
      assert(P.getArea()>1e-10)
      P.getNormal(N)
      for (let j=0; j<3; j++) {
        const i=k+j*13, p=punti[j]
        n.fromArray(v,i+3)
        assert(Math.abs(n.length()-1)<1e-5)
        assert(N.dot(n)>0,'normale inversa '+nome+' '+p.toArray())
        assert(p.z >= z-.03-(sale ? passo : 0) && p.z <= z+1.01 && p.x >= a-.19 && p.x <= b+.19)
        s.add(v[i+12])
        if (p.y > Math.max(y,quota)+.08) {
          assert(p.x <= a+.005 || p.x >= b-.005, 'varco ristretto '+nome)
          lati.add(Math.sign(p.x-x))
        }
      }
      if (!g) facce.push(P.clone())
    }
  }
  assert.equal(lati.size,ringhiera ? 2 : 0)
  assert(s.has(STRATI.metallo) && s.has(STRATI.neve))
  assert(s.has(piano.base.userData.tipo==='legno' ? STRATI.legno : STRATI.sasso))
  const Hc = suolo && nome !== 'capanna' ? suolo(nome,edificio.terra) : null
  const H = Hc && ((u,w) => { punto.set(u,0,w).applyMatrix4(M4); return Hc(punto.x,punto.z) })
  const cime = new Set(), terreno = []
  if (H && ['Kalcheralm','Saxnerhütte',"Ratschingser Stub'n"].includes(nome)) {
    const ingombro = spazio(a-.14,b+.14,z,z+gradini*passo+.003,quota-.2,y+2)
    for (const p of edificio.gente) {
      if (p.z<z || p.z>z+1.4 || p.x<a-.55 || p.x>b+.55) continue
      assert(ingombro.distanceToPoint(punto.set(p.x,p.y+.5,p.z))>.30,'scarpone nello scalino '+nome)
      assert(Math.abs(H(p.x,p.z)-p.y)<.01,'partenza nella neve '+nome)
    }
  }
  for (let k=0; k<gradini; k++) {
    const t = h+(k+(sale ? 1 : 0))*(quota-h)/gradini
    for (const u of [a+.023,x+.047,b-.023]) {
      const w = z+(k+.34-(sale ? 1 : 0))*passo
      raggio.origin.set(u,3,w)
      let min=Infinity, max=-Infinity
      for (const p of facce) if (raggio.intersectTriangle(p.a,p.b,p.c,false,punto)) {
        min=Math.min(min,punto.y)
        max=Math.max(max,punto.y)
      }
      assert(Math.abs(t-max)<.00001,nome+' pedata '+k+' x '+u+' '+max+' ≠ '+t)
      cime.add(mm(max))
      if (H) {
        const neve = H(u,w)
        assert(min <= neve,'base sospesa '+nome)
        if (u===x+.047) terreno.push(mm(t-neve))
      }
    }
  }
  assert.equal(cime.size,gradini)
  const delta = H ? mm(quota-H(x,z+gradini*passo)) : null
  const finali = rifinisci(dati).maglie.map(m => m.i.length/3)
  assert(finali.reduce((a,b)=>a+b,0)<3200)
  console.log(nome, (b-a).toFixed(1)+' m', [...cime], 'mm, triangoli 0/1', maglie.map(m=>m.v.length/39), 'AO', finali, H ? 'mm scoperti '+terreno+'; scarto ultimo '+delta : '')
  if (H) {
    assert(Math.abs(delta)<15, "ultimo gradino fuori quota " + nome + " " + delta)
    assert(terreno.every(m => m>0), 'pedata sepolta ' + nome + ' ' + terreno)
  }
  if (nome!=='capanna') viste++
  }
}
assert.equal(viste,11)
