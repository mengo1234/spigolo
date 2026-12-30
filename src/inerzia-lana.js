// Movimento secondario dei copricapi. La testa è sempre quella della posa
// corrente. Solo la parte libera di lana risponde al moto della cucitura.
import { Vector2, Vector3, Quaternion, MeshDepthMaterial, RGBADepthPacking } from 'three'
import { molla } from './urti-conti.js'
import { disegnabile } from './guardia.js'

const teste = new WeakMap()
const asse = () => ({ a:0, w:0, resta:0 })
const V = () => new Vector3()
const q = new Quaternion(), p = V(), v = V(), a = V(), scala = V()

function nodo(base, r, lato = 0) {
  return { base: V().fromArray(base), lato, r, prima: V(), velocita: V(), x: asse(), z: asse(), piega: new Vector2() }
}
function riposo(n) {
  n.x.a = n.x.w = n.z.a = n.z.w = 0
  n.velocita.set(0,0,0)
  n.piega.set(0,0)
}
function avanza(n, m, dt, campioni, vento) {
  // Due campioni fissano la velocità prima di misurare un'accelerazione.
  // Ciascun paraorecchio ha una propria traiettoria quando la testa gira.
  p.copy(n.base).applyMatrix4(m)
  v.subVectors(p,n.prima)
  n.prima.copy(p)
  if (!campioni || v.lengthSq() > 70*70*dt*dt) { riposo(n); return 1 }
  v.divideScalar(dt)
  a.subVectors(n.velocita,v).divideScalar(dt)
  n.velocita.copy(v)
  if (campioni < 2) return 2
  a.y -= 9.81
  a.applyQuaternion(q)
  a.z += 5 * vento * vento
  const treccia = n.lato !== 0
  const k = treccia ? 128 : 1060, smorza = treccia ? 9 : 19
  // Momento rispetto all'attacco. Le trecce pendono sotto il nodo,
  // il centro del pompon è sopra. Evita che le nappe attraversino il viso.
  const leva = treccia ? -.17 : .75*n.r
  const forza = 1 / (k * leva)
  n.x.resta = treccia ? n.lato * Math.max(-.065, Math.min(.25, n.lato * a.x * forza)) : Math.max(-.4, Math.min(.4, a.x * forza))
  n.z.resta = treccia ? Math.max(-.12, Math.min(.29, a.z * forza)) : Math.max(-.4, Math.min(.4, a.z * forza))
  molla(n.x,dt,k,smorza)
  molla(n.z,dt,k,smorza)
  const limite = treccia ? .31 : .43
  n.piega.set(n.x.a,n.z.a).clampLength(0,limite)
  return 2
}

// La rotazione porta +Y in (d.x, sqrt(1-dot(d,d)), d.y). A peso pieno
// conserva forma e lunghezza dei ciuffi. Il peso cala a zero alla cucitura.
const piega = `
uniform vec3 uCimaLana;
uniform vec2 uPiegata;
uniform float uRaggioLana;
#ifdef LANA_NAPPE
uniform vec3 uNodoS, uNodoD;
uniform vec2 uNappaS, uNappaD;
#endif
vec3 chinaLana(vec3 v, vec2 d) {
  float y=sqrt(max(0.,1.-dot(d,d))), f=dot(v.xz,d);
  vec2 xz=v.xz+d*(v.y-f/(1.+y));
  return vec3(xz.x,y*v.y-f,xz.y);
}
vec2 curvaturaLana(vec3 p,out vec3 radice) {
  radice=uCimaLana;
  #ifdef LANA_NAPPE
    if(p.y<0.) {
      radice=p.x<0.?uNodoS:uNodoD;
      return (p.x<0.?uNappaS:uNappaD)*smoothstep(0.,.16,radice.y-p.y);
    }
  #endif
  return uPiegata*smoothstep(0.,uRaggioLana*.55,p.y-radice.y);
}`
function programma(m, nodi) {
  const chiave = m.customProgramCacheKey(), prima = m.onBeforeCompile
  const [alto,s,d] = nodi
  m.customProgramCacheKey = () => chiave + '/lana-mobile-' + nodi.length
  m.onBeforeCompile = function(shader,renderer) {
    prima.call(this,shader,renderer)
    const U = shader.uniforms
    U.uCimaLana = { value:alto.base }
    U.uPiegata = { value:alto.piega }
    U.uRaggioLana = { value:alto.r }
    if (s) {
      U.uNodoS = { value:s.base }; U.uNodoD = { value:d.base }
      U.uNappaS = { value:s.piega }; U.uNappaD = { value:d.piega }
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + (s ? '#define LANA_NAPPE\n' : '') + piega)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{vec3 nodoLana; objectNormal=chinaLana(objectNormal,curvaturaLana(position,nodoLana));}')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 nodoLana; vec2 dLana=curvaturaLana(position,nodoLana); transformed=nodoLana+chinaLana(transformed-nodoLana,dLana);}')
  }
  return m
}

function prepara(G) {
  const {cima,r,nappe} = G.userData.lanaMobile, nodi = [nodo(cima,r)]
  if (nappe?.length === 2) {
    const [s,d] = nappe[0][0] < nappe[1][0] ? nappe : [nappe[1],nappe[0]]
    nodi.push(nodo(s,0,-1),nodo(d,0,1))
  }
  // Nessuna copia di geometrie o trame. Una sola variante di materiale per
  // i pezzi che la condividono. La sagoma delle ombre ha la stessa flessione.
  const materiali = new Map(), pezzi = []
  const ombra = programma(new MeshDepthMaterial({depthPacking:RGBADepthPacking}),nodi)
  G.traverse(o=>{
    if (!o.isMesh) return
    const m = o.material
    if (!materiali.has(m)) {
      // Material.copy serializza userData, che qui può contenere la trama
      // dei punti in lana. Mantieni i riferimenti e i programmi originali.
      const base = Object.create(m)
      base.userData = {}
      const c = new m.constructor().copy(base)
      c.userData = {...m.userData}
      c.onBeforeCompile = m.onBeforeCompile
      c.customProgramCacheKey = m.customProgramCacheKey
      materiali.set(m,programma(c,nodi))
    }
    pezzi.push([o,m,o.customDepthMaterial])
  })
  // Il materiale che oscilla è un programma nuovo: messo subito, il berretto
  // spariva finché la scheda non l'aveva pronto e sotto si vedeva la testa
  // liscia. Si prepara in disparte, e il cambio si fa quando è pronto.
  const prove = pezzi.map(([o,m]) => Object.create(o,{ material:{ value:materiali.get(m) } }))
  const tutte = { traverse: (f) => prove.forEach(f) }
  return { nodi, messa:false, metti() {
    if (this.messa) return true
    if (!disegnabile({ userData:{}, ...tutte })) return false
    for (const [o,m] of pezzi) {
      o.material = materiali.get(m)
      if (o.castShadow) o.customDepthMaterial = ombra
    }
    return (this.messa = true)
  }, libera() {
    if (this.messa) for (const [o,m,h] of pezzi) { o.material=m; o.customDepthMaterial=h }
    for (const m of materiali.values()) m.dispose()
    ombra.dispose()
  } }
}

function cambia(e) {
  const t = teste.get(e.target)
  if (e.child === t.capo) {
    t.lana?.libera()
    t.lana = t.capo = t.gruppo = null
  }
  t.cerca = true
}

export function oscillaLana(testa,dt,vento=0) {
  let t = teste.get(testa)
  if (!t) {
    teste.set(testa,t={cerca:true})
    testa.addEventListener('childadded',cambia)
    testa.addEventListener('childremoved',cambia)
  }
  if (t.cerca) {
    t.cerca = false
    for (const o of testa.children) {
      const G = o.isLOD ? o.levels[0]?.object : o
      if (!G?.userData.lanaMobile) continue
      if (t.gruppo !== G) {
        t.lana?.libera()
        t.lana = null
        t.capo = o
        t.gruppo = G
        t.campioni = 0
      }
      break
    }
  }
  const G = t.gruppo
  if (!G || dt === 0) return
  if (!G.visible || !t.capo.visible || !testa.visible || !(dt > 0 && dt < .14)) {
    if (t.campioni) for (const n of t.lana.nodi) riposo(n)
    t.campioni = 0
    return
  }
  t.lana ??= prepara(G)
  if (!t.lana.metti()) return
  G.matrixWorld.decompose(p,q,scala)
  q.invert()
  let campioni = 2
  for (const n of t.lana.nodi) campioni = Math.min(campioni,avanza(n,G.matrixWorld,dt,t.campioni,vento))
  t.campioni = campioni
}
