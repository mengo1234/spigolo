// Due vie nascoste che passano al coperto: il Tubo di Ghiaccio, una galleria azzurra con le pareti che si salgono,
// e Dietro la Cascata, una cengia fra la roccia e il torrente gelato. Il terreno è un piano di quote: il resto è costruito sopra.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { aspro, caso, masso, materialePietra } from './pietra.js'
import { VENTO } from './oggetti.js'
import { LUCE } from './luce.js'
import { Spiritelli } from './creature.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Un materiale solo per ghiaccio (0), neve (2), roccia al buio (4) e cascata (5): la luce è già nei vertici, sul telefono non pesa. */
let _ghiaccio = null
const materiale = (mondo) => (_ghiaccio ??= new THREE.ShaderMaterial({
  side: THREE.DoubleSide, uniforms: { uRoccia: mondo.paesaggio.U.uRoccia, uRumore: mondo.paesaggio.U.uRumore, uT: VENTO, uGiorno: LUCE.uGiorno },
  vertexShader: 'attribute vec3 color; attribute float cosa; varying vec3 vC,vM,vN; varying float vK; void main(){ vC=color; vK=cosa; vec4 w=modelMatrix*vec4(position,1.); vM=w.xyz; vN=normalize(normal); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: /* glsl */`
    varying vec3 vC,vM,vN; varying float vK; uniform sampler2D uRoccia,uRumore; uniform float uT; uniform vec4 uGiorno;
    vec4 tre(sampler2D t, vec3 p, vec3 n, float s){ vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; return texture2D(t,p.zy*s)*w.x+texture2D(t,p.xz*s)*w.y+texture2D(t,p.xy*s)*w.z; }
    void main(){
      vec3 n=normalize(vN), v=normalize(cameraPosition-vM); if(dot(n,v)<0.) n=-n;
      float orlo=pow(1.-max(dot(n,v),0.),3.); vec3 c;
      if(vK<.5){                                  // ghiaccio vivo: bolle e crepe chiare sospese dentro, la superficie lucida
        vec4 a=tre(uRumore,vM,n,.06), b=tre(uRoccia,vM-v*.5,n,.21), f=tre(uRoccia,vM-v*1.5,n,.12), g=tre(uRumore,vM,n,.55);
        vec3 nn=normalize(n+vec3(a.g-.5,a.b-.5,g.g-.5)*.55+vec3(g.b-.5)*.14);
        float crepe=smoothstep(.62,.78,b.r)*.55+smoothstep(.60,.82,f.r)*.35, lucido=pow(max(0.,dot(reflect(-v,nn),normalize(vec3(.15,.95,.2)))),26.);
        c=vC*(.42+.75*a.r+.5*b.g)*mix(vec3(.55,.85,1.),vec3(1.),a.b)+vC*crepe*vec3(.8,1.,1.05)+vC*lucido*2.6+orlo*vC*vec3(.6,.9,1.1);
      } else if(vK<3.4){                           // neve sul fondo
        vec4 b=texture2D(uRumore,vM.xz/3.1), d=texture2D(uRumore,vM.xz/17.);
        c=vC*(.80+.24*b.r+.14*d.g); if(vK-2.02>.5*(b.g+d.b)+.02) discard;
      } else if(vK<4.5){                           // roccia bagnata, con le vene di gelo
        vec4 a=tre(uRoccia,vM,n,.16), b=tre(uRumore,vM,n,.11), f=tre(uRoccia,vM,n,.62);
        vec3 nn=normalize(n+vec3(a.g-.5,a.b-.5,f.g-.5)*1.2); float gelo=smoothstep(.56,.74,b.g*.7+a.r*.42);
        vec3 pietra=mix(vec3(.15,.145,.15),vec3(.36,.33,.30),a.r*.7+f.r*.3);
        c=vC*mix(pietra,vec3(.62,.82,.92),gelo*.75)+vC*pow(max(0.,dot(reflect(-v,nn),normalize(vec3(-.3,.5,.4)))),14.)*(.3+gelo);
      } else {                                    // la cascata: colonne verdeazzurre, bianche dove il ghiaccio è sottile
        vec2 p=vec2(vM.x*.8+vM.z*.8,vM.y*.09); vec4 a=texture2D(uRumore,p*vec2(.45,.6)), b=texture2D(uRoccia,p*vec2(1.1,.8)), d=tre(uRumore,vM,n,.5);
        vec3 nn=normalize(n+vec3(a.g-.5,(d.g-.5)*.5,a.b-.5)*.9); float bianco=smoothstep(.42,.72,a.r*.55+b.r*.35+d.r*.2);
        c=vC*mix(vec3(.24,.55,.66),vec3(.86,.96,1.),bianco)+vC*pow(max(0.,dot(reflect(-v,nn),normalize(vec3(-.4,.75,.35)))),18.)*1.1+orlo*vC*vec3(.35,.5,.55);
      }
      c*=mix(1.,.30,uGiorno.w);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }))

const griglia = (nu, nv, P, verso = 1) => { const pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...P(i / nu, j / nv)); const W = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (verso > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g }
/** Colora i vertici: luce(x, y, z, u, v) → [r, g, b]; u e v sono quelli della griglia. */
const vesti = (g, cosa, luce, nu = 0, nv = 0) => { const p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), K = new Float32Array(n).fill(typeof cosa === 'number' ? cosa : 0); for (let i = 0; i < n; i++) { const u = nu ? Math.floor(i / (nv + 1)) / nu : 0, v = nu ? (i % (nv + 1)) / nv : 0; C.set(luce(p.getX(i), p.getY(i), p.getZ(i), u, v), i * 3); if (typeof cosa !== 'number') K[i] = cosa(u, v) } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('cosa', new THREE.BufferAttribute(K, 1)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g }
const ghiacciolo = (P, h, r = 0.07 + h * 0.05) => new THREE.ConeGeometry(r, h, 6, 2, true).rotateX(Math.PI).translate(P[0], P[1] - h / 2 + 0.2, P[2])

/** Un fascio di luce che scende da un punto del soffitto. */
function fascio(G, x, y, z, alto, largo, colore) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(largo * 0.4, largo, alto, 20, 1, true).translate(x, y + alto / 2, z), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: VENTO, uC: { value: new THREE.Color(colore) }, uGiorno: LUCE.uGiorno },
    vertexShader: 'varying vec3 vN,vV; varying vec2 vU; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; vU=uv; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vN,vV; varying vec2 vU; uniform float uT; uniform vec3 uC; uniform vec4 uGiorno; void main(){ float k=pow(max(1e-3,abs(dot(normalize(vN),normalize(vV)))),2.4), r=.75+.25*sin(vU.x*44.+uT*.4)*sin(vU.x*17.-uT*.23); gl_FragColor=vec4(uC*k*r*(.03+.24*vU.y*vU.y)*(1.-smoothstep(.86,1.,vU.y))*(1.-.7*uGiorno.w),1.); }' }))
  m.renderOrder = 3; G.add(m)
}
/** Le pareti ti fanno scivolare lungo, non ti buttano giù. Uguale per tutte e due. */
function pareti(V, DA, A, TETTO, gioco) {
  return {
    dentro: [DA, A], ...gioco,
    passo(dt, d, S, qui) {
      const out = []; if (!qui) return out
      gioco.gira?.(dt, d, S, qui, out)
      const era = S.dentro; S.dentro = qui.s > DA && qui.s < A && qui.a < 7; if (S.dentro && !era) out.push({ tipo: 'buio' }); if (era && !S.dentro) out.push({ tipo: 'luce' })
      S.graffio = Math.max(0, (S.graffio ?? 0) - dt)
      if (S.dentro && qui.a > TETTO) {
        const p = V.posto(qui.s, Math.sign(qui.l) * TETTO), T = Math.atan2(p.tx, -p.tz), g = Math.atan2(Math.sin(T - d.rotta), Math.cos(T - d.rotta))
        d.x = p.x; d.z = p.z; d.s = -d.z; d.rotta += g * Math.min(1, dt * 7); d.v = Math.max(3, d.v * (1 - 0.7 * dt))
        if (!S.graffio && d.v > 5) { S.graffio = 0.45; out.push({ tipo: 'graffio', lato: Math.sign(qui.l) }) }
      }
      return out
    },
  }
}
const muri = (V, DA, A) => { for (let s = DA + 2; s <= A - 1; s += 4.5) for (const l of [-1, 1]) { const p = V.posto(s, l * 10.2); V.ostacoli.push([p.x, p.z, 4.2]) } } // chi arriva di fianco trova un muro

export function creaTunnel({ V, G, altezza, mondo }) {
  const [DA, A] = V.P.coperta, LARGA = 5.7, ALTA = 6.3, nS = Math.round((A - DA) / 1.6), nT = 26, pezzi = [], M = materiale(mondo)
  const suolo = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z] }
  const FIN = []; for (let s = DA + 16, k = 0; s < A - 8; s += 24, k++) FIN.push([s, k % 2 ? 1.1 : -0.9]) // dove il soffitto è sottile
  const parete = (s, t) => {
    const a = Math.PI * t, x = Math.cos(a), y = Math.max(0, Math.sin(a)) ** 0.7, k = 1 + 0.09 * Math.sin(s / 7.3), l = x * LARGA * k, p = V.posto(s, l), bocca = Math.min(1, Math.min(s - DA, A - s) / 5)
    const n = 0.85 * (aspro(p.x * 0.16, y * 0.9 + s * 0.05, p.z * 0.16) - 0.6) + 0.18 * Math.sin(s * 1.15 + y * 2.4) * y // l'acqua lo ha scavato a conche
    const q = V.posto(s, l - x * n * bocca * 0.7), b = suolo(s, l * 0.86)[1], c = suolo(s, 0)[1]; return [q.x, b * (1 - y) + c * y - 0.5 * (1 - y) + y * ALTA * k - n * y * bocca, q.z]
  }
  const TINTE = [[0.10, 0.62, 0.74], [0.05, 0.34, 0.86], [0.24, 0.26, 0.86], [0.06, 0.50, 0.80], [0.10, 0.70, 0.66]]
  const luce = (s, alto, l) => { // il giorno che filtra dal ghiaccio: più in alto, più ai lucernari, tanto alle bocche
    const u = Math.min(0.999, Math.max(0, (s - DA) / (A - DA))) * (TINTE.length - 1), i = Math.floor(u), f = u - i, C = TINTE[i].map((v, k) => v + (TINTE[i + 1][k] - v) * f)
    let q = 0; for (const [a, b] of FIN) q += Math.exp(-(((s - a) / 4.2) ** 2) - ((l - b) / 4.5) ** 2) * (0.35 + 0.65 * alto)
    const b = Math.exp(-Math.max(0, s - DA) / 7) + Math.exp(-Math.max(0, A - s) / 9); return C.map((v, k) => v * (0.16 + 0.42 * alto * alto) + [0.62, 0.95, 1.05][k] * (q * 0.85 + b * 0.75))
  }
  const volta = griglia(nS, nT, (u, t) => parete(DA + (A - DA) * u, t)); pezzi.push(vesti(volta, 0, (x, y, z, u, v) => luce(DA + (A - DA) * u, Math.sin(Math.PI * v), Math.cos(Math.PI * v) * LARGA), nS, nT))
  const s0 = DA - 5, s1 = A + 5, nN = Math.round((s1 - s0) / 1.3)
  pezzi.push(vesti(griglia(nN, 12, (u, t) => { const q = suolo(s0 + (s1 - s0) * u, (t - 0.5) * 2 * (LARGA + 0.2)); q[1] += 0.03; return q }), (u) => { const s = s0 + (s1 - s0) * u; return 2.02 + Math.min(0.95, Math.max(0, DA + 3 - s, s - A + 3) / 8) }, (x, y, z, u, v) => luce(s0 + (s1 - s0) * u, 0.75, (v - 0.5) * 11).map((c, k) => Math.min(1.15, c * 1.15 + [0.03, 0.05, 0.07][k])), nN, 12))
  for (let k = 0; k < 70; k++) { const bocca = k < 34, s = bocca ? (k % 2 ? DA + 0.3 + caso(k, 1) * 1.4 : A - 0.3 - caso(k, 1) * 1.4) : DA + 6 + (A - DA - 12) * caso(k, 2), t = 0.22 + 0.56 * caso(k, 3), P = parete(s, t), h = (bocca ? 0.8 : 0.35) + 1.3 * caso(k, 4) ** 2; pezzi.push(vesti(ghiacciolo(P, h), 0, () => luce(s, 1, Math.cos(Math.PI * t) * LARGA).map((v) => v * 1.5))) }

  // fuori: una lingua di ghiaccio sotto la neve, con le fessure azzurre sui fianchi e il colletto attorno alle bocche
  const pelle = (s, t) => {
    const a = Math.PI * t, x = Math.cos(a), y = Math.max(0, Math.sin(a)) ** 0.62, f = Math.min(1, Math.min(s - DA, A - s) / 10), l = x * (8.6 + 3.4 * f + 1.2 * Math.sin(s / 13)), p = V.posto(s, l), n = aspro(p.x * 0.12, y * 0.8, p.z * 0.12) * 2.2 + aspro(p.x * 0.5, y * 2.2, p.z * 0.5) * 0.5 - 1.3
    const q = V.posto(s, l + x * n * 0.8), b = Math.min(suolo(s, 0)[1] + 1.2, altezza(q.x, q.z)); return [q.x, b - 1.2 * (1 - y) + y * (ALTA + 2.2 + 1.1 * f * (0.7 + 0.5 * Math.sin(s / 15))) + n * y * 0.6, q.z]
  }
  const fuori = griglia(Math.round((A - DA) / 1.8), 34, (u, t) => pelle(DA + (A - DA) * u, t), -1), N = fuori.attributes.normal, F = fuori.attributes.position, col = new Float32Array(F.count * 3), neve = new THREE.Color('#eef4fc'), blu = new THREE.Color('#5fb4d8'), fondo = new THREE.Color('#1c6f9e'), c = new THREE.Color()
  for (let i = 0; i < F.count; i++) { const su = Math.abs(N.getY(i)), r = aspro(F.getX(i) * 0.4, F.getY(i) * 0.5, F.getZ(i) * 0.4); c.copy(fondo).lerp(blu, smooth(0.25, 0.7, r)).lerp(neve, smooth(0.44, 0.66, su + 0.25 * (r - 0.5))); col.set([c.r, c.g, c.b], i * 3) } fuori.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const R = new THREE.Mesh(fuori, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })); R.castShadow = R.receiveShadow = true; R.matrixAutoUpdate = false; G.add(R)
  const collo = (s, verso) => griglia(7, 34, (u, t) => { const a = parete(s, t), b = pelle(s, t), P = V.posto(s), gonfia = Math.sin(Math.PI * Math.min(1, u * 1.05)) * (0.9 + 1.1 * aspro(a[0] * 0.35 + u * 2, a[1] * 0.35, a[2] * 0.35)) * verso; return [a[0] + (b[0] - a[0]) * u + P.tx * gonfia, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + P.tz * gonfia] }, verso)
  for (const [s, v] of [[DA, -1], [A, 1]]) pezzi.push(vesti(collo(s, v), 0, (x, y, z, u, t) => { const k = 0.55 + 0.45 * Math.sin(Math.PI * t), b = u * u; return [0.10 + 0.72 * b, 0.52 + 0.36 * b, 0.78 + 0.18 * b].map((q) => q * k * 1.05) }, 7, 34))
  const dentro = new THREE.Mesh(mergeGeometries(pezzi), M); dentro.matrixAutoUpdate = false; G.add(dentro)
  for (const [s, l] of FIN) { const [x, y, z] = suolo(s, l); fascio(G, x, y, z, ALTA + 0.3, 1.7, '#a8ecff') }
  muri(V, DA, A)
  for (let s = 44; s < V.lunga - 24; s += 5.5) if (Math.floor(s / 5.5) % 9 < 6) V.monete.push([s, s > DA && s < A ? 0 : 2 * Math.sin(s / 15), 0.9])
  // il gioco: le gemme incastrate in alto, ora di qua ora di là. Si prendono solo salendo sulla parete
  const gemme = []; for (let s = DA + 13, k = 0; s < A - 6; s += k % 3 === 2 ? 25 : 5, k++) { const l = (Math.floor(k / 3) % 2 ? -1 : 1) * 3.75, [x, y, z] = suolo(s, l); gemme.push({ s, l, x, y: y + 0.75, z, presa: 0 }) }
  const I = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.36).scale(0.72, 1.35, 0.72), new THREE.MeshStandardMaterial({ color: 0xffd9f4, emissive: 0xd03aa8, emissiveIntensity: 0.75, roughness: 0.12, metalness: 0.1, flatShading: true }), gemme.length), o = new THREE.Object3D(); I.frustumCulled = false; G.add(I)
  V.linea = (s) => gemme.find((q) => q.s > s - 7 && q.s < s + 22)?.l ?? 0
  return pareti(V, DA, A, 4.4, {
    inizio(S) { S.n = 0; for (const q of gemme) q.presa = 0 },
    gira(dt, d, S, qui, out) { for (const q of gemme) if (!q.presa && Math.abs(q.s - qui.s) < 1.7 && Math.abs(q.l - qui.l) < 1.25) { q.presa = 0.001; S.n++; out.push({ tipo: 'gemma', f: 523 * 2 ** ([0, 2, 4, 7, 9][S.n % 5] / 12 + Math.floor(S.n / 5) * 0.5) }) } },
    anima(t, dt) { gemme.forEach((q, i) => { if (q.presa) q.presa = Math.min(1, q.presa + dt * 4); o.position.set(q.x, q.y + 0.1 * Math.sin(t * 2 + i) + q.presa * 0.9, q.z); o.rotation.set(0, t * 1.6 + i, 0.2); o.scale.setScalar(1 - q.presa); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.instanceMatrix.needsUpdate = true },
    gioco: (S) => [S.n, gemme.length], scritta: (S) => (S.s > DA - 20 ? `gemme ${S.n}/${gemme.length}` : null),
  })
}

export function creaCascata({ V, G, altezza, mondo, polvere }) {
  const [DA, A] = V.P.coperta, L0 = 5.8, nS = Math.round((A - DA) / 1.1), nT = 22, pezzi = [], M = materiale(mondo)
  const suolo = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z] }
  { const a = suolo((DA + A) / 2, 12)[1], b = suolo((DA + A) / 2, -12)[1]; V.monte = a > b ? 1 : -1 } const monte = V.monte // da che parte sale il pendio
  const capo = (s) => Math.min(1, Math.min(s - DA, A - s) / 6)
  // la nicchia: dalla parete a monte, sopra la testa, fino al labbro da cui scendeva l'acqua
  const parete = (s, t) => {
    const a = 2.62 * t, x = Math.cos(a), y = Math.max(0, Math.sin(a)) ** 0.5, l = monte * x * L0, p = V.posto(s, l), n = 1.3 * (aspro(p.x * 0.3, y * 1.8, p.z * 0.3) - 0.62) + 0.45 * (aspro(p.x, y * 4, p.z) - 0.5), q = V.posto(s, l + monte * x * n * 0.6)
    return [q.x, suolo(s, l * 0.9)[1] * (1 - y) + suolo(s, 0)[1] * y - 0.5 * (1 - y) + y * 7 + n * y * 0.7, q.z]
  }
  // la roccia di fuori: dal pendio a monte, sopra il passaggio, fin sul labbro
  const pelle = (s, t) => {
    const f = capo(s), n = aspro(s * 0.17, t * 3, 4) * 2.4 + aspro(s * 0.6, t * 8, 9) * 0.8 - 1.5, l = monte * (17 - 22.4 * t), c = suolo(s, 0)[1], q = V.posto(s + (f < 1 ? (1 - f) * 3 * (s < (DA + A) / 2 ? 1 : -1) * Math.sin(Math.PI * t) : 0), l)
    const y = t < 0.72 ? altezza(q.x, q.z) - 0.8 + smooth(0, 0.5, t) * Math.max(0, c + 9.4 + 0.8 * f - altezza(q.x, q.z)) : c + 9.4 + 0.8 * f - 2 * smooth(0.72, 1, t); return [q.x, y + n * 0.8 * Math.sin(Math.PI * Math.min(1, t * 1.05)), q.z]
  }
  const chiaro = (s, t) => { // la luce passa dal ghiaccio, di lato: verdeazzurra, e bianca alle due bocche
    const v = 0.12 + 0.62 * smooth(0, 1, t) + 0.16 * Math.sin(s * 0.7) * t, b = Math.exp(-Math.max(0, s - DA) / 5) + Math.exp(-Math.max(0, A - s) / 5); return [0.45 * v + 0.75 * b, 0.95 * v + 0.82 * b, 1.05 * v + 0.9 * b].map((q) => q * 1.25)
  }
  pezzi.push(vesti(griglia(nS, nT, (u, t) => parete(DA + (A - DA) * u, t)), 4, (x, y, z, u, t) => chiaro(DA + (A - DA) * u, t * 0.8 + 0.1), nS, nT))
  const s0 = DA - 4, s1 = A + 4, nN = 44; pezzi.push(vesti(griglia(nN, 10, (u, t) => { const q = suolo(s0 + (s1 - s0) * u, (t - 0.5) * 2 * (L0 + 0.4)); q[1] += 0.03; return q }), (u) => { const s = s0 + (s1 - s0) * u; return 2.02 + Math.min(0.95, Math.max(0, DA + 3 - s, s - A + 3) / 7) }, (x, y, z, u, v) => chiaro(s0 + (s1 - s0) * u, 0.55 - monte * (v - 0.5) * 0.5).map((q, k) => Math.min(1.1, q * [1.35, 1, 1][k])), nN, 10))
  // la cascata: dal ciglio della roccia giù fino al pendio, a colonne; ai due capi si dirada
  const nC = 190, nH = 20, velo = (u, t) => {
    const s = DA + 1.5 + (A - DA - 3) * u, c = suolo(s, 0)[1], col = Math.abs(Math.sin(s * 1.55 + 0.7 * Math.sin(s * 0.43))) ** 0.7, fine = 0.5 * Math.sin(s * 4.3 + 1.3 * Math.sin(s * 1.9)), piede = suolo(s, -monte * 7.4)[1] - 0.4
    const giu = smooth(0.18, 1, t), l = -monte * (3.2 + 3 * smooth(0, 0.3, t) + (0.35 + 1.1 * giu) * col * 0.9 + 0.22 * fine + 0.5 * giu), alto = c + 9.9 - 1.1 * smooth(0, 0.26, t), q = V.posto(s, l); return [q.x, t < 0.26 ? alto : alto + (piede - alto) * ((t - 0.26) / 0.74), q.z]
  }
  pezzi.push(vesti(griglia(nC, nH, velo), 5, (x, y, z, u, t) => { const k = 0.72 + 0.32 * Math.sin(u * 60) ** 2 * (1 - t) - 0.18 * t; return [k, k * 1.02, k * 1.04] }, nC, nH))
  for (let k = 0; k < 64; k++) { // ghiaccioli: sotto il labbro e alle bocche
    const bocca = k < 26, s = bocca ? (k % 2 ? DA + 0.3 + caso(k, 1) : A - 0.3 - caso(k, 1)) : DA + 3 + (A - DA - 6) * caso(k, 2), t = bocca ? 0.3 + 0.66 * caso(k, 3) : 0.72 + 0.24 * caso(k, 3), P = parete(s, t), h = 0.5 + 1.5 * caso(k, 4) ** 2; pezzi.push(vesti(ghiacciolo(P, h), 5, () => [0.8, 0.95, 1]))
  }
  const dentro = new THREE.Mesh(mergeGeometries(pezzi), M); dentro.matrixAutoUpdate = false; G.add(dentro)
  const pietra = materialePietra(mondo, { lato: THREE.DoubleSide }), fuori = griglia(Math.round((A - DA) / 1.3), 30, (u, t) => pelle(DA + (A - DA) * u, t), 1)
  const facciata = (s, verso) => griglia(7, 30, (u, t) => { const a = parete(s, t), b = pelle(s, t < 0.12 ? 0.3 * (t / 0.12) : 0.3 + 0.7 * ((t - 0.12) / 0.88)), P = V.posto(s), g = Math.sin(Math.PI * u) * (0.8 + 1.4 * aspro(a[0] * 0.5 + u * 2, a[1] * 0.5, a[2] * 0.5)) * verso; return [a[0] + (b[0] - a[0]) * u + P.tx * g, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + P.tz * g] }, verso)
  const R = new THREE.Mesh(mergeGeometries([fuori, facciata(DA, -1), facciata(A, 1)]), pietra); R.castShadow = R.receiveShadow = true; R.matrixAutoUpdate = false; G.add(R)
  const lista = []; for (let k = 0; k < 20; k++) { const giu = k % 5 < 3, s = giu ? DA + (A - DA) * caso(k, 1) : k % 2 ? DA - 2 - 7 * caso(k, 1) : A + 2 + 6 * caso(k, 1), l = giu ? -monte * (9 + 5 * caso(k, 2)) : monte * (6.6 + 5 * caso(k, 2)), r = 0.6 + 1.5 * caso(k, 3) ** 2; lista.push([s, l, r]); const p = V.posto(s, l); if (r > 0.9) V.ostacoli.push([p.x, p.z, r]) }
  const I = new THREE.InstancedMesh(masso(17, 5), pietra, lista.length), o = new THREE.Object3D(); I.castShadow = I.receiveShadow = true; lista.forEach(([s, l, r], i) => { const q = suolo(s, l); o.position.set(q[0], q[1] + r * 0.3, q[2]); o.rotation.set(0, i * 1.9, 0.15 * Math.sin(i)); o.scale.setScalar(r); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.computeBoundingSphere(); G.add(I)
  muri(V, DA, A)
  for (let s = 40; s < V.lunga - 24; s += 6) if (Math.floor(s / 6) % 9 < 6) V.monete.push([s, s > DA && s < A ? 1.8 * Math.sin(s / 7) : 2 * Math.sin(s / 15), 0.9])
  // il gioco: i ghiaccioli si staccano sopra di te. Prima lo scricchiolio e l'ombra per terra, poi cadono: chi va dritto li prende
  const giu = []; for (let s = DA + 10; s < A - 5; s += 9) giu.push({ s, l: 0, t: -1, x: 0, y: 0, z: 0, fatto: 0 })
  const Gh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, 2.5, 7, 3).rotateX(Math.PI).translate(0, 1.25, 0), new THREE.MeshStandardMaterial({ color: 0xbfeaf6, emissive: 0x2f7f96, emissiveIntensity: 0.45, roughness: 0.15, flatShading: true }), giu.length)
  const Om = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06202c, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), giu.length), h = new THREE.Object3D(), su = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(); Gh.frustumCulled = Om.frustumCulled = false; Om.renderOrder = 2; G.add(Gh, Om)
  const spiriti = new Spiritelli(G, V, altezza, [46, 66, 84, 102, 141, 160, 178, 197, 214, 250, 272, 292].filter((s) => s < V.lunga - 30).map((s, i) => [s, 2 * Math.sin(i * 2.2)]))
  const AVVISO = 0.85, CADUTA = 0.75, ALTO = 5.6
  return pareti(V, DA, A, 4.2, {
    inizio(S) { spiriti.inizio(); S.schivati = S.presi = 0; for (const q of giu) { q.t = -1; q.fatto = 0 } },
    fila: () => spiriti.fila.length,
    gira(dt, d, S, qui, out) {
      spiriti.passo(dt, d, qui, out)
      for (const q of giu) {
        if (q.t < 0) { if (qui.s > q.s - Math.max(5, d.v) * (AVVISO + CADUTA) - 0.6 && qui.s < q.s) { q.t = 0; q.l = Math.max(-3.1, Math.min(3.1, qui.l + 0.5 * Math.sin(q.s))); [q.x, q.y, q.z] = suolo(q.s, q.l); const [a, b, c] = [suolo(q.s + 0.6, q.l), suolo(q.s - 0.6, q.l), suolo(q.s, q.l + 0.6)]; nn.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(su.set(c[0] - q.x, c[1] - q.y, c[2] - q.z)).normalize(); if (nn.y < 0) nn.negate(); q.n = nn.clone(); su.set(0, 1, 0); out.push({ tipo: 'crepa' }) } continue }
        if (q.fatto || q.t < AVVISO + CADUTA) continue
        q.fatto = 1; const preso = Math.abs(qui.s - q.s) < 2.2 && Math.abs(qui.l - q.l) < 1.25 && !d.caduta; S[preso ? 'presi' : 'schivati']++; if (preso) { d.v *= 0.55; spiriti.perdi(out) }
        for (let k = 0; k < 26; k++) polvere?.lancia(q.x + (Math.random() - 0.5), q.y + 0.3, q.z + (Math.random() - 0.5), (Math.random() - 0.5) * 5, 1 + 3 * Math.random(), (Math.random() - 0.5) * 5, 0.4); out.push({ tipo: 'schianto', preso })
      }
    },
    anima(t, dt, d) {
      spiriti.anima(t, dt, d)
      giu.forEach((q, i) => {
        if (q.t >= 0) q.t += dt; const c = Math.max(0, q.t - AVVISO), y = ALTO * (1 - Math.min(1, c / CADUTA) ** 2), vivo = q.t >= 0 && !q.fatto, trema = vivo && !c ? 0.05 : 0
        h.quaternion.identity(); h.position.set(q.x + trema * Math.sin(t * 60), q.y + y, q.z + trema * Math.cos(t * 53)); h.scale.setScalar(vivo ? 1 : 0); h.updateMatrix(); Gh.setMatrixAt(i, h.matrix)
        h.position.set(q.x, q.y + 0.05, q.z); if (q.n) h.quaternion.setFromUnitVectors(su, q.n); h.scale.setScalar(vivo ? 0.35 + 0.75 * Math.min(1, q.t / (AVVISO + CADUTA)) : 0); h.updateMatrix(); Om.setMatrixAt(i, h.matrix)
      }); Gh.instanceMatrix.needsUpdate = Om.instanceMatrix.needsUpdate = true
    },
    gioco: (S) => [S.schivati, giu.length], scritta: (S) => (S.s > DA - 20 ? `schivati ${S.schivati}/${giu.length}` : null),
  })
}
