// Il corpo dello yeti: una maglia sola scolpita (scolpito.js), sedici ossa che la piegano, il pelo a gusci come gli animali,
// corna, zanne, cristalli di ghiaccio sulla schiena. Qui c'è come è fatto e come si muove; cosa fa sta in yeti.js.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { QUANTI, tramaPelo } from './animali-disegno.js'
import { caso } from './pietra.js'
import { VENTO } from './oggetti.js'
import { bastone, conCalma, pezzo, scolpisci, uovo } from './scolpito.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), PI = Math.PI
// le ossa: [padre, dove gira, dove finisce]. Le braccia sono un po' aperte, così pelo e busto non si incollano
const BACINO = 0, BUSTO = 1, TESTA = 2, MAND = 3, BR = [4, 7], AV = [5, 8], MANO = [6, 9], COS = [10, 13], GAM = [11, 14], PIEDE = [12, 15], CIGLIA = 16, PALP = 17, OCCHI = [0.110, 2.535, 0.622]
const OSSA = [[-1, [0, 1.16, 0], [0, 1.4, 0]], [0, [0, 1.46, 0], [0, 2.2, -0.02]], [1, [0, 2.32, 0.24], [0, 2.52, 0.42]], [2, [0, 2.33, 0.44], [0, 2.24, 0.64]]]
for (const l of [-1, 1]) OSSA.push([1, [l * 0.74, 2.14, 0], [l * 1.06, 1.5, 0]], [OSSA.length, [l * 1.08, 1.46, 0.01], [l * 1.24, 0.86, 0.07]], [OSSA.length + 1, [l * 1.25, 0.82, 0.08], [l * 1.29, 0.5, 0.12]])
for (const l of [-1, 1]) OSSA.push([0, [l * 0.32, 1.1, 0], [l * 0.37, 0.66, 0.05]], [OSSA.length, [l * 0.37, 0.62, 0.05], [l * 0.4, 0.2, 0]], [OSSA.length + 1, [l * 0.4, 0.16, 0], [l * 0.42, 0.06, 0.3]])

OSSA.push([2, [0, 2.60, 0.46], [0, 2.62, 0.66]], [2, [0, OCCHI[1], OCCHI[2]], [0, OCCHI[1], OCCHI[2] + 0.05]]) // le sopracciglia e le palpebre: con quelle fa le facce

const forma = conCalma(() => {
  const N = '#edf3fc', O = '#a9bbd9', P = '#7089b0', K = [ // chiaro, ombra, pelle
    uovo([0, 1.17, -0.02], [0.52, 0.40, 0.42], { colore: O, luce: 0.8, osso: 0 }), uovo([0, 1.5, 0.05], [0.63, 0.46, 0.50], { colore: N, luce: 0.75, osso: 1 }), uovo([0, 1.97, 0], [0.82, 0.48, 0.52], { colore: N, luce: 0.95, osso: 1 }), uovo([0, 2.24, -0.15], [0.60, 0.33, 0.40], { colore: N, luce: 1, osso: 1 }),
    bastone([0, 2.20, 0.05], [0, 2.46, 0.26], 0.30, 0.22, { colore: N, luce: 1, osso: 1, k: 0.16 })]
  // la testa si scolpisce a parte, più fine: arcate, zigomi, canna del naso, labbra
  const S = '#5d759c', T = [uovo([0, 2.53, 0.33], [0.295, 0.29, 0.29], { colore: N, luce: 0.55, osso: 2 }), uovo([0, 2.79, 0.25], [0.12, 0.12, 0.17], { colore: N, luce: 1, osso: 2 }), uovo([0, 2.47, 0.53], [0.215, 0.20, 0.13], { colore: P, luce: 0, osso: 2, k: 0.05 }),
    bastone([0, 2.575, 0.655], [0, 2.475, 0.725], 0.040, 0.050, { colore: P, luce: 0, osso: 2, k: 0.04 }), uovo([0, 2.455, 0.755], [0.082, 0.050, 0.048], { colore: '#34456a', luce: 0, osso: 2, k: 0.03 }), uovo([0, 2.385, 0.65], [0.170, 0.080, 0.120], { colore: P, luce: 0, osso: 2, k: 0.04 }),
    uovo([0, 2.235, 0.575], [0.172, 0.058, 0.150], { colore: P, luce: 0, osso: 3, k: 0.012 }), uovo([0, 2.150, 0.55], [0.150, 0.095, 0.115], { colore: N, luce: 1, osso: 3, k: 0.05 })]
  for (const l of [-1, 1]) T.push(uovo([l * 0.245, 2.40, 0.37], [0.115, 0.20, 0.16], { colore: N, luce: 1, osso: 2, k: 0.07 }), bastone([l * 0.030, 2.600, 0.685], [l * 0.205, 2.655, 0.580], 0.050, 0.042, { colore: S, luce: 0.22, osso: 16, k: 0.035 }), uovo([l * 0.142, 2.452, 0.610], [0.072, 0.044, 0.058], { colore: P, luce: 0, osso: 2, k: 0.035 }),
    bastone([l * 0.155, 2.335, 0.625], [0, 2.338, 0.772], 0.026, 0.028, { colore: S, luce: 0, osso: 2, k: 0.02 }), bastone([l * 0.150, 2.285, 0.620], [0, 2.283, 0.752], 0.024, 0.026, { colore: S, luce: 0, osso: 3, k: 0.018 }), uovo([l * 0.052, 2.462, 0.752], [0.036, 0.034, 0.036], { colore: '#34456a', luce: 0, osso: 2, k: 0.02 }))
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, b = BR[i], c = COS[i], p = { colore: P, luce: 0 }
    K.push(uovo([l * 0.80, 2.09, 0], [0.30, 0.31, 0.32], { colore: N, luce: 1, osso: b, k: 0.16 }), bastone([l * 0.82, 2.02, 0], [l * 1.07, 1.48, 0], 0.255, 0.19, { colore: N, luce: 0.95, osso: b, k: 0.12 }), bastone([l * 1.08, 1.46, 0.01], [l * 1.22, 0.92, 0.06], 0.205, 0.175, { colore: O, luce: 1, osso: b + 1, k: 0.1 }), uovo([l * 1.26, 0.70, 0.10], [0.125, 0.17, 0.16], { ...p, osso: b + 2, k: 0.06 }))
    for (let k = -1; k <= 1; k++) K.push(bastone([l * 1.28, 0.60, 0.11 + k * 0.095], [l * (1.27 - 0.03 * Math.abs(k)), 0.40, 0.14 + k * 0.105], 0.052, 0.042, { ...p, osso: b + 2, k: 0.03 }))
    K.push(bastone([l * 1.17, 0.70, 0.18], [l * 1.10, 0.55, 0.27], 0.05, 0.04, { ...p, osso: b + 2, k: 0.03 }))
    K.push(bastone([l * 0.31, 1.08, 0], [l * 0.37, 0.64, 0.05], 0.30, 0.225, { colore: O, luce: 0.85, osso: c, k: 0.12 }), bastone([l * 0.37, 0.62, 0.05], [l * 0.40, 0.22, 0], 0.215, 0.19, { colore: O, luce: 1, osso: c + 1, k: 0.08 }), uovo([l * 0.42, 0.09, 0.13], [0.17, 0.10, 0.27], { ...p, osso: c + 2, k: 0.05 }))
    for (let k = -1; k <= 1; k++) K.push(uovo([l * 0.42 + k * 0.10, 0.065, 0.37 - 0.03 * Math.abs(k)], [0.058, 0.055, 0.085], { ...p, osso: c + 2, k: 0.03 }))
  }
  const busto = (q) => scolpisci(K, { da: [-1.56, -0.08, -0.72], a: [1.56, 3.0, 0.98], passo: [q, q, q], k: 0.14, ombra: 0.34 }), testa = (r) => mergeGeometries([2, 3].map((o) => scolpisci(T.filter((q) => (q.osso === 3) === (o === 3)), { da: [-0.40, 2.0, -0.02], a: [0.40, 2.98, 0.86], passo: [r, r, r], k: 0.06, ombra: 0.09 }))), G = busto(0.047), GT = testa(0.021), pelo = (g, brilla = null) => { const D = g.attributes.dati, n = D.count, L = new Float32Array(n * 2); for (let i = 0; i < n; i++) { L[i * 2] = brilla === null ? D.getX(i) : 0; L[i * 2 + 1] = brilla ?? 0 } g.setAttribute('pelo', new THREE.BufferAttribute(L, 2)); return g }
  const X = [], add = (g, colore, osso, dove, giro, s, brilla = 0) => X.push(pelo(pezzo(g, colore, 0, osso, dove, giro, s), brilla)), punta = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n).toNonIndexed()
  const indici = (g) => { if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]) } return g }
  for (const l of [-1, 1]) {
    const [ex, ey, ez] = OCCHI, e = [l * ex, ey, ez], lato = [0, l * 0.22, 0], giu = (r, dove, giro, s) => add(new THREE.SphereGeometry(r, 18, 12), '#0a1326', 2, dove, giro, s, -1) // −1: lucido
    giu(0.047, e, lato); add(new THREE.SphereGeometry(0.030, 18, 12), '#54dcff', 2, [e[0] + l * 0.005, ey, ez + 0.0215], lato, [1, 1, 0.95], 1.5); giu(0.0135, [e[0] + l * 0.0095, ey, ez + 0.043], lato, [0.62, 1.35, 1]); giu(0.014, [l * 0.036, 2.440, 0.796], [0.3, 0, l * 0.5], [1, 0.75, 0.6])
    add(new THREE.SphereGeometry(0.054, 18, 8, 0, PI * 2, 0, PI / 2), S, 17, e, lato); add(new THREE.SphereGeometry(0.052, 18, 6, 0, PI * 2, PI * 0.5, PI / 2), S, 2, [e[0], ey, ez], [0.42, l * 0.22, 0]) // palpebre: quella di sopra si muove
    const D = (r, h, osso, x, y, z, giro) => add(indici(punta(r, h, 8)), '#f5edd8', osso, [l * x, y, z], giro, [1, 1, 0.8], -0.6); D(0.027, 0.155, 3, 0.118, 2.352, 0.668, [0.10, 0, -l * 0.12]); D(0.015, 0.058, 3, 0.074, 2.318, 0.712, [0, 0, 0]); D(0.014, 0.05, 3, 0.027, 2.316, 0.742, [0, 0, 0]); D(0.020, 0.095, 2, 0.088, 2.298, 0.705, [PI, 0, 0]); D(0.014, 0.05, 2, 0.05, 2.318, 0.735, [PI, 0, 0]); D(0.013, 0.045, 2, 0.016, 2.32, 0.752, [PI, 0, 0])
    if (l > 0) { add(new THREE.SphereGeometry(1, 18, 12), '#3d0d14', 2, [0, 2.295, 0.560], [0.25, 0, 0], [0.140, 0.060, 0.125], -0.6); add(new THREE.SphereGeometry(1, 16, 10), '#b84a58', 3, [0, 2.283, 0.640], [0.08, 0, 0], [0.072, 0.020, 0.105], -1) } // dentro la bocca
    const C = [new THREE.Vector3(l * 0.10, 2.62, 0.30), new THREE.Vector3(l * 0.18, 2.73, 0.27)]; for (let k = 1; k <= 16; k++) { const u = k / 16, a = 0.1 + u * 4.65, r = 0.205 - 0.070 * u; C.push(new THREE.Vector3(l * (0.225 + 0.28 * u ** 0.7), 2.665 + r * Math.cos(a) - 0.02 * u, 0.235 - r * 1.12 * Math.sin(a))) } // le corna, arrotolate all'indietro e ad anelli
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C), 44, 1, 9), p = tubo.attributes.position, cur = new THREE.CatmullRomCurve3(C), q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 10) / 44, r = 0.080 * (1 - u) ** 0.6 * (1 + 0.13 * Math.max(0, Math.sin(u * 95))) + 0.006; cur.getPointAt(Math.min(1, u), q); p.setXYZ(i, q.x + (p.getX(i) - q.x) * r, q.y + (p.getY(i) - q.y) * r, q.z + (p.getZ(i) - q.z) * r) } tubo.computeVertexNormals(); add(tubo, '#6d6257', 2)
    const b = l < 0 ? 4 : 7, c = l < 0 ? 10 : 13; for (let k = -1; k <= 1; k++) { add(indici(punta(0.026, 0.12)), '#27304a', b + 2, [l * (1.265 - 0.03 * Math.abs(k)), 0.335, 0.15 + k * 0.11], [PI - 0.15, 0, 0]); add(indici(punta(0.028, 0.12)), '#27304a', c + 2, [l * 0.42 + k * 0.10, 0.055, 0.48 - 0.03 * Math.abs(k)], [PI / 2 + 0.15, 0, 0]) }
  }
  for (let i = 0; i < 13; i++) { const a = (i - 6) / 6, h = 0.20 + 0.24 * caso(i, 3) * (1 - 0.4 * Math.abs(a)), g = new THREE.OctahedronGeometry(1); g.deleteAttribute('uv'); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); add(indici(g), i % 3 ? '#8fdcff' : '#c9f2ff', 1, [a * 0.62, 2.50 - 0.20 * a * a + 0.05 * caso(i, 1), -0.28 - 0.16 * caso(i, 2)], [-0.55 - 0.5 * caso(i, 4), 0, -a * 0.8], [0.055, h, 0.055], 0.30) } // cristalli cresciuti sulla schiena
  const cuci = (g, nG) => { const n = g.attributes.position.count, p = g.attributes.position.array, o = g.attributes.dati.array, I = new Uint16Array(n * 4), W = new Float32Array(n * 4)
  const figli = OSSA.map((_, i) => OSSA.flatMap((b, k) => (b[0] === i ? [k] : []))), dist = (b, x, y, z) => { const [, a, e] = OSSA[b], u = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], t = limita(((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2), 0, 1); return Math.hypot(x - a[0] - u[0] * t, y - a[1] - u[1] * t, z - a[2] - u[2] * t) }
  for (let i = 0; i < n; i++) { const b = Math.round(o[i * 2 + 1]); if (i >= nG) { I[i * 4] = b; W[i * 4] = 1; continue } // le parti dure seguono un osso solo; la pelle sfuma fra ossa vicine
    const L = [b, OSSA[b][0], ...figli[b]].filter((q) => q >= 0 && !([MAND, CIGLIA, PALP].includes(q) || b === MAND ? q !== b : 0)).map((q) => [q, dist(q, p[i * 3], p[i * 3 + 1], p[i * 3 + 2])]), m = Math.min(...L.map((q) => q[1])), S = L.map(([q, d]) => [q, Math.exp(-(d - m) / 0.055)]).sort((a, c) => c[1] - a[1]).slice(0, 4), t = S.reduce((a, q) => a + q[1], 0); S.forEach(([q, w], k) => { I[i * 4 + k] = q; W[i * 4 + k] = w / t }) }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.deleteAttribute('dati'); return g }
  const g = cuci(mergeGeometries([pelo(G), pelo(GT), ...X]), G.attributes.position.count + GT.attributes.position.count), rada = mergeGeometries([pelo(busto(0.082)), pelo(testa(0.040))]) // la maglia dei gusci di pelo è più rada: si disegna venti volte, e i vertici sotto i ciuffi non si vedono
  g.userData.rada = cuci(rada, rada.attributes.position.count); return g
})

const U = { uCiocche: { value: null }, uT: VENTO, uSpinta: { value: new THREE.Vector3() }, uBalla: { value: 0 }, uRado: { value: 0 }, uOcchi: { value: 1 } }
function mantello(guscio) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.9 }); U.uCiocche.value ??= tramaPelo()
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 pelo; ${guscio ? 'attribute float guscio;' : ''} varying vec3 vR,vRN; varying vec3 vPe; uniform float uT,uBalla; uniform vec3 uSpinta;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\nvR=position; vRN=normal; vPe=vec3(pelo,${guscio ? 'guscio' : '0.'});
        ${guscio ? `{ float h=guscio, L=pelo.x*.20; vec3 nS=normalize(objectNormal), giu=normalize(vec3(0.,-1.,-.25)+uSpinta+vec3(.25*sin(uT*2.1+position.y*4.),0.,.2*cos(uT*1.7+position.x*3.))); giu.y+=uBalla*(.6+.8*sin(position.y*5.+position.x*3.)); giu-=nS*min(0.,dot(giu,nS))*.8; transformed+=nS*L*h*(1.-.35*h)*.62+giu*L*h*h*.95; }` : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR,vRN,vPe; uniform sampler2D uCiocche; uniform float uOcchi,uRado; float hPelo;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wR=abs(vRN); vec2 uvP=(wR.x>wR.y&&wR.x>wR.z?vR.zy:wR.y>wR.z?vR.xz:vR.xy); vec4 cio=texture2D(uCiocche,uvP*1.15), gro=texture2D(uCiocche,uvP*vec2(.42,.30)+.37); hPelo=vPe.z;
        ${guscio ? 'if(vPe.x<.03) discard; float alto=(cio.r*.72+.30*gro.a)*smoothstep(.0,.25,vPe.x)*1.12; if(alto<hPelo) discard; diffuseColor.rgb*=mix(mix(vec3(.34,.42,.60),vec3(1.02,1.03,1.05),uRado),vec3(1.10,1.09,1.06),smoothstep(0.,.75,hPelo))*(.80+.36*cio.g)*(.84+.26*gro.a); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.55,.95,vRN.y)*smoothstep(.3,.9,hPelo)*.7);'
    : 'float pelosa=smoothstep(.03,.2,vPe.x), ruga=abs(sin(vR.y*95.+3.*sin(vR.x*22.)+4.*gro.g)); if(abs(vPe.y)<.01) diffuseColor.rgb*=mix(1.,.86+.16*smoothstep(0.,.35,ruga),1.-pelosa); diffuseColor.rgb*=mix(.80+.30*gro.b+.16*(cio.g-.5),.62+.42*cio.g,pelosa); diffuseColor.rgb*=mix(1.,.80+.35*smoothstep(-.6,.5,vRN.y),1.-pelosa);'}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 a=vec3(cio.g-.5,cio.r-.4,gro.g-.5); normal=normalize(normal+a*${guscio ? '.75' : 'mix(.28,.5,smoothstep(.03,.2,vPe.x))'}); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vPe.y<-.01||vPe.y>1.) roughnessFactor=vPe.y>-.8&&vPe.y<0.?.30:.07; else if(vPe.y>.1) roughnessFactor=.12; else roughnessFactor=mix(.52,.95,smoothstep(.02,.2,vPe.x));')
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        if(abs(vPe.y)<.01){ vec3 Ls=directionalLights[0].direction, Vs=normalize(vViewPosition); float nv=clamp(dot(normalize(vNormal),Vs),0.,1.), contro=pow(.5-.5*dot(Ls,Vs),2.); outgoingLight+=mix(vec3(.62,.80,1.),vec3(1.),${guscio ? 'hPelo' : '.2'})*directionalLights[0].color*pow(1.-nv,2.2)*contro*${guscio ? '.30*hPelo' : '.05'}; // il sole dietro accende il bordo del pelo
          vec3 Hs=normalize(Ls+Vs), giuV=normalize((viewMatrix*vec4(0.,-1.,0.,0.)).xyz+normal*(.25*(cio.g-.5))); float ta=dot(normalize(giuV-normal*dot(giuV,normal)+1e-4),Hs), lum=dot(reflectedLight.directDiffuse,vec3(.33)); outgoingLight+=lum*pow(max(0.,1.-ta*ta),24.)*${guscio ? '.30*smoothstep(.2,.9,hPelo)' : '.05'}; }
        #endif
        #include <opaque_fragment>`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float orlo=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5); totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vPe.y)*mix(1.,uOcchi,step(1.,vPe.y)); if(abs(vPe.y)<.01) totalEmissiveRadiance+=diffuseColor.rgb*vec3(.05,.075,.13)*(1.+2.*orlo); }')
  }
  m.customProgramCacheKey = () => `yeti${guscio ? 1 : 0}`; return m
}

const R0 = (C, i, x) => { C.B[i * 3] = x }, FACCE = { dorme: [-0.02, 0.45], fermo: [0.05, -0.62], corre: [0.17, -0.62], ruggisce: [0.22, -0.42], petto: [0.20, -0.55], manata: [0.22, -0.60], balzo: [0.20, -0.75], lancia: [0.18, -0.5], ruzzola: [-0.18, -0.95], seduto: [-0.14, -0.30] } // sopracciglia (giù = arrabbiato) e palpebre (su = sgranati)
/** Il corpo, con le pose. `posa` mette le ossa, `anima` ci arriva morbido. */
export class CorpoYeti {
  static prepara() { forma() }
  constructor(scena) {
    const g = forma(), ossa = OSSA.map(([pa, d]) => { const b = new THREE.Bone(); b.position.set(...(pa < 0 ? d : d.map((v, i) => v - OSSA[pa][1][i]))); return b }); OSSA.forEach(([pa], i) => pa >= 0 && ossa[pa].add(ossa[i])); this.ossa = ossa
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.dentro = new THREE.Group(); this.g.add(this.dentro); this.dentro.add(ossa[0]); this.dentro.updateMatrixWorld(true)
    const S = new THREE.Skeleton(ossa), pelle = new THREE.SkinnedMesh(g, mantello(false)); pelle.castShadow = true; pelle.receiveShadow = true
    const f = new THREE.InstancedBufferGeometry(); for (const [n, a] of Object.entries(g.userData.rada.attributes)) f.setAttribute(n, a); f.setIndex(g.userData.rada.index); const N = 22, h = new Float32Array(N); this.h = new THREE.InstancedBufferAttribute(h, 1); f.setAttribute('guscio', this.h); f.instanceCount = 0; this.gusci = new THREE.SkinnedMesh(f, mantello(true)); this.gusci.receiveShadow = true
    for (const m of [pelle, this.gusci]) { m.frustumCulled = false; m.userData.senzaPiede = true; this.dentro.add(m); m.bind(S, new THREE.Matrix4()) }
    this.A = new Float32Array(OSSA.length * 3); this.B = new Float32Array(OSSA.length * 3); this.su = 0; this.suB = 0; this.quanti = -1; scena.add(this.g); this.f = 0; this.faccia = [0, -0.75]; this.sp = 0; this.sv = 0; this.pz = 0; this.pv = 0; this.batti = 2; this.ba = 0; this.bv = 0; this.suPrima = 0
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(120,225,255,.9)'); q.addColorStop(0.3, 'rgba(70,190,255,.28)'); q.addColorStop(1, 'rgba(40,150,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); this.brace = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }); for (const l of [-1, 1]) { const b = new THREE.Sprite(this.brace); b.position.set(l * OCCHI[0], OCCHI[1] - OSSA[2][1][1], OCCHI[2] - OSSA[2][1][2] + 0.09); b.scale.setScalar(0.34); ossa[2].add(b) }
  }
  /** Quanti strati di pelo: tanti da vicino, nessuno da lontano. */
  lontano(dist) { const n = dist > 60 ? 0 : Math.round(Math.min(22, QUANTI.gusci * 1.4) * limita(1.25 - dist / 45, 0.35, 1)); if (n === this.quanti) return; this.quanti = n; U.uRado.value = n < 1 ? 1 : limita((14 - n) / 9, 0, 0.8); this.gusci.geometry.instanceCount = n; this.gusci.visible = n > 0; for (let i = 0; i < n; i++) this.h.setX(i, (i + 1) / n); this.h.needsUpdate = true }
  r(i, x = 0, y = 0, z = 0) { const B = this.B; B[i * 3] = x; B[i * 3 + 1] = y; B[i * 3 + 2] = z }
  /** Le pose. k: a che punto è (0–1) per i gesti, la fase per le andature; e: da che parte (−1, 1). */
  posa(nome, k = 0, e = 1, t = 0) {
    this.B.fill(0); this.suB = 0; const F = FACCE[nome] ?? FACCE.corre; R0(this, CIGLIA, F[0]); R0(this, PALP, F[1]); const { r } = this, R = (i, x, y, z) => r.call(this, i, x, y, z), s = Math.sin, c = Math.cos, u = (a, b) => { const q = limita((k - a) / (b - a), 0, 1); return q * q * (3 - 2 * q) }, respira = 0.03 * s(t * 1.7)
    if (nome === 'fermo') { R(BUSTO, 0.22 + respira); R(TESTA, -0.22, 0.2 * s(t * 0.6)); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.18 + respira, 0, -l * 0.10); R(AV[i], -0.35); R(COS[i], -0.22, 0, l * 0.08); R(GAM[i], 0.4); R(PIEDE[i], -0.18) } this.suB = -0.05 }
    else if (nome === 'dorme') { R(BACINO, 0.5); R(BUSTO, 0.75 + 0.05 * s(t * 1.3)); R(TESTA, 0.5, 0.25); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -1.1, 0, -l * 0.35); R(AV[i], -1.1, 0, -l * 0.7); R(COS[i], -2.0, 0, l * 0.25); R(GAM[i], 2.1) } this.suB = -0.95 }
    else if (nome === 'corre') { // su quattro, a balzi: le mani toccano, le gambe spingono
      const q = k, su = s(q); R(BACINO, 0.42 + 0.16 * su); R(BUSTO, 0.52 - 0.20 * c(q)); R(TESTA, -0.78 + 0.12 * c(q), 0.10 * e); R(MAND, 0.16 + 0.12 * su); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, f = q + (i ? 0.55 : 0), a = q + 2.5 + (i ? 0.45 : 0); R(BR[i], -1.0 + 0.95 * s(f), 0, -l * 0.08); R(AV[i], -0.22 - 0.75 * Math.max(0, c(f))); R(MANO[i], 0.35 * s(f + 1)); R(COS[i], -0.85 + 0.85 * s(a), 0, l * 0.10); R(GAM[i], 0.85 + 0.75 * c(a)); R(PIEDE[i], 0.1 - 0.5 * s(a)) } this.suB = -0.30 + 0.20 * Math.max(0, s(q + 1.1)) }
    else if (nome === 'ruggisce') { const a = u(0, 0.25), b = 1 - u(0.85, 1), T = a * b, tr = 0.03 * s(t * 38) * T; R(BACINO, -0.08 * T); R(BUSTO, 0.28 - 0.46 * T + tr, tr * 2); R(TESTA, -0.2 + 0.16 * T, 0.12 * s(t * 5) * T, tr); R(MAND, 0.72 * T); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.5 * T, 0, l * 1.35 * T); R(AV[i], -0.85 * T, 0, l * 0.35 * T); R(MANO[i], 0.4 * T); R(COS[i], -0.25, 0, l * 0.22); R(GAM[i], 0.4); R(PIEDE[i], -0.15) } this.suB = -0.06 }
    else if (nome === 'petto') { const T = u(0, 0.12) * (1 - u(0.9, 1)); R(BUSTO, -0.16 * T, 0.14 * s(t * 15) * T); R(TESTA, -0.35 * T); R(MAND, 0.45 * T); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, b = 0.5 + 0.5 * s(t * 15 + (i ? PI : 0)); R(BR[i], -0.75 * T, 0, l * (0.55 + 0.25 * b) * T); R(AV[i], (-1.35 - 0.35 * (1 - b)) * T, 0, -l * 1.15 * T); R(COS[i], -0.25, 0, l * 0.2); R(GAM[i], 0.4) } }
    else if (nome === 'manata') { // e: con quale mano. Prima la alza (si vede bene), poi spazza
      const a = u(0, 0.45), b = u(0.62, 0.8), i = e > 0 ? 1 : 0, j = 1 - i, l = e; R(BACINO, 0.18, -l * 0.25 * a + l * 0.5 * b); R(BUSTO, 0.12 + 0.35 * b, -l * 0.55 * a + l * 1.25 * b); R(TESTA, -0.2 - 0.2 * b, l * 0.4 * a - l * 0.7 * b); R(MAND, 0.25 + 0.3 * a); R(BR[i], -0.4 * a - 1.0 * b, 0, l * (2.3 * a - 1.5 * b)); R(AV[i], -0.7 * a + 0.5 * b); R(MANO[i], -0.6 * a + 0.9 * b); R(BR[j], 0.45 * a, 0, -l * 0.35); R(AV[j], -0.6); const q = t * 9; for (let n = 0; n < 2; n++) { const f = q + n * PI; R(COS[n], -0.35 + 0.6 * s(f), 0, (n ? 1 : -1) * 0.1); R(GAM[n], 0.6 + 0.45 * c(f)) } this.suB = -0.12 }
    else if (nome === 'balzo') { const a = 1 - u(0.02, 0.18), b = u(0.72, 0.9); R(BACINO, 0.45 * a + 0.35 * b); R(BUSTO, 0.55 * a - 0.35 * (1 - a) * (1 - b) + 0.75 * b); R(TESTA, -0.5); R(MAND, 0.5); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], 0.7 * a - 2.6 * (1 - a) * (1 - b) - 1.35 * b, 0, l * 0.30); R(AV[i], -0.5 * (1 - b)); R(COS[i], -1.0 * a - 0.35 * (1 - a) - 0.7 * b, 0, l * 0.22); R(GAM[i], 1.6 * a + 0.9 * (1 - a) + 0.4 * b) } this.suB = -0.38 * a - 0.38 * b }
    else if (nome === 'lancia') { const a = u(0, 0.4), b = u(0.55, 0.72); R(BACINO, 0.5 * a * (1 - b)); R(BUSTO, 0.75 * u(0, 0.22) - 1.15 * u(0.25, 0.5) + 0.95 * b); R(TESTA, -0.3); R(MAND, 0.3 * a); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.5 * u(0, 0.22) - 2.35 * u(0.24, 0.5) + 1.45 * b, 0, -l * 0.12); R(AV[i], -0.5 * a + 0.35 * b); R(COS[i], -0.6 * (1 - b), 0, l * 0.2); R(GAM[i], 0.9 * (1 - b)) } this.suB = -0.2 * (1 - b) }
    else if (nome === 'ruzzola') { const a = u(0, 0.3); R(BACINO, 1.35 * a); R(BUSTO, 0.12); R(TESTA, -0.75 * a, 0.2 * s(t * 9) * (1 - u(0.5, 0.8))); R(MAND, 0.3); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -2.6 * a, 0, l * 0.55); R(AV[i], -0.3); R(COS[i], 0.15 + 0.12 * s(t * 11 + i * PI) * (1 - a * 0.7), 0, l * 0.3); R(GAM[i], 0.3 + 0.25 * s(t * 10 + i)) } this.suB = -0.88 * a }
    else if (nome === 'seduto') { R(BACINO, -0.12); R(BUSTO, 0.28 + 0.12 * s(t * 4.4)); R(TESTA, -0.18, 0.12 * s(t * 1.1)); R(MAND, 0.18 + 0.12 * s(t * 4.4)); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, pugno = i ? limita(s(t * 0.9) * 3, 0, 1) : 0; R(BR[i], -0.35 - 1.7 * pugno, 0, l * 0.1); R(AV[i], -0.5 - 0.5 * pugno + 0.35 * pugno * s(t * 13)); R(COS[i], -1.45, 0, l * 0.28); R(GAM[i], 0.75); R(PIEDE[i], -0.4) } this.suB = -0.86 }
  }
  /** vento: velocità [x,y,z] nelle coordinate del corpo, piega il pelo all'indietro. */
  anima(dt, svelto = 9, vz = 0, notte = 0) {
    const { A, B } = this, K = (i) => Math.min(1, dt * svelto * (i === TESTA ? 0.62 : i === MANO[0] || i === MANO[1] ? 0.6 : i === AV[0] || i === AV[1] ? 0.8 : i === MAND || i >= CIGLIA ? 1.5 : 1)) // testa e mani arrivano dopo: è la differenza fra un pupazzo e un bestione
    for (let i = 0; i < OSSA.length; i++) { const k = K(i); for (let c = i * 3; c < i * 3 + 3; c++) A[c] += (B[c] - A[c]) * k } this.su += (this.suB - this.su) * Math.min(1, dt * svelto)
    if ((this.batti -= dt) < 0) this.batti = 1.6 + 3 * Math.random(); const ciglio = this.batti < 0.16 ? 1.15 * Math.sin(this.batti / 0.16 * PI) : 0
    this.sv += (-this.sp * 190 - this.sv * 15) * dt; this.sp = limita(this.sp + this.sv * dt, -0.35, 0.2) // la botta che lo schiaccia e torna su
    this.ossa.forEach((b, i) => b.rotation.set(A[i * 3] + (i === PALP ? ciglio : i === BUSTO ? -this.sp * 0.9 : 0), A[i * 3 + 1], A[i * 3 + 2])); this.ossa[0].position.y = OSSA[0][1][1] + this.su + this.sp
    const giu = (this.su + this.sp - this.suPrima) / Math.max(dt, 1e-3); this.suPrima = this.su + this.sp; this.bv += (-giu * 26 - this.ba * 95 - this.bv * 7) * dt; this.ba = limita(this.ba + this.bv * dt, -0.9, 0.9); U.uBalla.value = this.ba; this.pv += ((-vz * 0.085 - this.pz) * 55 - this.pv * 7.5) * dt; this.pz += this.pv * dt; U.uSpinta.value.z = this.pz // il pelo ha un peso: resta indietro, poi rimbalza
    U.uOcchi.value = 1 + 1.4 * notte; this.brace.opacity = (A[PALP * 3] > 0 ? 0 : 1) * (0.12 + 0.6 * notte)
  }
  schiaccia(k) { this.sv -= k }
  /** Dov'è una zampa nel mondo: 0–1 le mani, 2–3 i piedi. */
  zampa(i, v) { return this.ossa[i < 2 ? MANO[i] : PIEDE[i - 2]].getWorldPosition(v) }
  muso(v) { return this.ossa[MAND].getWorldPosition(v) }
  mano(e, v) { return this.ossa[MANO[e > 0 ? 1 : 0]].getWorldPosition(v) }
}
