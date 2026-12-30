// Il viso di chi gioca quando beve e mangia: la bocca si apre per il bicchiere e per il boccone, si chiude, mastica, manda giù, sorride al brindisi.
// Mandibola, denti e lingua sono quelli di chi incontri (src/volti.js), sulla stessa testa; si montano la prima volta che servono.
//   viso.fai('apre' | 'beve' | 'mastica' | 'sorride' | null) · viso.passo(dt) · viso.labbra(v) → dove sono le labbra, nello spazio dello sciatore
import * as THREE from 'three'
import { conBocca, MOSSE } from './volti.js'

const M = new THREE.Matrix4(), N = new THREE.Matrix4(), LABBRA = new THREE.Vector3(0, 1.6105, 0.1235)
export class VisoMio {
  constructor(tu) { this.tu = tu; this.v = new Float32Array(9); this.bersagli = new Float32Array(9); this.tempo = 0; this.battito = 1.67; this.nome = null; this.t = 0; this.giu = 0; this.scopre = false }
  get pronto() { return !!this.teste }
  monta() { const A = this.tu.atleta; if (this.teste && this.A === A || !A?.gruppo) return; this.testa = null; this.teste = this.tu.testaMia?.teste ?? conBocca(this.tu, A.tipo); this.A = A; A.bocca.value = 1 }
  /** Quanto ci mette a tornare a posto da solo: basta chiamare passo anche dopo finisce(). */
  get fermo() { return !this.scopre && this.giu < 0.004 && !this.nome }
  /** scopre: lo scaldacollo scende sotto il mento, finché si sta a tavola. */
  comincia() { this.monta(); this.scopre = true; this.fai(null) }
  finisce() { this.scopre = false; this.fai(null) }
  fai(nome) { if (nome === this.nome) return; this.nome = nome; this.t = 0 }
  passo(dt) {
    if (!this.teste) return; dt = Math.min(dt, 0.1); this.t += dt; const t = this.t, W = this.bersagli.fill(0), m = MOSSE; let gola = 0
    if (this.nome === 'apre') { W[m.apri] = 0.95; W[m.stretta] = 0.12 }
    else if (this.nome === 'beve') { W[m.apri] = 0.3 + 0.05 * Math.sin(t * 13.6); W[m.stretta] = 0.55; const g = ((t - 0.35) / 0.46) % 1; gola = t > 0.35 ? Math.sin(Math.PI * Math.min(1, g * 1.6)) : 0 }
    else if (this.nome === 'mastica') { // la mandibola non fa sempre lo stesso giro: chiude in fretta, riapre piano, e ogni tanto si ferma a mandare giù
      const f = t * 1.75 + 0.18 * Math.sin(t * 1.3), u = f % 1, giro = Math.floor(f), fermo = giro % 5 === 4; W[m.apri] = fermo ? 0.02 : (0.17 + 0.05 * Math.sin(giro * 2.3)) * Math.sin(Math.PI * u) ** 1.5; W[m.stretta] = 0.3 + 0.12 * Math.sin(t * 5.1); W[m.sorriso] = 0.14 * Math.max(0, Math.sin(giro * 1.7)); gola = fermo ? Math.sin(Math.PI * u) : 0 }
    else if (this.nome === 'sorride') { W[m.sorriso] = 0.75; W[m.apri] = 0.08 }
    // Orologio indipendente dalla mandibola: cambiare gesto non azzera il battito.
    if (this.scopre) {
      this.tempo += dt
      const u = this.tempo - this.battito
      if (u >= 0 && u < .24) {
        const a = Math.min(1, u / .075, (.24 - u) / .125)
        W[m.palpebre] = a*a*(3-2*a)
      } else if (u >= .24) {
        this.battito += 3.65 + 1.12 * Math.sin(2.17 * this.battito)
      }
      const beve = this.nome === 'beve', mangia = this.nome === 'apre'
      const sorride = this.nome === 'sorride'
      const giu = mangia ? .39 : beve ? .26 : this.nome === 'mastica' ? .10 : 0
      W[m.guardaY] = -giu + .025*Math.sin(this.tempo*1.6)
      W[m.guardaX] = (mangia || beve ? -.09 : .055*Math.sin(this.tempo*2.7)) * (1-W[m.palpebre])
      W[m.sopracciglia] = sorride ? .17*Math.exp(-t*1.4) : 0
    }
    const k = 1 - Math.exp(-dt * (this.nome === 'mastica' ? 22 : 13))
    for (let i=0; i<this.v.length; i++) {
      const peso = i===m.palpebre && this.scopre ? 1 : k
      this.v[i] += (W[i]-this.v[i])*peso
    }
    this.teste.bomba?.mostraViso(this.v)
    for (const o of this.teste) for (let i=0; i<this.v.length; i++) o.morphTargetInfluences[i] = this.v[i]
    this.giu += ((this.scopre ? 1 : 0) - this.giu) * (1 - Math.exp(-dt * 6)); this.A.sciarpaGiu.value = this.giu; this.A.gola.value += (gola - this.A.gola.value) * (1 - Math.exp(-dt * 18))
  }
  labbra(v) {
    if (this.teste?.bomba) return this.teste.bomba.labbra(v) // la testa nuova: src/viso-bomba.js
    const o = this.teste?.[0]; if (!o) return null; const B = o.skeleton.bones, i = (this.testa ??= B.findIndex((b) => b.name === 'Head'))
    M.multiplyMatrices(B[i].matrixWorld, o.skeleton.boneInverses[i]).multiply(o.bindMatrix).premultiply(N.copy(this.tu.gruppo.matrixWorld).invert()); return v.copy(LABBRA).applyMatrix4(M)
  }
}
