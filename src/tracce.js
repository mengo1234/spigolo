// Le tracce degli sci, che restano: non un disegno sopra la neve ma la neve stessa scurita e schiarita
// (colore × 2 × tinta, dove 0,5 lascia com'è), così vanno d'accordo con ombre, pendii e foschia.
// Ogni solco ha i bordi alzati, la parete al sole e quella in ombra; in conduzione è netto, in derapata largo e raschiato.
import { LUCE } from './luce.js'
import * as THREE from 'three'
import { GOBBE } from './gobbe.js'

const U = [-1.45, -1.05, -0.62, 0, 0.62, 1.05, 1.45], C = U.length // bordo, orlo, parete, fondo, parete, orlo, bordo
const PASSO = 0.3, LUNGO = 0.95, SALTO = 9 // metri fra due sezioni: corti dove la traccia cambia, lunghi dove va via liscia; oltre SALTO ci si è spostati di colpo

export class Tracce {
  constructor(scena, mondo, sole, n = 2600) {
    Object.assign(this, { mondo, n, usa: n }); this.k = 0; this.scesa = 0; this.giro = 0; this.visto = new Float32Array(n); this.era = 0; this.ult = null; this.quote = new Map()
    const h = Math.hypot(sole.x, sole.z); this.sx = sole.x / h; this.sz = sole.z / h
    const V = n * 2 * 2 * C, g = this.g = new THREE.BufferGeometry(), idx = new Uint32Array(n * 2 * (C - 1) * 6)
    for (let s = 0, q = 0; s < n * 2; s++) for (let j = 0; j < C - 1; j++) { const a = s * 2 * C + j, b = a + C; idx.set([a, a + 1, b, b, a + 1, b + 1], q); q += 6 }
    const attr = (nome, m) => { const a = new THREE.BufferAttribute(new Float32Array(V * m), m); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a }
    this.P = attr('position', 3); this.T = attr('tinta', 4); this.S = attr('striscia', 3) // u, metri lungo la traccia, quanto è raschiata
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0)
    const m = new THREE.ShaderMaterial({
      uniforms: { uGobbe: GOBBE.uGobbe, uFresca: LUCE.uFresca, uLontano: { value: 0.3 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec4 tinta; attribute vec3 striscia; varying vec4 T; varying vec3 S; varying float D; void main(){ T=tinta; S=striscia; vec4 p=modelViewMatrix*vec4(position,1.); D=-p.z; p.xyz*=1.-.004*smoothstep(50.,220.,D); gl_Position=projectionMatrix*p; }' /* lontano la neve ha meno punti: un filo più vicino all\'occhio, se no la traccia ci sparisce sotto */,
      fragmentShader: /* glsl */`
      varying vec4 T; varying vec3 S; varying float D; uniform float uGobbe, uLontano; uniform vec4 uFresca;
      float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float vicino=1.-smoothstep(8.,28.,D), a=abs(T.a)*(1.-smoothstep(160.,420.,D))*mix(1.,uLontano,smoothstep(45.,130.,D)); if(T.a<0.) a*=smoothstep(26.,60.,D); a*=1.-smoothstep(38.,82.,D)*smoothstep(.02,.18,uGobbe); /* fra le gobbe la neve lontana è più semplice della scia: spunterebbe a trattini */ // forza negativa: lì la neve è scavata davvero (solchi.js), il disegno serve solo da lontano
        vec3 c=T.rgb; float bordo=abs(S.x), presso=1.-smoothstep(30.,75.,D);
        if(presso>0. && a>.001){ // l'orlo non è tirato col righello: la neve spinta fuori si ferma a mucchietti, la fascia raschiata finisce sfrangiata
          float lato=step(0.,S.x)*17., m=nn(vec2(S.y*2.3,lato))*.6+nn(vec2(S.y*7.1,lato+5.))*.4;
          float via=smoothstep(.72,.98,bordo+(m-.5)*.62*S.z), orlo=smoothstep(.86,.95,bordo);
          a*=1.-presso*max(orlo*(1.-smoothstep(.30,.62,m))*mix(.65,.9,S.z), via*S.z*.8);
        }
        if(vicino>0.){
          c+=(nn(vec2(S.x*5.,S.y*9.))-.5)*.07*vicino;                                  // la grana dei cristalli smossi
          c+=((nn(vec2(S.x*9.,S.y*.9))-.5)*.16+(nn(vec2(S.x*31.,S.y*1.7))-.5)*.13+(nn(vec2(S.x*3.+S.y*.6,S.y*8.))-.5)*.10)*S.z*vicino;                              // le righe della raschiata
          c+=step(1.,abs(S.x))*smoothstep(.55,.85,nn(vec2(S.x*7.,S.y*6.5)))*.09*vicino; // zollette sull'orlo
        }
        c=mix(c,vec3(.5+(dot(c,vec3(.3333))-.5)*.65),smoothstep(0.,.5,uFresca.z)); // mentre nevica la luce arriva da tutto il cielo: niente ombre azzurre nel solco
        gl_FragColor=vec4(mix(vec3(.5),c,a),1.);
      }`,
    })
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scena.add(this.mesh)
  }

  /** La quota della neve com'è disegnata (la maglia vicina ha un punto ogni 1,25 m), così il solco non affonda e non galleggia. */
  quota(x, z) { return this.pendio(x, z) + (this.mondo.mossa?.quanto(x, z) ?? 0) }
  /** Lo stesso in un punto della maglia: ne basta uno, non i quattro attorno (il vento ne chiede 1.681 per volta). */
  quotaNodo(x, z) { const M = this.mondo; if (!M.piste) return M.altezza(x, z); return this.nodo(Math.round((x - M.min[0]) / 1.25), Math.round((z - M.min[1]) / 1.25)) + (M.gobbe?.alza(x + 1e-3, z + 1e-3) ?? 0) + (M.mossa?.quanto(x, z) ?? 0) }
  /** La neve nel nodo I, J. A memoria piena se ne va metà, quella che non serve da più tempo: svuotandola tutta si rifaceva da capo anche il terreno sotto i piedi. */
  nodo(I, J) {
    const k = I * 65536 + J; let q = this.quote.get(k); if (q !== undefined) return q
    q = this.vecchie?.get(k); if (q === undefined) { const M = this.mondo, X = M.min[0] + I * 1.25, Z = M.min[1] + J * 1.25; q = M.grezza(X, Z) + M.cunette(X, Z, M.piste.vicina(X, Z, this._p ??= {}).margine) }
    if (this.quote.size > 4000) { this.vecchie = this.quote; this.quote = new Map() } this.quote.set(k, q); return q
  }
  /** Lo stesso, senza la neve spostata (neve-mossa.js). */
  pendio(x, z) {
    const M = this.mondo; if (!M.piste) return M.altezza(x, z)
    const L = 1.25, u = (x - M.min[0]) / L, v = (z - M.min[1]) / L, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    const K = this.casella ??= [NaN, 0, 0, 0, 0, 0]; if (K[0] !== i || K[1] !== j) { K[2] = this.nodo(i, j); K[3] = this.nodo(i + 1, j); K[4] = this.nodo(i, j + 1); K[5] = this.nodo(i + 1, j + 1); K[0] = i; K[1] = j } // quasi sempre si chiede ancora lo stesso quadretto
    const su = M.gobbe?.alza(x, z) ?? 0; return su + (a + b < 1 ? K[2] * (1 - a - b) + K[3] * a + K[4] * b : K[5] * (a + b - 1) + K[4] * (1 - a) + K[3] * (1 - b))
  }

  /** Quanti pezzi di traccia restano, secondo il livello di qualità (fino al posto riservato). */
  lunga(n) {
    n = Math.min(this.n, Math.round(n)); if (this.memoria) { n -= n % 20; if (n !== this.usa) { this.memoria.salvaTutto(Math.min(this.k, this.usa), this.visto); this.k = 0; this.P.array.fill(0) } }
    this.usa = n; this.ult = null; this.era++; this.k = this.k % this.usa + (this.k >= this.usa ? this.usa : 0); this.g.setDrawRange(0, Math.min(this.k, this.usa) * 2 * (C - 1) * 6) }

  /** Alza la matita: la traccia di prima resta dov'è. */
  azzera() { this.ult = null }
  /** Da adesso le tracce più vecchie dell'anello non si perdono: le tiene memoria-neve.js. */
  ricorda(Memoria) {
    const M = this.memoria = new Memoria({ quale: 'tracce', lungo: 20, giunta: 0, margine: 30, quota: (x, z) => this.quota(x, z), maglie: [this.mesh], attributi: [[this.P, 4 * C * 3, 0, 'position'], [this.T, 4 * C * 4, 0, 'tinta'], [this.S, 4 * C * 3, 0, 'striscia']],
      indici: [(k, g) => { for (let s = k * 2; s < k * 2 + 2; s++) for (let j = 0; j < C - 1; j++) { const a = s * 2 * C + j, b = a + C; g.push(a, a + 1, b, b, a + 1, b + 1) } }] })
    M.riempi = (q, A, resta) => { if (q === 1) for (let i = 3; i < A.length; i += 4) A[i] *= resta }
  }
  /** Neve di nuovo intatta. */
  svuota() { if (this.memoria) { this.memoria.scorda(); this.P.array.fill(0) } this.ult = null; this.era++; this.k = 0; this.g.setDrawRange(0, 0); this.quote.clear(); this.vecchie = null; this.casella = null }

  /** Dove si è già passati il segno nuovo pesa meno: un solco sopra l'altro confonde la neve, non la fa sempre più blu. */
  gia(x, z, chi) {
    const G = this.passate ??= new Map(), k = Math.round(x / 0.45) * 65536 + Math.round(z / 0.45); let c = G.get(k)
    if (!c || c.era !== this.era || this.k - c.slot > this.usa) { if (G.size > 12000) G.clear(); G.set(k, c = { era: this.era, slot: this.k, n: 0 }) }
    else { if (c.chi !== chi || this.k - c.slot > (chi === this ? 14 : 400)) c.n++; c.slot = this.k } // l'anello è di tutti: mentre passo io lo fanno avanzare anche gli altri, e contarlo cancellava le tracce appena fatte
    c.chi = chi
    return 1 / (1 + 0.6 * Math.min(6, c.n))
  }

  /** La sezione di un solco in q, con direzione dir. o: { largo, fresca, spigolo (-1..1), botta } */
  sezione(q, dir, o, chi = this) {
    const px = -dir.z, pz = dir.x, e = Math.min(1, Math.abs(o.spigolo)), fr = o.fresca, sk = Math.min(1, o.largo * 1.6)
    const T = o.mezza, w = T ?? 0.063 + 0.022 * e + o.largo * 0.3 + fr * 0.062 + o.botta * 0.09 + 0.5 * Math.sin(q.x * 9.1 + q.z * 7.3) * (0.006 + 0.016 * fr) // nella fresca il bordo frana un po'
    const fuori = Math.sign(o.spigolo) > 0 ? -1 : 1 // dalla parte di fuori della curva la lamina butta la neve
    const sole = px * this.sx + pz * this.sz // > 0: il lato +1 guarda il sole, quindi è la sua parete a stare in ombra
    const prof = 0.88 + 0.12 * Math.max(e, o.botta) + 0.4 * fr - 0.3 * sk // nella fresca il solco è fondo
    const meno = this.gia(q.x, q.z, chi)
    return U.map((t) => {
      const lato = Math.sign(t), a = Math.abs(t), l = T ? lato * (0.8 * w + (a - 0.8) * Math.min(w, 0.15)) * (a > 0) : t * w, x = q.x + px * l, z = q.z + pz * l // il solco largo della tavola ha le pareti sottili come gli altri
      let r = 0.5, g = 0.5, b = 0.5, forza = (o.forza ?? 1) * meno, y = 0.012
      if (a > 1.2) forza = 0
      else if (a > 0.9) { // l'orlo di neve spinta: più alto e chiaro dalla parte di fuori
        const k = 0.55 + (lato === fuori ? 0.55 * e : 0) + 0.3 * fr + 0.2 * sk
        r += 0.058 * k; g += 0.054 * k; b += 0.045 * k; y += 0.008 + 0.085 * fr + 0.012 * e
      } else if (a > 0) { // parete: in ombra quella che volta le spalle al sole
        const luce = Math.max(-1, Math.min(1, -lato * sole * 1.6)), ombra = (1 - luce) / 2
        const dentro = prof * (lato === fuori ? 1 + 0.5 * e : 1 - 0.25 * e)
        r += (0.05 * (1 - ombra) - 0.158 * ombra) * dentro; g += (0.04 * (1 - ombra) - 0.13 * ombra) * dentro; b += (0.028 * (1 - ombra) - 0.084 * ombra) * dentro
        r -= 0.024 * dentro; g -= 0.019 * dentro; b -= 0.008 * dentro; y += 0.02 * fr
      } else { const d = prof * (1 - 0.45 * sk); r -= 0.086 * d; g -= 0.072 * d; b -= 0.046 * d } // il fondo: azzurrino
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
  /** Mentre nevica le tracce si cancellano: qualche pezzo per fotogramma. scesa: quanta ne è caduta finora (src/nevicata.js). */
  riempi(scesa) {
    this.scesa = scesa; const n = Math.min(this.k, this.usa), T = this.T.array, l = 2 * 2 * C * 4; if (!n) return
    for (let g = 0; g < 4; g++) {
      const s = this.giro = (this.giro + 1) % n, da = scesa - this.visto[s]; if (da < 0.004 || (this.k - 1 - s) % this.usa < 3) continue
      this.visto[s] = scesa; const resta = Math.exp(-da / 0.22); for (let i = s * l + 3; i < (s + 1) * l; i += 4) T[i] *= resta
      this.T.addUpdateRange(s * l, l); this.T.needsUpdate = true
    }
  }
  /** Il pezzo che va dall'ultima sezione ferma fino ai piedi: si riscrive a ogni fotogramma, così la traccia non resta mai indietro. */
  pezzo(u, righe, s, raschia) {
    const slot = u.slot % this.usa; this.visto[slot] = this.scesa; for (let j = 0; j < 2; j++) this.scrivi(slot, j, u.righe[j], righe[j], u.s, s, raschia)
    for (const a of [this.P, this.T, this.S]) { const l = 2 * 2 * C * a.itemSize; a.addUpdateRange(slot * l, l); a.needsUpdate = true }
  }

  /**
   * piedi: due punti nel mondo (o uno: la tavola); dir: direzione orizzontale degli sci. penna: di chi è la traccia, un oggetto che tiene `ult`
   * (per più sciatori nello stesso disegno); senza, è quella di chi gioca.
   */
  aggiungi(piedi, dir, o, penna = this) {
    if (this.k > this.usa - 40) this.memoria?.salva(this.k % this.usa, this.usa, this.visto)
    const p = piedi[0]; let u = penna.ult; const d = u ? Math.hypot(p.x - u.x, p.z - u.z) : 0
    if (u && (d > SALTO || u.era !== this.era || this.k - u.slot >= this.usa)) u = null // spostati di colpo: si ricomincia da qui
    const fai = (q, v, w) => { const r = q.map((f, j) => { const P = w.passo?.[j]; if (!P) return this.sezione(f, v, w, penna); const k = Math.cos(P.gira), s = Math.sin(P.gira); return this.sezione(f, { x: v.x * k - v.z * s, z: v.z * k + v.x * s }, { ...w, forza: (w.forza ?? 1) * P.giu, largo: w.largo + 0.16 * P.lamina, spigolo: (j ? -1 : 1) * P.lamina }) }); if (!r[1]) r[1] = r[0].map((f) => [...f.slice(0, 6), 0, f[7]]); return r } // la tavola lascia un solco solo
    if (!u) { const righe = fai(piedi, dir, o); for (const r of righe) for (const q of r) q[6] = 0; const n = penna.ult = { era: this.era, x: p.x, z: p.z, s: 0, righe, piedi: piedi.map((f) => ({ x: f.x, z: f.z })), dx: dir.x, dz: dir.z, o, slot: this.k++ }; this.pezzo(n, righe, 0, 0); return this.mostra() } // la punta del solco sfuma
    if (d < 0.02) return
    const raschia = Math.min(1, o.largo * 2.5), rado = o.rado ?? 1, lungo = LUNGO * rado, corto = PASSO * rado, n = Math.ceil(d / lungo), da = { ...u, o: u.o } // un fotogramma lento a tutta velocità: si riempie in mezzo, senza buchi
    for (let i = 1; i <= n; i++) {
      const f = i / n, q = f === 1 ? piedi : piedi.map((a, j) => { const b = da.piedi[j] ?? da.piedi[0]; return { x: b.x + (a.x - b.x) * f, z: b.z + (a.z - b.z) * f } }), v = { x: da.dx + (dir.x - da.dx) * f, z: da.dz + (dir.z - da.dz) * f }
      const w = f === 1 ? o : { ...o, largo: da.o.largo + (o.largo - da.o.largo) * f, botta: da.o.botta + (o.botta - da.o.botta) * f, mezza: o.mezza && da.o.mezza ? da.o.mezza + (o.mezza - da.o.mezza) * f : o.mezza }
      const righe = fai(q, v, w), l = d / n, s = u.s + l; this.pezzo(u, righe, s, raschia)
      const mx = (q[0].x + u.x) / 2, mz = (q[0].z + u.z) / 2, gobba = l > corto ? this.quota(mx, mz) - (righe[0][3][1] + u.righe[0][3][1]) / 2 + 0.012 : 0
      if (n === 1 && !(l >= lungo * 0.8 || (l >= corto && (Math.abs(gobba) > 0.008 * rado || Math.abs(v.x * u.dz - v.z * u.dx) > 0.035 * rado || Math.abs(w.largo - u.o.largo) > 0.04 || Math.abs((w.mezza ?? 0) - (u.o.mezza ?? 0)) > 0.03 || w.botta > 0.05)))) return
      Object.assign(u, { x: q[0].x, z: q[0].z, s, righe, piedi: q.map((a) => ({ x: a.x, z: a.z })), dx: v.x, dz: v.z, o: w, slot: this.k++ }); this.pezzo(u, righe, s, raschia) // il pezzo nuovo nasce chiuso su se stesso
    }
    this.mostra()
  }
  mostra() { this.g.setDrawRange(0, Math.min(this.k, this.usa) * 2 * (C - 1) * 6) }
}
