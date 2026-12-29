// La cortina delle fumogene: poche volute grandi che si gonfiano, seguono il vento e scendono il pendio come un fumo freddo e pesante.
// Il disegno è quello di fumo.js, qui cambia solo come si muovono. VISTA.copre dice agli inseguitori se fra due punti c'è troppo fumo.
import * as THREE from 'three'
import { Fumo, FUMO } from './fumo.js'
import { GLSL_ARIA } from './luce.js'
import { ARIA_VIVA } from './spruzzi.js'
import { VISTA } from './vista-fumo.js'
const _o = new THREE.Vector3(), S = 13, caso = (a, b) => a + Math.random() * (b - a), limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const CORTINA = { dura: 9, volute: 11, vita: [13, 18], largo: [1.9, 3.1] } // secondi che soffia · volute al secondo · quanto resta ognuna · raggio da grande

/** A quanti metri si vede con questo fumo attorno agli occhi. */
export const vede = (fitto) => limita(6 / Math.max(0.05, fitto), 4.5, 60)
/** Il vento lì, in metri al secondo: quello che muove anche la neve. */
export function vento(x, z, h = 1) { const w = ARIA_VIVA.campo?.soffio(x, z, h); return w ? [limita(w.x ?? w[0] ?? 0, -9, 9), limita(w.z ?? w[2] ?? 0, -9, 9)] : [ARIA_VIVA.x * 0.6, ARIA_VIVA.z * 0.6] }

export class Cortina extends Fumo {
  constructor(scena, altezza) { super(scena); this.alt = altezza; this.vento = vento; this.m.renderOrder = 6; this.veste(); VISTA.copre = (...a) => this.copre(...a) }
  /**
   * Il suo disegno: la luce si fa ai vertici, ogni punto legge solo il batuffolo; al suolo sfuma. Da dentro la nube si vede a pochi metri:
   * le volute più in là non si disegnano (uVede), e quelle che hai proprio negli occhi si sciolgono invece di coprire tutto lo schermo.
   */
  veste() {
    const v = this.m.material, U = (v.uniforms.uVede = { value: 60 })
    v.vertexShader = `uniform float uLineare; ${GLSL_ARIA}
      attribute vec4 posto,tinta,come; uniform vec3 uSole; uniform float uVede; varying vec2 vU; varying float vA,vH; varying vec3 vL,vO,vS,vK;
      void main(){ float c=cos(come.y),s=sin(come.y); vec4 p=viewMatrix*vec4(posto.xyz,1.); float l=length(p.xyz), k=(1.-smoothstep(uVede*.65,uVede,l-posto.w*.6))*smoothstep(.25,1.5,-p.z+posto.w*.15)*come.w; vA=tinta.a*k;
        vec2 q=position.xy; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=position.xy*.5+.5; p.xy+=q*posto.w; vH=posto.y-come.x+(viewMatrix[1].x*q.x+viewMatrix[1].y*q.y)*posto.w; // quanto è alto quel punto sopra la neve
        vL=normalize(mat3(viewMatrix)*uSole); vK=vec3(0.,c,s); vO=ariaNeve(tinta.rgb*vec3(.64,.72,.86)); vS=ariaNeve(tinta.rgb*vec3(1.12,1.09,1.04)); gl_Position=k<=.003?vec4(2.,2.,2.,1.):projectionMatrix*p; }`
    v.fragmentShader = `varying vec2 vU; varying float vA,vH; varying vec3 vL,vO,vS,vK; uniform sampler2D uF; void main(){ vec4 t=texture2D(uF,vU); float a=t.a*vA*smoothstep(-.05,.55,vH); if(a<.004) discard; vec2 g=t.rg*2.-1.; g=vec2(g.x*vK.y-g.y*vK.z,g.x*vK.z+g.y*vK.y); float l=clamp(dot(vec3(g,sqrt(max(.05,1.-dot(g,g)))),vL)*.6+.5,0.,1.); gl_FragColor=vec4(mix(vO,vS,l)*a,a); }`
    v.needsUpdate = true; this.m.onBeforeRender = (r, s, c) => { const e = _o.setFromMatrixPosition(c.matrixWorld), ora = performance.now(), dt = Math.min(0.1, (ora - (this.ora ?? 0)) / 1000), v = vede(this.fitto(e.x, e.y, e.z)); this.ora = ora; this.nasconde(e); U.value += (v - U.value) * (dt > 0.09 ? 1 : 1 - Math.exp(-dt * 5)) }
  }
  /** Le volute dietro abbastanza altro fumo non si vedono: si spengono piano e non si disegnano. Un quarto per quadro; la regola di chi ti vede (spessore) non lo sa. */
  nasconde(e) {
    const n = this.quante ?? 0, P = this.P.array, D = this.D.array, T = (this.tappa ??= []); if (!n) return; this.turno = ((this.turno ?? 0) + 1) % 4
    for (let i = this.turno; i < n; i += 4) { const k = i * 4, t = this.spessore(e.x, e.y, e.z, e.x + (P[k] - e.x) * 0.9, e.y + (P[k + 1] - e.y) * 0.9, e.z + (P[k + 2] - e.z) * 0.9), q = 1 - limita((t - 1.5) / 1.3, 0, 1), c = this.chi[i], v = T[c] ?? 1; T[c] = D[k + 3] = Math.abs(q - v) < 0.02 ? q : v + (q - v) * 0.4 }
    this.D.needsUpdate = true
  }
  /** Quanto fumo c'è proprio qui attorno. */
  fitto(x, y, z) { const n = this.quante ?? 0, P = this.P.array, C = this.C.array; let t = 0; for (let i = 0; i < n; i++) { const r = P[i * 4 + 3], q = ((P[i * 4] - x) ** 2 + (P[i * 4 + 1] - y) ** 2 + (P[i * 4 + 2] - z) ** 2) / (r * r * 0.5); if (q < 5) t += C[i * 4 + 3] * Math.exp(-q) } return t }
  /** Un quadro di soffio dalla bocca della lattina; dx, dz: dove guarda la bocca; k 0–1 quanto è forte. */
  soffia(q, dt, dx, dz, k = 1) {
    q.soffiato = (q.soffiato ?? 0) + dt; q.resto = (q.resto ?? 0) + dt * CORTINA.volute * k * (1 + 1.6 * Math.max(0, 1 - q.soffiato / 2.5)) // la prima vampata è la più grossa
    while (q.resto > 1) { q.resto--; const g = caso(0.76, 0.88); this.lancia(FUMO, q.x + dx * 0.1, q.y + 0.08, q.z + dz * 0.1, dx * caso(1.5, 3.2) + caso(-0.7, 0.7), caso(0.5, 1.6), dz * caso(1.5, 3.2) + caso(-0.7, 0.7), caso(...CORTINA.largo), caso(...CORTINA.vita), g, g * 1.02, g * 1.07) }
  }
  passo(dt) {
    const s = this.s, H = this.alt; let n = 0, ultimo = 0
    for (let i = 0; i < this.vivi; i++) {
      const k = i * S; if (s[k + 6] <= 0) continue; s[k + 6] -= dt; if (s[k + 6] <= 0) continue; ultimo = i + 1
      const e = 1 - s[k + 6] / s[k + 7], cresce = 1 - Math.exp(-e * 7), r = s[k + 8] * (0.12 + 0.88 * cresce) * (1 + 0.35 * e)
      // l'aria, il terreno e il giro di ogni voluta si rileggono a turno: un quarto per quadro
      if ((i + (this.giro ?? 0)) % 4 === 0 || !(i in (this.meta ??= []))) { const x = s[k], z = s[k + 2], d = 1.5, h = H(x, z), gx = (H(x + d, z) - H(x - d, z)) / (2 * d), gz = (H(x, z + d) - H(x, z - d)) / (2 * d), [wx, wz] = this.vento(x, z, 1.2), p = Math.hypot(gx, gz), scende = p > 0.03 ? Math.min(2.4, p * 5) / p : 0; this.meta[i] = [wx * 0.55 - gx * scende, wz * 0.55 - gz * scende, h, gx, gz] }
      const [vx, vz, h, gx, gz] = this.meta[i], f = 1 - Math.exp(-dt * 0.9), giro = i * 2.4 + e * 9
      s[k + 3] += (vx + Math.cos(giro) * 0.35 - s[k + 3]) * f; s[k + 5] += (vz + Math.sin(giro) * 0.35 - s[k + 5]) * f; const suolo = h + r * 0.42 // il fondo della voluta sta sulla neve
      s[k] += s[k + 3] * dt; s[k + 2] += s[k + 5] * dt; s[k + 4] = s[k + 4] * Math.exp(-dt * 1.6) + (0.10 - 0.25 * e) * dt; s[k + 1] += (s[k + 4] + s[k + 3] * gx + s[k + 5] * gz) * dt
      if (s[k + 1] < suolo) { s[k + 1] += (suolo - s[k + 1]) * Math.min(1, dt * 5); s[k + 4] = Math.max(0, s[k + 4]) }
      const a = Math.min(1, e * 22) * (1 - limita((e - 0.45) / 0.55, 0, 1) ** 1.5) * 0.62; this.P.setXYZW(n, s[k], s[k + 1], s[k + 2], r); this.C.setXYZW(n, s[k + 9], s[k + 10], s[k + 11], a); if (e < 0.02) (this.tappa ??= [])[i] = 1; (this.chi ??= [])[n] = i; this.D.setXYZW(n++, h, i * 1.7 + e * (i % 2 ? 1.5 : -1.5), 0, this.tappa?.[i] ?? 1)
    }
    this.giro = ((this.giro ?? 0) + 1) % 4; this.vivi = ultimo; this.g.instanceCount = this.quante = n; this.m.visible = n > 0; if (n) for (const a of [this.P, this.C, this.D]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true }
  }
  /** Quanto fumo c'è sulla linea fra due punti: 1 vuol dire che non si passa più con lo sguardo. */
  spessore(x0, y0, z0, x1, y1, z1) {
    const n = this.quante ?? 0; if (!n) return 0; const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l2 = dx * dx + dy * dy + dz * dz || 1, P = this.P.array, C = this.C.array; let t = 0
    for (let i = 0; i < n; i++) { const a = P[i * 4] - x0, b = P[i * 4 + 1] - y0, c = P[i * 4 + 2] - z0, u = limita((a * dx + b * dy + c * dz) / l2, 0, 1), r = P[i * 4 + 3], q = ((a - u * dx) ** 2 + (b - u * dy) ** 2 + (c - u * dz) ** 2) / (r * r * 0.5); if (q < 4) t += C[i * 4 + 3] * Math.exp(-q) }
    return t / 1.6
  }
  copre(...p) { return this.spessore(...p) > 1 }
  /** Spegne tutto subito (cambio di posto). */
  spegni() { this.s.fill(0); this.vivi = 0; this.quante = 0; this.g.instanceCount = 0; this.m.visible = false }
}
