// Chi si muove attorno a una stazione: la fila che avanza e sale quando arriva la seggiola, chi in cima si alza e scivola via,
// chi entra ed esce dalle cabine con la porta aperta, e l'addetto che va avanti e indietro. Sono le stesse persone che poi
// si vedono sedute, quindi il passaggio dal nastro al sedile non salta. Tutto è funzione del tempo del convoglio: niente stato.
import * as THREE from 'three'
import { CAMMINATORI, materialeGente, PASSO } from './folla.js'
import { occupati, seduto, POSTI_CABINA } from './veicoli.js'
import { dichiarazioniFila, posizioneFila, normaleFila, filaSeduta, imbarco, sbarco, allaPorta, passeggero, passeggeroVicino, Pendola, ORA_FILA, segna } from './imbarco-npc.js'
import { qualita } from './qualita.js'
import { manicaDestra } from './presa-portasci.js'
import { camminante, GenteCabine, GenteImpianti, Segue } from './gente-impianti.js'
import { FilaImbottita } from './fila-imbottita.js'
import { Portasci } from './portasci-npc.js'
import { caricoRitorno, uscitaValle } from './ritorno-cabina.js'
import { MISURE } from './misure.js'
import { uscita } from './salita.js'
import { attesa, CANCELLO, chiC, equipaggio, NASTRO, ORDINE_CABINA, punta } from './chi-sale.js'
import { vivo } from './vivo.js'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0)
// Inverso di numero() in chi-sale.js. Il gruppo ha un numero assoluto,
// anche negativo. L'oscillazione è registrata sul veicolo fisico 0..n-1.
const veicoloDi = (K, n) => ((-n % K.n) + K.n) % K.n
const RIGA = 1.7, RIGHE = 5, SCIVOLA = 17, ENTRA = 6.5 // velocità del nastro, distanza fra le file, quante file oltre a chi è sul nastro; chi arriva: da quanti metri e in quanti secondi
/** Quanto è alto, sopra la quota della stazione, il pavimento d'imbarco: prima il tappeto, poi il nastro (stazioni.js, imbarco). Gli sci ci salgono dolcemente. */
const pavimento = ({ zN }, z) => Math.max(0.133 * smooth(zN + 0.95, zN + 0.25, z), 0.064 * smooth(zN + 2.6, zN + 1.9, z)) * smooth(-0.5, 0.1, z)

// ───────── Una fila è una maglia sola, ma ognuno si muove per conto suo: ogni vertice sa di chi è («chi»: centro, normale seduta, numero e fine del nastro), ogni fila
// porta gli scarti di tutti (fino a otto), e chi si siede o si alza piega le ginocchia. Passi corti e alternati finché si sta in coda.
const RITARDO = [0.1, 0.42, 0, 0.55, 0.24, 0.66, 0.16, 0.5], FILE = 10
const VANNO = 13, SPARSI = 5.2 // dopo quanti secondi, ormai lontani, si cominciano a perdere di vista, e in quanti l'ultimo è andato: uno per volta, mai la fila intera
const PERSONA = posizioneFila + `
  vVia=mossa.y<-90.?clamp((mod(mossa.z,64.)-${VANNO}.-ritardi[cq]*5.)/1.6,0.,1.):clamp(1.-mod(mossa.z,64.)-ritardi[cq]*.6,0.,1.);`
const SVANISCE = 'if(vVia>.001&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vVia) discard;\n'
const DICHIARA = dichiarazioniFila(RITARDO)
function personale(base, chiave) {
  const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile?.(s, r); s.uniforms.uOra = ORA_FILA; s.vertexShader = s.vertexShader.replace('#include <common>', DICHIARA + '#include <common>').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + normaleFila).replace('#include <begin_vertex>', '#include <begin_vertex>' + PERSONA); s.fragmentShader = 'varying float vVia;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', SVANISCE + '#include <clipping_planes_fragment>') }
  m.customProgramCacheKey = () => 'fila-' + chiave; return m
}
const BUIO = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); BUIO.onBeforeCompile = (s) => { s.uniforms.uOra = ORA_FILA; s.vertexShader = s.vertexShader.replace('#include <common>', DICHIARA + '#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>' + PERSONA); s.fragmentShader = 'varying float vVia;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', SVANISCE + '#include <clipping_planes_fragment>') }; BUIO.customProgramCacheKey = () => 'fila-buio'
let GENTE = null
const SPOGLI = new Map(), SPOGLI_RITORNO = new Map(), SCI = 10 // la zona «sci» in PARTE di folla.js
/** La stessa persona a mani libere: gli stessi vertici, con un indice che salta gli sci (si riconoscono dalla zona del colore). */
function senzaSci(g, ritorno = false) {
  const cache = ritorno ? SPOGLI_RITORNO : SPOGLI
  if (cache.has(g)) return cache.get(g); const zone = g.userData.zone, n = g.index ? g.index.count : g.attributes.position.count, idx = []; if (!zone) return g
  for (let i = 0; i < n; i += 3) {
    const a = g.index ? g.index.getX(i) : i
    if (zone[a] >> 6 !== SCI) idx.push(a, g.index ? g.index.getX(i + 1) : i + 1, g.index ? g.index.getX(i + 2) : i + 2)
  }
  const s = new THREE.BufferGeometry()
  // L'IK agisce sui vertici della manica solo nella posa senza sci.
  // Prepariamo le copie al caricamento prima che cominci lo scambio.
  for (const [k, a] of Object.entries(g.attributes)) {
    s.setAttribute(k, k === 'position' || k === 'normal' ? a.clone().setUsage(THREE.DynamicDrawUsage) : a)
  }
  s.morphAttributes = g.morphAttributes
  s.morphTargetsRelative = g.morphTargetsRelative
  s.setIndex(idx)
  s.boundingSphere = g.boundingSphere
  s.boundingBox = g.boundingBox
  cache.set(g, s)
  return s
}

// Anche le due cabine consecutive condividono questi quattro modelli.
// Il modello leggero resta in scena se l'operaio non è disponibile.
const raggiAbito = { leggera: 0, media: 2.2, alta: 3.8, ultra: 5.2 }
function vestizione(c, ritorno) {
  const v = {}
  v.pronto = new Promise(r => setTimeout(r, 0)).then(() => passeggeroVicino(c.giacca)).then(con => {
    if (!con) return
    const senza = senzaSci(con, ritorno)
    senza.userData.manica = manicaDestra(con)
    v.dettaglio = { con, senza }
  }).catch(e => console.warn('[imbarco] resto sulla maglia base', e))
  return v
}
function avvicina(c, o, occhio, seduto, ritorno) {
  c.normale ??= o.userData
  const r = raggiAbito[qualita.nome]
  if (!r || !occhio) { o.userData = c.normale; return }
  const d2 = o.position.distanceToSquared(occhio)
  if (d2 < (r + 3) ** 2) c.abito ??= vestizione(c, ritorno)
  const vicino = c.abito?.dettaglio
  const limite = r + (o.userData === vicino ? .58 : 0)
  o.userData = vicino && d2 < limite * limite && seduto < 1 ? vicino : c.normale
}

export class Figuranti {
  constructor(imp, gruppo, F) {
    this.pendole = []
    this.imp = imp; this.cabine = imp.tipo === 'cabinovia'; this.gruppo = new THREE.Group(); gruppo.add(this.gruppo); this.n = 0
    const metti = (g, m, q) => { const o = new THREE.InstancedMesh(g, m, q); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; this.gruppo.add(o); return o }
    if (!this.cabine) {
      this.posti = occupati(imp.posti)
      const luogo = this.posti.map((i) => [seduto(imp.posti, i) * 1.03, 0.12 * Math.sin(i * 2.3)]); this.centri = luogo.map((q) => q[0])
      this.filaVicina = new FilaImbottita(luogo); this.persone = new GenteImpianti(imp, this.gruppo, this.posti, luogo)
      GENTE ??= personale(materialeGente, 'gente')
      const gg = filaSeduta(F, imp.posti, this.posti, luogo, imp.nastro?.zN)
      this.scarti = [0, 1, 2, 3].map(() => new THREE.InstancedBufferAttribute(new Float32Array(FILE * 4), 4)); this.mosse = new THREE.InstancedBufferAttribute(new Float32Array(FILE * 4), 4)
      this.scarti.forEach((a, k) => gg.setAttribute('m' + k, a)); gg.setAttribute('mossa', this.mosse)
      this.gente = [metti(gg, GENTE, FILE)]; this.gente[0].customDepthMaterial = BUIO
    } else { this.gente = []; this.persone = new GenteCabine(this.gruppo, POSTI_CABINA, ORDINE_CABINA) }
    this.segue = []
    this.piedi = [] // chi cammina davvero: maglie coi fotogrammi del passo
    this.ritorno = []
    const cammina = (g) => { const o = new THREE.Mesh(g, materialeGente); o.visible = false; o.castShadow = o.receiveShadow = true; this.gruppo.add(o); return o }
    if (this.cabine) this.pronti = Promise.all(POSTI_CABINA.map(passeggero)).then(maglie => {
      this.portasci = new Portasci(this.gruppo, maglie)
      this.piedi = Array.from({ length: 8 }, (_, i) => {
        const con = maglie[i % 4], o = cammina(con)
        o.userData = { con, senza: senzaSci(con) }
        return o
      })
      // I due posti vicino alla porta. Fra due coppie in discesa passano
      // almeno tre cabine anche quando il numero fisico riparte da zero.
      for (const i of ORDINE_CABINA.slice(0, 2)) {
        const con = maglie[i], o = cammina(con)
        o.userData = { con, senza: senzaSci(con, true) }
        this.ritorno[i] = o
      }
      this.segue.push(new Segue(this.gruppo, [...this.piedi.map((o, i) => [o, i % 4]), ...this.ritorno.map((o, i) => [o, i])].filter((q) => q?.[0]).map(([o, i]) => camminante(o, { giacca: POSTI_CABINA[i].giacca, sci: true, seduto: true }))))
    }).catch(e => console.warn('[imbarco]', e))
    const chi = imp.nome.length % 2 ? 1 : 3; this.addetto = cammina(F.camminatore(chi, 1)); this.segue.push(new Segue(this.gruppo, [camminante(this.addetto, { giacca: CAMMINATORI[chi].chi, corpo: CAMMINATORI[chi].corpo })])); this.vesti = [this.addetto.geometry, null]; setTimeout(() => { this.vesti[1] = F.camminatore(chi, 0) }, 3000 + imp.nome.length * 90) // a due passi da te è fatto più fine
  }

  /** Chi è seduto sulla seggiola della squadra n, o nella cabina numero n: vero se sono tutti già disegnati con la figura nuova (gente-impianti.js). */
  sedute(n, pieno, M) { if (this.cabine) return this.persone.sedute(n, pieno, M); let tutti = true; for (const k of chiC(pieno, this.posti.length)) if (!this.persone.sedile(n, k, M)) tutti = false; return tutti }
  oscillazione(i, matrice, yaw, t, pieno) {
    const pendola = this.pendole[i] ??= new Pendola()
    pendola.leggi(matrice, yaw, t)
    pendola.pieno = pieno
  }

  /** Coordinate di stazione → mondo. */
  base(capo) {
    const i = this.imp, valle = capo === 'valle', q = valle ? 0 : i.L, [x, z] = i.punto(q), a = i.giro(q) + (valle ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a)
    return (u, v, su = 0) => { const X = x + u * c + v * s, Z = z - u * s + v * c; return [X, i.suolo(X, Z) + su, Z, a] }
  }
  /** Dove va chi scende: la stessa curva d'uscita che fai tu, un po' di qua o un po' di là, poi verso la pista e in giù, girando largo da reti e parapetti. Un punto ogni metro e mezzo: [x, z, direzione]. */
  via(verso) {
    const i = this.imp, W = this.base('monte'), PASSI = 72, inizio = sbarco(i) - i.L, p = W(2.5, inizio), via = [[p[0], p[2], p[3]]], U = i.monte ? uscita(i) : null, primi = U ? Math.floor(U.L / 1.5) : 4; let a = p[3], [x, , z] = p
    for (let k = 1; k < PASSI; k++) {
      if (k <= primi) { // il lato si prende a poco a poco
        if (!U) { x += Math.sin(a) * 1.5; z += Math.cos(a) * 1.5; via.push([x, z, a]); continue } // le piste della scuola: diritto sulla rampa
        const q = U.a(Math.max(0, k * 1.5 + inizio + 0.5)), l = verso * 1.1 * smooth(3, 14, k * 1.5), g = Math.PI - q.rot - a, s = smooth(0, 4, k * 1.5), X = q.x - Math.cos(q.rot) * l, Z = q.z - Math.sin(q.rot) * l
        a += Math.atan2(Math.sin(g), Math.cos(g)); const r = W(2.5, inizio + k * 1.5); x = r[0] + (X - r[0]) * s; z = r[2] + (Z - r[2]) * s; via.push([x, z, a]); continue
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
    o.visible = true; o.position.set(x, y, z); o.rotation.set(0, a + giro, 0)
    const w = o.morphTargetInfluences, k = ((strada / PASSO) % 1 + 1) % 1 * 6, i = Math.floor(k), f = k - i; w.fill(0)
    for (const [j, p] of [[i, 1 - f], [(i + 1) % 6, f]]) if (j) w[j - 1] += p * (1 - fermo)
    w[5] = fermo
  }
  /** L'addetto che va in un altro punto: cammina fin lì, si gira a guardare chi sale, e dopo torna al suo giro. */
  scosta(W, dove, qui, ora, resta, guarda) {
    const F = (this.fuori ??= { u: qui[0], v: qui[1], giro: guarda, strada: 0, va: 0, ora }), dt = Math.min(0.1, Math.max(0, ora - F.ora)), a = dove[0] - F.u, b = dove[1] - F.v, D = Math.hypot(a, b), cammina = D > (F.va > 0.1 ? 0.06 : 0.35); F.ora = ora
    F.va += ((cammina ? Math.min(1.25, 0.3 + D * 1.6) : 0) - F.va) * (1 - Math.exp(-dt * 6)); const m = Math.min(D, F.va * dt); if (D > 0.01) { F.u += a / D * m; F.v += b / D * m } F.strada += m
    const verso = cammina ? Math.atan2(a, b) : guarda; F.giro += Math.atan2(Math.sin(verso - F.giro), Math.cos(verso - F.giro)) * (1 - Math.exp(-dt * 7)); this.passo(this.addetto, W(F.u, F.v, 0.02), F.giro, F.strada, 1 - Math.min(1, F.va / 0.6)); if (!resta && D < 0.2) this.fuori = null
  }
  nascondi() { if (this.n === 0) return; this.n = 0; this.filaVicina?.nascondi(); for (const o of this.gente) { o.count = 0; o.visible = false } this.nascondiBanchine(); this.addetto.visible = false }
  nascondiBanchine() {
    for (const o of this.piedi) o.visible = false
    for (const o of this.ritorno) if (o) o.visible = false
  }

  /** `t` è il tempo del convoglio, `ora` quello vero; (x, z) chi guarda; tuo: ci sei seduto tu. */
  muovi(x, z, t, ora) {
    const i = this.imp, dv = Math.hypot(x - i.valle0[0], z - i.valle0[1]), dm = Math.hypot(x - i.monte0[0], z - i.monte0[1]), capo = dv < dm ? 'valle' : 'monte'
    if (Math.min(dv, dm) > MISURE.figuranti) return this.nascondi()
    ORA_FILA.value = ora % 3600; this.n = 1; const W = this.base(capo), K = i.corsa
    // l'addetto: fa tre passi, si ferma a guardare la linea, torna
    let [ax, az] = capo === 'valle' ? (this.cabine ? [-5.6, -3.9] : [-4.9, -0.6]) : (this.cabine ? [5.4, -3] : [5.3, 0.4]); const giro = 14, arrivi = capo === 'monte' && ((i.mia && i.mia.s > i.L - 9 ? (this.ospite = ora) : this.ospite ?? -99) > ora - 9), u = arrivi ? 0 : (ora % giro) / giro, va = smooth(0.08, 0.3, u) - smooth(0.58, 0.8, u), strada = va * 3.2, fase = u % .5
    const guarda = capo === 'valle' ? 1.15 : -1.15, dritto = u < 0.44 ? 0 : Math.PI, k = smooth(.08, .125, fase) * smooth(.3, .255, fase), svolta = smooth(0.02, 0.08, u) * (1 - smooth(0.3, 0.36, u)) + smooth(0.52, 0.58, u) * (1 - smooth(0.8, 0.86, u))
    const tuo = capo === 'valle' && (i.tuoZ !== undefined || (i.mia && i.mia.s < 20)) // ci sei tu: ti lascia il posto, camminando
    if (arrivi) { if (this.cabine) ax = 8.4, az = -6; else ax = 5.8, az = -5.2 } // arrivi tu: ti lascia passare
    const fine = Math.min(dv, dm) < 22 && this.vesti[1]; this.addetto.geometry = fine || this.vesti[0]
    if (tuo || this.fuori) this.scosta(W, tuo ? (this.cabine ? [-5.6, -6.6] : [-5.1, 3.6]) : [ax, az + strada], [ax, az + strada], ora, tuo, guarda)
    else this.passo(this.addetto, W(ax, az + strada, 0.02), guarda * (1 - svolta) + (dritto || 0) * svolta, u < .44 ? strada : 6.4 - strada, 1 - k * svolta)
    if (this.cabine) return this.conCabine(W, K, t, capo)
    const io = capo === 'valle' ? this.dentro(W, x, z) : null; let conta = 0; const N = this.posti.length
    const fune = i.quota(capo === 'valle' ? 3.4 : i.L - 3.4)
    const sedere = (k, siede, dove, z) => (dove < -90 ? 1 - smooth(0, .55, z - RITARDO[k]) : smooth(0, 1 - RITARDO[k] * .2, siede)), svanire = (k, dove, z) => Math.min(1, Math.max(0, dove < -90 ? (z - VANNO - RITARDO[k] * 5) / 1.6 : 1 - z - RITARDO[k] * .6)) // come PERSONA qui sopra
    const metti = (squadraN, p, yaw, inclina, siede, dove, alzata, scarto, fianco = 0) => { // scarto(n) → [di lato, lungo] nelle coordinate di stazione, rispetto alla fila
      if (conta >= FILE) return
      Q.setFromAxisAngle(SU, yaw); if (inclina) Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclina)); if (fianco) Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), fianco))
      P.set(...p)
      this.pendole[veicoloDi(K, squadraN)]?.applica(t, P, Q, dove < -90 ? 1 - smooth(0, .72, alzata % 64) : smooth(0, 1, siede))
      M.compose(P, Q, S); this.gente[0].setMatrixAt(conta, M)
      this.mosse.setXYZW(conta, siede, dove, segna(alzata, squadraN), fune - p[1]); for (let n = 0; n < N; n++) { const [u, v] = scarto(n), A = this.scarti[n >> 1].array, k = conta * 4 + (n & 1) * 2; A[k] = u; A[k + 1] = v < 500 && this.persone.piedi(squadraN, n, M, u, v, sedere(n, siede, dove, alzata), fune - p[1], dove, svanire(n, dove, alzata), dove < -90) ? 900 : v } conta++
    }
    const sale = imbarco(K) - K.da, scende = sbarco(i) - K.da // strada fatta quando ci si siede e quando ci si alza
    const tSale = K.quando(sale), tScende = K.quando(scende), zC = CANCELLO[i.nome] ?? 9.9, fila = (zC + imbarco(K)) / NASTRO
    const mio = i.mia ? K.quando(Math.max(0, i.mia.s - K.da)) : -1 // sulla tua seggiola ci sei solo tu: chi occupava quel posto non c'è
    const mia = (q) => mio >= 0 && Math.abs(((q - mio) % K.T + K.T * 1.5) % K.T - K.T / 2) < K.ogni * 0.7, w0 = Math.max(2.6, Math.min(4.4, i.posti * 0.56)) + 0.8
    if (capo === 'valle') {
      i.coda = false
      for (let n = Math.ceil((t - tSale) / K.ogni), fino = n + RIGHE + Math.ceil(fila / K.ogni); n <= fino; n++) { // n: il numero della seggiola che si aspetta (chi-sale.js)
        const squadra = equipaggio(i, n), tau = tSale + n * K.ogni - t; if (!squadra || mia(tSale - tau)) continue
        const aperto = fila - tau, arriva = aperto + attesa(i, n, K.ogni); if (arriva < 0) continue; if (aperto < 0 && punta(i, n) > 0) i.coda = true
        // davanti quanti ne ho? Ognuno che parte fa scorrere la fila di un posto
        let b = 0; if (aperto < 0) for (let j = n - 1; j >= n - RIGHE; j--) if (equipaggio(i, j)) { const e = aperto + (n - j) * K.ogni; b += e <= 0 ? 1 : e < K.ogni ? smooth(0.55, 0.8, 1 - e / K.ogni) : 0 }
        const zq = aperto > 0 ? -imbarco(K) + tau * NASTRO : zC + RIGA * b, qui = chiC(squadra, N)
        const w = W(-2.5, zq, 0.03); { const su = i.nastro && pavimento(i.nastro, zq); if (su) w[1] = Math.max(w[1], i.nastro.y + su) }
        // si arriva scivolando, uno dopo l'altro; in coda si sta tutti nella corsia di fuori, a due a due: quella di dentro resta libera per chi gioca
        const stretti = smooth(0.35, 0.95, b)
        metti(n, w, w[3] + Math.PI, 0, 1 - Math.min(1, tau / .56), zq, arriva * 1.1, (k) => {
          const g = qui.indexOf(k); if (g < 0) return [0, 900]
          const R = RITARDO[(k + n * 3 & 7)], storto = 0.2 * Math.sin(n * 3.1 + k * 2.3), largo = 0.1 * Math.sin(n * 1.7 + k * 4.1), v = 1 - Math.min(1, Math.max(0, arriva - R * 1.6) / ENTRA), da = SCIVOLA * v * v
          if (aperto <= 0) {
            const coppia = g >> 1, X = w0 / 4 + ((g % 2) - 0.5) * 0.72, u = largo + (X - this.centri[k]) * stretti + da * 0.05 * Math.sin(n + k * 2), z = storto * (1 - stretti * 0.6) + (coppia - 0.5) * 0.62 * stretti + da
            return this.scansa(io, -2.5 - this.centri[k] - u, zq + z, u, z) // la maglia guarda la stazione: il suo lato è all'incontrario
          }
          const parte = R * 1.5, resta = 1 - smooth(parte, parte + 3.4, aperto); return [largo * resta, (NASTRO * Math.min(aperto, parte) + storto * (1 - smooth(0, 1, aperto))) * resta + da]
        })
      }
    } else {
      const prima = this.tCima ?? t; this.tCima = t; const passato = t > prima && t - prima < 1
      for (let n = Math.floor((t - tScende) / K.ogni), da = n - Math.ceil((VANNO + SPARSI) / K.ogni); n >= da; n--) {
        const squadra = equipaggio(i, n), tau = t - tScende - n * K.ogni; if (!squadra || mia(tScende + tau) || tau > VANNO + SPARSI) continue; const qui = chiC(squadra, N)
        // ci si alza uno alla volta, la rampa dà la spinta a ognuno la sua, e si va giù per la pista
        const L = (this.vie ??= [this.via(-1), this.via(1)])[n & 1], corre = Math.min(tau, 9), d = tau * 1.4 + 0.24 * corre * corre + 0.24 * 18 * (tau - corre), u = Math.min(L.length - 1.01, d / 1.5), e = Math.floor(u), f = u - e, A = L[e], B = L[e + 1]
        const X = A[0] + (B[0] - A[0]) * f, Z = A[1] + (B[1] - A[1]) * f, yaw = A[2] + (B[2] - A[2]) * f, sx = Math.sin(yaw), sz = Math.cos(yaw), h = (l, s) => i.suolo(X + sz * l + sx * s, Z - sx * l + sz * s), piano = smooth(2, 7, d)
        metti(n, [X, h(0, 0) * (1 - piano) + (h(0, -1.4) + h(0, 1.4)) / 2 * piano + 0.03, Z], yaw, Math.atan((h(0, -1.2) - h(0, 1.2)) / 2.4) * smooth(0, 1.5, d), 0, -99, tau, (k) => {
          if (!qui.includes(k)) return [0, 900]
          const R = RITARDO[k], via = Math.max(0, tau - R), va = Math.min(via, 9), D = Math.min(tau, R) * 1.25 + via * (1.4 + 0.3 * Math.sin(n + k * 2.6)) + (0.2 + 0.07 * Math.sin(n * 2.2 + k * 1.9)) * (va * va + 18 * (via - va)), l = this.centri[k] * 0.55 * smooth(2, 16, D), v = Math.max(-7, Math.min(7, D - d))
          // appena si comincia a perderlo di vista, al suo posto c'è uno sciatore vero che continua la discesa (affollamento.js)
          const lascia = VANNO + R * 5; if (passato && tau >= lascia && tau - (t - prima) < lascia) { const a = this.centri[k] + l; vivo.manda('sceso', { imp: i, x: X + a * sz + v * sx, z: Z - a * sx + v * sz, yaw, v: 5, squadra: n }) }
          return [l, v]
        }, Math.atan((h(1.6, 0) - h(-1.6, 0)) / 3.2) * piano)
      }
    }
    for (const o of this.gente) { o.count = conta; o.visible = conta > 0; o.instanceMatrix.needsUpdate = true } this.mosse.needsUpdate = true; for (const a of this.scarti) a.needsUpdate = true
    this.filaVicina.aggiorna(this, x, z)
  }

  /** Dove sei tu nelle coordinate della stazione a valle, se sei lì vicino. */
  dentro(W, x, z) { const [X, , Z, a] = W(0, 0), dx = x - X, dz = z - Z, u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < 9 && v > 0 && v < 34 ? [u, v] : null }
  /** Chi è in fila ti fa posto: se gli arrivi addosso si sposta di lato quanto basta. */
  scansa(io, X, Z, u, z) { if (!io) return [u, z]; const dx = X - io[0], dz = Z - io[1], k = 1.7 * Math.exp(-dz * dz / 5); return Math.abs(dx) < k ? [u - (dx > 0 ? 1 : -1) * (k - Math.abs(dx)), z] : [u, z] }

  /** Cabinovia: quattro per volta, entrano mentre la cabina passa piano lungo il marciapiede. */
  conCabine(W, K, t, capo) {
    if (!this.piedi.length) return
    this.nascondiBanchine()
    const valle = capo === 'valle', fune = this.imp.quota(valle ? 3.4 : this.imp.L - 3.4)
    this.banchina(W, K, t, fune, valle, false)
    // Le linee di solo studio possono non avere un ramo di ritorno.
    if (K.semi && K.lungo) this.banchina(W, K, t, fune, !valle, true)
  }
  banchina(W, K, t, fune, entra, ritorno) {
    const i = this.imp, s = entra ? -.2 : i.L - 1.2
    const d = ritorno ? K.lungo + K.semi + K.a - (i.L - s) : s - K.da
    const quando = K.quando(d), velocita = K.passo(s)
    // Sulla soglia la scelta fra corpo seduto e corpo in movimento
    // spetta alla stessa vettura che ha già messo i suoi sci sulle ante.
    const fase = (t - quando) / K.ogni, intera = Math.round(fase)
    const esatta = Math.abs(fase - intera) < 1e-9
    const primo = esatta ? intera : entra ? Math.ceil(fase) : Math.floor(fase)
    for (let q = 0; q < 2; q++) { // le due cabine che contano: la prossima e quella dopo, o le ultime due arrivate
      const c = entra ? primo + q : primo - q, indiceCabina = veicoloDi(K, c)
      const quanti = ritorno ? caricoRitorno(indiceCabina) : equipaggio(i, c)
      if (!quanti || i.persi?.has(indiceCabina)) continue
      const tau = esatta ? q * K.ogni : entra ? quando + c * K.ogni - t : t - quando - c * K.ogni
      if (tau < 0 || tau >= (entra || ritorno ? 2 * K.ogni : 13)) continue
      const veicolo = this.pendole[indiceCabina]
      if (!tau && veicolo?.t === t && veicolo.pieno) continue
      // Se due cabine di seguito hanno passeggeri, chi aspetta la seconda
      // lascia spazio agli sci in spalla della prima fila. Si usa il tempo
      // del percorso anche per il passo, senza cambiare la soglia d'imbarco.
      const fila = !ritorno && entra && q && equipaggio(i, c - 1) ? 2.2 * smooth(K.ogni, K.ogni + 5.4, tau) : 0
      for (let j = 0; j < quanti; j++) {
        const indice = ORDINE_CABINA[j], posto = POSTI_CABINA[indice] // prima i due accanto alla porta
        const o = ritorno ? this.ritorno[indice] : this.piedi[indice + (tau >= K.ogni ? 4 : 0)]
        const m = allaPorta(posto, j, entra, tau + fila, velocita)
        if (ritorno) {
          if (!m.sci && veicolo?.t !== t) continue // vettura fuori campo o già in sagoma
          if (!entra && !uscitaValle(m, j, tau)) continue
        }
        const p = W(m.x, m.z, m.su)
        p[1] += (fune + posto.y - p[1]) * m.aBordo
        o.scale.setScalar(1 - (1 - posto.scala) * m.aBordo)
        this.passo(o, p, m.giro, m.strada + j * .31, 0)
        veicolo?.applica(t, o.position, o.quaternion, m.aBordo)
        const coppia = this.portasci.coppie[indice]
        o.quandoPresa = t
        avvicina(ritorno ? coppia.ritorno : coppia, o, this.portasci.occhio, m.siede, ritorno)
        o.geometry = m.sci ? o.userData.con : o.userData.senza
        const w = o.morphTargetInfluences
        for (let k = 0; k < 5; k++) w[k] *= 1 - m.siede
        w[6] = m.siede
        if (m.sci) this.portasci.inSpalla(indice, o)
        else if (veicolo?.t === t) this.portasci.scambio(indice, o, veicolo.matrice, m.trasporto, m.presa, ritorno)
      }
    }
  }
}
