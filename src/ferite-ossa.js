// Il sangue addosso a chi ha il corpo con le ossa (persone-corpo.js): la gente dei rifugi, i carabinieri e gli sciatori visti da vicino.
// Le ferite viaggiano nella riga delle ossa di ognuno, in caselle che nessuno usa: niente materiali in più, e restano attaccate alla pelle.
import * as THREE from 'three'
import { FERITE_GLSL, QUANTE_FERITE, nuoveFerite } from './ferite.js'
import { GANCI, OSSA, RIGA, datiOssa } from './persone-corpo.js'

const CASA = 198 * 4, SEGNO = 206 * 4 // caselle 198-201 posti, 202-205 tempi, 206 quante sono
const DOVE = (n) => (/Head|Neck|Mandib|Occhio|Palpebra|Labbro|Sopra|Angolo/.test(n) ? 'testa' : /Arm|Forearm|Hand|Finger/.test(n) ? 'braccio' : /Thigh|Calf|Foot|Toe/.test(n) ? 'gamba' : 'busto')
let parti = null
const I = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Vector3(), altra = new THREE.Vector3()

/** Una persona da ferire: `maglia()` dà la maglia più adatta in quel momento (può contenere anche altri: conta la riga). */
export class Carne {
  constructor(riga, maglia) { this.riga = riga; this.maglia = maglia; this.ferite = { ...nuoveFerite(), scrivi: () => this.scrivi() } }
  /** La riga è stata azzerata (la persona non c'è più)? */
  get viva() { return !this.scritta || datiOssa[this.riga * RIGA + SEGNO] > 0.5 }
  scrivi() {
    if (!this.viva) { for (const v of this.ferite.posti) v.w = 0; return } const k = this.riga * RIGA, F = this.ferite; this.scritta = true
    for (let i = 0; i < QUANTE_FERITE; i++) { F.posti[i].toArray(datiOssa, k + CASA + i * 4); F.tempi[i].toArray(datiOssa, k + CASA + 16 + i * 4) } datiOssa[k + SEGNO] = 1
  }
  lava() { for (const v of this.ferite.posti) v.w = 0; datiOssa.fill(0, this.riga * RIGA + CASA, this.riga * RIGA + SEGNO + 4); this.scritta = false }
  vertice(g, i, o) {
    const p = g.attributes.position.array, b = g.attributes.ossa4.array, w = g.attributes.pesi4.array, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], R = this.riga * RIGA; let X = 0, Y = 0, Z = 0
    for (let j = 0; j < 4; j++) { const u = w[i * 4 + j] / 255; if (u < 0.004) continue; const k = R + b[i * 4 + j] * 12; X += u * (datiOssa[k] * x + datiOssa[k + 1] * y + datiOssa[k + 2] * z + datiOssa[k + 3]); Y += u * (datiOssa[k + 4] * x + datiOssa[k + 5] * y + datiOssa[k + 6] * z + datiOssa[k + 7]); Z += u * (datiOssa[k + 8] * x + datiOssa[k + 9] * y + datiOssa[k + 10] * z + datiOssa[k + 11]) } return o.set(X, Y, Z)
  }
  parte(g, i) { parti ??= OSSA.map((o) => DOVE(typeof o === 'string' ? o : o[0])); const b = g.attributes.ossa4.array, w = g.attributes.pesi4.array; let m = 0; for (let j = 1; j < 4; j++) if (w[i * 4 + j] > w[i * 4 + m]) m = j; return parti[b[i * 4 + m]] ?? 'busto' }
  /** Come tocca() di ferite.js, sulla pelle vera. */
  tocca(o, dir) {
    const m = this.maglia(); if (!m) return null; m.updateWorldMatrix(true, false); I.copy(m.matrixWorld).invert(); O.copy(o).applyMatrix4(I); D.copy(dir).transformDirection(I)
    const g = m.geometry, chi = g.attributes.chi.array, n = g.attributes.position.count; let a = -1, ta = 1e9, b = -1, tb = -1e9, c = -1, tc = 1e9
    for (let i = 0; i < n; i++) { if (chi[i * 4 + 1] !== this.riga) continue; this.vertice(g, i, Q).sub(O); const t = Q.dot(D), l = Math.sqrt(Math.max(0, Q.lengthSq() - t * t)); if (l < 0.05) { if (t < ta) { ta = t; a = i } if (t > tb) { tb = t; b = i } } if (l < tc) { tc = l; c = i } }
    if (a < 0) { a = c; b = -1 } if (a < 0) return null; const p = (i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i)
    return { m: this, g, entra: { i: a, p: p(a) }, esce: b >= 0 && b !== a && tb - ta > 0.05 ? { i: b, p: p(b) } : null, parte: this.parte(g, a) }
  }
  /** Il punto della pelle più vicino a un posto del mondo (per chi era già ferito col corpo da lontano). */
  vicino(q) {
    const m = this.maglia(); if (!m) return null; m.updateWorldMatrix(true, false); O.copy(q).applyMatrix4(I.copy(m.matrixWorld).invert()); const g = m.geometry, chi = g.attributes.chi.array; let a = -1, d = 1e9
    for (let i = 0; i < g.attributes.position.count; i++) if (chi[i * 4 + 1] === this.riga) { const l = this.vertice(g, i, Q).distanceToSquared(O); if (l < d) { d = l; a = i } } return a < 0 ? null : { i: a, g, p: new THREE.Vector3().fromBufferAttribute(g.attributes.position, a), parte: this.parte(g, a) }
  }
  /** Dov'è adesso la ferita, la più bassa fra entrata e uscita. */
  doveOra(f, o) { const m = this.maglia(); if (!m) return o; m.updateWorldMatrix(true, false); this.vertice(f.g, f.i, o).applyMatrix4(m.matrixWorld); if (f.j >= 0 && this.vertice(f.g, f.j, altra).applyMatrix4(m.matrixWorld).y < o.y) o.copy(altra); return o }
}

/** Una riga nel materiale delle persone: chi non è ferito non paga niente. */
export function insanguinaOssa(s) {
  s.vertexShader = s.vertexShader.replace('vRest = position;', 'vRest = position; vFer = texelFetch(ossaT, ivec2(206, int(chi.y + .5)), 0).x;').replace('#include <common>', '#include <common>\nflat varying float vFer;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vFer; uniform highp sampler2D ossaT;\n' + FERITE_GLSL.replace('uniform vec4 uFer', 'vec4 uFer'))
    .replace('col *= mix(1., gOcc, .35); diffuseColor.rgb = col;', `col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
  if (vFer > .5) { int y = int(vChi.y + .5); for (int i = 0; i < ${QUANTE_FERITE}; i++) { uFer[i] = texelFetch(ossaT, ivec2(198 + i, y), 0); uFerT[i] = texelFetch(ossaT, ivec2(202 + i, y), 0); } vec3 fer = ferite(vRest); diffuseColor.rgb = insanguina(diffuseColor.rgb, fer); gRuvido = mix(gRuvido, mix(.42, .17, fer.y), fer.x * .9); gVello *= 1. - fer.x; }`)
}
GANCI.push(insanguinaOssa) // il materiale della gente la chiama quando si compila
