// Chi gioca, a piedi, portato lungo una strada decisa dalla prova: gambe, scarponi e braccia sono quelli veri di a-piedi.js. E le misure sui corpi veri.
// Gira nella pagina (lo carica spigolo-prossimita.mjs) e in Node (prossimita-tu.mjs lo controlla senza browser).
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export class TuAPiedi {
  /** Q: { avanzaScarponi, cadenza, aTerraPer } dai sorgenti del gioco. */
  constructor(sc, M, Q) { Object.assign(this, { sc, M, Q, P: M.pedone }); this.P.inquadra = () => {} } // la camera è della prova
  parti(x, z, rotta) { const P = this.P, d = P.d; Object.assign(d, { x, z, rotta, caduta: null, aria: 0 }); P.ultimo = null; P.fuso = null; P.scendi(rotta); d.y = this.M.altezza(x, z); P.corpoY = null; this.v = [0, 0] }
  /** Vai lì in dt; se sei vicino a `guarda` {x, z} ti volti verso di lui, se no guardi dove cammini. */
  passo(x, z, guarda, dt) {
    const P = this.P, d = P.d, k = 1 - Math.exp(-14 * dt), vx = (x - d.x) / dt, vz = (z - d.z) / dt; P.t += dt; d.x = x; d.z = z; d.y = this.M.altezza(x, z); d.affondo = 0
    P.vx += (vx - P.vx) * k; P.vz += (vz - P.vz) * k; const v = Math.hypot(P.vx, P.vz); if (v < 0.04 && !vx && !vz) P.vx = P.vz = 0; d.v = Math.hypot(P.vx, P.vz)
    const dx = guarda.x - x, dz = guarda.z - z, via = vx * dx + vz * dz < 0 && v > 0.8, verso = v > 0.8 && (via || Math.hypot(dx, dz) > 2) ? Math.atan2(P.vx, -P.vz) : Math.atan2(dx, -dz)
    const e = giro(verso - d.rotta), w = Math.max(-3.2, Math.min(3.2, e * 7)); P.w += (w - P.w) * k; d.rotta += P.w * dt
    this.Q.avanzaScarponi(P, dt, P.stato(), () => {}, this.Q.cadenza, this.Q.aTerraPer); P.disegna(this.sc, dt)
  }
  /** Testa, petto, mani, gomiti e ginocchia veri, nel mondo. */
  corpo() { const tu = this.sc.tu, p = tu.punti, L = []; tu.gruppo.updateMatrixWorld(true); for (const [n, q] of [['testa', p.testa], ['petto', p.petto], ['mano s', p.manine?.[0]], ['mano d', p.manine?.[1]], ['gomito s', p.gomiti?.[0]], ['gomito d', p.gomiti?.[1]], ['ginocchio s', p.ginocchia?.[0]], ['ginocchio d', p.ginocchia?.[1]]]) if (q) L.push([n, tu.gruppo.localToWorld(q.clone())]); return L }
}
export const OSSA = ['Head', 'Spine2', 'L_Hand', 'R_Hand', 'L_Forearm', 'R_Forearm', 'L_UpperArm', 'R_UpperArm', 'L_Calf', 'R_Calf']
/** Quanto passa fra i tuoi punti e quelli di p, e fra i tuoi e gli sci che porta in spalla. In metri, nello spazio. G: la matrice del suo gruppo. */
export function misura(tuoi, p, G) {
  const c = p.corpo, o = {}, V = tuoi[0][1].clone(), R = { ossa: 9, fra: '', sci: 9, tocca: '' }
  for (const n of OSSA) { try { c.posa.punto(o, n) } catch { continue } V.set(o.x, o.y, o.z).applyMatrix4(G); for (const [t, q] of tuoi) { const l = V.distanceTo(q); if (l < R.ossa) { R.ossa = l; R.fra = `${t} – ${n}` } } }
  const q = p.m.sci === 'spalla' && p.m.sciTetto?.[1]; if (q && Number.isFinite(q.su)) for (let i = -10; i <= 10; i++) { const l = 0.084 * i, f = Math.cos(q.su); V.set(q.x + Math.sin(c.giro) * f * l, q.y - Math.sin(q.su) * l, q.z + Math.cos(c.giro) * f * l).applyMatrix4(G); for (const [t, w] of tuoi) { const d = V.distanceTo(w); if (d < R.sci) { R.sci = d; R.tocca = t } } }
  return R
}
/** Che cosa c'è davvero fra due punti: case, alberi, sassi, neve. T: three della pagina; via(o): oggetti da saltare coi loro figli. */
export class Raggi {
  constructor(T, scena, via) { Object.assign(this, { T, scena, via, ferme: [], rotti: new Set(), R: new T.Raycaster() }) }
  /** Le maglie ferme entro 70 m: per chiedere se il sole arriva. */
  raccogli(x, z) {
    const { T } = this, S = new T.Sphere(); this.ferme = []; this.scena.updateMatrixWorld(true)
    const giu = (o) => { if (!o.visible || this.via(o)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isBatchedMesh && o.geometry?.attributes?.position) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.depthWrite !== false && m.side !== T.BackSide) { let vale = o.count > 0; if (!o.isInstancedMesh) { o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); vale = Math.hypot(S.center.x - x, S.center.z - z) < S.radius + 70 } if (vale) this.ferme.push(o) } } for (const c of o.children) giu(c) }
    giu(this.scena)
  }
  /** I triangoli entro r metri, in una maglia sola: i raggi corti costano quasi niente. */
  zolla(x, z, r = 9) {
    const { T } = this, F = [], v = [0, 1, 2].map(() => new T.Vector3()), S = new T.Sphere(), m = new T.Matrix4(), k = new T.Matrix4()
    for (const o of this.ferme) { const G = o.geometry, A = G.attributes.position, I = G.index; G.boundingSphere ?? G.computeBoundingSphere(); const n = I ? I.count : A.count, da = Math.max(0, G.drawRange.start), a = Math.min(n, da + G.drawRange.count)
      for (let h = 0; h < (o.isInstancedMesh ? o.count : 1); h++) { m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(h, k); m.multiply(k) } S.copy(G.boundingSphere).applyMatrix4(m); if (!(Math.hypot(S.center.x - x, S.center.z - z) < S.radius + r)) continue
        for (let i = da; i + 2 < a; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(A, I ? I.getX(i + j) : i + j).applyMatrix4(m); if (Math.max(v[0].x, v[1].x, v[2].x) < x - r || Math.min(v[0].x, v[1].x, v[2].x) > x + r || Math.max(v[0].z, v[1].z, v[2].z) < z - r || Math.min(v[0].z, v[1].z, v[2].z) > z + r) continue; for (const q of v) F.push(q.x, q.y, q.z) } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F, 3)); this.qui?.geometry.dispose(); this.qui = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); this.triangoli = F.length / 9; return this
  }
  /** Il primo intoppo da a verso b, o null. fino: si ferma tanti metri prima. tutto: anche lontano, più lento. */
  primo(a, b, da = 0, fino = 0, tutto = false) { const d = b.clone().sub(a), l = d.length(), R = this.R; R.set(a, d.divideScalar(l)); R.near = da; R.far = l - fino; if (!tutto) return this.triangoli ? R.intersectObject(this.qui, false)[0] ?? null : null; for (const o of this.ferme) { if (this.rotti.has(o)) continue; try { const q = R.intersectObject(o, false)[0]; if (q) return q } catch { this.rotti.add(o) } } return null }
}
