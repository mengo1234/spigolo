// Le tracce degli sci, che restano: non un disegno sopra la neve ma la neve stessa scurita e schiarita
// (colore × 2 × tinta, dove 0,5 lascia com'è), così vanno d'accordo con ombre, pendii e foschia.
// Ogni solco ha i bordi alzati, la parete al sole e quella in ombra; in conduzione è netto, in derapata largo e raschiato.
import * as THREE from 'three'

const U = [-1.45, -1.05, -0.62, 0, 0.62, 1.05, 1.45], C = U.length // bordo, orlo, parete, fondo, parete, orlo, bordo
const PASSO = 0.34

export class Tracce {
  constructor(scena, mondo, sole, n = 1100) {
    Object.assign(this, { mondo, n, usa: n }); this.k = 0; this.ult = null; this.quote = new Map()
    const h = Math.hypot(sole.x, sole.z); this.sx = sole.x / h; this.sz = sole.z / h
    const V = n * 2 * 2 * C, g = this.g = new THREE.BufferGeometry(), idx = new Uint32Array(n * 2 * (C - 1) * 6)
    for (let s = 0, q = 0; s < n * 2; s++) for (let j = 0; j < C - 1; j++) { const a = s * 2 * C + j, b = a + C; idx.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6 }
    const attr = (nome, m) => { const a = new THREE.BufferAttribute(new Float32Array(V * m), m); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a }
    this.P = attr('position', 3); this.T = attr('tinta', 4); this.S = attr('striscia', 3) // u, metri lungo la traccia, quanto è raschiata
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0)
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec4 tinta; attribute vec3 striscia; varying vec4 T; varying vec3 S; varying float D; void main(){ T=tinta; S=striscia; vec4 p=modelViewMatrix*vec4(position,1.); D=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: /* glsl */`
      varying vec4 T; varying vec3 S; varying float D;
      float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float vicino=1.-smoothstep(8.,28.,D), a=T.a*(1.-smoothstep(90.,230.,D));
        vec3 c=T.rgb;
        if(vicino>0.){
          c+=(nn(vec2(S.x*5.,S.y*9.))-.5)*.07*vicino;                                  // la grana dei cristalli smossi
          c+=(nn(vec2(S.x*9.,S.y*.9))-.5)*.16*S.z*vicino;                              // le righe della raschiata
          c+=step(1.,abs(S.x))*smoothstep(.55,.85,nn(vec2(S.x*7.,S.y*6.5)))*.09*vicino; // zollette sull'orlo
        }
        gl_FragColor=vec4(mix(vec3(.5),c,a),1.);
      }`,
    })
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scena.add(this.mesh)
  }

  /** La quota della neve com'è disegnata (la maglia vicina ha un punto ogni 2,5 m), così il solco non affonda e non galleggia. */
  quota(x, z) {
    const M = this.mondo; if (!M.piste) return M.altezza(x, z)
    const L = 2.5, u = (x - M.min[0]) / L, v = (z - M.min[1]) / L, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    const h = (I, J) => { const k = I * 65536 + J; let q = this.quote.get(k); if (q === undefined) { if (this.quote.size > 4000) this.quote.clear(); const X = M.min[0] + I * L, Z = M.min[1] + J * L; q = M.grezza(X, Z) + M.cunette(X, Z, M.piste.vicina(X, Z, this._p ??= {}).margine); this.quote.set(k, q) } return q }
    return a + b < 1 ? h(i, j) * (1 - a - b) + h(i + 1, j) * a + h(i, j + 1) * b : h(i + 1, j + 1) * (a + b - 1) + h(i, j + 1) * (1 - a) + h(i + 1, j) * (1 - b)
  }

  /** Quanti pezzi di traccia restano, secondo il livello di qualità (fino al posto riservato). */
  lunga(n) { this.usa = Math.min(this.n, n); this.k = this.k % this.usa + (this.k >= this.usa ? this.usa : 0); this.g.setDrawRange(0, Math.min(this.k, this.usa) * 2 * (C - 1) * 6) }

  /** Alza la matita: la traccia di prima resta dov'è. */
  azzera() { this.ult = null }
  /** Neve di nuovo intatta. */
  svuota() { this.ult = null; this.k = 0; this.g.setDrawRange(0, 0); this.quote.clear() }

  /** La sezione di un solco in q, con direzione dir. o: { largo, fresca, spigolo (-1..1), botta } */
  sezione(q, dir, o) {
    const px = -dir.z, pz = dir.x, e = Math.min(1, Math.abs(o.spigolo)), fr = o.fresca, sk = Math.min(1, o.largo * 1.6)
    const T = o.mezza, w = T ?? 0.063 + 0.022 * e + o.largo * 0.3 + fr * 0.062 + o.botta * 0.09 + (Math.random() - 0.5) * (0.006 + 0.016 * fr) // nella fresca il bordo frana un po'
    const fuori = Math.sign(o.spigolo) > 0 ? -1 : 1 // dalla parte di fuori della curva la lamina butta la neve
    const sole = px * this.sx + pz * this.sz // > 0: il lato +1 guarda il sole, quindi è la sua parete a stare in ombra
    const prof = 0.88 + 0.12 * Math.max(e, o.botta) + 0.4 * fr - 0.3 * sk // nella fresca il solco è fondo
    return U.map((t) => {
      const lato = Math.sign(t), a = Math.abs(t), l = T ? lato * (0.8 * w + (a - 0.8) * Math.min(w, 0.15)) * (a > 0) : t * w, x = q.x + px * l, z = q.z + pz * l // il solco largo della tavola ha le pareti sottili come gli altri
      let r = 0.5, g = 0.5, b = 0.5, forza = 1, y = 0.012
      if (a > 1.2) forza = 0
      else if (a > 0.9) { // l'orlo di neve spinta: più alto e chiaro dalla parte di fuori
        const k = 0.55 + (lato === fuori ? 0.55 * e : 0) + 0.3 * fr + 0.2 * sk
        r += 0.058 * k; g += 0.054 * k; b += 0.045 * k; y += 0.008 + 0.085 * fr + 0.012 * e
      } else if (a > 0) { // parete: in ombra quella che volta le spalle al sole
        const luce = Math.max(-1, Math.min(1, -lato * sole * 1.6)), ombra = (1 - luce) / 2
        const dentro = prof * (lato === fuori ? 1 + 0.5 * e : 1 - 0.25 * e)
        r += (0.05 * (1 - ombra) - 0.175 * ombra) * dentro; g += (0.04 * (1 - ombra) - 0.128 * ombra) * dentro; b += (0.028 * (1 - ombra) - 0.048 * ombra) * dentro
        r -= 0.03 * dentro; g -= 0.02 * dentro; y += 0.02 * fr
      } else { const d = prof * (1 - 0.45 * sk); r -= 0.11 * d; g -= 0.077 * d; b -= 0.016 * d } // il fondo: azzurrino
      return [x, this.quota(x, z) + y, z, r, g, b, forza, t]
    })
  }

  scrivi(slot, j, da, a, s0, s1, raschia) {
    const base = (slot * 2 + j) * 2 * C, P = this.P.array, T = this.T.array, S = this.S.array
    for (let e = 0; e < 2; e++) {
      const riga = e ? a : da, m = e ? s1 : s0
      for (let l = 0; l < C; l++) { const v = base + e * C + l, q = riga[l]; P[v * 3] = q[0]; P[v * 3 + 1] = q[1]; P[v * 3 + 2] = q[2]; T[v * 4] = q[3]; T[v * 4 + 1] = q[4]; T[v * 4 + 2] = q[5]; T[v * 4 + 3] = q[6]; S[v * 3] = q[7]; S[v * 3 + 1] = m; S[v * 3 + 2] = raschia }
    }
  }

  /** piedi: due punti nel mondo; dir: direzione orizzontale degli sci. */
  aggiungi(piedi, dir, o) {
    const p = piedi[0]
    if (this.ult) { const d = Math.hypot(p.x - this.ult.x, p.z - this.ult.z); if (d > 2.5) this.ult = null; else if (d < PASSO) return }
    const righe = piedi.map((q) => this.sezione(q, dir, o)); if (!righe[1]) righe[1] = righe[0].map((q) => [...q.slice(0, 6), 0, q[7]]) // la tavola lascia un solco solo
    if (!this.ult) { this.ult = { x: p.x, z: p.z, s: 0, righe }; for (const r of righe) for (const q of r) q[6] = 0; return } // la punta del solco sfuma
    const u = this.ult, s = u.s + Math.hypot(p.x - u.x, p.z - u.z), slot = this.k % this.usa, raschia = Math.min(1, o.largo * 2.5)
    for (let j = 0; j < 2; j++) this.scrivi(slot, j, u.righe[j], righe[j], u.s, s, raschia)
    for (const a of [this.P, this.T, this.S]) { const l = 2 * 2 * C * a.itemSize; a.addUpdateRange(slot * l, l); a.needsUpdate = true }
    this.k++; this.g.setDrawRange(0, Math.min(this.k, this.usa) * 2 * (C - 1) * 6)
    u.x = p.x; u.z = p.z; u.s = s; u.righe = righe
  }
}
