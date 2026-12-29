// Reti e corde: la maglia annodata si vede filo per filo da vicino e diventa un velo da lontano, le funi pendono, i pali di vetroresina
// stanno ognuno un po' storto nella sua buca, e la neve si ammucchia contro. recinto() per i salti, cordone() dove la pista finisce e basta.
import * as THREE from 'three'
import { VENTO } from './oggetti.js'
import { caso } from './banco.js'
import { bandierine } from './archi.js'
import { scorta } from './scorta.js'

const materiali = new Map()
/** La maglia a rombi, calcolata: nessun disegno da scaricare, nessuno sfarfallio. cella e filo in metri. */
export function maglia(colore = '#c4201a', cella = 0.05, filo = 0.00175) {
  const k = `${colore}${cella}${filo}`; let m = materiali.get(k); if (m) return m
  m = new THREE.MeshStandardMaterial({ color: colore, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.75 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uTempo = VENTO; s.uniforms.uMaglia = { value: new THREE.Vector2(cella, filo) }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tela; uniform float uTempo; varying vec3 vTela;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTela=tela.xyw; { float f=uTempo*1.7+tela.x*.9; transformed+=objectNormal*tela.z*.045*(sin(f)+.5*sin(f*2.3+tela.y*3.)); }')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uMaglia; varying vec3 vTela;\nfloat hR(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float nR(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hR(i),hR(i+vec2(1,0)),f.x),mix(hR(i+vec2(0,1)),hR(i+vec2(1,1)),f.x),f.y); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 inc; { float c=uMaglia.x; vec2 q=vec2(vTela.x+vTela.y*.82,vTela.x-vTela.y*.82)/c, d=(.5-abs(fract(q)-.5))*c*.72; vec2 px=max(fwidth(q)*c*.72,vec2(1e-5));
        float nodo=smoothstep(.009,.002,max(d.x,d.y)); vec2 w=max(vec2(uMaglia.y*(1.+nodo*.9)),px*.42); vec2 a=clamp((w-d)/px+.5,0.,1.); float pieno=max(a.x,a.y);
        float via=smoothstep(.22,.55,max(px.x,px.y)/c); 
        // da lontano resta un velo che si fa più fitto di sbieco e nelle pieghe; gli orli sono nastro tessuto, e al piede la neve resta impigliata nelle celle
        float sbieco=1./max(.35,abs(dot(normalize(vNormal),normalize(vViewPosition)))), velo=clamp((.15+.08*nR(vec2(vTela.x*1.3,vTela.y*.9)))*sbieco,.12,.5);
        float px2=max(fwidth(vTela.y),1e-4), alt=vTela.z-vTela.y, nastro=max(clamp((.045-vTela.y)/px2+.5,0.,1.),clamp((.050-alt)/px2+.5,0.,1.)); nastro=max(nastro,clamp((.014-abs(vTela.y-vTela.z*.5))/px2+.5,0.,1.)*.9);
        // la neve impigliata: qualche cella tappata, solo in basso, e una crosta sui fili
        vec2 cel=floor(q); float quanta=smoothstep(.55,.0,vTela.y)*(.15+.85*smoothstep(.35,.75,nR(vec2(vTela.x*1.1,3.)))), tappo=step(hR(cel+17.),quanta*.62), foro=min(d.x,d.y)-uMaglia.y, orlo=.004+.012*hR(cel+5.);
        float cella=max(tappo*smoothstep(orlo*.2-.004,orlo*.2+.002,.03-foro),smoothstep(.0028,.0,foro)*step(.35,nR(vTela.xy*60.))*quanta);
        diffuseColor.a=max(mix(pieno,velo,via),nastro); float nev=mix(cella,quanta*.62,via)*(1.-nastro*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),nev); diffuseColor.a=max(diffuseColor.a,nev*.94); if(diffuseColor.a<.02) discard;
        inc=vec2(a.x>a.y?1.:-1.,1.)*(1.-via)*clamp(min(d.x,d.y)/w.x,0.,1.); float cuc=sin((a.x>a.y?vTela.x-vTela.y*.82:vTela.x+vTela.y*.82)*1400.); diffuseColor.rgb*=1.-.35*dot(inc,inc)*.5+.10*cuc*(1.-smoothstep(.0006,.002,px.x))*(1.-nev); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.06;')
  }
  m.customProgramCacheKey = () => 'maglia'; materiali.set(k, m); return m
}
const centro = (P) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) } return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 } }
const pali = (P, passo) => { const out = []; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / passo)); for (let k = i ? 1 : 0; k <= n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]) } return out }
const inclina = (x, z) => [0.09 * (caso(x, z) - 0.5), 0.09 * (caso(z, x) - 0.5)]

/** Un argine di neve basso e irregolare lungo la recinzione. */
function argine(B, Q, largo = 0.42, alto = 0.13) {
  const n = (Q.length - 1) * (B.grado > 1 ? 5 : 2); B.con('#e6ecf5', 'neve').griglia(n, B.grado > 1 ? 6 : 4, (u, v) => {
    const q = u * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(q)), t = q - i, a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, s = (v - 0.5) * 2, k = q * 1.9 + a[0] * 0.0, w = largo * (0.8 + 0.3 * Math.sin(k)), x = a[0] + (b[0] - a[0]) * t + nx * s * w, z = a[1] + (b[1] - a[1]) * t + nz * s * w
    return [x, B.suolo(x, z) + alto * (0.55 + 0.45 * Math.sin(k * 1.7 + 1)) * Math.cos(s * Math.PI / 2) ** 1.5 * Math.min(1, u * 9, (1 - u) * 9) - 0.02 * Math.abs(s), z]
  }, { rovescia: true, uv: B.svanisce((u, v) => (Math.abs(v - 0.5) * 2 - 0.45) / 0.5, (u, v) => [u * Q.length * 2.4, v * largo * 2]) })
}

/** La rete di protezione lungo i punti [x, z] del mondo: restituisce il gruppo, che si può accendere e spegnere. */
export function recinto(punti, { alto = 1.95, altezza = () => 0, colore = '#c4201a', palo = '#d9a21c', passo = 2.1, scena } = {}) {
  const S = scorta(scena), C = centro(punti), y0 = altezza(C.x, C.z), suolo = (x, z) => altezza(C.x + x, C.z + z) - y0, Q = pali(punti.map(([x, z]) => [x - C.x, z - C.z]), passo), cima = (x, z) => { const [a, b] = inclina(x, z), h = alto - 0.04; return [x + a * h, suolo(x, z) + h, z + b * h] }, piede = (x, z, h = 0.12) => { const [a, b] = inclina(x, z); return [x + a * h, suolo(x, z) + h, z + b * h] }
  const o = S.unico({ x: C.x, z: C.z, y: y0, r: C.r, suolo, fa: function* (B) {
    for (const [i, [x, z]] of Q.entries()) {
      const [a, b] = inclina(x, z), y = suolo(x, z), H = alto + 0.16, su = (h) => [x + a * h, y + h, z + b * h]
      B.con(palo, 'liscio', 0.16).tubo([su(-0.35), su(H * 0.5), su(H)], B.grado ? 0.0165 : 0.024, B.grado > 1 ? 12 : 5)
      if (B.grado) { B.con('#1c1e21', 'gomma', 0.3).tubo([su(H - 0.02), su(H + 0.05)], 0.021, 10); for (const h of [0.12, alto * 0.5, alto - 0.04]) { B.con('#1c1e21', 'gomma').tubo([su(h - 0.022), su(h + 0.022)], 0.0215, 8); if (B.grado > 1) B.curvo([[su(h)[0] + 0.02, y + h - 0.01, z + b * h], [su(h)[0] + 0.045, y + h, z + b * h + 0.012], [su(h)[0] + 0.03, y + h + 0.03, z + b * h + 0.02]], 0.0045, 5, 3) } }
      if (B.grado) { B.con('#f1f0ea', 'rifrangente', 0.1); for (const h of [alto * 0.42, alto * 0.72]) B.tubo([su(h), su(h + 0.09)], 0.0178, 12, { tappi: false }); B.cumulo(x, z, 0.26, 0.07, 0.022) }
      if (i % 6 === 5) yield
    }
    if (!B.grado) return
    // la fune in cima, quella al piede, e i tiranti dei capi
    B.con('#8a1512', 'corda', 0.15); for (let i = 0; i + 1 < Q.length; i++) { const p = 0.05 + 0.07 * caso(i, C.x); B.fune(cima(...Q[i]), cima(...Q[i + 1]), 0.0062, p, 6, 5); B.fune(piede(...Q[i]), piede(...Q[i + 1]), 0.005, 0.04, 3, 4) } yield
    for (const [i, j] of [[0, 1], [Q.length - 1, Q.length - 2]]) { const [x, z] = Q[i], [a, b] = Q[j], L = Math.hypot(a - x, b - z), px = x - (a - x) / L * 1.5, pz = z - (b - z) / L * 1.5, y = suolo(px, pz); B.con('#d8d6cc', 'corda').tubo([cima(x, z), [px, y + 0.06, pz]], 0.005, 5); B.con('#8b9297', 'zinco', 0.2).tubo([[px, y + 0.14, pz], [px + (a - x) / L * 0.15, y - 0.3, pz + (b - z) / L * 0.15]], 0.012, 6) }
    argine(B, Q)
  } })
  // il telo di maglia: tre ordini di punti, pancia fra un palo e l'altro, orlo che si affloscia sulla neve
  const n = 5, R = 5, pos = [], tela = [], idx = []; let l = 0
  for (let i = 0; i + 1 < Q.length; i++) { const a = cima(...Q[i]), b = cima(...Q[i + 1]), c = piede(...Q[i], 0.03), d = piede(...Q[i + 1], 0.03), L = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L, p = 0.05 + 0.07 * caso(i, C.x), g = 0.16 * (caso(i, 5) - 0.3)
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, s = 4 * t * (1 - t); for (let r = 0; r <= R; r++) { const v = r / R, w = s * Math.sin(v * Math.PI) * g + (v < 0.01 ? 0.10 * s : 0), X = (c[0] + (d[0] - c[0]) * t) * (1 - v) + (a[0] + (b[0] - a[0]) * t) * v + nx * w, Z = (c[2] + (d[2] - c[2]) * t) * (1 - v) + (a[2] + (b[2] - a[2]) * t) * v + nz * w, y1 = a[1] + (b[1] - a[1]) * t - p * s, y2 = Math.max(suolo(X, Z) + 0.02, c[1] + (d[1] - c[1]) * t); pos.push(X, y2 + (y1 - y2) * v, Z); tela.push(l + t * L, (y1 - y2) * v, s * Math.sin(v * Math.PI), y1 - y2) } }
    l += L }
  const m = pos.length / 3 / (R + 1); for (let k = 0; k + 1 < m; k++) for (let r = 0; r < R; r++) { const a = k * (R + 1) + r; idx.push(a, a + R + 1, a + R + 2, a, a + R + 2, a + 1) }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('tela', new THREE.Float32BufferAttribute(tela, 4)); f.setIndex(idx); f.computeVertexNormals(); const M = new THREE.Mesh(f, maglia(colore)); M.renderOrder = 1; M.receiveShadow = true; M.userData.senzaPiede = true; M.userData.righe = R + 1; o.add(M); o.userData.muri = [{ p: Q.map(([x, z]) => [x, z]), tipo: 'rete', alto: alto + 0.1, maglia: M }]; return o // chi ci scia contro si ferma: src/barriere.js
}

/** La corda di fine pista: paletti di castagno, fune gialla e nera coi colpi d'occhio di stoffa, che pende e si muove. */
export function cordone(punti, { altezza = () => 0, scena } = {}) {
  const S = scorta(scena), C = centro(punti), y0 = altezza(C.x, C.z), suolo = (x, z) => altezza(C.x + x, C.z + z) - y0, Q = punti.map(([x, z]) => [x - C.x, z - C.z]), H = 0.98
  const nodo = (x, z) => { const [a, b] = inclina(x, z); return [x + a * H, suolo(x, z) + H, z + b * H] }
  const o = S.unico({ x: C.x, z: C.z, y: y0, r: C.r, suolo, fa: function* (B) {
    for (const [x, z] of Q) {
      const [a, b] = inclina(x, z), y = suolo(x, z), su = (h) => [x + a * h, y + h, z + b * h]
      B.con('#8b5e35', 'legno', 0.2).tubo([su(-0.3), su(0.5), su(H + 0.14)], (t) => 0.027 - 0.004 * t, B.grado > 1 ? 11 : 5); if (B.grado) { B.con('#d9a21c', 'corda'); for (const k of [-1, 0, 1]) B.tubo(Array.from({ length: 9 }, (_, i) => { const g = i / 8 * 6.283, p = su(H + k * 0.012); return [p[0] + Math.cos(g) * 0.03, p[1], p[2] + Math.sin(g) * 0.03] }), 0.0065, 5, { tappi: false }); B.cumulo(x, z, 0.24, 0.07, 0.03) } else B.con('#e6ecf5', 'neve')
    } yield
    for (let i = 0; i + 1 < Q.length; i++) { bandierine(B, nodo(...Q[i]), nodo(...Q[i + 1]), { colori: i % 2 ? ['#d9a21c', '#1b1d20'] : ['#1b1d20', '#d9a21c'], pancia: 0.13 + 0.06 * caso(i, C.z), passo: 1.05, corda: ['#d9a21c', 0.0085] }); if (i % 3 === 2) yield }
  } })
  o.userData.muri = [{ p: Q, tipo: 'corda', alto: 1.05 }]; return o // barriere.js
}
