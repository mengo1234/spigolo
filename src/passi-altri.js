// Come si muovono gli altri, per l'ingrandimento (src/nitidezza.js): chi scia attorno, mezzi, cabine, seggiole, animali. Di ogni cosa che cambia posto si tiene la scatola
// e dov'era nel fotogramma prima; la scheda grafica disegna quelle scatole su un foglio piccolo e scrive, nei punti che ci stanno dentro, di quanto si sono spostati.
// Nessun modulo deve avvisare: si passa la scena a pezzetti e chi si è mosso si riconosce da solo.
import * as THREE from 'three'

export const POSTI = 96, NUMERI = 37 // scatole al massimo per fotogramma; numeri per scatola: scatola → schermo (3×4), occhio → scatola (3×4), occhio → schermo di prima (3×4), di chi è
const A_VOLTA = 260, LONTANO = 260, GRANDE = 16, SALTO = 2.6, PEZZI = 200 // nodi guardati a ogni fotogramma · metri · oltre non è una cosa che va in giro (terreno, cielo) · più di così in un fotogramma è un'altra cosa · istanze per maglia
const W = new THREE.Matrix4(), I = new THREE.Matrix4(), T = new THREE.Matrix4(), P = new THREE.Matrix4(), VP = new THREE.Matrix4(), C = new THREE.Vector3(), LOC = new THREE.Matrix4()

const firma = (o) => { const e = o.matrixWorld.elements; return e[12] * 1.37 + e[13] * 7.13 + e[14] * 3.91 + e[0] * 11.3 + e[2] * 5.7 + e[5] * 2.9 + e[6] * 1.9 + (o.isInstancedMesh ? o.instanceMatrix.version * 0.618 : 0) }
const posto = (a, k) => a[k + 12] * 1.37 + a[k + 13] * 71.3 + a[k + 14] * 391.7
const scatole = new WeakMap()
/** Mezza scatola e centro di una forma, nelle sue coordinate. */
function scatola(g) {
  let q = scatole.get(g); if (q !== undefined) return q; q = null
  const pos = g.attributes.position, mosse = !!g.morphAttributes?.position?.length; let B = mosse ? null : g.boundingBox // con le mosse three.js somma tutte le pose e la scatola di un omino viene di dieci metri: si prende la prima, un po' più larga
  if (!B && pos?.count && (pos.array ?? pos.data?.array)?.length) {
    B = new THREE.Box3(); const ogni = Math.max(1, Math.floor(pos.count / 4000)); for (let i = 0; i < pos.count; i += ogni) B.expandByPoint(C.fromBufferAttribute(pos, i)) // una forma da centomila vertici si guarda a salti: tutta costava 7 ms
    if (ogni > 1) B.expandByScalar(B.getSize(C).length() * 0.01); if (mosse) B.expandByScalar(0.18) }
  if (B) { const { min: a, max: b } = B; q = [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, (b.x - a.x) / 2, (b.y - a.y) / 2, (b.z - a.z) / 2] } else if (g.boundingSphere) { const s = g.boundingSphere; q = [s.center.x, s.center.y, s.center.z, s.radius, s.radius, s.radius] }
  if (q && !q.every(Number.isFinite)) q = null; scatole.set(g, q); return q
}

export class PassiAltri {
  constructor() { this.dati = new Float32Array(POSTI * NUMERI); this.n = 0; this.mobili = new Map(); this.visti = new WeakMap(); this.pila = []; this.liste = []; this.fermi = new Set(); this.scena = null }
  /** Un pezzetto di scena per volta: chi ha cambiato posto dall'ultima volta che l'abbiamo guardato entra fra i mobili. */
  cerca(scena, mio) {
    if (scena !== this.scena) { this.scena = scena; this.mobili.clear(); this.pila.length = 0 } const S = this.pila; if (!S.length) S.push(...scena.children)
    for (let k = 0; k < A_VOLTA && S.length; k++) {
      const o = S.pop(); if (!o.visible || o === mio || o.userData.fermo) continue; for (const f of o.children) S.push(f)
      if (!o.isMesh || this.mobili.has(o)) continue; const f = firma(o), era = this.visti.get(o); this.visti.set(o, f); if (era === undefined || era === f) continue
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.depthWrite === false || (o.isInstancedMesh && o.count > PEZZI)) continue
      this.mobili.set(o, { prima: null, quante: 0, calma: 0 })
    }
  }
  /** Prima di ricostruire: PV è la camera del fotogramma scorso, c quella di adesso. Torna quante scatole valgono; in `dati` i loro numeri, dalla più grande alla più piccola sullo schermo. */
  passo(scena, c, PV, vale, mio = null) {
    this.cerca(scena, mio); const L = this.liste; L.length = 0; VP.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); const alto = c.projectionMatrix.elements[5]
    for (const [o, r] of this.mobili) {
      let si = true; for (let q = o; q; q = q.parent) if (!q.visible) { si = false; break } else if (!q.parent && q !== scena) { this.mobili.delete(o); si = false }
      const n = o.isInstancedMesh ? Math.min(o.count, PEZZI) : 1, B = si && n ? scatola(o.geometry) : null; if (!B) { r.prima = null; if (++r.calma > 240) this.mobili.delete(o); continue }
      const f = firma(o); if (r.prima && r.quante === n && r.firma === f) { if (++r.calma > 240) { this.mobili.delete(o); this.visti.delete(o) } continue } r.firma = f // fermo in questo fotogramma: niente conti
      const e = o.matrixWorld.elements, era = r.prima, quante = r.quante, ora = (r.poi?.length >= n * 16 ? r.poi : new Float64Array(n * 16))
      if (!o.isInstancedMesh) ora.set(e); else { const a = o.instanceMatrix.array; for (let i = 0; i < n; i++) { W.multiplyMatrices(o.matrixWorld, LOC.fromArray(a, i * 16)); ora.set(W.elements, i * 16) } }
      let mosse = 0, stesso = era && quante === n; this.fermi.n = 0 // dove c'è qualcuno adesso: si segna solo se serve
      for (let i = 0; stesso && i < n; i++) { const k = i * 16; stesso = Math.abs(ora[k + 12] - era[k + 12]) + Math.abs(ora[k + 13] - era[k + 13]) + Math.abs(ora[k + 14] - era[k + 14]) < 0.4 } // quasi sempre l'ordine resta: ognuno è chi era
      if (era && vale) for (let i = 0; i < n; i++) {
        const k = i * 16, j = stesso ? i : o.isInstancedMesh ? this.chiEra(ora, k, era, quante, i, n) : 0; if (j < 0) continue
        let dt = 0, dr = 0; for (let q = 0; q < 12; q++) { const v = Math.abs(ora[k + q] - era[j * 16 + q]); if (v > dr) dr = v } for (let q = 12; q < 15; q++) { const v = Math.abs(ora[k + q] - era[j * 16 + q]); if (v > dt) dt = v } if (dt > SALTO || dt + dr === 0) continue
        const s = Math.hypot(ora[k], ora[k + 1], ora[k + 2]); if (!(s > 1e-6)) continue; const g = Math.max(B[3] * s, B[4] * Math.hypot(ora[k + 4], ora[k + 5], ora[k + 6]), B[5] * Math.hypot(ora[k + 8], ora[k + 9], ora[k + 10])); if (g > GRANDE / 2) continue
        W.fromArray(ora, k); C.set(B[0], B[1], B[2]).applyMatrix4(W).applyMatrix4(c.matrixWorldInverse); const m = -C.z; if (m < -g || m - g > LONTANO) continue
        const lontano = Math.max(m, 0.5); if ((dt + dr * g / s) * alto / lontano < 6e-5) continue // meno di un ventesimo di punto: basta la camera
        if (m > g * 2 && (Math.abs(C.x) - g * 1.8) * c.projectionMatrix.elements[0] > m || m > g * 2 && (Math.abs(C.y) - g * 1.8) * alto > m) continue
        mosse++; L.push({ B, g: g / lontano, ora, k, era, j: j * 16 })
      }
      r.poi = era; r.prima = ora; r.quante = n; r.calma = mosse ? 0 : r.calma + 1; if (r.calma > 240) { this.mobili.delete(o); this.visti.delete(o) }
    }
    L.sort((a, b) => b.g - a.g); const n = this.n = Math.min(L.length, POSTI), D = this.dati // se sono troppe restano le più grandi
    for (let i = 0; i < n; i++) {
      const { B, ora, k, era, j } = L[i]; let o = i * NUMERI; const riga = (e, q) => { D[o++] = e[q]; D[o++] = e[q + 4]; D[o++] = e[q + 8]; D[o++] = e[q + 12] }
      W.fromArray(ora, k); I.copy(W).invert(); P.fromArray(era, j); const s = 0.03 / Math.max(1e-3, Math.hypot(ora[k], ora[k + 1], ora[k + 2])), x = (B[3] + s) * (W.determinant() < 0 ? -1 : 1), y = B[4] + s, z = B[5] + s // un filo più larga: maniche, mosse e neve al piede escono dalla forma di partenza
      T.multiplyMatrices(VP, W).multiply(LOC.set(x, 0, 0, B[0], 0, y, 0, B[1], 0, 0, z, B[2], 0, 0, 0, 1)); riga(T.elements, 0); riga(T.elements, 1); riga(T.elements, 3)
      T.copy(LOC).invert().multiply(I).multiply(c.matrixWorld); riga(T.elements, 0); riga(T.elements, 1); riga(T.elements, 2)
      T.copy(PV).multiply(P).multiply(I).multiply(c.matrixWorld); riga(T.elements, 0); riga(T.elements, 1); riga(T.elements, 3); D[o] = 2 // uno degli altri
    }
    return n
  }
  /** Nelle serie il numero dell'istanza può cambiare da un fotogramma all'altro: chi sta dov'era qualcuno è fermo; se no è la più vicina fra quelle che non ci sono più. Torna -1 se non era lì. */
  chiEra(ora, k, era, quante, i, n) {
    const x = ora[k + 12], y = ora[k + 13], z = ora[k + 14], d = (j) => Math.abs(era[j * 16 + 12] - x) + Math.abs(era[j * 16 + 13] - y) + Math.abs(era[j * 16 + 14] - z)
    if (i < quante && d(i) === 0) return i
    const F = this.fermi; if (!F.n) { F.clear(); for (let q = 0; q < n; q++) F.add(posto(ora, q * 16)); F.n = n } let meglio = SALTO, chi = -1
    for (let j = 0; j < quante; j++) { const q = d(j); if (q === 0) return j; if (q < meglio && !F.has(posto(era, j * 16))) { meglio = q; chi = j } } return chi
  }
}
