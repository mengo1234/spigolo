// Chi si muove attorno a una stazione: la fila che avanza e sale quando arriva la seggiola, chi in cima si alza e scivola via,
// chi entra ed esce dalle cabine con la porta aperta, e l'addetto che va avanti e indietro. Sono le stesse persone che poi
// si vedono sedute, quindi il passaggio dal nastro al sedile non salta. Tutto è funzione del tempo del convoglio: niente stato.
import * as THREE from 'three'
import { materialeGente, gruppoDiGente, CAMMINATORI, PASSO } from './folla.js'
import { occupati, seduto } from './veicoli.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MISURE } from './misure.js'
import { uscita } from './salita.js'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0)
const NASTRO = 1.05, RIGA = 1.7, RIGHE = 3 // velocità del nastro, distanza fra le file, quante file oltre a chi è sul nastro
/** Quanto è alto, sopra la quota della stazione, il pavimento d'imbarco: prima il tappeto, poi il nastro (stazioni.js, imbarco). Gli sci ci salgono dolcemente. */
const pavimento = ({ zN }, z) => Math.max(0.133 * smooth(zN + 0.95, zN + 0.25, z), 0.064 * smooth(zN + 2.6, zN + 1.9, z)) * smooth(-0.5, 0.1, z)
const CANCELLO = { 'Malga Calice': 7.9, Blosegg: 2.4 } // dove aspetta la prima fila (z di stazione)

// ───────── Una fila è una maglia sola, ma ognuno si muove per conto suo: ogni vertice sa di chi è («chi»: centro x, z e numero), ogni fila
// porta gli scarti di tutti (fino a otto), e chi si siede o si alza piega le ginocchia. Passi corti e alternati finché si sta in coda.
const RITARDO = [0.1, 0.42, 0, 0.55, 0.24, 0.66, 0.16, 0.5], FILE = 10
const VANNO = 13, SPARSI = 5.2 // dopo quanti secondi, ormai lontani, si cominciano a perdere di vista, e in quanti l'ultimo è andato: uno per volta, mai la fila intera
const PERSONA = `
  int cq=int(chi.z+.5); vec4 cm=cq<2?m0:cq<4?m1:cq<6?m2:m3; vec2 co=(cq&1)==0?cm.xy:cm.zw; float cr[8]=float[8](${RITARDO.map((v) => v.toFixed(2)).join(',')});
  float ck=max(mossa.x,1.-smoothstep(0.,.42,mossa.z-cr[cq])), cy=transformed.y, cl=transformed.x>chi.x?1.:-1.;
  transformed.z+=cl*.15*sin((max(mossa.y+co.y,7.6)-7.6)*5.6+chi.z*1.7)*(1.-smoothstep(0.,.9,cy))*step(-90.,mossa.y);
  float cg=smoothstep(.42,.9,cy); transformed.y=cy-ck*(.4*cg); transformed.z-=ck*.34*cg; transformed.z+=ck*.05*(1.-cg);
  transformed.x+=co.x; transformed.z-=co.y*(mossa.y<-90.?-1.:1.); vVia=mossa.y<-90.?clamp((mossa.z-${VANNO}.-cr[cq]*5.)/1.6,0.,1.):0.;`
const SVANISCE = 'if(vVia>.001&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vVia) discard;\n'
const DICHIARA = 'attribute vec3 chi, mossa; attribute vec4 m0, m1, m2, m3; varying float vVia;\n'
function personale(base, chiave) {
  const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile?.(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', DICHIARA + '#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>' + PERSONA); s.fragmentShader = 'varying float vVia;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', SVANISCE + '#include <clipping_planes_fragment>') }
  m.customProgramCacheKey = () => 'fila-' + chiave; return m
}
const BUIO = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); BUIO.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', DICHIARA + '#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>' + PERSONA); s.fragmentShader = 'varying float vVia;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', SVANISCE + '#include <clipping_planes_fragment>') }; BUIO.customProgramCacheKey = () => 'fila-buio'
let GENTE = null
// chi ha la tavola avanza tutto intero (il suo centro è messo lontano): a passi alternati la tavola si piegherebbe a metà
const conChi = (g, x, z, n, tavola) => { if (tavola) x -= 9; const q = g.attributes.position.count, a = new Float32Array(q * 3); for (let i = 0; i < q; i++) { a[i * 3] = x; a[i * 3 + 1] = z; a[i * 3 + 2] = n } g.setAttribute('chi', new THREE.BufferAttribute(a, 3)); return g }

const SPOGLI = new Map(), SCI = 10 // la zona «sci» in PARTE di folla.js
/** La stessa persona a mani libere: gli stessi vertici, con un indice che salta gli sci (si riconoscono dalla zona del colore). */
function senzaSci(g) {
  if (SPOGLI.has(g)) return SPOGLI.get(g); const zone = g.userData.zone, n = g.index ? g.index.count : g.attributes.position.count, idx = []; if (!zone) return g
  for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map((k) => (g.index ? g.index.getX(i + k) : i + k)); if (zone[v[0]] >> 6 !== SCI) idx.push(...v) }
  const s = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) s.setAttribute(k, a); s.morphAttributes = g.morphAttributes; s.morphTargetsRelative = g.morphTargetsRelative; s.setIndex(idx); s.boundingSphere = g.boundingSphere; s.boundingBox = g.boundingBox; SPOGLI.set(g, s); return s
}

export class Figuranti {
  constructor(imp, gruppo, F) {
    this.imp = imp; this.cabine = imp.tipo === 'cabinovia'; this.gruppo = new THREE.Group(); gruppo.add(this.gruppo); this.n = 0
    const metti = (g, m, q) => { const o = new THREE.InstancedMesh(g, m, q); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; this.gruppo.add(o); return o }
    if (!this.cabine) {
      this.posti = occupati(imp.posti)
      const luogo = this.posti.map((i) => [seduto(imp.posti, i) * 1.03, 0.12 * Math.sin(i * 2.3)]); this.centri = luogo.map((q) => q[0])
      GENTE ??= personale(materialeGente, 'gente')
      const gg = mergeGeometries(this.posti.map((i, n) => conChi(gruppoDiGente(F, [{ posa: 'coda', giacca: i * 7 + imp.posti, x: luogo[n][0], y: 0, z: luogo[n][1] }]), ...luogo[n], n, F.persona('coda', i * 7 + imp.posti, 1).userData.tavola)))
      this.scarti = [0, 1, 2, 3].map(() => new THREE.InstancedBufferAttribute(new Float32Array(FILE * 4), 4)); this.mosse = new THREE.InstancedBufferAttribute(new Float32Array(FILE * 3), 3)
      this.scarti.forEach((a, k) => gg.setAttribute('m' + k, a)); gg.setAttribute('mossa', this.mosse)
      this.gente = [metti(gg, GENTE, FILE)]; this.gente[0].customDepthMaterial = BUIO
    } else this.gente = []
    this.piedi = [] // chi cammina davvero: maglie coi fotogrammi del passo
    const cammina = (v) => { const o = new THREE.Mesh(F.camminatore(v, 1), materialeGente); o.visible = false; o.castShadow = o.receiveShadow = true; o.updateMorphTargets(); this.gruppo.add(o); return o }
    if (this.cabine) this.piedi = Array.from({ length: 8 }, (_, i) => { const o = cammina([0, 2, 1, 0][i % 4] % CAMMINATORI.length); o.userData = { con: o.geometry, senza: senzaSci(o.geometry) }; return o })
    const chi = imp.nome.length % 2 ? 1 : 3; this.addetto = cammina(chi); this.vesti = [this.addetto.geometry, null]; setTimeout(() => { this.vesti[1] = F.camminatore(chi, 0) }, 3000 + imp.nome.length * 90) // a due passi da te è fatto più fine
  }

  /** Coordinate di stazione → mondo. */
  base(capo) {
    const i = this.imp, valle = capo === 'valle', q = valle ? 0 : i.L, [x, z] = i.punto(q), a = i.giro(q) + (valle ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a)
    return (u, v, su = 0) => { const X = x + u * c + v * s, Z = z - u * s + v * c; return [X, i.suolo(X, Z) + su, Z, a] }
  }
  /** Dove va chi scende: la stessa curva d'uscita che fai tu, un po' di qua o un po' di là, poi verso la pista e in giù, girando largo da reti e parapetti. Un punto ogni metro e mezzo: [x, z, direzione]. */
  via(verso) {
    const i = this.imp, W = this.base('monte'), PASSI = 72, p = W(2.5, -0.5), via = [[p[0], p[2], p[3]]], U = i.monte ? uscita(i) : null, primi = U ? Math.floor(U.L / 1.5) : 4; let a = p[3], [x, , z] = p
    for (let k = 1; k < PASSI; k++) {
      if (k <= primi) { // il lato si prende a poco a poco
        if (!U) { x += Math.sin(a) * 1.5; z += Math.cos(a) * 1.5; via.push([x, z, a]); continue } // le piste della scuola: diritto sulla rampa
        const q = U.a(k * 1.5), l = verso * 1.1 * smooth(3, 14, k * 1.5), g = Math.PI - q.rot - a, s = smooth(0, 4, k * 1.5), X = q.x - Math.cos(q.rot) * l, Z = q.z - Math.sin(q.rot) * l
        a += Math.atan2(Math.sin(g), Math.cos(g)); const r = W(2.5, -0.5 + k * 1.5); x = r[0] + (X - r[0]) * s; z = r[2] + (Z - r[2]) * s; via.push([x, z, a]); continue
      }
      {
        const h = i.suolo(x, z); let meglio = 0, voto = -1e9
        for (let g = -6; g <= 6; g++) {
          const A = a + g * 0.17; let v = -Math.abs(g) * 0.12 + (k < primi + 12 ? g * verso * 0.09 : 0)
          for (const d of [5, 11, 18]) { const X = x + Math.sin(A) * d, Z = z + Math.cos(A) * d, giu = h - i.suolo(X, Z); v += Math.max(-2, Math.min(1, giu / d * 5)) + (i.margine ? Math.max(-9, Math.min(4, i.margine(X, Z))) * 0.3 : 0) }
          if (i.sbarra) for (let d = 0; d < 10; d += 1.5) if (i.sbarra(x + Math.sin(A) * d, z + Math.cos(A) * d, x + Math.sin(A) * (d + 1.5), z + Math.cos(A) * (d + 1.5))) { v -= 14 - d; break }
          if (v > voto) { voto = v; meglio = g * 0.17 }
        }
        a += Math.max(-0.085, Math.min(0.085, meglio * 0.4))
      }
      x += Math.sin(a) * 1.5; z += Math.cos(a) * 1.5; via.push([x, z, a])
    }
    return via
  }
  passo(o, [x, y, z, a], giro, strada, fermo) { // strada: metri fatti a piedi, così il piede a terra non scivola
    o.visible = true; o.position.set(x, y, z); o.rotation.y = a + giro
    const w = o.morphTargetInfluences, k = ((strada / PASSO) % 1 + 1) % 1 * 6, i = Math.floor(k), f = k - i; w.fill(0)
    for (const [j, p] of [[i, 1 - f], [(i + 1) % 6, f]]) if (j) w[j - 1] += p * (1 - fermo)
    w[5] = fermo
  }
  nascondi() { if (this.n === 0) return; this.n = 0; for (const o of this.gente) { o.count = 0; o.visible = false } for (const o of this.piedi) o.visible = false; this.addetto.visible = false }

  /** `t` è il tempo del convoglio, `ora` quello vero; (x, z) chi guarda; tuo: ci sei seduto tu. */
  muovi(x, z, t, ora) {
    const i = this.imp, dv = Math.hypot(x - i.valle0[0], z - i.valle0[1]), dm = Math.hypot(x - i.monte0[0], z - i.monte0[1]), capo = dv < dm ? 'valle' : 'monte'
    if (Math.min(dv, dm) > MISURE.figuranti) return this.nascondi()
    this.n = 1; const W = this.base(capo), K = i.corsa
    // l'addetto: fa tre passi, si ferma a guardare la linea, torna
    let [ax, az] = capo === 'valle' ? (this.cabine ? [-5.6, -3.9] : [-4.9, -0.6]) : (this.cabine ? [5.4, -3] : [5.3, 0.4]); const giro = 14, arrivi = capo === 'monte' && ((i.mia && i.mia.s > i.L - 9 ? (this.ospite = ora) : this.ospite ?? -99) > ora - 9), u = arrivi ? 0 : (ora % giro) / giro, va = smooth(0.08, 0.3, u) - smooth(0.58, 0.8, u), strada = va * 3.2, mosso = (u > 0.08 && u < 0.3) || (u > 0.58 && u < 0.8)
    const guarda = capo === 'valle' ? 1.15 : -1.15, dritto = u < 0.44 ? 0 : Math.PI, k = mosso ? 1 : 0, svolta = smooth(0.02, 0.08, u) * (1 - smooth(0.3, 0.36, u)) + smooth(0.52, 0.58, u) * (1 - smooth(0.8, 0.86, u))
    if (arrivi) { if (this.cabine) ax = 8.4, az = -6; else ax = 5.8, az = -5.2 } // arrivi tu: ti lascia passare
    const fine = Math.min(dv, dm) < 22 && this.vesti[1]; this.addetto.geometry = fine || this.vesti[0]
    this.passo(this.addetto, W(ax, az + strada, 0.02), guarda * (1 - svolta) + (dritto || 0) * svolta, strada, 1 - k * svolta)
    if (this.cabine) return this.conCabine(W, K, t, capo)
    let conta = 0; const N = this.posti.length
    const metti = (p, yaw, inclina, siede, dove, alzata, scarto, fianco = 0) => { // scarto(n) → [di lato, lungo] nelle coordinate di stazione, rispetto alla fila
      if (conta >= FILE) return
      Q.setFromAxisAngle(SU, yaw); if (inclina) Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclina)); if (fianco) Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), fianco)); M.compose(P.set(...p), Q, S); this.gente[0].setMatrixAt(conta, M)
      this.mosse.setXYZ(conta, siede, dove, alzata); for (let n = 0; n < N; n++) { const [u, v] = scarto(n), A = this.scarti[n >> 1].array, k = conta * 4 + (n & 1) * 2; A[k] = u; A[k + 1] = v } conta++
    }
    const sale = K.da < 0.5 ? 0.5 - K.da : 0, scende = i.L - 0.5 - K.da // strada fatta quando ci si siede e quando ci si alza
    const tSale = K.quando(sale), tScende = K.quando(scende), zC = CANCELLO[i.nome] ?? 9.9, fila = (zC + 0.5) / NASTRO
    const mio = i.mia ? K.quando(Math.max(0, i.mia.s - K.da)) : -1 // sulla tua seggiola ci sei solo tu: chi occupava quel posto non c'è
    for (let n = 0; n < K.n; n++) {
      if (n % 3 === 0) continue // le seggiole che vanno su vuote
      const q = ((t + n * K.ogni) % K.T + K.T) % K.T
      if (mio >= 0 && Math.abs(((q - mio) % K.T + K.T * 1.5) % K.T - K.T / 2) < K.ogni * 0.7) continue
      if (capo === 'valle') {
        const tau = ((tSale - q) % K.T + K.T) % K.T; if (tau > fila + K.ogni * RIGHE) continue
        const r = Math.max(0, (tau - fila) / K.ogni), b = Math.floor(r), f = r - b, coda = (u) => zC + RIGA * (b + smooth(0.55, 0.8, u)), zq = tau < fila ? -0.5 + tau * NASTRO : coda(f), aperto = fila - tau
        const w = W(-2.5, zq, 0.03); { const su = i.nastro && pavimento(i.nastro, zq); if (su) w[1] = Math.max(w[1], i.nastro.y + su) }
        // in coda ci si fa avanti uno dopo l'altro e nessuno sta allineato; aperto il cancelletto si parte chi prima chi dopo, e sul nastro si è pari
        metti(w, w[3] + Math.PI, 0, smooth(0.42, 0.04, tau), zq, 99, (k) => {
          const R = RITARDO[(k + n * 3) % 8], storto = 0.2 * Math.sin(n * 3.1 + k * 2.3), largo = 0.1 * Math.sin(n * 1.7 + k * 4.1)
          if (aperto <= 0) return [largo, coda(Math.max(0, Math.min(1, f + (R - 0.33) * 0.42))) - zq + storto]
          const parte = R * 1.5, resta = 1 - smooth(parte, parte + 3.4, aperto); return [largo * resta, (NASTRO * Math.min(aperto, parte) + storto * (1 - smooth(0, 1, aperto))) * resta]
        })
      } else {
        const tau = q - tScende; if (tau < 0 || tau > VANNO + SPARSI) continue
        // ci si alza uno alla volta, la rampa dà la spinta a ognuno la sua, e si va giù per la pista
        const L = (this.vie ??= [this.via(-1), this.via(1)])[n % 2], corre = Math.min(tau, 9), d = tau * 1.4 + 0.24 * corre * corre + 0.24 * 18 * (tau - corre), u = Math.min(L.length - 1.01, d / 1.5), e = Math.floor(u), f = u - e, A = L[e], B = L[e + 1]
        const X = A[0] + (B[0] - A[0]) * f, Z = A[1] + (B[1] - A[1]) * f, yaw = A[2] + (B[2] - A[2]) * f, sx = Math.sin(yaw), sz = Math.cos(yaw), h = (l, s) => i.suolo(X + sz * l + sx * s, Z - sx * l + sz * s), piano = smooth(2, 7, d)
        metti([X, h(0, 0) * (1 - piano) + (h(0, -1.4) + h(0, 1.4)) / 2 * piano + 0.03, Z], yaw, Math.atan((h(0, -1.2) - h(0, 1.2)) / 2.4), 0, -99, tau, (k) => {
          const R = RITARDO[k], via = Math.max(0, tau - R), va = Math.min(via, 9), D = Math.min(tau, R) * 1.25 + via * (1.4 + 0.3 * Math.sin(n + k * 2.6)) + (0.2 + 0.07 * Math.sin(n * 2.2 + k * 1.9)) * (va * va + 18 * (via - va)); return [this.centri[k] * 0.55 * smooth(2, 16, D), Math.max(-7, Math.min(7, D - d))]
        }, Math.atan((h(1.6, 0) - h(-1.6, 0)) / 3.2) * piano)
      }
    }
    for (const o of this.gente) { o.count = conta; o.visible = conta > 0; o.instanceMatrix.needsUpdate = true } this.mosse.needsUpdate = true; for (const a of this.scarti) a.needsUpdate = true
  }

  /** Cabinovia: quattro per volta, entrano mentre la cabina passa piano lungo il marciapiede. */
  conCabine(W, K, t, capo) {
    let n = 0; const i = this.imp, valle = capo === 'valle', lato = valle ? -1 : 1, su = 0.14
    for (let c = 0; c < K.n && n < this.piedi.length; c++) {
      if (c % 4 === 1) continue
      const q = ((t + c * K.ogni) % K.T + K.T) % K.T
      for (let j = 0; j < 4 && n < this.piedi.length; j++) {
        const s0 = valle ? -1.9 + j * 0.75 : i.L - 1.6 + j * 0.8, tq = K.quando(s0 - K.da) // quando la porta gli passa davanti
        if (valle) {
          const tau = ((tq - q) % K.T + K.T) % K.T; if (tau > K.ogni * 2) continue
          const entra = 1 - smooth(0, 2.6, tau), r = Math.max(0, tau / K.ogni - 0.3), fila = r * 3.6, z = -s0 + 1.1 * (1 - entra) ** 2 + Math.min(fila, 3.6 * 1.7), x = lato * (3.05 + (2.3 + 0.25 * (j % 2)) * (1 - entra * entra)), va = tau < 2.6 || r > 0 // la fila sta fuori dalle colonne: prima si va avanti, poi si taglia verso la porta
          const o = this.piedi[n]; o.geometry = tau < 1.5 ? o.userData.senza : o.userData.con // sulla porta gli sci sono già nel portasci
          this.passo(this.piedi[n++], W(x, z, su), Math.PI - lato * 1.1 * entra * (1 - entra) * 4 * -1, fila + entra * 2.7, va ? 0 : 1)
        } else {
          const tau = q - tq; if (tau < 0 || tau > 11) continue
          const esce = smooth(0, 1.6, tau), d = Math.max(0, tau - 1.1) * 1.15, o = this.piedi[n]; o.geometry = tau < 1.1 ? o.userData.senza : o.userData.con // appena fuori li sfila e se li mette in spalla
          this.passo(this.piedi[n++], W(lato * (3.05 + 2.5 * esce + 0.02 * d), 1.2 - j * 0.8 + 0.8 * esce * esce + d, su), lato * 1.4 * (1 - smooth(1, 2.2, tau)), esce * 2.6 + d, 0)
        }
      }
    }
    for (let k = n; k < this.piedi.length; k++) this.piedi[k].visible = false
  }
}
