// Come si disegnano gli animali: tutti quelli di una specie e di un livello in una chiamata sola. Le ossa di ognuno stanno in una riga
// di una tabella (una texture di numeri), la scheda grafica piega la maglia da sola. Da vicino il pelo è vero volume: la stessa maglia
// ripetuta in gusci sempre più larghi, pettinati nel verso del pelo, con le ciocche che finiscono ad altezze diverse.
import * as THREE from 'three'
import { N_OSSA, Ossatura } from './animali-corpo.js'
import { OssaturaAli } from './animali-volo.js'

const RIGHE = 80, LARGO = N_OSSA * 3
/** Fin dove e quanti: i livelli di qualità cambiano questi numeri. */
export const QUANTI = { gusci: 14, pelo: 13, pelosi: 4, fitti: 1, fitto: 7, vicini: 42, medi: 130, lontani: 700, ombre: 60 }

const NIENTE = new Float32Array(4)
let ciocche = null
/** R: quanto è lunga la ciocca; G: chiaro o scuro; B: rumore largo; A: ciuffi grossi, a onde. Si ripete senza cuciture. */
function tramaPelo(n = 512) {
  if (ciocche) return ciocche
  const d = new Uint8Array(n * n * 4), a = new Float32Array(n * n), t = new Float32Array(n * n), g = new Float32Array(n * n); let seme = 7; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647 }
  const semina = (quanti, r0, r1, h0, h1, dove, tinta) => { for (let k = 0; k < quanti; k++) {
    const x = caso() * n, y = caso() * n, r = r0 + (r1 - r0) * caso(), h = h0 + (h1 - h0) * Math.pow(caso(), 0.7), c = caso(), m = Math.ceil(r) + 1
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const e = Math.hypot(Math.floor(x) + i + 0.5 - x, Math.floor(y) + j + 0.5 - y) / r; if (e >= 1) continue; const v = h * (1 - Math.pow(e, 1.6) * 0.92), q = ((Math.floor(y) + j + n) % n) * n + ((Math.floor(x) + i + n) % n); if (v > dove[q]) { dove[q] = v; if (tinta) tinta[q] = c } }
  } }
  semina(30000, 1.3, 2.2, 0.22, 0.58, a, t) // il sottopelo, fitto e corto
  semina(9500, 1.5, 2.9, 0.55, 1.0, a, t) // i peli lunghi, che escono
  semina(700, 14, 34, 0.35, 1.0, g, null) // i ciuffi
  for (let q = 0; q < n * n; q++) { d[q * 4] = a[q] * 255; d[q * 4 + 1] = t[q] * 255; d[q * 4 + 2] = 128 + 60 * Math.sin((q % n) / n * 12.566) * Math.cos(Math.floor(q / n) / n * 12.566); d[q * 4 + 3] = g[q] * 255 }
  const x = new THREE.DataTexture(d, n, n); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 4; x.needsUpdate = true
  return (ciocche = x)
}

export async function scaricaAnimale(nome, base = `${import.meta.env.BASE_URL}animali/`) {
  const [b, mappa] = await Promise.all([fetch(`${base}${nome}.dat`).then((r) => { if (!r.ok) throw new Error(`${nome}.dat ${r.status}`); return r.arrayBuffer() }), new THREE.TextureLoader().loadAsync(`${base}${nome}.webp`)])
  const p = new Uint8Array(b, 0, 2), g = p[0] === 0x1f && p[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b // alcuni server decomprimono da soli
  const L = new DataView(g).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(g, 4, L))); let o = 4 + L; const n = T.n
  const prendi = (Tipo, q) => { const a = new Tipo(g, o, q); o += (a.byteLength + 3) & ~3; return a }
  const A = { position: new THREE.BufferAttribute(prendi(Uint16Array, n * 3), 3, true), uv: new THREE.BufferAttribute(prendi(Uint16Array, n * 2), 2, true) }
  // normali e verso a tre byte: si allargano a quattro, come vogliono le schede grafiche
  const quattro = (a) => { const q = new Int8Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = a[i * 3]; q[i * 4 + 1] = a[i * 3 + 1]; q[i * 4 + 2] = a[i * 3 + 2] } return q }
  const nor = quattro(prendi(Int8Array, n * 3)), ver = quattro(prendi(Int8Array, n * 3)), pelo = prendi(Uint8Array, n), mat = prendi(Uint8Array, n), pm = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { pm[i * 4] = pelo[i]; pm[i * 4 + 1] = mat[i] * 20 }
  const ib = new THREE.InterleavedBuffer(nor, 4), iv = new THREE.InterleavedBuffer(ver, 4)
  A.normal = new THREE.InterleavedBufferAttribute(ib, 3, 0, true); A.verso = new THREE.InterleavedBufferAttribute(iv, 3, 0, true); A.pelo = new THREE.BufferAttribute(pm, 4, true)
  A.osso = new THREE.BufferAttribute(prendi(Uint8Array, n * 4), 4, false); A.osso.gpuType = THREE.IntType; A.peso = new THREE.BufferAttribute(prendi(Uint8Array, n * 4), 4, true)
  mappa.colorSpace = THREE.SRGBColorSpace; mappa.flipY = false; mappa.anisotropy = 4
  return { ...T, attributi: A, indici: T.lod.map((q) => new THREE.BufferAttribute(prendi(Uint16Array, q * 3), 1)), mappa }
}

const PIEGA = /* glsl */`
  uniform highp sampler2D uOssa; uniform vec4 uScatola; uniform float uPelo;
  attribute vec3 verso; attribute vec4 pelo, peso; attribute uvec4 osso; attribute vec4 chi, ferita; // chi: riga, guscio (0–1), tinta, sangue; ferita: dove (nel modello) e quanto larga
  varying vec4 vChi; varying vec2 vPelo;
  mat4x3 unOsso(uint i,int r){ int b=int(i); vec4 a=texelFetch(uOssa,ivec2(b*3,r),0), c=texelFetch(uOssa,ivec2(b*3+1,r),0), d=texelFetch(uOssa,ivec2(b*3+2,r),0); return mat4x3(a.x,c.x,d.x, a.y,c.y,d.y, a.z,c.z,d.z, a.w,c.w,d.w); }
  mat4x3 piega(){ int r=int(chi.x+.5); mat4x3 m=unOsso(osso.x,r)*peso.x; if(peso.y>0.) m+=unOsso(osso.y,r)*peso.y; if(peso.z>0.) m+=unOsso(osso.z,r)*peso.z; if(peso.w>0.) m+=unOsso(osso.w,r)*peso.w; return m; }`
const VARIE = 'varying vec3 vPett; varying vec4 vOcchio; varying float vSangue;'

export class Disegno {
  constructor(scena) {
    this.scena = scena; this.dati = new Float32Array(LARGO * RIGHE * 4); this.tex = new THREE.DataTexture(this.dati, LARGO, RIGHE, THREE.RGBAFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.needsUpdate = true
    this.radice = new THREE.Group(); this.radice.name = 'animali'; this.radice.userData.senzaPiede = true; scena.add(this.radice); this.specie = new Map(); this.righe = 0; this.accanto = new Float64Array(9).fill(1e9)
    this.U = { uOssa: { value: this.tex }, uCiocche: { value: tramaPelo() }, uBrilla: { value: 0 }, uVento: { value: new THREE.Vector4() } } // uBrilla: di notte gli occhi rimandano la luce
  }
  /** I materiali di una specie: pelle (col pelo solo dipinto) e gusci di pelo. */
  materiale(F, guscio) {
    const m = new THREE.MeshStandardMaterial({ map: F.mappa, roughness: 0.92, metalness: 0, envMapIntensity: 0.9 }), U = { ...this.U, uScatola: { value: new THREE.Vector4(...F.da, F.scala) }, uPelo: { value: F.pelo }, uIride: { value: new THREE.Color().setRGB(...(F.iride ?? [0.05, 0.02, 0.008])) }, uPupilla: { value: F.pupilla ?? 1 } }
    // la trasparenza dei peli decide solo la copertura: se finisse nell'immagine, da lì si vedrebbe la pagina dietro al gioco (puntini chiari)
    if (guscio) { m.alphaToCoverage = true; m.alphaTest = 0.02; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PIEGA}\n${VARIE}\nuniform vec4 uVento; uniform float uBrilla;`)
        .replace('#include <beginnormal_vertex>', `mat4x3 MP=piega(); vec3 pett=normalize(mat3(MP)*verso+vec3(0.,1e-4,0.)); vec3 objectNormal=normalize(mat3(MP)*normal);`)
        .replace('#include <begin_vertex>', `vec3 qui=position*uScatola.w+uScatola.xyz; vec3 transformed=MP*vec4(qui,1.); vChi=chi; vPelo=vec2(pelo.x,pelo.y*12.75); vPett=normalMatrix*pett;
          { vec3 g=normalize(verso), l=normalize(cross(vec3(0.,1.,0.),g)+vec3(1e-4,0.,0.)); vOcchio=vec4(dot(normal,l),dot(normal,cross(g,l)),dot(normal,g),objectNormal.y); }
          if(uBrilla>0.&&vPelo.y>3.5&&vPelo.y<4.5) transformed+=objectNormal*uBrilla*clamp(-(modelViewMatrix*vec4(transformed,1.)).z-3.,0.,60.)*.0011;   // al buio, da lontano, restano due punti accesi
          vSangue=chi.w*(1.-smoothstep(.25,1.,distance(qui,ferita.xyz)/max(ferita.w,.001)));
          ${guscio ? 'float hG=chi.y, lG=pelo.x*uPelo*length(MP[1]); transformed+=objectNormal*lG*hG*(1.-.40*hG)*.70+pett*lG*hG*(.35+.95*hG)-vec3(0.,.16*lG*hG*hG,0.)+uVento.xyz*lG*hG*hG*(.6+.4*sin(uVento.w+dot(transformed,vec3(9.,5.,7.))));' : ''}`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vChi; varying vec2 vPelo; ${VARIE} uniform sampler2D uCiocche; uniform vec3 uIride; uniform float uPupilla, uBrilla;`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          // il verso del pelo dentro la trama: il rumore si stira lungo il pelo e diventa ciocche, non puntini
          vec2 lungoPelo; { vec3 dx=dFdx(vViewPosition), dy=dFdy(vViewPosition), t=normalize(vPett); float a=dot(dx,dx), b=dot(dx,dy), c=dot(dy,dy), u=-dot(t,dx), w=-dot(t,dy), D=max(a*c-b*b,1e-14); lungoPelo=(dFdx(vMapUv)*(c*u-b*w)+dFdy(vMapUv)*(a*w-b*u))/D; float l=length(lungoPelo); lungoPelo*=min(1.,3./max(l,1e-4)); }
          vec2 uvC=vMapUv*${((F.fitto ?? 9) / 2).toFixed(2)}, passoC=lungoPelo*${((F.fitto ?? 9) / 2 * (F.scala ?? 1) * 0.0055).toFixed(5)}; vec4 cio=texture2D(uCiocche,uvC);
          { vec4 c1=texture2D(uCiocche,uvC+passoC), c2=texture2D(uCiocche,uvC-passoC)${guscio ? '; cio.g=clamp(.5+((cio.g+c1.g+c2.g)/3.-.5)*1.35,0.,1.); cio.r=mix(cio.r,(cio.r+c1.r+c2.r)/3.,.45)' : ', c3=texture2D(uCiocche,uvC+passoC*2.), c4=texture2D(uCiocche,uvC-passoC*2.); cio.g=clamp(.5+((cio.g+c1.g+c2.g+c3.g+c4.g)/5.-.5)*1.5,0.,1.); cio.r=(cio.r+c1.r+c2.r+c3.r+c4.r)/5.'}; }
          float ciuffo=texture2D(uCiocche,vMapUv*${((F.fitto ?? 9) / 5).toFixed(2)}+.37).a;
          float eOcchio=step(3.5,vPelo.y)*step(vPelo.y,4.5), umido=smoothstep(.4,.8,vPelo.y)*step(vPelo.y,1.5), duro=step(1.5,vPelo.y)*step(vPelo.y,3.5), pelle=step(8.5,vPelo.y)*step(vPelo.y,9.5)+step(11.5,vPelo.y)*.7, ePelo=step(.012,vPelo.x)*(1.-eOcchio);
          diffuseColor.rgb*=1.+vChi.z*(1.-eOcchio);
          ${guscio ? `if(vPelo.x<.012||eOcchio>.5) discard; float hG=vChi.y, lungo=cio.r*(.66+.46*ciuffo); diffuseColor.a=smoothstep(-.12,.07,lungo-hG); if(diffuseColor.a<.05) discard;
          diffuseColor.rgb*=(.42+1.00*smoothstep(0.,.85,hG))*(.82+.40*cio.g)*(.88+.22*ciuffo);`
    : 'diffuseColor.rgb*=mix(1.,(.86+.22*cio.g+.18*cio.r)*(.90+.16*ciuffo),ePelo);'}
          if(vSangue>.01){ float bagna=smoothstep(.62,.30,(1.-vSangue)*.8+cio.b*.25+(.5-cio.r)*.35); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.004,.004)*(.6+.8*cio.g),bagna*.93*(1.-eOcchio)); umido=max(umido,bagna*.6); }
          vec3 brillaO=vec3(0.);
          if(eOcchio>.5){ float R=length(vOcchio.xy), P=length(vec2(vOcchio.x/uPupilla,vOcchio.y*(uPupilla>1.5?1.5:1.)))/.27, raggi=.72+.56*fract(sin(floor(atan(vOcchio.y,vOcchio.x)*14.)*43.7)*91.3);
            vec3 iri=uIride*raggi*(1.1+1.2*smoothstep(.6,.25,R)); iri=mix(vec3(.003),iri,smoothstep(.85,1.12,P)); iri=mix(iri,vec3(.008,.006,.005),smoothstep(.62,.74,R)); diffuseColor.rgb=mix(iri,vec3(.05,.035,.03),smoothstep(.80,.92,R))*(1.-.65*smoothstep(.15,.62,vOcchio.y));
            { float verso=max(dot(normalize(vViewPosition),normalize(vNormal)),0.); brillaO=uBrilla*vec3(.75,1.25,.50)*(smoothstep(.25,.9,verso)*2.2+.25); } }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 Tp=normalize(vPett-normal*dot(vPett,normal)+vec3(1e-5)), Bp=cross(normal,Tp);
          normal=normalize(normal+ePelo*(Tp*(cio.g-.5)*.42+Bp*((cio.g-.5)*.5+(ciuffo-.55)*.75))+umido*(1.-ePelo)*(Tp*(cio.r-.4)*.5+Bp*(cio.g-.5)*.4));`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(mix(roughnessFactor,.27,umido),.46,duro),.30,pelle*.8); if(eOcchio>.5) roughnessFactor=.045;')
        .replace('#include <opaque_fragment>', `
          { float vv=clamp(dot(normal,normalize(vViewPosition)),0.,1.), luce=dot(reflectedLight.directDiffuse,vec3(.333))/max(.012,dot(diffuseColor.rgb,vec3(.333)));
            outgoingLight+=reflectedLight.indirectDiffuse*(.18+1.05*(.5-.5*vOcchio.w))*(1.-eOcchio);   // la neve rimanda la luce da sotto
            outgoingLight+=diffuseColor.rgb*pow(1.-vv,3.)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*1.1*ePelo;   // il pelo si accende di taglio
            #if NUM_DIR_LIGHTS > 0
            if(ePelo>.5){ vec3 Lp=directionalLights[0].direction, Hp=normalize(Lp+normalize(vViewPosition)); float t1=dot(normalize(Tp+normal*(.10+.25*(cio.g-.5))),Hp), t2=dot(normalize(Tp-normal*.18),Hp);
              outgoingLight+=luce*(pow(max(1.-t1*t1,0.),42.)*.030+pow(max(1.-t2*t2,0.),11.)*.42*diffuseColor.rgb)${guscio ? '*smoothstep(.15,.9,vChi.y)' : '*.7'}; }
            #endif
            outgoingLight+=brillaO; }
          #include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => `animale${guscio ? 'G' : ''}${F.fitto ?? 9}`; return m
  }
  ombra(F) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), U = { ...this.U, uScatola: { value: new THREE.Vector4(...F.da, F.scala) }, uPelo: { value: F.pelo } }
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PIEGA}`).replace('#include <begin_vertex>', 'mat4x3 MP=piega(); vec3 transformed=MP*vec4(position*uScatola.w+uScatola.xyz,1.); vChi=chi; vPelo=vec2(0.);') }
    m.customProgramCacheKey = () => 'animaleOmbra'; return m
  }
  /** Una specie pronta da disegnare. */
  aggiungi(F, S) {
    const maglia = (lod, quanti, mat, ombra) => {
      const g = new THREE.InstancedBufferGeometry(); for (const [n, a] of Object.entries(F.attributi)) g.setAttribute(n, a); g.setIndex(F.indici[Math.min(lod, F.indici.length - 1)])
      const chi = new THREE.InstancedBufferAttribute(new Float32Array(quanti * 4), 4); chi.setUsage(THREE.DynamicDrawUsage); g.setAttribute('chi', chi); const fer = new THREE.InstancedBufferAttribute(new Float32Array(quanti * 4), 4); fer.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ferita', fer); g.instanceCount = 0
      const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.matrixAutoUpdate = false; o.castShadow = !!ombra; o.receiveShadow = true; o.userData.senzaPiede = true; if (ombra) o.customDepthMaterial = ombra; o.visible = false; this.radice.add(o); return { o, g, chi, fer, n: 0, max: quanti }
    }
    const pelle = this.materiale(F, false), guscio = this.materiale(F, true), om = this.ombra(F)
    const X = { F, S, O: F.uccello ? new OssaturaAli(F.giunti, S) : new Ossatura(F.giunti, S), livelli: [maglia(0, 12, pelle, om), maglia(1, 40, pelle, om), maglia(2, 60, pelle, null)], gusci: [maglia(F.lodGusci ?? 0, 4 * 24, guscio, null), maglia(1, 8 * 24, guscio, null)] }
    this.specie.set(F.nome, X); return X
  }
  /** Comincia un quadro: da qui si contano le righe. (x, y, z): vicino a chi guarda, per non perdere decimali. */
  comincia(x, y, z) { this.righe = 0; this.ox = Math.round(x); this.oy = Math.round(y); this.oz = Math.round(z); for (const X of this.specie.values()) { for (const L of X.livelli) L.n = 0; X.gusci[0].n = X.gusci[1].n = 0 }
    const V = this.accanto; this.primi = (V[QUANTI.fitti - 1] + V[QUANTI.fitti]) / 2; this.secondi = (V[QUANTI.pelosi - 1] + V[QUANTI.pelosi]) / 2; V.fill(1e9) } // chi era più vicino nel fotogramma prima ha la maglia fitta e il pelo
  /** Un animale: corpo già in posa, distanza da chi guarda, tinta (−0,2…0,2), sporco di sangue (0–1). */
  metti(X, corpo, dist, tinta = 0, sporco = 0, fe = NIENTE) {
    if (this.righe >= RIGHE) return false
    const V = this.accanto; for (let i = 0, d = dist; i < V.length; i++) if (d < V[i]) { const q = V[i]; V[i] = d; d = q }
    const lod = dist < QUANTI.fitto && dist < this.primi ? 0 : dist < QUANTI.vicini * 1.6 ? 1 : 2, L = X.livelli[lod]; if (L.n >= L.max) return false
    const r = this.righe++; corpo.scrivi(this.dati, r * LARGO * 4, this.ox, this.oy, this.oz); L.fer.setXYZW(L.n, fe[0], fe[1], fe[2], fe[3]); L.chi.setXYZW(L.n++, r, 0, tinta, sporco)
    if (dist < QUANTI.pelo && dist < this.secondi) { const n = Math.max(6, Math.round(QUANTI.gusci * (1 - 0.5 * dist / QUANTI.pelo))), G = X.gusci[lod]; for (let i = 1; i <= n && G.n < G.max; i++) { G.fer.setXYZW(G.n, fe[0], fe[1], fe[2], fe[3]); G.chi.setXYZW(G.n++, r, i / n, tinta, sporco) } }
    return true
  }
  finisci() {
    this.radice.position.set(this.ox, this.oy, this.oz); this.radice.updateMatrixWorld(true)
    const manda = (L) => { L.o.visible = L.n > 0; L.g.instanceCount = L.n; if (L.n) { L.chi.clearUpdateRanges(); L.chi.addUpdateRange(0, L.n * 4); L.chi.needsUpdate = true; L.fer.clearUpdateRanges(); L.fer.addUpdateRange(0, L.n * 4); L.fer.needsUpdate = true; L.o.matrixWorld.copy(this.radice.matrixWorld) } }
    for (const X of this.specie.values()) { for (let i = 0; i < 3; i++) manda(X.livelli[i]); manda(X.gusci[0]); manda(X.gusci[1]) }
    if (this.righe) this.tex.needsUpdate = true
  }
}
