// La Grotta dei Cristalli: fuori un dosso di roccia innevata, dentro una galleria di ghiaccio illuminata dai cristalli.
// Il terreno è un piano di quote: la galleria è costruita sopra il solco della via, e le pareti le tiene questo file.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { aspro, caso, masso, materialePietra } from './pietra.js'
import { VENTO } from './oggetti.js'

const DA = 184, A = 284, LARGA = 5.5, ALTA = 6.4, TETTO = 4.15
const LUCI = ['#36e0ff', '#ff4fc3', '#8a6bff', '#ffb347', '#4dffb0']

/** Il ghiaccio, i cristalli accesi e la neve del fondo: la luce è già calcolata punto per punto, non pesa sul telefono. */
function materialeGhiaccio(mondo) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uRoccia: mondo.paesaggio.U.uRoccia, uRumore: mondo.paesaggio.U.uRumore, uT: VENTO },
    vertexShader: 'attribute vec3 color; attribute float cosa; varying vec3 vC,vM,vN; varying float vK; void main(){ vC=color; vK=cosa; vec4 w=modelMatrix*vec4(position,1.); vM=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */`
      varying vec3 vC,vM,vN; varying float vK; uniform sampler2D uRoccia,uRumore; uniform float uT;
      vec4 tre(sampler2D t, vec3 p, vec3 n, float s){ vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; return texture2D(t,p.zy*s)*w.x+texture2D(t,p.xz*s)*w.y+texture2D(t,p.xy*s)*w.z; }
      void main(){
        vec3 n=normalize(vN), v=normalize(cameraPosition-vM); if(dot(n,v)<0.) n=-n;
        float orlo=pow(1.-max(dot(n,v),0.),3.); vec3 c;
        if(vK<.5){                                   // ghiaccio: venature chiare nel profondo blu
          vec4 a=tre(uRoccia,vM,n,.17), b=tre(uRumore,vM,n,.09), f=tre(uRoccia,vM+v*.9,n,.31);
          float vena=smoothstep(.60,.80,a.r)*.8+smoothstep(.62,.8,f.r)*.4;
          vec3 fondo=mix(vec3(.010,.060,.115),vec3(.05,.24,.34),b.r);
          vec3 nn=normalize(n+vec3(a.g-.5,a.b-.5,f.g-.5)*1.1);
          float luccica=pow(max(0.,dot(reflect(-v,nn),normalize(vec3(.2,.9,.35)))),22.);
          c=fondo*(.35+vC*2.1)+vC*(vena*.62+.20)+vC*luccica*1.5+orlo*(vec3(.05,.16,.22)+vC*.5);
        } else if(vK<1.5){                           // cristallo: acceso da dentro
          float su=.86+.14*sin(uT*1.7+vM.x*.8+vM.z*.6);
          c=vC*(.55+1.15*orlo)*su+vec3(1.)*pow(orlo,2.)*.55+vC*pow(max(0.,dot(n,normalize(vec3(.3,.8,.2)))),6.)*.9;
        } else {                                     // la neve sul fondo
          vec4 b=texture2D(uRumore,vM.xz/3.1), d=texture2D(uRumore,vM.xz/17.);
          c=vC*(.82+.22*b.r+.12*d.g)+vC*step(.985,texture2D(uRumore,vM.xz*1.9).a)*.8;
          if(fract(vK)>.5*(b.g+d.b)+.02) discard; // alle bocche si sfrangia nella neve di fuori
        }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })
}
const vesti = (g, cosa) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); g.setAttribute('cosa', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(cosa), 1)); return g }

/** Un cristallo a sei facce con la punta, alto h. */
function prisma(h, r) { const a = new THREE.CylinderGeometry(r * 0.92, r, h * 0.72, 6, 1, true).translate(0, h * 0.36, 0), b = new THREE.ConeGeometry(r * 0.92, h * 0.28, 6, 1, true).translate(0, h * 0.86, 0); const g = mergeGeometries([a.toNonIndexed(), b.toNonIndexed()]); g.computeVertexNormals(); return g }

export function creaGrotta({ V, G, altezza, mondo }) {
  const nS = Math.round((A - DA) / 1.7), nT = 26, col = new THREE.Color(), pezzi = [], punti = []
  const suolo = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z] }
  const parete = (s, t) => { // la volta: più stretta in due strozzature, più larga nella sala in mezzo
    const sala = Math.exp(-(((s - (DA + A) / 2) / 17) ** 2)), a = Math.PI * t, k = (0.94 + 0.34 * sala), x = Math.cos(a), y = Math.max(0, Math.sin(a)) ** 0.78
    const l = x * LARGA * (1 + 0.16 * sala), base = suolo(s, l * 0.9), p = V.posto(s, l), n = 1.5 * (aspro(p.x * 0.33, y * 1.9, p.z * 0.33) - 0.62) + 0.5 * (aspro(p.x * 1.1, y * 5, p.z * 1.1) - 0.5)
    const bocca = Math.min(1, Math.min(s - DA, A - s) / 5), q = V.posto(s, l + x * n * bocca * 0.8)
    return [q.x, base[1] - 0.5 + y * (ALTA + 0.5) * k + n * y * bocca, q.z]
  }
  // i cristalli: grappoli ai piedi delle pareti, qualcuno dal soffitto
  for (let s = DA + 9, k = 0; s < A - 6; s += 7.2, k++) {
    const lato = k % 2 ? 1 : -1, alto = k % 4 === 3, c = LUCI[k % LUCI.length], P = alto ? parete(s, 0.5 + 0.13 * lato) : suolo(s, lato * (LARGA - 0.35)), T = V.posto(s)
    const n = 7, grande = 1 + 0.55 * caso(k, 2)
    for (let i = 0; i < n; i++) {
      const h = (i ? 0.55 + 1.25 * caso(k, i) : 2.2) * grande * (alto ? 0.8 : 1), g = prisma(h, 0.1 + 0.075 * h), dir = new THREE.Vector3(-lato * T.tz * (0.25 + 0.5 * caso(i, k)) + (caso(i, k + 2) - 0.5) * 1.1, alto ? -1 : 1, lato * T.tx * (0.25 + 0.5 * caso(i, k)) + (caso(i, k + 5) - 0.5) * 1.1).normalize()
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(P[0] + (caso(i, k) - 0.5) * 1.1 + T.tx * (i - 3) * 0.17, P[1] + (alto ? 0.4 : -0.15), P[2] + (caso(k, i + 3) - 0.5) * 1.1 + T.tz * (i - 3) * 0.17), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), new THREE.Vector3(1, 1, 1)))
      const q = vesti(g, 1), p = q.attributes.position, out = new Float32Array(p.count * 3)
      for (let j = 0; j < p.count; j++) { const v = Math.min(1, Math.hypot(p.getX(j) - P[0], p.getY(j) - P[1], p.getZ(j) - P[2]) / h); col.set(c).multiplyScalar(0.45 + 0.75 * v); out.set([col.r, col.g, col.b], j * 3) }
      q.setAttribute('color', new THREE.BufferAttribute(out, 3)); pezzi.push(q)
    }
    punti.push([P[0] - lato * T.tz * 0.9, P[1] + (alto ? -1.4 : 1.3), P[2] + lato * T.tx * 0.9, new THREE.Color(c), 1.5 * grande])
  }
  const buco = V.posto((DA + A) / 2 + 3), bocche = [DA, A].map((s) => suolo(s, 0))
  const luce = (x, y, z, nx, ny, nz) => { // la luce che arriva in un punto: le due bocche, l'occhio nel soffitto, i cristalli
    let r = 0.035, g = 0.06, b = 0.085
    for (const [i, B] of bocche.entries()) { const d = Math.hypot(x - B[0], y - B[1] - 3, z - B[2]), k = 0.95 * Math.exp(-d / 7.5) * (i ? 1 : 0.85); r += k * 0.82; g += k * 0.92; b += k }
    { const d = Math.hypot(x - buco.x, z - buco.z), k = 0.8 * Math.exp(-((d / 3.2) ** 2)) * (0.35 + 0.65 * Math.max(0, ny)) + 0.12 * Math.exp(-d / 6); r += k; g += k; b += k }
    for (const [a, c, e, C, f] of punti) { const dx = a - x, dy = c - y, dz = e - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 260) continue; const d = Math.sqrt(d2) || 1, k = f * (0.3 + 0.7 * Math.max(0, (dx * nx + dy * ny + dz * nz) / d)) / (1 + d2 * 0.3); r += C.r * k; g += C.g * k; b += C.b * k }
    return [r, g, b]
  }
  const griglia = (nu, nv, P, verso = 1) => { const pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...P(i / nu, j / nv)); const W = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (verso > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g }
  const illumina = (g, cosa, segno = 1, k = 1) => { const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) out.set(luce(p.getX(i), p.getY(i), p.getZ(i), n.getX(i) * segno, n.getY(i) * segno, n.getZ(i) * segno).map((v) => v * k), i * 3); g.setAttribute('color', new THREE.BufferAttribute(out, 3)); pezzi.push(vesti(g, cosa)) }

  const volta = griglia(nS, nT, (u, t) => parete(DA + (A - DA) * u, t)); { // le normali devono guardare dentro
    const n = volta.attributes.normal, k = Math.floor((nS / 2 | 0) * (nT + 1) + nT / 2); illumina(volta, 0, n.getY(k) > 0 ? -1 : 1) }
  const pavimento = griglia(nS, 8, (u, t) => { const s = DA - 4 + (A - DA + 8) * u, q = suolo(s, (t - 0.5) * 2 * (LARGA + 0.3)); q[1] += 0.035; return q }); { illumina(pavimento, 2, pavimento.attributes.normal.getY(20) > 0 ? 1 : -1, 1.12); const g = pezzi.at(-1), c = g.attributes.cosa, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const m = Math.min(...bocche.map((B) => Math.hypot(p.getX(i) - B[0], p.getZ(i) - B[2]))), e = V.posto(DA), inn = (p.getX(i) - e.x) * e.tx + (p.getZ(i) - e.z) * e.tz, w = V.posto(A), ex = (p.getX(i) - w.x) * w.tx + (p.getZ(i) - w.z) * w.tz; c.setX(i, 2 + (inn < 2.5 || ex > -2.5 ? Math.min(0.95, Math.max(0, m < 9 ? (Math.max(2.5 - inn, ex + 2.5)) / 6 : 0)) : 0)) } }
  // ghiaccioli: alle bocche e lungo il soffitto
  for (let k = 0; k < 74; k++) {
    const bocca = k < 30, s = bocca ? (k % 2 ? DA + 0.4 + caso(k, 1) * 1.6 : A - 0.4 - caso(k, 1) * 1.6) : DA + 6 + (A - DA - 12) * caso(k, 2), P = parete(s, 0.24 + 0.52 * caso(k, 3)), h = (bocca ? 0.7 : 0.45) + 1.2 * caso(k, 4) ** 2
    const g = new THREE.ConeGeometry(0.07 + h * 0.055, h, 6, 1, true).rotateX(Math.PI).translate(P[0], P[1] - h / 2 + 0.25, P[2]); illumina(g, 0, 1, 2.2)
  }
  const dentro = new THREE.Mesh(mergeGeometries(pezzi), materialeGhiaccio(mondo)); dentro.matrixAutoUpdate = false; G.add(dentro)

  // l'occhio: un fascio di sole che scende dal soffitto
  { const y = altezza(buco.x, buco.z), g = new THREE.CylinderGeometry(0.9, 2.3, 8.4, 24, 1, true).translate(buco.x, y + 4.1, buco.z)
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: VENTO },
      vertexShader: 'varying vec3 vN,vV; varying float vA; varying vec2 vU; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; vA=uv.y; vU=uv; gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying vec3 vN,vV; varying float vA; varying vec2 vU; uniform float uT; void main(){ float k=pow(max(1e-3,abs(dot(normalize(vN),normalize(vV)))),2.4); float raggi=.75+.25*sin(vU.x*44.+uT*.4)*sin(vU.x*17.-uT*.23); gl_FragColor=vec4(vec3(1.,.95,.82)*k*raggi*(.05+.3*vA*vA)*(1.-smoothstep(.86,1.,vA)),1.); }' })); m.renderOrder = 3; G.add(m) }

  // fuori: il dosso di roccia, con le facciate alle due bocche
  const pelle = (s, t) => {
    const a = Math.PI * t, x = Math.cos(a), y = Math.max(0, Math.sin(a)) ** 0.72, f = Math.min(1, Math.min(s - DA, A - s) / 9), l = x * (11.5 + 2.6 * f + 1.5 * Math.sin(s / 11)), p = V.posto(s, l), n = aspro(p.x * 0.16, y * 1.2, p.z * 0.16) * 3 + aspro(p.x * 0.6, y * 3, p.z * 0.6) - 1.7
    const q = V.posto(s, l + x * n * 0.6); return [q.x, altezza(q.x, q.z) - 1 + y * (ALTA + 3.1 + 1.6 * f * (0.6 + 0.4 * Math.sin(s / 13))) + n * y * 0.75, q.z]
  }
  const fuori = griglia(Math.round((A - DA) / 2.4), 30, (u, t) => pelle(DA + (A - DA) * u, t), -1)
  const facciata = (s, verso) => griglia(6, 34, (u, t) => { const a = parete(s, t), b = pelle(s, t), k = u, P = V.posto(s), gonfia = Math.sin(Math.PI * k) * (1.1 + 1.6 * aspro(a[0] * 0.5 + k * 2, a[1] * 0.5, a[2] * 0.5)) * verso; return [a[0] + (b[0] - a[0]) * k + P.tx * gonfia, a[1] + (b[1] - a[1]) * k + (aspro(k * 3, t * 9, s) - 0.5) * 0.7 * Math.sin(Math.PI * k), a[2] + (b[2] - a[2]) * k + P.tz * gonfia] }, verso)
  const roccia = mergeGeometries([fuori, facciata(DA, -1), facciata(A, 1)]), pietra = materialePietra(mondo, { lato: THREE.DoubleSide }), R = new THREE.Mesh(roccia, pietra); R.castShadow = R.receiveShadow = true; R.matrixAutoUpdate = false; G.add(R)
  // massi caduti accanto alle bocche
  const lista = []; for (let k = 0; k < 16; k++) { const lato = k % 2 ? 1 : -1, s = (k % 4 < 2 ? DA - 1 - 6 * caso(k, 1) : A + 1 + 5 * caso(k, 1)), l = lato * (6.9 + 5 * caso(k, 2)), r = 0.7 + 1.5 * caso(k, 3) ** 2; lista.push([s, l, r]); const p = V.posto(s, l); if (r > 0.9) V.ostacoli.push([p.x, p.z, r]) }
  const I = new THREE.InstancedMesh(masso(31, 5), pietra, lista.length), o = new THREE.Object3D(); I.castShadow = I.receiveShadow = true
  lista.forEach(([s, l, r], i) => { const q = suolo(s, l); o.position.set(q[0], q[1] + r * 0.3, q[2]); o.rotation.set(0, i * 1.9, 0.15 * Math.sin(i)); o.scale.setScalar(r); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.computeBoundingSphere(); G.add(I)
  // chi arriva di fianco trova un muro
  for (let s = DA + 2; s <= A - 1; s += 4.5) for (const l of [-1, 1]) { const p = V.posto(s, l * 9.9); V.ostacoli.push([p.x, p.z, 4.3]) }
  for (let s = 40; s < V.lunga - 24; s += 6.5) if (Math.floor(s / 6.5) % 9 < 6) V.monete.push([s, s > DA && s < A ? 2.4 * Math.sin(s / 9) : 2 * Math.sin(s / 15), 0.9])

  return {
    dentro: [DA, A],
    passo(dt, d, S, qui) {
      const out = []; if (!qui) return out
      const era = S.dentro; S.dentro = qui.s > DA && qui.s < A && qui.a < 6; if (S.dentro && !era) out.push({ tipo: 'buio' }); if (era && !S.dentro) out.push({ tipo: 'luce' })
      S.graffio = Math.max(0, (S.graffio ?? 0) - dt)
      if (S.dentro && qui.a > TETTO) { // le pareti ti fanno scivolare lungo, non ti buttano giù
        const p = V.posto(qui.s, Math.sign(qui.l) * TETTO), T = Math.atan2(p.tx, -p.tz), g = Math.atan2(Math.sin(T - d.rotta), Math.cos(T - d.rotta))
        d.x = p.x; d.z = p.z; d.s = -d.z; d.rotta += g * Math.min(1, dt * 7); d.v = Math.max(3, d.v * (1 - 0.9 * dt))
        if (!S.graffio && d.v > 5) { S.graffio = 0.45; out.push({ tipo: 'graffio', lato: Math.sign(qui.l) }) }
      }
      return out
    },
    scritta: (S) => (S.dentro ? `uscita fra ${Math.max(0, Math.round((A - S.s) / 5) * 5)} m` : null),
  }
}
