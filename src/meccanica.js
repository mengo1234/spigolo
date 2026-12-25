// La meccanica delle stazioni: puleggia, riduttore, motore, freni, slitta tenditrice, rulli e catena di gomme che rallenta e rilancia i veicoli.
// Tutto quello che gira sta in una maglia sola: ogni vertice sa attorno a che perno gira e a quanti radianti al secondo, il tempo è quello
// della linea. Le velocità vengono dai rapporti veri (raggi, denti), così gomme, cinghie, ingranaggi, fune e morse vanno insieme.
// Coordinate di stazione (stazioni.js): fune lungo z, y dal suolo, i veicoli vanno verso +z a x = +2,5 e verso −z a x = −2,5.
import * as THREE from 'three'
import { gomiti, asta, perGrandezza, sfoltisci } from './veicoli.js'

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
      const g = geo.index ? geo.toNonIndexed() : geo.clone(), n = g.attributes.position.count; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
      g.applyMatrix4(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), UNO)); g.applyMatrix4(_m.compose(_v.set(...dove), gira, UNO)); this.colora(g, c.set(colore), n, dove, a, giri, 0)
    }
  }
  /** Una cinghia dentata: strisce ferme coi denti che scorrono a `va` metri al secondo. pezzi = [geometria già a posto, colore]; la corsa si legge lungo `lungo`. */
  cinghia(geo, colore, lungo, va) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); this.colora(g, new THREE.Color(colore), g.attributes.position.count, [0, 0, 0], new THREE.Vector3(...lungo), va, 1) }
  colora(g, c, n, dove, a, giri, nastro) {
    const col = new Float32Array(n * 3), per = new Float32Array(n * 3), ass = new Float32Array(n * 3), gi = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) { col.set([c.r, c.g, c.b], i * 3); per.set(dove, i * 3); ass.set([a.x, a.y, a.z], i * 3); gi[i * 2] = giri; gi[i * 2 + 1] = nastro }
    for (const [k, v, m] of [['color', col, 3], ['perno', per, 3], ['asse', ass, 3], ['giri', gi, 2]]) g.setAttribute(k, new THREE.BufferAttribute(v, m)); this.g.push(g)
  }
  /** Una maglia sola coi pezzi in ordine di grandezza: da lontano i più piccoli non si disegnano (`sfoltisci`). */
  maglia() { if (!this.g.length) return null; const o = sfoltisci(new THREE.Mesh(perGrandezza(this.g), materiale())); o.castShadow = false; o.receiveShadow = true; this.g = []; return o }
}
/** Ferro e gomma che girano: gomma opaca, metallo unto; il grasso e i graffi restano sul pezzo perché si leggono prima di girarlo. `tempo` = secondi di linea. */
function materiale() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.42 }), tempo = (m.userData.tempo = { value: 0 }); m.userData.piccola = true
  m.onBeforeCompile = (s) => {
    s.uniforms.uTempo = tempo
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 perno, asse; attribute vec2 giri; uniform float uTempo; varying vec3 vLi; varying float vCorre;
      vec3 volta(vec3 v, vec3 a, float g){ float c=cos(g), k=sin(g); return v*c+cross(a,v)*k+a*dot(a,v)*(1.-c); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat ang=mod(giri.x*uTempo,6.2831853); if(giri.y<.5) objectNormal=volta(objectNormal,asse,ang);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLi=position-perno; vCorre=giri.y>.5?dot(position,asse)-mod(giri.x*uTempo,1.):-99.; if(giri.y<.5) transformed=perno+volta(transformed-perno,asse,ang);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLi; varying float vCorre;
      float hG(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float nG(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hG(i),hG(i+vec3(1,0,0)),f.x),mix(hG(i+vec3(0,1,0)),hG(i+vec3(1,1,0)),f.x),f.y),mix(mix(hG(i+vec3(0,0,1)),hG(i+vec3(1,0,1)),f.x),mix(hG(i+vec3(0,1,1)),hG(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gomma=1.-smoothstep(.012,.03,dot(diffuseColor.rgb,vec3(.33))), vicino=1.-smoothstep(6.,20.,length(vViewPosition)), unto=smoothstep(.56,.8,nG(vLi*4.3)), graffio=smoothstep(.66,.8,nG(vLi*vec3(37.,90.,37.)))*vicino;
        diffuseColor.rgb*=mix(1.,.5,unto*.6*(1.-gomma))*(.86+.24*nG(vLi*17.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.44),graffio*.35*(1.-gomma)); diffuseColor.rgb+=gomma*vec3(.03,.032,.034)*nG(vLi*30.);
        if(vCorre>-50.){ float d=fract(vCorre*25.), lw=fwidth(vCorre*25.); diffuseColor.rgb*=mix(1.,mix(.45,1.7,smoothstep(.35,.5,abs(d-.5)*1.4)),1.-smoothstep(.3,.8,lw)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.5,.2,unto),.86,gomma);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gomma;')
  }
  m.customProgramCacheKey = () => 'giranti'; return m
}

// ───────── La puleggia
/** Quanto gira: la fune si avvolge dalla parte dei veicoli che salgono, uguale a valle e a monte. */
export const giriPuleggia = (C) => -C.vFune / RP
/** La puleggia grande: cerchio a cassone con la gola di gomma a settori, razze a doppio T alleggerite, mozzo flangiato, disco del freno e, se è motrice, la corona dentata del motore di riserva. */
export function puleggia(C, colore = 0xd8a818, motrice = C.motrice) {
  const y = C.fune(-3.4), R = RP, p = [], w = giriPuleggia(C), k = 48
  p.push([giroDi([[R - 0.3, -0.15], [R + 0.075, -0.15], [R + 0.075, -0.09], [R - 0.01, -0.052], [R - 0.05, -0.045]], k), colore], [giroDi([[R - 0.05, 0.045], [R - 0.01, 0.052], [R + 0.075, 0.09], [R + 0.075, 0.15], [R - 0.3, 0.15]], k), colore], [giroDi([[R - 0.3, 0.15], [R - 0.3, -0.15]], k), colore])
  p.push([giroDi([[R - 0.05, -0.05], [R - 0.012, -0.04], [R - 0.03, 0], [R - 0.012, 0.04], [R - 0.05, 0.05]], k), NERO]) // la gomma della gola
  for (let i = 0; i < 24; i++) { const a = i * PI / 12, c = Math.cos(a), s = -Math.sin(a); p.push([scat(0.02, 0.092, 0.014), 0x3b4147, c * (R - 0.022), 0, s * (R - 0.022), 0, a], [cil(0.02, 0.02, 0.32, 5), LISCIO, c * (R - 0.12), 0, s * (R - 0.12)]) } // i giunti fra i settori e i bulloni che li stringono
  const L = R - 0.72, m = 0.44 + L / 2, anima = new THREE.Shape([[-L / 2, -0.13], [L / 2, -0.1], [L / 2, 0.1], [-L / 2, 0.13]].map((q) => new THREE.Vector2(...q)))
  for (const [x, r] of [[-0.55, 0.075], [-0.12, 0.068], [0.3, 0.06], [0.68, 0.05]]) { const h = new THREE.Path(); h.absarc(x, 0, r, 0, 2 * PI); anima.holes.push(h) }
  const lama = new THREE.ExtrudeGeometry(anima, { depth: 0.03, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.015)
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, u = Math.cos(a) * m, v = -Math.sin(a) * m; p.push([lama, colore, u, 0, v, 0, a]); for (const s of [-1, 1]) p.push([scat(L + 0.02, 0.024, 0.17), colore, u, s * 0.125, v, 0, a, -s * 0.018]) }
  p.push([cil(0.4, 0.4, 0.5, 24), colore], [cil(0.3, 0.3, 0.66, 20), GHISA], [cil(0.13, 0.13, 0.9, 14), LISCIO]); for (const s of [-1, 1]) { p.push([cil(0.56, 0.56, 0.05, 28), colore, 0, s * 0.16], [cil(0.2, 0.24, 0.08, 14), SCURO, 0, s * 0.36]); for (let i = 0; i < 12; i++) p.push([cil(0.028, 0.028, 0.05, 6), LISCIO, Math.cos(i * PI / 6) * 0.49, s * 0.2, Math.sin(i * PI / 6) * 0.49]) }
  const cy = y, cz = -3.4, ferri = [], gialli = [], rossi = [], cromo = []
  if (motrice) {
  // il disco del freno, tornito, sotto le razze
  p.push([giroDi([[1.52, -0.2], [1.86, -0.2], [1.86, -0.17], [1.52, -0.17], [1.52, -0.2]], 44), 0x7d8388]) ; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; p.push([scat(0.16, 0.05, 0.1), GHISA, Math.cos(a) * 1.56, -0.155, -Math.sin(a) * 1.56, 0, a]) }
  // due pinze: i ceppi mordono il disco, un pacco di molle li chiude e l'olio li apre
  for (const a of [0.25 * PI, 1.75 * PI]) { const c = Math.cos(a), s = -Math.sin(a), q = (r, h) => [c * r, cy + h, cz + s * r]
    gialli.push([scat(0.46, 0.09, 0.3), ...q(1.66, -0.27), 0, a], [scat(0.46, 0.07, 0.3), ...q(1.7, -0.105), 0, a], [scat(0.12, 0.26, 0.3), ...q(1.93, -0.185), 0, a]); cromo.push([cil(0.075, 0.075, 0.1, 14), ...q(1.68, -0.36)], [cil(0.03, 0.03, 0.16, 8), ...q(1.68, -0.42)]); rossi.push([cil(0.09, 0.09, 0.04, 14), ...q(1.68, -0.325)])
    ferri.push([asta(q(1.98, -0.12), q(1.98, 0.62), 0.045, 6)], [gomiti([q(1.66, -0.44), q(1.95, -0.46), q(2.02, -0.2), q(2.02, 0.6)], 0.014, 0.1, 5)]) }
    // la corona del motore di riserva: 84 denti contro 12 del pignone
    const Z = 84, z = 12, M = 0.0262, rc = Z * M / 2, rp = z * M / 2, hy = 0.23, dente = (g) => scat(M * 2.1, 0.085, M * 1.35 * g)
    p.push([giroDi([[rc - 0.12, hy - 0.04], [rc - 0.02, hy - 0.04], [rc - 0.02, hy + 0.04], [rc - 0.12, hy + 0.04], [rc - 0.12, hy - 0.04]], 42), GHISA]); for (let i = 0; i < Z; i++) { const a = i / Z * 2 * PI; p.push([dente(1), 0x6d757c, Math.cos(a) * rc, hy, -Math.sin(a) * rc, 0, a]) }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; p.push([scat(0.14, 0.12, 0.07), GHISA, Math.cos(a) * (rc - 0.13), 0.17, -Math.sin(a) * (rc - 0.13), 0, a]) }
    const ap = 0.75 * PI, d = rc + rp + 0.004, px = Math.cos(ap) * d, pz = cz - Math.sin(ap) * d, pp = [[cil(rp - 0.015, rp - 0.015, 0.1, 12), LISCIO], [cil(0.035, 0.035, 0.75, 8), LISCIO, 0, 0.3]]; for (let i = 0; i < z; i++) { const a = (i + 0.5) / z * 2 * PI + ap * (1 - Z / z); pp.push([dente(0.9), LISCIO, Math.cos(a) * rp, 0, -Math.sin(a) * rp, 0, a]) }
    C.gira(pp, [px, cy + hy, pz], [0, 1, 0], -w * Z / z)
    C.minuto([[cil(0.17, 0.2, 0.2, 14), px, cy + hy + 0.24, pz], [cil(0.13, 0.13, 0.4, 14), px, cy + hy + 0.5, pz]], C.celeste); ferri.push([scat(0.5, 0.05, 0.4), px, cy + hy + 0.13, pz], [asta([px + 0.2, cy + hy + 0.1, pz], [px + 0.2, cy + 0.72, pz], 0.03, 6)])
  }
  C.gira(p, [0, cy, cz], [0, 1, 0], w); C.minuto(ferri, C.grigio); C.minuto(gialli, C.giallo); C.minuto(rossi, C.rosso); C.minuto(cromo, C.chiaro)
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
    const px = -1.02, pz = z + 0.35, r1 = 0.17, r2 = 0.085, h = yS + 0.24, wp = 9; gr.push([scat(0.5, 0.06, 1.0), px, yS + 0.09, pz + 0.2]); blu.push([cil(0.13, 0.13, 0.36, 16), px - 0.14, h + 0.02, pz, 0, 0, PI / 2]); gialli.push([scat(0.26, 0.26, 0.26), px - 0.12, h, pz + 0.56])
    for (const [r, zz] of [[r1, pz], [r2, pz + 0.56]]) C.gira([[giroDi([[0.02, -0.03], [r + 0.012, -0.03], [r - 0.008, 0], [r + 0.012, 0.03], [0.02, 0.03]], 20), GHISA], [cil(0.03, 0.03, 0.09, 8), LISCIO], ...[0, 1, 2, 3].map((i) => [cil(r * 0.17, r * 0.17, 0.064, 6), SCURO, Math.cos(i * PI / 2) * r * 0.55, 0, Math.sin(i * PI / 2) * r * 0.55])], [px + 0.12, h, zz], [1, 0, 0], wp * r1 / r)
    for (const s of [-1, 1]) { const A = [px + 0.12, h + s * r1, pz], B = [px + 0.12, h + s * r2, pz + 0.56], l = Math.hypot(B[1] - A[1], B[2] - A[2]); C.cinghia(new THREE.BoxGeometry(0.045, 0.014, l).rotateX(-Math.atan2(B[1] - A[1], B[2] - A[2])).translate(A[0], (A[1] + B[1]) / 2, (A[2] + B[2]) / 2), 0x2a2e33, [0, 0, 1], s * wp * r1) }
  } else { // rinvio: centralina che tiene in pressione i martinetti
    C.add([[scat(1.3, 0.5, 0.75), 0, yS + 0.32, z - 0.5], [cil(0.17, 0.17, 0.85, 16), -0.42, yS + 1.0, z - 0.65], [cil(0.17, 0.17, 0.85, 16), 0, yS + 1.0, z - 0.65]], D(C.celeste), false); blu.push([cil(0.16, 0.16, 0.42, 18), 0.42, yS + 0.82, z - 0.4]); ch.push([cil(0.19, 0.19, 0.05, 18), 0.42, yS + 0.6, z - 0.4], [cil(0.07, 0.07, 0.03, 14), 0.1, yS + 0.72, z - 0.1, PI / 2], [cil(0.07, 0.07, 0.03, 14), -0.1, yS + 0.72, z - 0.1, PI / 2], [scat(0.5, 0.12, 0.16), 0, yS + 0.62, z - 0.2])
    for (let i = 0; i < 12; i++) { const g = i / 12 * 2 * PI; blu.push([scat(0.03, 0.34, 0.012), 0.42 + Math.cos(g) * 0.17, yS + 0.82, z - 0.4 + Math.sin(g) * 0.17, 0, -g]) } C.gira([[cil(0.05, 0.05, 0.05, 10), GHISA], ...[0, 1, 2, 3, 4].map((i) => [scat(0.1, 0.01, 0.05), SCURO, Math.cos(i * PI * 0.4) * 0.09, 0, -Math.sin(i * PI * 0.4) * 0.09, 0.5, i * PI * 0.4])], [0.42, yS + 1.07, z - 0.4], [0, 1, 0], 14)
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
  const y0 = C.corda(-3.4), travi = [], ferri = [], lisci = [], gialli = [], N = Math.round((zT - da) / 0.47), passo = (zT - da) / N, gomma = giroDi([[RG - 0.055, -0.045], [RG - 0.012, -0.05], [RG, -0.032], [RG, 0.032], [RG - 0.012, 0.05], [RG - 0.055, 0.045]], 16), cerchio = giroDi([[0.03, -0.028], [RG - 0.07, -0.02], [RG - 0.05, -0.048]], 12), cerchio2 = giroDi([[RG - 0.05, 0.048], [RG - 0.07, 0.02], [0.03, 0.028]], 12)
  // l'elenco dei posti lungo il percorso: su un lato, attorno, giù dall'altro
  const posti = []; for (let k = 0; k <= N; k++) { const z = da + k * passo; posti.push([DIST, z, 0, 1, Math.max(0, C.corda(z) - y0)]) }
  const M = 16; for (let k = 1; k < M; k++) { const a = k * PI / M; posti.push([DIST * Math.cos(a), zT + DIST * Math.sin(a), -Math.sin(a), Math.cos(a), 0]) }
  for (let k = N; k >= 0; k--) { const z = da + k * passo; posti.push([-DIST, z, 0, -1, Math.max(0, C.corda(z) - y0)]) }
  let prima = null
  posti.forEach(([x, z, tx, tz, su], i) => { // (tx, tz) il verso di marcia; il fuori è alla sua sinistra, l'asse della gomma va verso l'interno
    const ox = tz, oz = -tx, w = C.passo(z) / RG, c = [x + ox * FUORI, y0 + su + ALTA, z + oz * FUORI], asse = [-tz, 0, tx], corsia = i % 2 ? 0.1 : 0.155
    C.gira([[gomma, NERO], [cerchio, ZINCO], [cerchio2, ZINCO], [cil(0.028, 0.028, 0.3, 8), LISCIO, 0, 0.12], [cil(0.05, 0.05, 0.11, 8), GHISA], ...[0, 1, 2, 3].map((k) => [cil(0.013, 0.013, 0.075, 5), SCURO, Math.cos(k * PI / 2) * 0.075, 0, Math.sin(k * PI / 2) * 0.075])], c, asse, w)
    lisci.push([scat(0.08, 0.2, 0.06), c[0] - ox * 0.31, c[1] + 0.06, c[2] - oz * 0.31, 0, Math.atan2(ox, oz)])
    if (prima) { // la cinghia con la gomma di prima: il rapporto fra le pulegge è quello fra le due velocità
      const A = prima.c, r = Math.sqrt(prima.w / w), ra = 0.062 / r, rb = 0.062 * r, l = Math.hypot(c[0] - A[0], c[2] - A[2]), h = corsia, pa = [A[0] - prima.ox * h, A[1], A[2] - prima.oz * h], pb = [c[0] - ox * h, c[1], c[2] - oz * h], pul = (q) => [giroDi([[0.02, -0.022], [q + 0.012, -0.022], [q, -0.014], [q, 0.014], [q + 0.012, 0.022], [0.02, 0.022]], 10), GHISA]
      C.gira([pul(ra)], pa, prima.asse, prima.w); C.gira([pul(rb)], pb, asse, w)
      const g = Math.atan2(pb[0] - pa[0], pb[2] - pa[2]), lp = Math.hypot(pb[0] - pa[0], pb[2] - pa[2]), dir = [Math.sin(g), 0, Math.cos(g)]
      for (const s of [-1, 1]) { const ya = pa[1] + s * ra, yb = pb[1] + s * rb; C.cinghia(new THREE.BoxGeometry(0.026, 0.009, lp).rotateX(-Math.atan2(yb - ya, lp)).rotateY(g).translate((pa[0] + pb[0]) / 2, (ya + yb) / 2, (pa[2] + pb[2]) / 2), 0x24282c, dir, -s * prima.w * ra) }
    }
    prima = { c, w, ox, oz, asse }
  })
  const Y = (z, h) => y0 + Math.max(0, C.corda(z) - y0) + h, L = zT - da, lungo = (l, r, h, w, a, dove, z1 = da, z2 = zT) => dove.push([scat(w, a, z2 - z1), l * r, y0 + h, (z1 + z2) / 2])
  const arco = (r, h, sp, dove, q = 24) => dove.push([new THREE.TorusGeometry(r, sp, 5, q, PI), 0, y0 + h, zT, PI / 2])
  for (const l of [-1, 1]) {
    lungo(l, DIST - 0.16, ALTA + 0.16, 0.08, 0.1, travi); lungo(l, DIST + 0.47, -0.085, 0.06, 0.08, lisci); lungo(l, DIST + 0.53, -0.03, 0.02, 0.05, ferri) // la trave dei cuscinetti, la rotaia dei rulli, il suo bordo
    lungo(l, DIST + 0.39, 0.19, 0.05, 0.05, lisci, da + 0.35); gialli.push([asta([l * (DIST + 0.39), y0 + 0.29, da - 0.45], [l * (DIST + 0.39), y0 + 0.19, da + 0.36], 0.028, 5)]) // la guida che preme il rullo della leva: entra in rampa
    for (let z = da + 0.4; z <= zT; z += 1.41) { const a = (r, h) => [l * (DIST + r), Y(z, h), z]; ferri.push([gomiti([a(0.47, -0.12), a(0.64, -0.12), a(0.64, ALTA + 0.235), a(-0.16, ALTA + 0.235)], 0.03, 0.08, 6)], [asta(a(0.39, 0.2), a(0.64, 0.26), 0.02, 5)], [asta(a(-0.16, ALTA + 0.1), a(-0.16, ALTA + 0.3), 0.03, 5)]) }
    for (const s of [0.3, 0.72]) { const z = da + L * s, x = l * (DIST - 0.42); C.minuto([[cil(0.09, 0.09, 0.34, 14), x - l * 0.12, Y(z, ALTA), z, 0, 0, PI / 2], [scat(0.12, 0.09, 0.12), x - l * 0.1, Y(z, ALTA + 0.12), z]], C.celeste); ferri.push([scat(0.14, 0.16, 0.18), x + l * 0.12, Y(z, ALTA), z]) } // i motorini che aiutano le gomme
    // la canalina e i sensori che contano i veicoli
    ferri.push([scat(0.16, 0.05, L), l * (DIST - 0.36), y0 + ALTA + 0.2, (da + zT) / 2]); for (let k = 0; k < 3; k++) C.minuto([[cil(0.014, 0.014, L, 5), l * (DIST - 0.36) + (k - 1) * 0.045, y0 + ALTA + 0.235, (da + zT) / 2, PI / 2]], C.nero); for (let z = da + 1; z < zT; z += 2.3) gialli.push([scat(0.06, 0.05, 0.09), l * (DIST - 0.06), Y(z, 0.41), z])
  }
  arco(DIST - 0.16, ALTA + 0.16, 0.05, travi); arco(DIST + 0.47, -0.085, 0.035, lisci, 28); arco(DIST + 0.39, 0.19, 0.026, lisci, 28)
  for (let k = 1; k < 6; k++) { const g = k * PI / 6, a = (r, h) => [(DIST + r) * Math.cos(g), y0 + h, zT + (DIST + r) * Math.sin(g)]; ferri.push([gomiti([a(0.47, -0.12), a(0.64, -0.12), a(0.64, ALTA + 0.235), a(-0.16, ALTA + 0.235)], 0.03, 0.08, 6)], [asta(a(-0.16, ALTA + 0.1), a(-0.16, ALTA + 0.3), 0.03, 5)]) }
  C.minuto(travi, castello); C.minuto(ferri, C.grigio); C.minuto(lisci, C.chiaro); C.minuto(gialli, C.giallo)
}
/** Una rulliera di stazione: `n` ruote gommate da z = da, a passo costante, sopra (verso = 1) o sotto la fune; girano con lei. */
export function rulli(C, da, n, passo = -0.42, { R = 0.17, sopra = true } = {}) {
  const f = giroDi([[0.035, -0.02], [R - 0.05, -0.016], [R - 0.035, -0.04], [R + 0.01, -0.044], [R + 0.01, -0.03]], 14), f2 = giroDi([[R + 0.01, 0.03], [R + 0.01, 0.044], [R - 0.035, 0.04], [R - 0.05, 0.016], [0.035, 0.02]], 14), g = giroDi([[R + 0.002, -0.032], [R - 0.004, 0], [R + 0.002, 0.032]], 14)
  for (const l of [-1, 1]) for (let k = 0; k < n; k++) { const z = da + k * passo, y = C.fune(z) + (sopra ? 1 : -1) * (0.027 + R)
    C.gira([[g, NERO], [f, ZINCO], [f2, ZINCO], [cil(0.028, 0.028, 0.24, 7), LISCIO, 0, 0.08], ...[0, 1, 2, 3, 4].map((i) => [cil(0.02, 0.02, 0.05, 5), SCURO, Math.cos(i * PI * 0.4) * 0.078, 0, Math.sin(i * PI * 0.4) * 0.078])], [l * DIST, y, z], [-l, 0, 0], (sopra ? 1 : -1) * C.vFune / R) }
}
/** La biposto: il motore sta a terra, di fianco alla colonna, e porta il giro in alto con due cinghie dietro la rete di protezione. */
export function motoreABasso(C) {
  const w = -giriPuleggia(C), z = -3.4, s = C.suolo(1.2, z), r1 = 0.3, r2 = 0.12, x0 = 0.72, x1 = 1.75, h = s + 0.86, wm = w * 4
  C.add([[scat(0.34, 0.6, 0.6), 0.52, h, z], [scat(1.5, 0.12, 0.8), 1.35, s + 0.36, z]], C.verde); C.plinto(1.35, z, 1.7, 1.0, 0.28, 0.1); C.add([[cil(0.25, 0.25, 0.62, 20), x1, h, z - 0.44, PI / 2], [scat(0.2, 0.14, 0.24), x1, h + 0.3, z - 0.44]], C.celeste)
  const alette = []; for (let i = 0; i < 22; i++) { const g = i / 22 * 2 * PI; alette.push([scat(0.05, 0.012, 0.5), x1 + Math.cos(g) * 0.265, h + Math.sin(g) * 0.265, z - 0.44, 0, 0, g]) } C.minuto(alette, C.celeste)
  for (const e of [0, 0.075]) { for (const [r, x] of [[r1, x0], [r2, x1]]) C.gira([[giroDi([[0.03, -0.032], [r + 0.014, -0.032], [r - 0.008, 0], [r + 0.014, 0.032], [0.03, 0.032]], 24), GHISA], [cil(0.04, 0.04, 0.14, 8), LISCIO], ...[0, 1, 2, 3, 4].map((i) => [cil(r * 0.15, r * 0.15, 0.068, 7), SCURO, Math.cos(i * PI * 0.4) * r * 0.6, 0, Math.sin(i * PI * 0.4) * r * 0.6])], [x, h, z + 0.12 + e], [0, 0, 1], wm * r1 / r)
    for (const v of [-1, 1]) { const ya = h + v * r1, yb = h + v * r2, l = Math.hypot(x1 - x0, yb - ya); C.cinghia(new THREE.BoxGeometry(l, 0.014, 0.034).rotateZ(Math.atan2(yb - ya, x1 - x0)).translate((x0 + x1) / 2, (ya + yb) / 2, z + 0.12 + e), 0x24282c, [1, 0, 0], -v * wm * r1) } }
  const rete = []; for (let k = 0; k <= 14; k++) rete.push([scat(0.008, 0.86, 0.008), 0.42 + k * 0.12, h, z + 0.34]); for (let k = 0; k <= 7; k++) rete.push([scat(1.7, 0.008, 0.008), 1.26, h - 0.43 + k * 0.123, z + 0.34]); C.minuto(rete, C.giallo)
  C.minuto([[scat(1.76, 0.04, 0.04), 1.26, h + 0.45, z + 0.34], [scat(1.76, 0.04, 0.04), 1.26, h - 0.45, z + 0.34], [scat(0.04, 0.94, 0.04), 0.4, h, z + 0.34], [scat(0.04, 0.94, 0.04), 2.12, h, z + 0.34]], C.giallo, true)
  C.minuto([[gomiti([[x1, h + 0.36, z - 0.44], [x1 + 0.55, h + 0.36, z - 0.44], [x1 + 0.55, s + 0.1, z - 0.44]], 0.022, 0.1, 5)]], C.nero); C.blocco(1.4, z, 1.7, 1.1)
}
