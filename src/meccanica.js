// La meccanica delle stazioni: puleggia, riduttore, motore, freni, slitta tenditrice, rulli e catena di gomme che rallenta e rilancia i veicoli.
// Tutto quello che gira sta in una maglia sola: ogni vertice sa attorno a che perno gira e a quanti radianti al secondo, il tempo è quello
// della linea. Le velocità vengono dai rapporti veri (raggi, denti), così gomme, cinghie, ingranaggi, fune e morse vanno insieme.
// Coordinate di stazione (stazioni.js): fune lungo z, y dal suolo, i veicoli vanno verso +z a x = +2,5 e verso −z a x = −2,5.
import * as THREE from 'three'
import { frenoPuleggia, raccordi } from './freni-puleggia.js'
import { disco, riscontro, corona, dente, incassato, piega, puleggina } from './cerchi-stazione.js'
import { cinghiaChiusa } from './cinghie.js'
import { gomiti, asta, sfoltisci } from './veicoli.js'

const PI = Math.PI, DIST = 2.5, RP = DIST // raggio della puleggia
const cil = (r1, r2, h, k = 10) => new THREE.CylinderGeometry(r1, r2, h, k), scat = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const giroDi = (p, k) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), k)
const NERO = 0x15181b, LISCIO = 0xcdd3d8, GHISA = 0x59626a, ZINCO = 0x98a2aa, GIALLO = 0xd9a51a, BLU = 0x2b66a8, ROSSO = 0xb3261d, SCURO = 0x22272c

// ───────── Quello che gira
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1)
/** Raccoglie i pezzi che girano di una stazione. */
export class Giranti {
  constructor() { this.g = [] }
  /** pezzi = [geometria, colore, x, y, z, rx, ry, rz] attorno all'origine; il gruppo si mette in `dove` con l'asse y portato su `asse` e gira a `giri` rad/s. */
  metti(pezzi, dove, asse, giri) {
    const a = new THREE.Vector3(...asse).normalize(), gira = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a), c = new THREE.Color()
    for (const [geo, colore, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of pezzi) {
      const g = new THREE.BufferGeometry().setIndex(geo.index), n = geo.attributes.position.count
      for (const k of ['position', 'normal']) g.setAttribute(k, geo.attributes[k].clone())
      g.userData.fine = geo.userData.fine
      g.userData.lontano = geo.userData.lontano
      g.applyMatrix4(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), UNO)); g.applyMatrix4(_m.compose(_v.set(...dove), gira, UNO)); this.colora(g, c.set(colore), n, dove, a, giri, 0)
    }
  }
  /** Una cinghia dentata: strisce ferme coi denti che scorrono a `va` metri al secondo. pezzi = [geometria già a posto, colore]; la corsa si legge lungo `lungo`. */
  cinghia(geo, colore, lungo, va) {
    this.colora(geo, new THREE.Color(colore), geo.attributes.position.count, [0, 0, 0], new THREE.Vector3(...lungo), va, geo.attributes.percorso ? 2 : 1)
  }
  colora(g, c, n, dove, a, giri, nastro) {
    // Conserva gli indici delle ruote e dei pezzi torniti. Le stesse soglie
    // di perGrandezza valgono ora per gli indici, anziché per i vertici.
    g.computeBoundingBox()
    const { x, y, z } = g.boundingBox.getSize(_v)
    const misura = g.userData.fine ? .011 : g.userData.misura ?? [x, y, z].sort((a, b) => b - a)[1]
    this.g.push({ g, n, colore: c.clone(), dove, a, giri, nastro, misura })
  }
  /** Una maglia indicizzata per tutta la stazione, un intervallo per ogni LOD. */
  maglia() {
    if (!this.g.length) return null
    const l = this.g.sort((a, b) => b.misura - a.misura)
    const N = l.reduce((s, p) => s + p.n, 0), I = l.reduce((s, {g,n}) => s + (g.index?.count ?? n), 0)
    const geo = new THREE.BufferGeometry(), gradini = geo.userData.gradini = []
    const diverso = l.some(({g}) => g.userData.lontano)
    const riserva = diverso ? l.reduce((s, {g,n}) => s + (g.userData.fine ? 0 : g.userData.lontano?.length ?? g.index?.count ?? n), 0) : 0
    const ind = N < 65535 ? new Uint16Array(I + riserva) : new Uint32Array(I + riserva)
    const magri = []
    if (diverso) geo.userData.magri = [I, magri]
    const crea = (nome, dim, Tipo = Float32Array) => {
      const dati = new Tipo(N * dim)
      geo.setAttribute(nome, new THREE.BufferAttribute(dati, dim, Tipo !== Float32Array))
      return dati
    }
    const p = crea('position', 3), norm = crea('normal', 3), col = crea('color', 3, Uint16Array)
    const per = crea('perno', 3), ass = crea('asse', 3, Int16Array), gi = crea('giri', 2)
    let k = 0, i = 0, jL = I
    for (const {g, n, colore, dove, a, giri, nastro, misura} of l) {
      const indice = g.index?.array, percorso = g.attributes.percorso?.array
      const inizio = i
      if (indice) for (let j = 0; j < indice.length; j++) ind[i++] = k + indice[j]
      else for (let j = 0; j < n; j++) ind[i++] = k + j
      if (diverso && !g.userData.fine) {
        const altro = g.userData.lontano
        if (altro) for (let j = 0; j < altro.length; j++) ind[jL++] = k + altro[j]
        else { ind.copyWithin(jL, inizio, i); jL += i - inizio }
        magri.push([misura, jL - I])
      }
      p.set(g.attributes.position.array, k * 3)
      norm.set(g.attributes.normal.array, k * 3)
      const r = Math.round(colore.r * 65535), v = Math.round(colore.g * 65535), b = Math.round(colore.b * 65535)
      const ax = Math.round(a.x * 32767), ay = Math.round(a.y * 32767), az = Math.round(a.z * 32767)
      for (let j = 0; j < n; j++, k++) {
        const t = 3 * k
        col[t] = r; col[t + 1] = v; col[t + 2] = b
        per[t] = percorso ? percorso[j] : dove[0]; per[t + 1] = dove[1]; per[t + 2] = dove[2]
        ass[t] = ax; ass[t + 1] = ay; ass[t + 2] = az
        gi[k * 2] = giri; gi[k * 2 + 1] = nastro
      }
      gradini.push([misura, i])
    }
    geo.setIndex(new THREE.BufferAttribute(ind, 1))
    const o = sfoltisci(new THREE.Mesh(geo, materiale()))
    o.castShadow = false; o.receiveShadow = true; this.g = []
    return o
  }
}
/** Ferro e gomma che girano: gomma opaca, metallo unto; il grasso e i graffi restano sul pezzo perché si leggono prima di girarlo. `tempo` = secondi di linea. */
function materiale() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.42 }), tempo = (m.userData.tempo = { value: 0 }); m.userData.piccola = true
  m.onBeforeCompile = (s) => {
    s.uniforms.uTempo = tempo
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 perno, asse; attribute vec2 giri; uniform float uTempo; varying vec3 vLi; varying float vCorre;
      vec3 volta(vec3 v, vec3 a, float g){ float c=cos(g), k=sin(g); return v*c+cross(a,v)*k+a*dot(a,v)*(1.-c); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat ang=mod(giri.x*uTempo,6.2831853); if(giri.y<.5) objectNormal=volta(objectNormal,asse,ang);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLi=giri.y>.5?position:position-perno; vCorre=giri.y>.5?(giri.y>1.5?perno.x:dot(position,asse))-mod(giri.x*uTempo,1.):-99.; if(giri.y<.5) transformed=perno+volta(transformed-perno,asse,ang);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLi; varying float vCorre;
      // I quattro angoli del piano xz condividono la stessa quota.
      // hG usa dot(p,p.zyx+31.32): i termini xz si calcolano una sola volta.
      vec4 pianoG(vec4 x, vec4 z, float y, vec4 xz){
        vec4 d=xz+y*(y+31.32);
        return fract((x+d+y+d)*(z+d));
      }
      float nG(vec3 p){
        vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        vec3 a=fract(i*.1031), b=fract((i+1.)*.1031);
        vec4 x=vec4(a.x,b.x,a.x,b.x), z=vec4(a.z,a.z,b.z,b.z);
        vec4 xz=x*(z+31.32)+z*(x+31.32);
        vec4 q=mix(pianoG(x,z,a.y,xz),pianoG(x,z,b.y,xz),f.y);
        vec2 l=mix(q.xz,q.yw,f.x);
        return mix(l.x,l.y,f.z);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float smalto=smoothstep(.12,.25,abs(diffuseColor.r-diffuseColor.b));
        float gomma=1.-smoothstep(.012,.03,dot(diffuseColor.rgb,vec3(.33)));
        float vicino=1.-smoothstep(6.,20.,length(vViewPosition)), unto=0.;
        float grana=.86+.24*nG(vLi*17.);
        if(gomma<1.){
          unto=smoothstep(.56,.8,nG(vLi*4.3));
          diffuseColor.rgb*=mix(1.,.5,unto*.6*(1.-gomma))*grana;
          // La seconda maschera serve solo sui frammenti già graffiati.
          if(vicino>0.){
            float graffio=smoothstep(.74,.80,nG(vLi*vec3(61.,140.,61.)));
            if(graffio>0.){
              graffio*=smoothstep(.52,.74,nG(vLi*6.7+9.))*vicino;
              diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+vec3(.07,.072,.075),graffio*.75*(1.-gomma));
            }
          }
          float polvere=nG(vLi*vec3(3.1,9.,3.1));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.31,.32),.13*smoothstep(.45,.8,polvere)*(1.-gomma));
        }else diffuseColor.rgb*=grana;
        if(gomma>0.) diffuseColor.rgb+=gomma*vec3(.03,.032,.034)*nG(vLi*30.);
        if(vCorre>-50.){ float d=fract(vCorre*25.), lw=fwidth(vCorre*25.); diffuseColor.rgb*=mix(1.,mix(.45,1.7,smoothstep(.35,.5,abs(d-.5)*1.4)),1.-smoothstep(.3,.8,lw)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.5,.2,unto),.86,gomma)+smalto*.055;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=(1.-gomma)*(1.-smalto*.82);')
  }
  m.customProgramCacheKey = () => 'giranti'; return m
}

// ───────── La puleggia
/** Quanto gira: la fune si avvolge dalla parte dei veicoli che salgono, uguale a valle e a monte. */
export const giriPuleggia = (C) => -C.vFune / RP
/** La puleggia grande: cerchio a cassone con la gola di gomma a settori, razze a doppio T alleggerite, mozzo flangiato, disco del freno e, se è motrice, la corona dentata del motore di riserva. */
export function puleggia(C, colore = 0xd8a818, motrice = C.motrice) {
  const y = C.fune(-3.4), R = RP, p = [], w = giriPuleggia(C), k = 56
  p.push([corona(giroDi([[R - 0.3, -0.15], [R + 0.075, -0.15], [R + 0.075, -0.09], [R - 0.01, -0.052], [R - 0.05, -0.045]], k)), colore], [corona(giroDi([[R - 0.05, 0.045], [R - 0.01, 0.052], [R + 0.075, 0.09], [R + 0.075, 0.15], [R - 0.3, 0.15]], k)), colore], [corona(giroDi([[R - 0.3, 0.15], [R - 0.3, -0.15]], k)), colore])
  p.push([corona(giroDi([[R - 0.05, -0.05], [R - 0.012, -0.04], [R - 0.03, 0], [R - 0.012, 0.04], [R - 0.05, 0.05]], k)), NERO]) // la gomma della gola
  // Rondelle a filo sulla vernice. Il centro resta dietro la testa esagonale.
  const rondella = new THREE.CircleGeometry(.034, 8)
  rondella.setIndex([1,2,3, 1,3,4, 1,4,5, 1,5,6, 1,6,7, 1,7,8])
  rondella.userData.fine = true
  const bullone = cil(.023, .023, .332, 6).toNonIndexed()
  bullone.computeVertexNormals()
  for (let i = 0; i < 24; i++) {
    const a = i * PI / 12, c = Math.cos(a), s = -Math.sin(a), x = c * (R - .12), z = s * (R - .12)
    p.push([scat(.02, .092, .014), 0x3b4147, c * (R - .022), 0, s * (R - .022), 0, a],
      [bullone, LISCIO, x, 0, z, 0, a])
    for (const l of [-1, 1]) p.push([rondella, GHISA, x, l * .1506, z, -l * PI / 2])
  }
  const L = R - 0.72, m = 0.44 + L / 2, anima = new THREE.Shape([[-L / 2, -0.13], [L / 2, -0.1], [L / 2, 0.1], [-L / 2, 0.13]].map((q) => new THREE.Vector2(...q)))
  for (const [x, r] of [[-0.55, 0.075], [-0.12, 0.068], [0.3, 0.06], [0.68, 0.05]]) { const h = new THREE.Path(); h.absarc(x, 0, r, 0, 2 * PI); anima.holes.push(h) }
  const lama = new THREE.ExtrudeGeometry(anima, { depth: 0.03, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.015)
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, u = Math.cos(a) * m, v = -Math.sin(a) * m; p.push([lama, colore, u, 0, v, 0, a]); for (const s of [-1, 1]) p.push([scat(L + 0.02, 0.024, 0.17), colore, u, s * 0.125, v, 0, a, -s * 0.018]) }
  p.push([cil(0.4, 0.4, 0.5, 24), colore], [cil(0.3, 0.3, 0.66, 20), GHISA], [cil(0.13, 0.13, 0.9, 14), LISCIO]); for (const s of [-1, 1]) { p.push([cil(0.56, 0.56, 0.05, 28), colore, 0, s * 0.16], [cil(0.2, 0.24, 0.08, 14), SCURO, 0, s * 0.36]); for (let i = 0; i < 12; i++) p.push([incassato(cil(0.028, 0.028, 0.05, 6), s < 0), LISCIO, Math.cos(i * PI / 6) * 0.49, s * 0.2, Math.sin(i * PI / 6) * 0.49]) }
  raccordi(p, colore, R)
  const cy = y, cz = -3.4, ferri = []
  if (motrice) {
    frenoPuleggia(C, p, y, cz)
    // la corona del motore di riserva: 84 denti contro 12 del pignone
    const Z = 84, z = 12, M = 0.0262, rc = Z * M / 2, rp = z * M / 2, hy = 0.23, denteGrande = dente(M, 1), dentePiccolo = dente(M, .9)
    p.push([giroDi([[rc - 0.12, hy - 0.04], [rc - 0.02, hy - 0.04], [rc - 0.02, hy + 0.04], [rc - 0.12, hy + 0.04], [rc - 0.12, hy - 0.04]], 42), GHISA]); for (let i = 0; i < Z; i++) { const a = i / Z * 2 * PI; p.push([denteGrande, 0x6d757c, Math.cos(a) * rc, hy, -Math.sin(a) * rc, 0, a]) }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; p.push([scat(0.14, 0.12, 0.07), GHISA, Math.cos(a) * (rc - 0.13), 0.17, -Math.sin(a) * (rc - 0.13), 0, a]) }
    const ap = 0.75 * PI, d = rc + rp + 0.004, px = Math.cos(ap) * d, pz = cz - Math.sin(ap) * d, pp = [[cil(rp - 0.015, rp - 0.015, 0.1, 12), LISCIO], [cil(0.035, 0.035, 0.75, 8), LISCIO, 0, 0.3]]; for (let i = 0; i < z; i++) { const a = (i + 0.5) / z * 2 * PI + ap * (1 - Z / z); pp.push([dentePiccolo, LISCIO, Math.cos(a) * rp, 0, -Math.sin(a) * rp, 0, a]) }
    C.gira(pp, [px, cy + hy, pz], [0, 1, 0], -w * Z / z)
    C.minuto([[cil(0.17, 0.2, 0.2, 14), px, cy + hy + 0.24, pz], [cil(0.13, 0.13, 0.4, 14), px, cy + hy + 0.5, pz]], C.celeste); ferri.push([scat(0.5, 0.05, 0.4), px, cy + hy + 0.13, pz], [asta([px + 0.2, cy + hy + 0.1, pz], [px + 0.2, cy + 0.72, pz], 0.03, 6)])
  }
  C.gira(p, [0, cy, cz], [0, 1, 0], w); C.minuto(ferri, C.grigio)
}

// ───────── Sopra la puleggia: motrice o rinvio
/** Visto da sotto: la scatola del riduttore (motrice) o la slitta coi pistoni che tengono tesa la fune (rinvio). */
export function sottoPiano(C, motrice = C.motrice, alto = 4.6) {
  const y = C.fune(-3.4), z = -3.4, H = alto - y - 0.36, gr = [], ch = [], ne = []
  if (motrice) { // il piede del riduttore epicicloidale: flange bullonate, nervature, tubo dell'olio
    C.add([[giroDi([[0.36, 0], [0.62, 0.02], [0.62, 0.1], [0.5, 0.13], [0.55, 0.3], [0.68, 0.34], [0.68, H], [0, H]], 28), 0, y + 0.36, z]], C.giallo, false)
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; ch.push([cil(0.026, 0.026, 0.06, 6), Math.cos(a) * 0.575, y + 0.36, z + Math.sin(a) * 0.575]) } for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; gr.push([scat(0.18, 0.2, 0.02), Math.cos(a) * 0.55, y + 0.57, z - Math.sin(a) * 0.55, 0, a]) }
    C.minuto(gr, C.giallo); ne.push([gomiti([[0.6, y + 0.5, z + 0.2], [0.95, y + 0.5, z + 0.3], [0.95, alto, z + 0.3]], 0.022, 0.1, 6)], [gomiti([[-0.6, y + 0.5, z - 0.2], [-0.92, y + 0.5, z - 0.25], [-0.92, alto, z - 0.25]], 0.022, 0.1, 6)])
  } else { // la slitta su quattro rulli, le guide, i due martinetti con lo stelo cromato e il finecorsa
    const h = y + 0.52; C.add([[scat(1.7, 0.16, 0.24), 0, h, z - 0.55], [scat(1.7, 0.16, 0.24), 0, h, z + 0.55], [scat(0.2, 0.18, 1.4), 0.72, h, z], [scat(0.2, 0.18, 1.4), -0.72, h, z], [cil(0.36, 0.36, 0.3, 18), 0, h - 0.02, z]], C.giallo, false)
    for (const l of [-1, 1]) { gr.push([scat(0.14, 0.05, 6.2), l * 1.06, h - 0.13, z - 0.2], [scat(0.05, 0.2, 6.2), l * 1.06, h - 0.02, z - 0.2]); for (const e of [-0.5, 0.5]) ch.push([cil(0.09, 0.09, 0.1, 14), l * 0.92, h - 0.02, z + e, 0, 0, PI / 2])
      const x = l * 0.42; C.add([[cil(0.1, 0.1, 1.5, 16), x, h, z - 2.35, PI / 2], [cil(0.125, 0.125, 0.1, 16), x, h, z - 1.62, PI / 2]], C.celeste, false); ch.push([cil(0.05, 0.05, 1.1, 12), x, h, z - 1.2, PI / 2]); gr.push([scat(0.24, 0.24, 0.16), x, h, z - 3.12], [cil(0.05, 0.05, 0.3, 8), x, h, z - 0.68, 0, 0, PI / 2])
      ne.push([gomiti([[x + l * 0.1, h + 0.06, z - 3.0], [x + l * 0.24, h + 0.14, z - 3.0], [x + l * 0.24, alto + 0.05, z - 2.6]], 0.016, 0.08, 5)], [gomiti([[x + l * 0.1, h + 0.06, z - 1.75], [x + l * 0.2, h + 0.12, z - 1.75], [x + l * 0.24, alto + 0.05, z - 2.2]], 0.016, 0.08, 5)]) }
    gr.push([scat(2.4, 0.2, 0.2), 0, h, z - 3.24]); C.minuto(Array.from({ length: 14 }, (_, i) => [scat(0.09, 0.004, 0.012), 0.72, h + 0.093, z - 0.6 + i * 0.09]), C.scuro); C.minuto(gr, C.grigio)
  }
  C.minuto(ch, C.chiaro); C.minuto(ne, C.nero)
}
/** Un quadro elettrico: ante con la fuga, feritoie, maniglia, spie accese, targa della corrente. `verso` ±1: da che parte (x) si apre; p è la profondità lungo z. */
export function armadio(C, x, y, z, w, h, p, verso = 1) {
  const n = Math.max(1, Math.round(p / 0.62)), f = x + verso * (w / 2 + 0.006), nere = [], ch = [], spie = []; C.add([[scat(w, h, p), x, y + h / 2, z]], C.dentro(C.bianco), false); nere.push([scat(w + 0.02, 0.09, p + 0.02), x, y + 0.045, z])
  for (let k = 0; k < n; k++) { const c = z + (k + 0.5 - n / 2) * p / n, l = p / n; nere.push([scat(0.004, h - 0.14, 0.008), f, y + h / 2 + 0.04, c - l / 2 + 0.01]); for (let v = 0; v < 5; v++) nere.push([scat(0.004, 0.009, l * 0.55), f, y + 0.18 + v * 0.028, c]); ch.push([scat(0.03, 0.13, 0.025), f, y + h * 0.55, c + l * 0.38]); spie.push([scat(0.012, 0.022, 0.022), f, y + h - 0.12, c - 0.06]) }
  C.avvisi([[55, f + verso * 0.004, y + h * 0.72, z, verso * PI / 2, 0.17]]); C.minuto(nere, C.nero); C.minuto(ch, C.dentro(C.chiaro)); C.minuto(spie, { k: 'luce', c: 0x35e06a })
}
/** Sul piano di servizio, dietro la cupola o a cielo aperto: motore, freno, riduttore e quadri (motrice), oppure centralina idraulica e serbatoio (rinvio). yS è il piano. */
export function salaMacchine(C, yS, { z = -3.4, lato = 1.5, motrice = C.motrice, corto = false } = {}) {
  const D = C.dentro, gialli = [], blu = [], ch = [], ne = [], gr = [], ro = [], a = 0.62
  if (motrice) {
    const w = giriPuleggia(C), wm = -w * 11 // undici giri di motore per uno di puleggia
    // riduttore: carcassa a due ordini di flange, costole di raffreddamento, coperchio d'ispezione, livello dell'olio
    C.add([[giroDi([[0.78, 0], [0.78, 0.08], [0.66, 0.1], [0.66, 0.42], [0.72, 0.44], [0.72, 0.52], [0.5, 0.56], [0.42, 0.78], [0, 0.8]], 30), 0, yS + 0.03, z], [scat(0.72, 0.62, 0.62), 0, yS + 0.05 + a, z - 0.62], [cil(0.36, 0.36, 0.12, 22), 0, yS + a, z - 0.98, PI / 2]], D(C.giallo), false)
    for (let i = 0; i < 18; i++) { const g = i * PI / 9; ch.push([cil(0.026, 0.026, 0.05, 6), Math.cos(g) * 0.72, yS + 0.13, z + Math.sin(g) * 0.72]); if (i % 2) gialli.push([scat(0.1, 0.3, 0.02), Math.cos(g) * 0.7, yS + 0.28, z - Math.sin(g) * 0.7, 0, g]) }
    for (let i = 0; i < 5; i++) gialli.push([scat(0.76, 0.02, 0.6), 0, yS + 0.45 + i * 0.09, z - 0.62]); ch.push([cil(0.2, 0.2, 0.03, 16), 0.2, yS + 0.84, z + 0.1], [cil(0.03, 0.03, 0.16, 6), -0.2, yS + 0.88, z + 0.05])
    // albero veloce: giunto, disco del freno con la pinza, giunto; poi il motore alettato con la ventola nel suo cuffione
    const zg = z - 1.32, L = corto ? 1.1 : 1.5, zm = zg - 0.42 - L / 2, vol = Array.from({ length: 6 }, (_, i) => [cil(0.03, 0.03, 0.24, 6), LISCIO, Math.cos(i * PI / 3) * 0.17, 0, Math.sin(i * PI / 3) * 0.17])
    C.gira([[cil(0.055, 0.055, 0.72, 10), LISCIO], [cil(0.42, 0.42, 0.035, 30), LISCIO, 0, 0.02], [cil(0.23, 0.23, 0.08, 18), GHISA, 0, -0.14], [cil(0.23, 0.23, 0.08, 18), GHISA, 0, 0.18], ...vol, ...Array.from({ length: 8 }, (_, i) => [cil(0.026, 0.026, 0.05, 6), SCURO, Math.cos(i * PI / 4) * 0.33, 0.02, Math.sin(i * PI / 4) * 0.33])], [0, yS + a, zg], [0, 0, 1], wm)
    ro.push([scat(0.16, 0.3, 0.24), 0.42, yS + a + 0.02, zg - 0.02], [scat(0.1, 0.5, 0.18), 0.55, yS + 0.32, zg - 0.02]); ch.push([cil(0.06, 0.06, 0.34, 10), 0.42, yS + a + 0.04, zg, PI / 2])
    blu.push([cil(0.4, 0.4, L, 26), 0, yS + a, zm, PI / 2], [cil(0.44, 0.44, 0.07, 26), 0, yS + a, zm + L / 2, PI / 2], [cil(0.44, 0.44, 0.07, 26), 0, yS + a, zm - L / 2, PI / 2], [scat(0.42, 0.24, 0.5), 0, yS + a + 0.5, zm + 0.1], [scat(0.9, 0.08, 0.24), 0, yS + 0.18, zm + L * 0.33], [scat(0.9, 0.08, 0.24), 0, yS + 0.18, zm - L * 0.33])
    for (let i = 0; i < 30; i++) { const g = i / 30 * 2 * PI; blu.push([scat(0.07, 0.014, L - 0.12), Math.cos(g) * 0.42, yS + a + Math.sin(g) * 0.42, zm, 0, 0, g]) }
    C.add([[giroDi([[0.43, 0], [0.43, 0.3], [0.4, 0.33]], 24), 0, yS + a, zm - L / 2 - 0.03, -PI / 2]], D(C.celeste), false); C.gira([[cil(0.09, 0.09, 0.1, 12), GHISA], ...Array.from({ length: 7 }, (_, i) => { const g = i / 7 * 2 * PI; return [scat(0.27, 0.012, 0.13), SCURO, Math.cos(g) * 0.22, 0, -Math.sin(g) * 0.22, 0.5, g] })], [0, yS + a, zm - L / 2 - 0.24], [0, 0, 1], wm)
    for (const r of [0.12, 0.2, 0.28, 0.36]) ch.push([new THREE.TorusGeometry(r, 0.007, 4, 20), 0, yS + a, zm - L / 2 - 0.35]); for (const g of [0, PI / 2]) ch.push([scat(0.8, 0.014, 0.014), 0, yS + a, zm - L / 2 - 0.35, 0, 0, g])
    gr.push([scat(1.1, 0.14, L + 1.0), 0, yS + 0.1, zm + 0.3]); ne.push([gomiti([[0.2, yS + a + 0.5, zm + 0.1], [lato * 0.62, yS + a + 0.5, zm + 0.1], [lato * 0.62, yS + 0.1, zm + 0.1], [lato, yS + 0.1, zm + 0.5]], 0.035, 0.16, 6)])
    C.avvisi([[56, 0.375, yS + a + 0.08, z - 0.5, PI / 2, 0.2], [55, 0.215, yS + a + 0.52, zm + 0.1, PI / 2, 0.16], [56, 0, yS + a + 0.12, z - 0.3, 0, 0.18]])
    // la pompa dell'olio con la sua cinghia, di fianco al riduttore: due pulegge, una metà dell'altra
    const px = -1.02, pz = z + 0.35, r1 = 0.17, r2 = 0.085, h = yS + 0.24, wp = C.vFune ? 9 : 0; gr.push([scat(0.5, 0.06, 1.0), px, yS + 0.09, pz + 0.2]); blu.push([cil(0.13, 0.13, 0.36, 16), px - 0.14, h + 0.02, pz, 0, 0, PI / 2]); gialli.push([scat(0.26, 0.26, 0.26), px - 0.12, h, pz + 0.56])
    for (const [r, zz] of [[r1, pz], [r2, pz + 0.56]]) C.gira([[giroDi([[0.02, -0.03], [r + 0.012, -0.03], [r - 0.008, 0], [r + 0.012, 0.03], [0.02, 0.03]], 20), GHISA], [cil(0.03, 0.03, 0.09, 8), LISCIO], ...[0, 1, 2, 3].map((i) => [cil(r * 0.17, r * 0.17, 0.064, 6), SCURO, Math.cos(i * PI / 2) * r * 0.55, 0, Math.sin(i * PI / 2) * r * 0.55])], [px + 0.12, h, zz], [1, 0, 0], wp * r1 / r)
    cinghiaChiusa(C, [px + .12, h, pz], [px + .12, h, pz + .56], r1, r2, wp * r1, .035, 0x2a2e33)
  } else { // rinvio: centralina che tiene in pressione i martinetti
    C.add([[scat(1.3, 0.5, 0.75), 0, yS + 0.32, z - 0.5], [cil(0.17, 0.17, 0.85, 16), -0.42, yS + 1.0, z - 0.65], [cil(0.17, 0.17, 0.85, 16), 0, yS + 1.0, z - 0.65]], D(C.celeste), false); blu.push([cil(0.16, 0.16, 0.42, 18), 0.42, yS + 0.82, z - 0.4]); ch.push([cil(0.19, 0.19, 0.05, 18), 0.42, yS + 0.6, z - 0.4], [cil(0.07, 0.07, 0.03, 14), 0.1, yS + 0.72, z - 0.1, PI / 2], [cil(0.07, 0.07, 0.03, 14), -0.1, yS + 0.72, z - 0.1, PI / 2], [scat(0.5, 0.12, 0.16), 0, yS + 0.62, z - 0.2])
    for (let i = 0; i < 12; i++) { const g = i / 12 * 2 * PI; blu.push([scat(0.03, 0.34, 0.012), 0.42 + Math.cos(g) * 0.17, yS + 0.82, z - 0.4 + Math.sin(g) * 0.17, 0, -g]) } C.gira([[cil(0.05, 0.05, 0.05, 10), GHISA], ...[0, 1, 2, 3, 4].map((i) => [scat(0.1, 0.01, 0.05), SCURO, Math.cos(i * PI * 0.4) * 0.09, 0, -Math.sin(i * PI * 0.4) * 0.09, 0.5, i * PI * 0.4])], [0.42, yS + 1.07, z - 0.4], [0, 1, 0], C.vFune ? 14 : 0)
    ne.push([gomiti([[-0.2, yS + 0.6, z - 0.2], [-0.2, yS + 0.85, z + 0.15], [-0.42, yS + 0.05, z + 0.5]], 0.018, 0.12, 5)], [gomiti([[0.2, yS + 0.6, z - 0.2], [0.2, yS + 0.85, z + 0.15], [0.42, yS + 0.05, z + 0.5]], 0.018, 0.12, 5)]); gr.push([scat(1.6, 0.08, 1.1), 0, yS + 0.06, z - 0.45])
    armadio(C, 0.2, yS + 0.05, z - 2.2, 0.5, 1.1, 0.5, 1); ro.push([scat(0.2, 0.46, 0.2), 0.9, yS + 0.3, z - 2.2])
  }
  // canalina coi cavi lungo tutto il piano, l'olio perso per terra
  for (const s of [-1, 1]) { gr.push([scat(0.26, 0.02, 7), s * lato, yS + 0.2, z + 0.8], [scat(0.012, 0.07, 7), s * lato - 0.13, yS + 0.23, z + 0.8], [scat(0.012, 0.07, 7), s * lato + 0.13, yS + 0.23, z + 0.8]); for (let k = -2; k <= 2; k++) ne.push([cil(0.017, 0.017, 7, 5), s * lato + k * 0.042, yS + 0.225 + 0.012 * (k & 1), z + 0.8, PI / 2]) }
  C.minuto(gialli, D(C.giallo)); C.minuto(blu, D(C.celeste)); C.minuto(ch, D(C.chiaro)); C.minuto(ne, D(C.nero)); C.minuto(gr, D(C.grigio)); C.minuto(ro, D(C.rosso))
  C.minuto([[0.55, z + 0.5, 0.34], [-0.4, z - 1.3, 0.26], [0.7, z - 2.4, 0.2]].map(([x, zz, r]) => [new THREE.CircleGeometry(r, 14).scale(1, 1.5, 1), x, yS + 0.064, zz, -PI / 2]), C.olio)
}

// ───────── La catena di gomme
const RG = 0.2, FUORI = 0.18, ALTA = 0.545 // raggio delle gomme, quanto stanno all'esterno della fune, altezza del loro asse sopra la morsa
/** Le gomme che prendono i veicoli alla velocità della fune, li rallentano, li portano in giro e li rilanciano: ognuna gira alla velocità del suo punto, legata alla
 *  vicina da una cinghia fra due pulegge di raggio diverso. Sotto: la rotaia dei rulli, la guida che apre le morse, le sospensioni. */
export function rotaia(C, zT, { da = -C.rampa, castello = C.grigio } = {}) {
  const y0 = C.corda(-3.4), travi = [], ferri = [], lisci = [], gialli = [], N = Math.round((zT - da) / 0.47), passo = (zT - da) / N, gomma = giroDi([[RG - 0.055, -0.045], [RG - 0.012, -0.05], [RG, -0.032], [RG, 0.032], [RG - 0.012, 0.05], [RG - 0.055, 0.045]], 30)
  const cuore = disco(.132, .044, .042, 4, 20)
  const cerchio = giroDi([[.129, -.02], [RG - .05, -.048]], 30)
  const cerchio2 = giroDi([[RG - .05, .048], [.129, .02]], 30)
  for (const g of [gomma, cerchio, cerchio2]) corona(g)
  // l'elenco dei posti lungo il percorso: su un lato, attorno, giù dall'altro
  const posti = []; for (let k = 0; k <= N; k++) { const z = da + k * passo; posti.push([DIST, z, 0, 1, Math.max(0, C.corda(z) - y0)]) }
  const M = 16; for (let k = 1; k < M; k++) { const a = k * PI / M; posti.push([DIST * Math.cos(a), zT + DIST * Math.sin(a), -Math.sin(a), Math.cos(a), 0]) }
  for (let k = N; k >= 0; k--) { const z = da + k * passo; posti.push([-DIST, z, 0, -1, Math.max(0, C.corda(z) - y0)]) }
  const sede = cil(.055, .061, .09, 6).rotateX(PI / 2)
  let prima = null
  posti.forEach(([x, z, tx, tz, su], i) => { // (tx, tz) il verso di marcia; il fuori è alla sua sinistra, l'asse della gomma va verso l'interno
    const ox = tz, oz = -tx, w = C.vFune ? C.passo(z) / RG : 0, c = [x + ox * FUORI, y0 + su + ALTA, z + oz * FUORI], asse = [-tz, 0, tx], corsia = i % 2 ? 0.1 : 0.155
    C.gira([[gomma, NERO], [cerchio, ZINCO], [cerchio2, ZINCO], [cuore, ZINCO],
      [incassato(cil(.028, .028, .40, 8), false), LISCIO, 0, .17], [cil(.05, .05, .11, 6), GHISA],
      [incassato(cil(.027, .027, .018, 6), true), LISCIO, 0, -.063], riscontro(RG, -.056)], c, asse, w)
    // La staffa arriva alla trave anche alle estremità della rampa. La
    // sede è ferma, l'albero gira dentro e sporge dal lato dell'ispezione.
    const u = c[0] - ox * .31, v = c[2] - oz * .31, ry = Math.atan2(ox, oz), hTrave = .16 - su
    lisci.push([scat(.08, .08 + Math.abs(hTrave), .06), u, c[1] + hTrave * .5, v, 0, ry])
    ferri.push([sede, u, c[1], v, 0, ry])
    if (prima) { // la cinghia con la gomma di prima: il rapporto fra le pulegge è quello fra le due velocità
      const A = prima.c, r = prima.w && w ? Math.sqrt(prima.w / w) : 1, ra = 0.062 / r, rb = 0.062 * r, h = corsia, pa = [A[0] - prima.ox * h, A[1], A[2] - prima.oz * h], pb = [c[0] - ox * h, c[1], c[2] - oz * h], pul = (q) => [puleggina(q), GHISA]
      C.gira([pul(ra)], pa, prima.asse, prima.w); C.gira([pul(rb)], pb, asse, w)
      cinghiaChiusa(C, pa, pb, ra, rb, -prima.w * ra, .026, 0x24282c, [prima.asse, asse])
    }
    prima = { c, w, ox, oz, asse }
  })
  const Y = (z, h) => y0 + Math.max(0, C.corda(z) - y0) + h, L = zT - da, lungo = (l, r, h, w, a, dove, z1 = da, z2 = zT) => dove.push([scat(w, a, z2 - z1), l * r, y0 + h, (z1 + z2) / 2])
  // I tiranti verticali attraversano la trave. Il fianco resta tondo,
  // mentre le due testate piane non richiedono corone di smusso.
  const tirante = cil(.03, .03, .2, 10)
  const arco = (r, h, sp, dove, q = 24) => dove.push([new THREE.TorusGeometry(r, sp, 5, q, PI), 0, y0 + h, zT, PI / 2])
  for (const l of [-1, 1]) {
    lungo(l, DIST - 0.16, ALTA + 0.16, 0.08, 0.1, travi); lungo(l, DIST + 0.47, -0.085, 0.06, 0.08, lisci); lungo(l, DIST + 0.53, -0.03, 0.02, 0.05, ferri) // la trave dei cuscinetti, la rotaia dei rulli, il suo bordo
    lungo(l, DIST + 0.39, 0.19, 0.05, 0.05, lisci, da + 0.35); gialli.push([asta([l * (DIST + 0.39), y0 + 0.29, da - 0.45], [l * (DIST + 0.39), y0 + 0.19, da + 0.36], 0.028, 5)]) // la guida che preme il rullo della leva: entra in rampa
    for (let z = da + 0.4; z <= zT; z += 1.41) { const a = (r, h) => [l * (DIST + r), Y(z, h), z]; ferri.push([piega(gomiti([a(0.47, -0.12), a(0.64, -0.12), a(0.64, ALTA + 0.235), a(-0.16, ALTA + 0.235)], 0.03, 0.08, 6), 6)], [asta(a(0.39, 0.2), a(0.64, 0.26), 0.02, 5)], [tirante, ...a(-.16, ALTA + .2)]) }
    for (const s of [0.3, 0.72]) { const z = da + L * s, x = l * (DIST - 0.42); C.minuto([[cil(0.09, 0.09, 0.34, 14), x - l * 0.12, Y(z, ALTA), z, 0, 0, PI / 2], [scat(0.12, 0.09, 0.12), x - l * 0.1, Y(z, ALTA + 0.12), z]], C.celeste); ferri.push([scat(0.14, 0.16, 0.18), x + l * 0.12, Y(z, ALTA), z]) } // i motorini che aiutano le gomme
    // la canalina e i sensori che contano i veicoli
    ferri.push([scat(0.16, 0.05, L), l * (DIST - 0.36), y0 + ALTA + 0.2, (da + zT) / 2]); for (let k = 0; k < 3; k++) C.minuto([[cil(0.014, 0.014, L, 5), l * (DIST - 0.36) + (k - 1) * 0.045, y0 + ALTA + 0.235, (da + zT) / 2, PI / 2]], C.nero); for (let z = da + 1; z < zT; z += 2.3) gialli.push([scat(0.06, 0.05, 0.09), l * (DIST - 0.06), Y(z, 0.41), z])
  }
  arco(DIST - 0.16, ALTA + 0.16, 0.05, travi); arco(DIST + 0.47, -0.085, 0.035, lisci, 28); arco(DIST + 0.39, 0.19, 0.026, lisci, 28)
  for (let k = 1; k < 6; k++) { const g = k * PI / 6, a = (r, h) => [(DIST + r) * Math.cos(g), y0 + h, zT + (DIST + r) * Math.sin(g)]; ferri.push([piega(gomiti([a(0.47, -0.12), a(0.64, -0.12), a(0.64, ALTA + 0.235), a(-0.16, ALTA + 0.235)], 0.03, 0.08, 6), 6)], [tirante, ...a(-.16, ALTA + .2)]) }
  C.minuto(travi, castello); C.minuto(ferri, C.grigio); C.minuto(lisci, C.chiaro); C.minuto(gialli, C.giallo)
}
/** Una rulliera di stazione: `n` ruote gommate da z = da, a passo costante, sopra (verso = 1) o sotto la fune; girano con lei. */
export function rulli(C, da, n, passo = -0.42, { R = 0.17, sopra = true } = {}) {
  const f = giroDi([[R - .05, -.016], [R - .035, -.04], [R + .01, -.044], [R + .01, -.03]], 30)
  const f2 = giroDi([[R + .01, .03], [R + .01, .044], [R - .035, .04], [R - .05, .016]], 30)
  const g = giroDi([[R + .002, -.032], [R - .004, 0], [R + .002, .032]], 30)
  for (const superficie of [g, f, f2]) corona(superficie)
  const cuore = disco(R - .048, .032, .034, 5, 20)
  // Lato pista verso −y. Paraolio incassato nel mozzo, dado sporgente
  // e asse cavo sul lato nascosto dal sostegno.
  const flangia = giroDi([[.033,-.027],[.043,-.024],[.027,.028]], 8)
  const tenuta = giroDi([[.023,-.028],[.034,-.027]], 8)
  const asse = new THREE.CylinderGeometry(.028, .028, .22, 8, 1, true)
  const dado = incassato(cil(.026, .026, .015, 6), true).toNonIndexed()
  dado.computeVertexNormals()
  const segno = riscontro(.05, -.0175)
  segno[2] = .047 // tra flangia e finestra del disco
  const pezzi = [[g, NERO], [f, ZINCO], [f2, ZINCO], [cuore, ZINCO],
    [flangia, GHISA], [tenuta, NERO], [asse, LISCIO, 0, .09],
    [dado, LISCIO, 0, -.034], riscontro(.078, -.042), segno]
  for (const l of [-1, 1]) for (let k = 0; k < n; k++) {
    const z = da + k * passo, y = C.fune(z) + (sopra ? 1 : -1) * (.027 + R)
    C.gira(pezzi, [l * DIST, y, z], [-l, 0, 0], (sopra ? 1 : -1) * C.vFune / R)
  }
}
/** La biposto: il motore sta a terra, di fianco alla colonna, e porta il giro in alto con due cinghie dietro la rete di protezione. */
export function motoreABasso(C) {
  const w = -giriPuleggia(C), z = -3.4, s = C.suolo(1.2, z), r1 = 0.3, r2 = 0.12, x0 = 0.72, x1 = 1.75, h = s + 0.86, wm = w * 4
  C.add([[scat(0.34, 0.6, 0.6), 0.52, h, z], [scat(1.5, 0.12, 0.8), 1.35, s + 0.36, z]], C.verde); C.plinto(1.35, z, 1.7, 1.0, 0.28, 0.1); C.add([[cil(0.25, 0.25, 0.62, 20), x1, h, z - 0.44, PI / 2], [scat(0.2, 0.14, 0.24), x1, h + 0.3, z - 0.44]], C.celeste)
  // L'albero a chiavetta collega le gole affiancate all'uscita del motore.
  C.gira([[cil(.034, .034, .23, 12), LISCIO], [scat(.013, .21, .012), GHISA, .034]],
    [x1, h, z - .04], [0, 0, 1], wm * r1 / r2)
  C.minuto([[cil(.106, .134, .066, 16), x1, h, z - .108, PI / 2],
    [scat(.4, .21, .13), x1, h - .336, z - .622], [scat(.4, .21, .13), x1, h - .336, z - .258]], C.celeste)
  const alette = []; for (let i = 0; i < 22; i++) { const g = i / 22 * 2 * PI; alette.push([scat(0.05, 0.012, 0.5), x1 + Math.cos(g) * 0.265, h + Math.sin(g) * 0.265, z - 0.44, 0, 0, g]) } C.minuto(alette, C.celeste)
  for (const e of [0, 0.075]) { for (const [r, x] of [[r1, x0], [r2, x1]]) C.gira([[giroDi([[0.03, -0.032], [r + 0.014, -0.032], [r - 0.008, 0], [r + 0.014, 0.032], [0.03, 0.032]], 24), GHISA], [cil(0.04, 0.04, 0.14, 8), LISCIO], ...[0, 1, 2, 3, 4].map((i) => [cil(r * 0.15, r * 0.15, 0.068, 7), SCURO, Math.cos(i * PI * 0.4) * r * 0.6, 0, Math.sin(i * PI * 0.4) * r * 0.6])], [x, h, z + 0.12 + e], [0, 0, 1], wm * r1 / r)
    cinghiaChiusa(C, [x0, h, z + .12 + e], [x1, h, z + .12 + e], r1, r2, -wm * r1, .034, 0x24282c)
  }
  // la gabbia: telaio di tubo piegato coi piedi bullonati, rete saldata a maglia fitta, due cerniere e il lucchetto, il cartello degli organi in moto
  const rete = [], zr = z + 0.34, telaio = [gomiti([[0.40, h - 0.44, zr], [0.40, h + 0.46, zr], [2.12, h + 0.46, zr], [2.12, h - 0.44, zr]], 0.024, 0.09, 8)]
  for (let k = 0; k <= 27; k++) rete.push([scat(0.005, 0.88, 0.005), 0.45 + k * 0.06, h + 0.01, zr]); for (let k = 0; k <= 14; k++) rete.push([scat(1.68, 0.005, 0.005), 1.26, h - 0.42 + k * 0.061, zr + 0.005]); C.minuto(rete, C.chiaro)
  C.minuto([telaio, [asta([0.40, h - 0.41, zr], [2.12, h - 0.41, zr], 0.02, 8)], [asta([1.26, h - 0.41, zr], [1.26, h + 0.45, zr], 0.014, 6)]], C.giallo, true)
  C.minuto([0.40, 2.12].flatMap((x) => [[scat(0.12, 0.014, 0.12), x, h - 0.435, zr], ...[-1, 1].map((l) => [cil(0.011, 0.011, 0.03, 6), x + l * 0.042, h - 0.42, zr + 0.035]), [cil(0.032, 0.032, 0.07, 10), x, h + 0.2, zr], [cil(0.032, 0.032, 0.07, 10), x, h - 0.2, zr]]).concat([[scat(0.05, 0.06, 0.03), 2.07, h, zr + 0.03]]), C.grigio)
  C.avvisi([[56, 0.84, h + 0.18, zr + 0.012, 0, 0.24]])
  C.minuto([[gomiti([[x1, h + 0.36, z - 0.44], [x1 + 0.55, h + 0.36, z - 0.44], [x1 + 0.55, s + 0.1, z - 0.44]], 0.022, 0.1, 5)]], C.nero); C.blocco(1.4, z, 1.7, 1.1)
}
