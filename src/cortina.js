// La cortina delle fumogene: poche volute grandi che si gonfiano, seguono il vento e scendono il pendio come un fumo freddo e pesante.
// Il disegno è quello di fumo.js, qui cambia solo come si muovono. VISTA.copre dice agli inseguitori se fra due punti c'è troppo fumo.
import * as THREE from 'three'
import { Fumo, FUMO } from './fumo.js'
import { GLSL_ARIA } from './luce.js'
import { ARIA_VIVA } from './spruzzi.js'
import { VISTA } from './vista-fumo.js'
import { SOPRA, mandaSopra } from './fumo-sopra.js'
const BORDI = [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]], S = 13, caso = (a, b) => a + Math.random() * (b - a), limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const CORTINA = { dura: 9, volute: 8, vita: [13, 18], largo: [1.9, 3.1] } // secondi che soffia · volute al secondo · quanto resta ognuna · raggio da grande

/** Quanto resta di una voluta a d metri davanti agli occhi: quelle che hai addosso si sciolgono. Lo stesso conto sta nel disegno. */
export const vicina = (d, r) => { const t = limita((d + r * 0.15 - 0.25) / 1.25, 0, 1); return t * t * (3 - 2 * t) }
/** Una voluta che riempie la vista è più fitta: ne bastano poche per coprire, e quelle dietro non servono. a: quanto copre da lontano. Lo stesso conto sta nel disegno. */
export const fitta = (a, d, r) => { const t = limita((r / Math.max(d, 0.1) - 0.25) / 0.65, 0, 1), k = t * t * (3 - 2 * t) * Math.min(1, a * 2.2); return a + (0.97 - a) * k }
/** Quanto si è sfilacciata una voluta, 0–1: in cima e invecchiando si apre a brandelli. e: età 0–1, su: metri sopra la neve. */
const sfila = (e, su) => Math.min(1, 0.12 + 0.6 * limita((e - 0.12) / 0.6, 0, 1) + 0.6 * limita((su - 0.8) / 1.7, 0, 1))
/** Da vicino i brandelli si richiudono: lì contano le poche volute fitte. */
export const vicino = (d, r) => { const t = limita((r / Math.max(d, 0.1) - 0.25) / 0.65, 0, 1); return t * t * (3 - 2 * t) }
/** Il vento lì, in metri al secondo: quello che muove anche la neve. */
export function vento(x, z, h = 1) { const w = ARIA_VIVA.campo?.soffio(x, z, h); return w ? [limita(w.x ?? w[0] ?? 0, -9, 9), limita(w.z ?? w[2] ?? 0, -9, 9)] : [ARIA_VIVA.x * 0.6, ARIA_VIVA.z * 0.6] }

export class Cortina extends Fumo {
  constructor(scena, altezza) { super(scena); this.alt = altezza; this.vento = vento; this.meta = []; this.m.renderOrder = 6
    const g = this.g, O = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, q = 1 / Math.cos(Math.PI / 8); return [Math.cos(a) * q, Math.sin(a) * q, 0] }).flat(); g.setAttribute('position', new THREE.Float32BufferAttribute(O, 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7]) // un ottagono: gli angoli vuoti del quadrato non si pagano
    this.veste(); VISTA.copre = (...a) => this.copre(...a) }
  /**
   * Il suo disegno: la luce si fa ai vertici, ogni punto legge solo il batuffolo; al suolo sfuma. Le volute che hai proprio negli occhi
   * si sciolgono invece di coprire tutto lo schermo, quelle nascoste da altro fumo non si disegnano (nasconde).
   */
  veste() {
    const v = this.m.material
    v.vertexShader = `uniform float uLineare; ${GLSL_ARIA}
      attribute vec4 posto,tinta,come; uniform vec3 uSole; varying vec2 vU; varying float vA,vH,vE; varying vec3 vL,vO,vS,vK;
      void main(){ vE=come.z*.62*(1.-smoothstep(.25,.90,posto.w/max(-(viewMatrix*vec4(posto.xyz,1.)).z,.1))); float c=cos(come.y),s=sin(come.y); vec4 p=viewMatrix*vec4(posto.xyz,1.); float k=smoothstep(.25,1.5,-p.z+posto.w*.15)*come.w; float fi=smoothstep(.25,.90,posto.w/max(-p.z,.1))*min(1.,tinta.a*2.2); vA=mix(tinta.a,.97,fi)*k;
        vec2 q=position.xy; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=position.xy*.5+.5; p.xy+=q*posto.w; vH=posto.y-come.x+(viewMatrix[1].x*q.x+viewMatrix[1].y*q.y)*posto.w; // quanto è alto quel punto sopra la neve
        vL=normalize(mat3(viewMatrix)*uSole); vK=vec3(0.,c,s); vO=ariaNeve(tinta.rgb*vec3(.64,.72,.86)); vS=ariaNeve(tinta.rgb*vec3(1.12,1.09,1.04)); gl_Position=k<=.003?vec4(2.,2.,2.,1.):projectionMatrix*p; }`
    v.fragmentShader = `varying vec2 vU; varying float vA,vH,vE; varying vec3 vL,vO,vS,vK; uniform sampler2D uF; void main(){ vec4 t=texture2D(uF,vU); float a=clamp((t.a-vE)/(1.-vE),0.,1.)*vA*smoothstep(-.05,.55,vH); if(a<.004) discard; vec2 g=(t.rg*2.-1.)*.62; g=vec2(g.x*vK.y-g.y*vK.z,g.x*vK.z+g.y*vK.y); float l=clamp(dot(vec3(g,sqrt(max(.05,1.-dot(g,g)))),vL)*.6+.5,0.,1.); gl_FragColor=vec4(mix(vO,vS,l)*a,a); }`
    v.needsUpdate = true; this.foglio = new Foglio(this); const D = new THREE.Vector4()
    this.m.onBeforeRender = (r, q, c) => {
      const e = c.projectionMatrix.elements, F = this.foglio; this.nasconde(c.matrixWorldInverse.elements, 1 / e[0], 1 / e[5]); F.sceglie(this.strati ?? 0) // vale già per questo quadro: la nube si disegna subito dopo, i veli dopo di lei. Cambiare livello col fumo acceso non lo fa sparire né raddoppiare
      if (F.acceso) { F.stende(r, c, r.getCurrentViewport(D)); if (!F.permesso) F.sceglie(0) }
    }
  }
  /**
   * Le volute dietro abbastanza altro fumo non si vedono: si spengono piano e non si disegnano. Conta solo il fumo disegnato davvero e più vicino all'occhio,
   * guardato al centro e in otto punti verso i bordi: basta un bordo scoperto e la voluta resta. Un ottavo per quadro; la regola di chi ti vede (spessore) non lo sa.
   * m: la matrice della vista (matrixWorldInverse); lx, ly: mezza larghezza e mezza altezza di ciò che si vede a un metro. Quello che resta fuori dallo schermo non conta.
   */
  nasconde(m, lx = 9, ly = 9) {
    const n = this.quante ?? 0, D = this.D.array, T = (this.tappa ??= []), Q = (this.occhi ??= new Float32Array(420 * 5)), P = this.P.array, C = this.C.array; if (!n) return
    for (let i = 0; i < n; i++) { const k = i * 4, x = P[k], y = P[k + 1], z = P[k + 2], d = -(m[2] * x + m[6] * y + m[10] * z + m[14]), r = P[k + 3]; Q[i * 5] = m[0] * x + m[4] * y + m[8] * z + m[12]; Q[i * 5 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; Q[i * 5 + 2] = d; Q[i * 5 + 3] = r; Q[i * 5 + 4] = (1 - 0.45 * D[k + 2] * (1 - vicino(d, r))) * fitta(C[k + 3], d, r) * vicina(d, r) * D[k + 3] }
    this.turno = ((this.turno ?? 0) + 1) % 8
    for (let i = this.turno; i < n; i += 8) {
      const a = i * 5, d = Q[a + 2], r = Q[a + 3]; let meno = 99
      if (d > 0.3) for (let b = 0; b < BORDI.length && meno > 0; b++) { // il punto della voluta e quanto fumo gli passa davanti
        const px = limita((Q[a] + BORDI[b][0] * r) / d, -lx, lx), py = limita((Q[a + 1] + BORDI[b][1] * r) / d, -ly, ly); let t = 0
        for (let j = 0; j < n; j++) { const c = j * 5, e = Q[c + 2]; if (e >= d || e < 0.1 || Q[c + 4] < 0.01) continue; const u = px * e - Q[c], v = py * e - Q[c + 1], q = Math.sqrt(u * u + v * v) / Q[c + 3]; if (q < 1) t -= Math.log(1 - Math.min(0.95, Q[c + 4] * Math.min(1, (1 - q) * 1.5))); if (t > 5) break }
        if (t < meno) meno = t
      }
      const w = this.chi[i], q = meno === 99 ? 1 : 1 - limita((meno - 1.75) / 0.8, 0, 1), v = T[w] ?? 1; T[w] = D[i * 4 + 3] = Math.abs(q - v) < 0.02 ? q : v + (q - v) * 0.45
    }
    let area = 0; for (let i = 0; i < n; i++) { const a = i * 5, d = Q[a + 2], r = Q[a + 3]; if (d < 0.2 || Q[a + 4] < 0.01) continue; const x = Q[a] / d, y = Q[a + 1] / d, k = r / d; area += Math.max(0, Math.min(lx, x + k) - Math.max(-lx, x - k)) * Math.max(0, Math.min(ly, y + k) - Math.max(-ly, y - k)) }
    this.strati = area * 0.785 / (4 * lx * ly); this.D.needsUpdate = true // quante volte la nube ricopre lo schermo
  }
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
      if ((i + (this.giro ?? 0)) % 4 === 0 || !(i in this.meta)) { const x = s[k], z = s[k + 2], d = 1.5, h = H(x, z), gx = (H(x + d, z) - H(x - d, z)) / (2 * d), gz = (H(x, z + d) - H(x, z - d)) / (2 * d), [wx, wz] = this.vento(x, z, 1.2), p = Math.hypot(gx, gz), scende = p > 0.03 ? Math.min(2.4, p * 5) / p : 0; this.meta[i] = [wx * 0.55 - gx * scende, wz * 0.55 - gz * scende, h, gx, gz] }
      const [ux, uz, h, gx, gz] = this.meta[i], alto = 0.75 + 0.45 * limita(s[k + 1] - h, 0, 2.5), vx = ux * alto, vz = uz * alto, f = 1 - Math.exp(-dt * 0.9), giro = i * 2.4 + e * 9
      s[k + 3] += (vx + Math.cos(giro) * 0.35 - s[k + 3]) * f; s[k + 5] += (vz + Math.sin(giro) * 0.35 - s[k + 5]) * f; const suolo = h + r * 0.42 // il fondo della voluta sta sulla neve
      s[k] += s[k + 3] * dt; s[k + 2] += s[k + 5] * dt; s[k + 4] = s[k + 4] * Math.exp(-dt * 1.6) + (0.10 - 0.25 * e) * dt; s[k + 1] += (s[k + 4] + s[k + 3] * gx + s[k + 5] * gz) * dt
      if (s[k + 1] < suolo) { s[k + 1] += (suolo - s[k + 1]) * Math.min(1, dt * 5); s[k + 4] = Math.max(0, s[k + 4]) }
      const a = Math.min(1, e * 22) * (1 - limita((e - 0.45) / 0.55, 0, 1) ** 1.5) * 0.76; this.P.setXYZW(n, s[k], s[k + 1], s[k + 2], r); this.C.setXYZW(n, s[k + 9], s[k + 10], s[k + 11], a); if (e < 0.02) (this.tappa ??= [])[i] = 1; (this.chi ??= [])[n] = i; this.D.setXYZW(n++, h, i * 1.7 + e * (i % 2 ? 1.5 : -1.5), sfila(e, s[k + 1] - h), this.tappa?.[i] ?? 1)
    }
    this.giro = ((this.giro ?? 0) + 1) % 4; this.vivi = ultimo; this.quante = n; this.g.instanceCount = this.foglio?.acceso ? 0 : n; this.m.visible = n > 0; if (n) for (const a of [this.P, this.C, this.D]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true }
  }
  /** Quanto fumo c'è sulla linea fra due punti: 1 vuol dire che non si passa più con lo sguardo. */
  spessore(x0, y0, z0, x1, y1, z1) {
    const n = this.quante ?? 0; if (!n) return 0; const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l2 = dx * dx + dy * dy + dz * dz || 1, P = this.P.array, C = this.C.array; let t = 0
    for (let i = 0; i < n; i++) { const a = P[i * 4] - x0, b = P[i * 4 + 1] - y0, c = P[i * 4 + 2] - z0, u = limita((a * dx + b * dy + c * dz) / l2, 0, 1), r = P[i * 4 + 3], q = ((a - u * dx) ** 2 + (b - u * dy) ** 2 + (c - u * dz) ** 2) / (r * r * 0.5); if (q < 4) t += C[i * 4 + 3] * Math.exp(-q) }
    return t / 1.6
  }
  /** Appena la fumogena arriva in mano si preparano i disegni della nube, anche quelli del foglio piccolo: al lancio non si ferma niente. G: la guardia della scena. */
  scalda(G, scena) {
    if (this.caldo || !G?.camera) return; this.caldo = true; const F = this.foglio, prima = G.dove; G.prepara([this.m, ...F.quadri], scena, G.camera)
    F.rt ??= F.tela(16, 16); F.uF.value = F.rt.texture; G.dove = F.rt; G.prepara(F.scena.children, F.scena, G.camera); G.dove = prima
  }
  copre(...p) { return this.spessore(...p) > 1 }
  /** Spegne tutto subito (cambio di posto). */
  spegni() { this.s.fill(0); this.vivi = 0; this.quante = 0; this.g.instanceCount = 0; this.m.visible = false }
}

/**
 * Quando la nube riempie la vista si dipinge su un foglio più piccolo e si ricompone sull'immagine piena: il fumo è morbido e non lo mostra, tutto il resto della scena non cambia di un punto.
 * Il foglio ha quattro caselle: tre fette, dalla più vicina alla più lontana, con distanza media e quanto coprono; e una con la luce della nube intera, dipinta nello stesso ordine di quella vera, così il volume non si perde.
 * Una voluta a metà fra due fette copre in tutto quanto una intera. Ogni fetta torna in scena in due veli, uno davanti e uno dietro la sua metà,
 * e ognuno si confronta con la distanza vera della scena: chi sta dentro la nube viene coperto a gradi, da quanto fumo ha davanti.
 */
const FETTE = 3, FOGLIO = { scala: 0.25, accendi: 4.5, spegni: 3.5 } // quanto è piccolo · sopra quanti strati a tutto schermo si accende, e sotto quanti si spegne
class Foglio {
  constructor(cortina) {
    this.c = cortina; this.acceso = false; this.permesso = true; this.scala = FOGLIO.scala; const g = (this.g = new THREE.InstancedBufferGeometry()), o = cortina.g, v = cortina.m.material; g.setIndex(o.index); for (const k in o.attributes) g.setAttribute(k, o.attributes[k])
    this.scena = new THREE.Scene(); this.uDa = { value: new THREE.Vector2(0, 1) }; this.uCella = { value: new THREE.Vector2(1, 1) }; this.uF = { value: null }; this.uUno = { value: 1 }; this.quadri = []; const UNO = THREE.OneFactor, MENO = THREE.OneMinusSrcAlphaFactor, piano = (this.piano = new THREE.PlaneGeometry(2, 2))
    for (let f = 0; f <= FETTE; f++) { // 0 la più vicina, l'ultima è la luce: due per due sullo stesso foglio
      const cella = { value: new THREE.Vector2(f & 1, f >> 1) }
      const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: UNO, blendDst: MENO, blendSrcAlpha: UNO, blendDstAlpha: MENO, uniforms: { uF: v.uniforms.uF, uSole: v.uniforms.uSole, uDa: this.uDa, uMisura: this.uCella, uFetta: { value: f === FETTE ? -1 : f }, uCella: cella },
        vertexShader: `attribute vec4 posto,tinta,come; uniform vec3 uSole; uniform vec2 uDa,uCella; uniform float uFetta; varying vec2 vU; varying float vA,vH,vE,vD,vG,vQ; varying vec3 vL,vK;
          void main(){ float c=cos(come.y),s=sin(come.y); vec4 p=viewMatrix*vec4(posto.xyz,1.); float d=-p.z, fi=smoothstep(.25,.90,posto.w/max(d,.1)), dove=clamp((log(max(d,.05))-uDa.x)/uDa.y,0.,${FETTE - 1}.), k=smoothstep(.25,1.5,d+posto.w*.15)*come.w; vQ=uFetta<0.?1.:max(0.,1.-abs(dove-uFetta));
            vE=come.z*.62*(1.-fi); vA=mix(tinta.a,.97,fi*min(1.,tinta.a*2.2))*k; vD=max(d,.1); vG=tinta.r;
            vec2 q=position.xy; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=position.xy*.5+.5; p.xy+=q*posto.w; vH=posto.y-come.x+(viewMatrix[1].x*q.x+viewMatrix[1].y*q.y)*posto.w; vL=normalize(mat3(viewMatrix)*uSole); vK=vec3(0.,c,s);
            if(vQ<.01) k=0.; gl_Position=k<=.003?vec4(2.,2.,2.,1.):projectionMatrix*p; if(k>.003) gl_Position.xy=gl_Position.xy*.5+(uCella-.5)*gl_Position.w; }`,
        fragmentShader: `varying vec2 vU; varying float vA,vH,vE,vD,vG,vQ; varying vec3 vL,vK; uniform sampler2D uF; uniform vec2 uMisura,uCella; void main(){ if(floor(gl_FragCoord.xy/uMisura)!=uCella) discard; vec4 t=texture2D(uF,vU); float a=clamp((t.a-vE)/(1.-vE),0.,1.)*vA*smoothstep(-.05,.55,vH); if(vQ<.99) a=1.-pow(1.-min(a,.995),vQ); if(a<.004) discard;
          vec2 g=(t.rg*2.-1.)*.62; g=vec2(g.x*vK.y-g.y*vK.z,g.x*vK.z+g.y*vK.y); float l=clamp(dot(vec3(g,sqrt(max(.05,1.-dot(g,g)))),vL)*.6+.5,0.,1.); gl_FragColor=vec4(l,vD,vG,1.)*a; }` })
      const x = new THREE.Mesh(g, m); x.frustumCulled = false; this.scena.add(x); if (f === FETTE) break; const uRett = { value: new THREE.Vector4(-1, -1, 1, 1) }
      for (const verso of [1, -1]) { // il velo dietro e quello davanti: ognuno copre la radice di quello che manca, insieme fanno la fetta intera
        const q = new THREE.Mesh(piano, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: UNO, blendDst: MENO, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: UNO, uniforms: { tF: this.uF, uCella: cella, uRett, uDa: this.uDa, uUno: this.uUno, uVerso: { value: verso } },
          vertexShader: `uniform float uLineare; ${GLSL_ARIA}
            uniform vec4 uRett; uniform vec2 uDa; uniform float uVerso,uUno; varying vec2 vU; varying vec3 vO,vS; varying float vP,vR; void main(){ vec2 p=mix(uRett.xy,uRett.zw,position.xy*.5+.5); vU=p*.5+.5; vR=exp(uVerso*uDa.y*.25*(1.-uUno)); vec3 t=vec3(.82,.8364,.8774); vO=ariaNeve(t*vec3(.64,.72,.86)); vS=ariaNeve(t*vec3(1.12,1.09,1.04)); vP=uLineare>.5?2.2:1.; gl_Position=vec4(p,0.,1.); }`,
          fragmentShader: `varying vec2 vU; varying vec3 vO,vS; varying float vP,vR; uniform sampler2D tF; uniform vec2 uCella; uniform float uUno; uniform mat4 projectionMatrix;
            void main(){ vec2 z=1./vec2(textureSize(tF,0)); vec4 t=texture2D(tF,clamp(vU*.5,z,.5-z)+uCella*.5); if(t.a<.006) discard; float d=t.g/t.a*vR, a=uUno>.5?min(t.a,1.):1.-sqrt(1.-min(t.a,1.)); vec4 l=texture2D(tF,clamp(vU*.5,z,.5-z)+.5); l/=max(l.a,.004); gl_FragDepth=clamp((projectionMatrix[2][2]*-d+projectionMatrix[3][2])/d*.5+.5,0.,1.);
              gl_FragColor=vec4(mix(vO,vS,l.r)*(1.+vP*(l.b/.82-1.))*a,a); }` }))
        q.frustumCulled = false; q.renderOrder = 6.01 + (FETTE - f) * 0.02 - verso * 0.005; q.visible = !(this.uUno.value && verso < 0); q.userData.fetta = f; cortina.m.add(q); this.quadri.push(q)
      }
    }
  }
  sceglie(strati) { const si = this.permesso && strati > (SOPRA.chi ? 0 : this.acceso ? FOGLIO.spegni : FOGLIO.accendi), veli = si && !SOPRA.chi; if (si && !this.acceso) this.steso = false; this.acceso = si; this.veli = veli; this.piano.setDrawRange(0, veli ? Infinity : 0); this.c.g.instanceCount = si ? 0 : this.c.quante ?? 0 }
  tela(w, h) { return new THREE.WebGLRenderTarget(w * 2, h * 2, { type: THREE.HalfFloatType, depthBuffer: false }) }
  /** Dipinge le fette e dice a ognuna quale rettangolo dello schermo le serve. */
  stende(r, c, vista) {
    if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) { this.permesso = false; return }
    const w = Math.max(16, Math.ceil(vista.z * this.scala)), h = Math.max(16, Math.ceil(vista.w * this.scala)); if (!this.rt) { this.rt = this.tela(w, h); this.uF.value = this.rt.texture } else if (this.rt.width !== w * 2 || this.rt.height !== h * 2) this.rt.setSize(w * 2, h * 2)
    const Q = this.c.occhi, n = this.c.quante ?? 0, e = c.projectionMatrix.elements; let m = 1e3, M = 0; for (let i = 0; i < n; i++) { const a = i * 5, d = Q[a + 2]; if (Q[a + 4] < 0.05 || d < 0.1) continue; m = Math.min(m, d); M = Math.max(M, d) }
    m = Math.max(0.8, m); M = Math.max(m * 1.8, M); const D = this.uDa.value, dopo = [Math.log(m), Math.log(M / m) / (FETTE - 1)], q = this.steso ? 0.12 : 1; this.steso = true; D.x += (dopo[0] - D.x) * q; D.y += (dopo[1] - D.y) * q // le fette seguono la nube senza scatti
    for (let j = 0; j < this.quadri.length; j += 2) { const f = this.quadri[j].userData.fetta, R = this.quadri[j].material.uniforms.uRett.value.set(1, 1, -1, -1)
      for (let i = 0; i < n; i++) { const a = i * 5, d = Q[a + 2], z = Q[a + 3]; if (d < 0.05 || Q[a + 4] < 0.003 || Math.abs(Math.min(FETTE - 1, Math.max(0, (Math.log(d) - D.x) / D.y)) - f) > 1.05) continue; const x = Q[a] / d * e[0], y = Q[a + 1] / d * e[5], kx = z / d * e[0] * 1.1, ky = z / d * e[5] * 1.1; R.x = Math.min(R.x, x - kx); R.y = Math.min(R.y, y - ky); R.z = Math.max(R.z, x + kx); R.w = Math.max(R.w, y + ky) }
      R.x = Math.max(-1, R.x); R.y = Math.max(-1, R.y); R.z = Math.min(1, R.z); R.w = Math.min(1, R.w); if (R.z < R.x || R.w < R.y) R.set(0, 0, 0, 0) }
    this.g.instanceCount = n; this.uCella.value.set(w, h); const prima = r.getRenderTarget(), faccia = r.getActiveCubeFace(), tinta = r.getClearColor(this.tinta ??= new THREE.Color()), alfa = r.getClearAlpha(), auto = r.autoClear, ombre = r.shadowMap.autoUpdate
    r.shadowMap.autoUpdate = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.render(this.scena, c); r.setRenderTarget(prima, faccia); r.setClearColor(tinta, alfa); r.autoClear = auto; r.shadowMap.autoUpdate = ombre; if (SOPRA.chi) mandaSopra(this.rt, D.y)
  }
}
