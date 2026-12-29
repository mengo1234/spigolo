// Motoslitta dei carabinieri, sistema di strumenti/mezzi.py. Avanti = -z.
// Ogni tassello, la sua graffa e le tre pale seguono la stessa sezione del nastro.
// Le ruote girano sui perni, i pattini sterzano attorno al rispettivo fusello.
import * as THREE from 'three'
import { mozzi } from './snodi-mezzi.js'

const A = -.30, Z = 1.32, R = .142, H = .165, L = Z-A, arco = Math.PI*R
const passo = 2*(L+arco)/44
const assi = [A, Z, .12, .42, .72, 1.02]
function sulNastro(d, p) {
  // Posizione in (z, y) e orientamento della tangente.
  if (d < L) p.set(A+d,H-R,0)
  else if (d < L+arco) {
    const a = (d-L)/R
    p.set(Z + R*Math.sin(a), H - R*Math.cos(a), a)
  } else if (d < 2*L+arco) p.set(Z-(d-L-arco), H+R, Math.PI)
  else {
    const a = (d-2*L-arco)/R
    p.set(A - R*Math.sin(a), H + R*Math.cos(a), Math.PI+a)
  }
  return p
}
const base = Array.from({length:44}, (_, i) => sulNastro(i*passo, new THREE.Vector3()))

// Intervalli di vertici nel file motoslitta.bin, per materiale e nell'ordine
// di P.metti. [inizio, numero di vertici per pezzo, primo giunto, quantità].
// Se cambia il modello si conserva la posa originale finché si ricalibrano gli assi.
const parti = {
  gomma:    [27768, [4040,288,1,44], [16712,1152,45,6], [23624,96,51,2]],
  acciaio:  [32296, [13290,192,1,44], [21738,1392,45,2], [24522,192,47,4], [26486,464,51,1], [27976,464,52,1]],
  scuro:    [18230, [6076,416,45,2], [6908,1360,47,4], [12828,144,51,1], [13832,144,52,1]],
  polimero: [6530, [1466,2254,51,2]],
  rosso_v:  [1636, [0,492,51,2]]
}

function giunti(g, [, ...intervalli]) {
  if (g.attributes.giunto) return
  const p = new Uint8Array(g.attributes.position.count)
  for (const [da, n, j, quanti] of intervalli) {
    for (let i=0; i<quanti; i++) p.fill(j+i, da+i*n, da+(i+1)*n)
  }
  g.setAttribute('giunto', new THREE.BufferAttribute(p,1))
}

// tornito() chiude anche l'interno del cerchione con due dischi pieni.
// Lasciamo liberi i sei raggi già scolpiti. Cambia il solo indice del modello
// vicino, il binario e le altre istanze continuano a usare i vertici originali.
const cerchi = new WeakMap()
function apriCerchi(g) {
  if (cerchi.has(g)) return cerchi.get(g)
  const c = new Uint8Array(g.attributes.position.count)
  for (let i=21738; i<24522; i+=696) {
    c.fill(1,i,i+36)
    c.fill(1,i+108,i+144)
  }
  const I = g.index.array, ind = new I.constructor(I.length)
  let n = 0
  for (let k=0; k<I.length; k+=3) {
    if (c[I[k]] && c[I[k+1]] && c[I[k+2]]) continue
    ind[n++]=I[k]; ind[n++]=I[k+1]; ind[n++]=I[k+2]
  }
  if (I.length-n !== 4*68*3) return g
  const p = new THREE.BufferGeometry()
  for (const [a,v] of Object.entries(g.attributes)) p.setAttribute(a,v)
  p.setIndex(new THREE.BufferAttribute(ind.subarray(0,n),1))
  cerchi.set(g,p)
  return p
}

// 53 rotazioni piane, ognuna con la propria traslazione. Stesso programma
// nel passaggio colore e nelle ombre. La vernice e l'usura restano le originali.
function mobile(m, dati, fonte = m) {
  const chiave = fonte.customProgramCacheKey(), prima = fonte.onBeforeCompile
  m.customProgramCacheKey = () => chiave + '/motoslitta'
  m.onBeforeCompile = function (shader, renderer) {
    prima.call(this, shader, renderer)
    shader.uniforms.snodi = {value: dati}
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float giunto;
        uniform vec4 snodi[53];
        vec2 ruotaMezzo(vec2 p, vec4 q) {
          return vec2(p.x*q.x - p.y*q.y, p.x*q.y + p.y*q.x);
        }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        if (giunto > 50.5) objectNormal.zx = ruotaMezzo(objectNormal.zx, snodi[int(giunto)]);
        else if (giunto > 0.5) objectNormal.zy = ruotaMezzo(objectNormal.zy, snodi[int(giunto)]);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (giunto > .5) {
          vec4 sn = snodi[int(giunto)];
          if (giunto > 50.5) transformed.zx = ruotaMezzo(transformed.zx,sn) + sn.zw;
          else transformed.zy = ruotaMezzo(transformed.zy,sn) + sn.zw;
        }`)
  }
  return m
}

export class Trasmissione {
  constructor() {
    this.dati = new Float32Array(53*4)
    this.dati[0] = 1
    this.p = new THREE.Vector3()
    this.materiali = []
    this.corsa = this.grande = this.piccola = 0
    this.passo(0,0,0)
  }
  monta(modello) {
    const pezzi = modello.children.filter(o => parti[o.name])
    if (this.rimossa || pezzi.length !== Object.keys(parti).length ||
      pezzi.some(o => o.geometry.attributes.position.count !== parti[o.name][0])) return false
    for (const o of pezzi) {
      if (o.name==='acciaio') o.geometry=apriCerchi(o.geometry)
      giunti(o.geometry,parti[o.name])
    }
    const copri = mozzi(assi)
    modello.add(copri)
    const ombra = mobile(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), this.dati)
    const distanza = mobile(new THREE.MeshDistanceMaterial(), this.dati)
    this.materiali.push(ombra,distanza)
    for (const o of [...pezzi, copri]) {
      o.material = mobile(o.material.clone(), this.dati, o.material)
      o.customDepthMaterial = ombra
      o.customDistanceMaterial = distanza
      this.materiali.push(o.material)
    }
    return true
  }
  // Porta il centro (u,v) in (x,y) mentre il pezzo ruota di a.
  metti(j,a,u,v,x=u,y=v) {
    const m=this.dati, k=j*4, c=Math.cos(a), s=Math.sin(a)
    m[k]=c; m[k+1]=s; m[k+2]=x-u*c+v*s; m[k+3]=y-u*s-v*c
  }
  passo(dt, velocita, curva) {
    const d = velocita*dt
    // Dopo un passo di maglia la posa si ripete, senza accumulare errori di fase.
    this.corsa = ((this.corsa+d)%passo+passo)%passo
    for (let i=0; i<44; i++) {
      const p=base[i], q=sulNastro(i*passo+this.corsa,this.p)
      this.metti(1+i,q.z-p.z,p.x,p.y,q.x,q.y)
    }
    this.grande=(this.grande+d/R)%(Math.PI*2)
    this.piccola=(this.piccola+d/.069)%(Math.PI*2)
    for (let i=0; i<6; i++) this.metti(45+i, i<2 ? this.grande : this.piccola, assi[i], i<2 ? H : .092)
    // Ackermann. La curva è in radianti/s, il pattino interno chiude di più.
    const k=Math.max(-.205,Math.min(.205,curva/Math.max(3,Math.abs(velocita))))
    for (let i=0; i<2; i++) {
      const x=i-.5
      this.metti(51+i,Math.atan(1.39*k/(1+x*k)),-.88,x)
    }
  }
  togli() {
    this.rimossa = true
    for (const m of this.materiali) m.dispose()
    this.materiali.length=0
  }
}
