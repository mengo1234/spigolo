// La vernice addosso alla gente: resta dove ha battuto (giacca, casco, maschera, viso), alta e lucida, cola piano e si sporca di più se si insiste.
// Ogni persona ha una riga in una trama piccola tutta sua; nella riga delle ossa c'è solo un segno (casella 224): chi cambia riga
// si riporta dietro le sue macchie con `tieni`, chi prende una riga usata la trova pulita. Chi è pulito non paga niente. Bambini, scuola sci e maestri non arrivano mai qui.
import * as THREE from 'three'
import { GANCI, PESO, RIGA, datiOssa } from './persone-corpo.js'
import { ADDOSSO_GLSL as GLSL, QUANTE, formeVere, lato, tinteVere } from './vernice-pelle.js'

export const SEGNO = 224 * 4
const LARGA = QUANTE * 3, RIGHE = PESO.posti, dati = new Float32Array(LARGA * RIGHE * 4), trama = { value: Object.assign(new THREE.DataTexture(dati, LARGA, RIGHE, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true }) }, ora = { value: 0 }
const fra = (a, b) => a + (b - a) * Math.random(), O = new THREE.Vector3(), D = new THREE.Vector3()

export function vernicia(s) {
  s.uniforms.vernT = trama; s.uniforms.vernOra = ora; s.uniforms.vernTinte = tinteVere; s.uniforms.vernF = formeVere
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nflat varying float vVern;').replace('vRest = position;', 'vRest = position; vVern = texelFetch(ossaT, ivec2(224, int(chi.y + .5)), 0).x;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vVern;\n#ifdef CON_FERITE\n' + GLSL + '\n#endif\n')
    .replace('col *= mix(1., gOcc, .35); diffuseColor.rgb = col;', `col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
#ifdef CON_FERITE
  if (vVern > .5) { vernAddosso(vRest, int(vChi.y + .5)); float k = vernColora.a; if (k > .003) { diffuseColor.rgb = mix(diffuseColor.rgb, vernPanno(vernColora.rgb, vernAltezza, vernVecchia), k); gRuvido = mix(gRuvido, vernRuvida(vernVecchia, vernAltezza), k); gMetallo *= 1. - k; gStoffa *= 1. - k; gVello *= 1. - k; gOcc = mix(gOcc, 1., k * .25); gNorm.xy = mix(gNorm.xy, vec2(.5), k * .4); gAlt = mix(gAlt, gAlt * .6 + vernAltezza * .0046, k); /* le pieghe si vedono ancora sotto */ } }
#endif
`)
}
GANCI.push(vernicia)

export class Addosso {
  /** gente(x, z, r): chi c'è attorno, ognuno { x, y, z, r, alto, carne (ferite-ossa.js), protetto, rif } · colpito(chi, dove, q): la reazione. */
  constructor({ gente, colpito = () => {} }) { Object.assign(this, { gente, colpito, t: 0, stato: new WeakMap(), righe: new Map() }) }
  passo(dt) { this.t += dt; ora.value = this.t; if (this.sporca) { trama.value.needsUpdate = true; this.sporca = false } }
  /** Per Vernice.addosso: vero se la palla si ferma su qualcuno. */
  prova(q) {
    for (const p of this.gente(q.x, q.z, 1.2)) { if (p.protetto || q.da === p.rif && q.t < 0.25) continue; if (q.y < p.y - 0.05 || q.y > p.y + p.alto + 0.06) continue; const mx = q.x - q.px, mz = q.z - q.pz, L = mx * mx + mz * mz || 1e-9, u = Math.max(0, Math.min(1, ((p.x - q.px) * mx + (p.z - q.pz) * mz) / L)); if (Math.hypot(q.px + mx * u - p.x, q.pz + mz * u - p.z) > p.r + q.r) continue
      const e = this.segna(p, q); if (e === null) continue; if (q.r > 0.013) this.colpito(p, e, q); return true } return false
  }
  segna(p, q) {
    if (p.protetto) return null; if (!p.carne?.maglia()) return 'busto' // è lontano, ha solo la figura leggera: la palla si ferma ma non si vede la macchia
    const riga = p.carne.riga; let S = this.stato.get(p.rif); if (!S) this.stato.set(p.rif, (S = { k: 0, posti: [], quando: -9, riga: -1 })); this.tieni(p.rif, p.carne)
    let T = null; if (this.t - S.quando > 0.10 || !S.posti.length) { S.quando = this.t; D.set(q.vx, q.vy, q.vz).normalize(); O.set(q.x, q.y, q.z).addScaledVector(D, -0.7); T = p.carne.tocca(O, D); if (!T) return null } else { const u = S.posti[(S.k - 1 + QUANTE) % QUANTE]; this.cresci(riga, u, q.r * 0.25); return u.parte } // lo stesso fiotto: si allarga la macchia di prima
    const R = Math.min(0.17, q.r * 1.9 * (q.sola ? 1.25 : 1)), vicina = S.posti.find((u) => u.c === q.c && u.p.distanceTo(T.entra.p) < u.R * 0.55); if (vicina) { this.cresci(riga, vicina, R * 0.22); return vicina.parte }
    const N = T.g?.attributes?.normal, u = { i: S.k, p: T.entra.p, n: [...lato(T.entra.p, N ? O.fromBufferAttribute(N, T.entra.i) : null), Math.random() * 9 | 0], R, c: q.c, nata: this.t, cola: fra(0.05, 0.12) + R * 1.1, seme: fra(0, 40), parte: T.parte }; S.posti[S.k] = u; S.k = (S.k + 1) % QUANTE; this.scrivi(riga, u); return T.parte
  }
  cresci(riga, u, d) { u.R = Math.min(0.20, u.R + d); u.cola = Math.min(0.42, u.cola + d * 1.6); this.scrivi(riga, u) }
  scrivi(riga, u) { const o = (riga * LARGA + u.i * 3) * 4; dati.set([u.p.x, u.p.y, u.p.z, u.R, u.c, u.nata, u.cola, u.seme, ...u.n], o); this.sporca = true }
  /** La persona `rif` ha adesso il corpo `carne`: se era sporca le macchie vanno nella sua riga. Da chiamare quando cambia corpo; se non è cambiato niente non costa. */
  tieni(rif, carne) {
    const S = this.stato.get(rif), riga = carne.riga; if (!S || this.righe.get(riga) === S && S.riga === riga && datiOssa[riga * RIGA + SEGNO] > 0.5) return
    if (S.riga >= 0 && S.riga !== riga && this.righe.get(S.riga) === S) this.svuota(S.riga); this.righe.set(riga, S); S.riga = riga; dati.fill(0, riga * LARGA * 4, (riga + 1) * LARGA * 4); datiOssa[riga * RIGA + SEGNO] = 1; for (const u of S.posti) this.scrivi(riga, u); this.sporca = true
  }
  svuota(riga) { this.righe.delete(riga); dati.fill(0, riga * LARGA * 4, (riga + 1) * LARGA * 4); datiOssa[riga * RIGA + SEGNO] = 0; this.sporca = true }
  /** Si passa la mano sulla maschera: lì la vernice si assottiglia ma non va via tutta. */
  strofina(rif, parte = 'testa', resta = 0.55) { const S = this.stato.get(rif); if (S) for (const u of S.posti) if (u.parte === parte) { u.R *= resta; u.cola *= 0.4; if (S.riga >= 0) this.scrivi(S.riga, u) } }
  lava(rif) { const S = this.stato.get(rif); if (S?.riga >= 0 && this.righe.get(S.riga) === S) this.svuota(S.riga); this.stato.delete(rif) }
  quanta(rif) { return this.stato.get(rif)?.posti.reduce((s, u) => s + u.R, 0) ?? 0 }
}
