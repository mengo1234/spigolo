// Le macchine: ferme nei parcheggi e davanti ai garage, e quelle che vanno per strada (src/traffico.js). Otto modelli generici senza marca di
// Comrade1280 (CC BY 4.0, vedi public/auto/LICENZE.md), preparati da strumenti/macchine.mjs, ognuno in tre livelli: quello che serve lo decide la distanza.
// Una maglia a istanze per modello e livello, per tutto il paese; colore, targa, quanta neve e quanto sale li mette lo shader.
import * as THREE from 'three'
import { ADESSO } from './edifici-livelli.js'
import { modellata, officina as O } from './folla.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const COLORI = [0xaeb4ba, 0x0d0f12, 0x5b656d, 0x8f1414, 0x143a78, 0x24292f, 0xe9e9e6, 0x123d31, 0xf1f1ee, 0x3a4c5c, 0x7d8286, 0x55161f]
/** Quante ce ne sono in giro, nell'ordine di macchine.json (compatta, due volumi, berlina, familiare, suv, furgoncino, pick-up, fuoristrada). */
const QUALE = [0, 0, 1, 1, 1, 1, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7], VIA = 480
/** Per livello di qualità: fin dove il modello pieno, quanti al massimo, fin dove quello di mezzo. */
const QUANTO = { leggera: [0, 0, 12], media: [11, 3, 20], alta: [14, 3, 26], ultra: [24, 8, 50] }
// di che cosa è ogni punto (l'ordine è quello di strumenti/macchine.mjs)
const RUOTA = 2, TARGHE = 18, IN_MOTO = 18, GUIDA = [[0, 57], [1, 62], [0, 131], [1, 206], [2, 88], [3, 40]] // chi c'è dentro: posa e vestito (gli ultimi due siedono accanto)
let file
const radice = () => (import.meta.env?.BASE_URL ?? '/') + 'auto/', immagine = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
const foglio = async (nome, colori) => { const t = new THREE.Texture(await immagine.loadAsync(`${radice()}${nome}.webp`)); t.flipY = false; if (colori) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ADESSO.filtro; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t }
const carica = () => (file ??= Promise.all(['json', 'bin'].map((e) => fetch(`${radice()}macchine.${e}`).then((r) => { if (!r.ok) throw new Error(`macchine.${e}: ${r.status}`); return e === 'json' ? r.json() : r.arrayBuffer() }))).then(async ([d, b]) => {
  let o = 0; const M = d.map((m) => ({ ...m, livelli: m.livelli.map(({ v, i, vetri }) => {
    const p = new Int16Array(b, o, v * 4); o += v * 8; const n = new Int16Array(b, o, v * 4); o += v * 8; const t = new Uint16Array(b, o, v * 2); o += v * 4; const I = new Uint16Array(b, o, i); o += i * 2 + (i % 2) * 2
    const P = new Float32Array(v * 3), c = new Float32Array(v * 4) // c: di che è fatto, spessore della neve, e per le ruote il centro (y, z)
    for (let k = 0; k < v; k++) {
      const q = n[k * 4 + 3], z = p[k * 4 + 2] / 10000
      n[k * 4 + 3] = 0
      for (let j = 0; j < 3; j++) P[k * 3 + j] = p[k * 4 + j] / 10000
      const centro = m.ruote?.[(z > 0 ? 0 : 2) + (p[k * 4] > 0 ? 1 : 0)]
      const a = m.assi[z > 0 ? 0 : 1], y0 = centro?.[1] ?? a[0], z0 = centro?.[2] ?? a[1]
      const gira = q === RUOTA && Math.hypot(P[k * 3 + 1] - y0, z - z0) < (centro?.[3] ?? a[2]) * 1.05
      c.set([q, p[k * 4 + 3] / 10000, gira ? y0 : 0, z0], k * 4)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2, true)); g.setAttribute('fatto', new THREE.BufferAttribute(c, 4)); g.setIndex(new THREE.BufferAttribute(I, 1))
    g.addGroup(0, i - vetri, 0); if (vetri) g.addGroup(i - vetri, vetri, 1); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, m.alto / 2, 0), Math.hypot(m.lungo, m.largo, m.alto) / 2 + 0.1); return g
  }) }))
  await Promise.all(M.map(async (m) => { const [t, q] = await Promise.all([foglio(m.nome, true), foglio(m.nome + '-dati')]); m.materiali = materiali(t, q, m.assi, m.ruote) })); return M
}))
/** Targhe inventate: hanno lettere (I, O, Q, U) che su quelle vere non ci sono mai. */
function targhe() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), L = 'IOQU', l = (k) => L[Math.floor(caso(k, 21) * 4)]
  for (let k = 0; k < TARGHE; k++) { const x = (k % 2) * 256, y = Math.floor(k / 2) * 56; g.fillStyle = '#e9ebe8'; g.fillRect(x, y, 256, 56); g.fillStyle = '#1d3f94'; g.fillRect(x, y, 22, 56); g.fillRect(x + 234, y, 22, 56); g.fillStyle = '#111'; g.font = 'bold 46px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${l(k)}${l(k + 50)} ${100 + Math.floor(caso(k, 5) * 899)} ${l(k + 90)}${l(k + 130)}`, x + 128, y + 30, 202) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
let TARGHE_
/** Due materiali con lo stesso shader: i pieni e, solo da vicino, i vetri trasparenti con l'abitacolo dietro. */
function materiali(tinte, dati, assi, ruote) {
  // I centri sono già misurati dal generatore. Le vecchie tabelle in cache
  // hanno solo gli assi, con il perno trasversale originale a 68 cm.
  const avantreno = new THREE.Vector3(ruote?.[0][0] ?? -.68, ruote?.[1][0] ?? .68, 1 / (assi[0][1] - assi[1][1]))
  const u = { tinte: { value: tinte }, dati: { value: dati }, targhe: (TARGHE_ ??= { value: targhe() }), assi: { value: new THREE.Vector4(assi[0][1], assi[1][1], assi[0][0], assi[0][2]) }, avantreno: { value: avantreno } }
  return [false, true].map((vetri) => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.035, side: vetri ? THREE.FrontSide : THREE.DoubleSide, transparent: vetri, depthWrite: !vetri })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 avantreno; attribute vec4 fatto, moto; attribute vec2 neve; varying vec3 vTin, vPos; varying vec4 vChe, vLuci; varying vec2 vFog;')
        .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal.xyz; bool gira=fatto.x>1.5&&fatto.x<2.5&&fatto.z>0.; float cR=cos(moto.x), sR=sin(moto.x), cS=cos(moto.y), sS=sin(moto.y);
          float perno=0.;
          if(gira){
            objectNormal.yz=vec2(cR*objectNormal.y-sR*objectNormal.z,sR*objectNormal.y+cR*objectNormal.z);
            if(fatto.w>0.){
              // Ackermann. I prolungamenti dei due assi di sterzo si incontrano sullo stesso centro di curva.
              perno=position.x<0. ? avantreno.x : avantreno.y;
              vec2 sterzo=normalize(vec2(cS-perno*avantreno.z*sS,sS));
              cS=sterzo.x; sS=sterzo.y;
              objectNormal.xz=vec2(cS*objectNormal.x+sS*objectNormal.z,cS*objectNormal.z-sS*objectNormal.x);
            }
          }`)
        .replace('#include <begin_vertex>', `vec3 transformed=position;
          if(gira){ vec2 q=position.yz-fatto.zw; transformed.yz=fatto.zw+vec2(cR*q.x-sR*q.y,sR*q.x+cR*q.y); if(fatto.w>0.){ vec2 h=vec2(position.x-perno,transformed.z-fatto.w); transformed.xz=vec2(perno,fatto.w)+vec2(cS*h.x+sS*h.y,cS*h.y-sS*h.x); } }
          if(fatto.x>4.5) transformed.y+=neve.x>0.?fatto.y*neve.x*.1:-.06;
          // Coordinate del battistrada prima del rotolamento e della sterzata.
          float centroX=position.x<0. ? avantreno.x : avantreno.y;
          vTin=instanceColor; vChe=vec4(fatto.x,neve,position.x-centroX); vPos=position; vFog=uv;
          vLuci=vec4(position.yz-fatto.zw,moto.zw);`).replace('#include <color_vertex>', '')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D tinte, dati, targhe; uniform vec4 assi; varying vec3 vTin, vPos; varying vec4 vChe, vLuci; varying vec2 vFog;
          float hA(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
          float nA(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hA(i),hA(i+vec3(1,0,0)),f.x),mix(hA(i+vec3(0,1,0)),hA(i+vec3(1,1,0)),f.x),f.y),mix(mix(hA(i+vec3(0,0,1)),hA(i+vec3(1,0,1)),f.x),mix(hA(i+vec3(0,1,1)),hA(i+vec3(1,1,1)),f.x),f.y),f.z); }
          // quello che la carrozzeria specchia: il cielo della scena, una fascia scura di monti e boschi, la neve per terra
          vec3 specchiata(vec3 c, vec3 v, vec3 n){ vec3 r=inverseTransformDirection(reflect(-v,n),viewMatrix); float a=atan(r.z,r.x), m=.17+.07*sin(a*3.+1.)+.045*sin(a*7.+2.)+.02*sin(a*31.); float monti=smoothstep(m+.03,m-.03,r.y)*smoothstep(-.06,.0,r.y); return mix(c*mix(.24,1.,smoothstep(-.03,.03,r.y)),vec3(.035,.045,.06)+c*.12,monti*.85)*1.9; }`)
        .replace('#include <color_fragment>', `float che=floor(vChe.x+.5), bianco=step(4.5,che), eVetro=(che==1.)?1.:0.; vec3 qA=vPos+vChe.z*31.; float dentroA=(gl_FrontFacing||che>1.5)?0.:1.;
          vec4 dA=vec4(texture2D(dati,vFog).rgb,1.); vec3 tA=texture2D(tinte,vFog).rgb; float vernice=che<.5?dA.b:0.; tA=mix(tA,tA*vTin*1.18,vernice); if(che==0.) tA*=mix(.75,1.,vernice);
          float n1=nA(qA*5.), n2=nA(qA*23.), n3=nA(vec3(qA.x*6.,qA.y*55.,qA.z*30.)), nz=n1*.55+n2*.45;
          // il sale: una fascia bassa, i ventagli dietro le ruote, il velo sulla coda
          float dF=vPos.z-assi.x, dR=vPos.z-assi.y, ven=max(exp(-pow((dF+.42)/.34,2.)),exp(-pow((dR+.40)/.32,2.))*.8)*step(.55,abs(vPos.x)), coda=smoothstep(assi.y-.55,assi.y-1.,vPos.z);
          float sale=(1.-bianco)*clamp(smoothstep(.62,.16,vPos.y+(n1-.5)*.35-ven*.34-coda*.28)+coda*.18*n1,0.,1.)*(che==2.?.55:1.)*(.3+.6*vChe.z)*(.62+.6*n2*n3+.25*n2);
          if(che==1.){ tA=vec3(.012,.016,.018); sale=.10*n1*n1*(.4+vChe.z)+sale*.4; } dA=che==1.?vec4(.25,0.,0.,1.):che==3.?vec4(.12,.1,0.,1.):che==4.?vec4(.45,0.,0.,1.):dA;
          if(che==4.){ float kA=floor(vChe.z*${TARGHE - 0.01}); tA=texture2D(targhe,vec2((mod(kA,2.)+vFog.x)*.5,1.-(floor(kA/2.)+1.-vFog.y)*56./512.)).rgb; sale*=.5; }
          // neve incrostata nei passaruota e sulle gomme
          float crosta=(1.-bianco)*step(.5,abs(vPos.x))*((che==2.)?smoothstep(.62,.78,n1*.6+n2*.5)*.8*smoothstep(assi.w*.86,assi.w*.97,length(vPos.yz-vec2(assi.z,vPos.z>0.?assi.x:assi.y))):0.);
          if(che==2. && length(vViewPosition)<10. && length(vLuci.xy)>.90*assi.w){
            // 64 tasselli a V, canali longitudinali e neve rimasta nei solchi.
            float vicino=1.-smoothstep(2.,10.,length(vViewPosition));
            float gomma=smoothstep(.90,.97,length(vLuci.xy)/assi.w)*vicino;
            float x=abs(vChe.w)/assi.w;
            float giro=atan(vLuci.x,vLuci.y)*10.185916;
            float taglio=abs(fract(giro-3.85*x+.22*step(.12,x))-.5);
            float solco=1.-smoothstep(.055,.15,taglio);
            solco=max(solco,1.-smoothstep(.009,.028,abs(x-.12)));
            float bordo=1.-smoothstep(.018,.07,abs(taglio-.16));
            tA=mix(tA,tA*.24,solco*gomma)+vec3(.014)*bordo*gomma;
            dA.r=mix(dA.r,.82,gomma);
            sale*=1.-gomma*(.42+.44*solco);
            crosta*=mix(1.,.08+solco*.65,gomma);
          }
          if(bianco>.5) tA=vec3(.84,.885,.95)*(.95+.08*nz);
          diffuseColor.rgb=mix(mix(tA,vec3(.36,.345,.32)*(.8+.4*n2),sale*.85),vec3(.8,.84,.9),crosta)*(1.-.85*dentroA);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bianco>.5?.94:mix(max(dA.r,vernice*.42),.9,max(sale,crosta));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(bianco>.5||che==1.)?0.:max(dA.g,vernice*.28)*(1.-sale)*(1.-crosta)*(1.-dentroA);')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if(che==3.&&vLuci.z>0.){ float bi=min(tA.r,min(tA.g,tA.b)), ro=max(0.,tA.r-tA.g*1.6); totalEmissiveRadiance+=vPos.z>0.?vec3(1.,.95,.84)*bi*bi*7.*vLuci.z:vec3(1.,.03,.02)*ro*(1.2+5.*vLuci.w)*vLuci.z; }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=max(vernice,max(eVetro,che==3.?1.:0.))*(1.-sale*.92)*(1.-dentroA)*(1.-bianco);')
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n clearcoatRadiance=specchiata(clearcoatRadiance,geometryViewDir,geometryClearcoatNormal); if(dA.g>.6&&che<2.5){ radiance=specchiata(radiance,geometryViewDir,normal); radiance=mix(radiance,vec3(dot(radiance,vec3(.3,.5,.2))),.6); } \n#endif')
      if (vetri) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rifl=clamp(max(clearcoatSpecularDirect.g+clearcoatSpecularIndirect.g,0.)*1.6,0.,1.), velo=mix(vPos.z<assi.y+1.1?.66:.36,.9,sale); diffuseColor.a=velo+(1.-velo)*rifl; outgoingLight=(totalDiffuse*velo+(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat)/max(diffuseColor.a,.02);\n#include <opaque_fragment>`)
    }
    m.customProgramCacheKey = () => 'macchine' + vetri; return m
  })
}
/** L'ombra morbida sotto la scocca: un rettangolo sfumato steso a terra. */
const sotto = () => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; void main(){ vec2 d=smoothstep(vec2(1.),vec2(.45,.62),abs(q)); gl_FragColor=vec4(.02,.03,.06,.7*d.x*d.y); }' }); return [g, m] }

const POSA = new THREE.Matrix4(), SEDUTO = new THREE.Matrix4(), SFERA = new THREE.Sphere(), PUNTO = new THREE.Vector3()
const aspetto = (seme) => ({ k: QUALE[Math.floor(caso(seme, 9) * QUALE.length)], c: new THREE.Color(COLORI[Math.floor(caso(seme, 7) * COLORI.length)]), neve: caso(seme, 3) > 0.4 ? 0.45 + 0.75 * caso(seme, 5) : 0, s: caso(seme, 11) })

export class Macchine {
  constructor(gruppo) { this.gruppo = gruppo; this.posti = []; this.celle = new Map(); this.da = [1e9, 1e9] }
  /** Un posto: { m: Matrix4 (posa e misura), seme }. */
aggiungi(posti) { for (const { m, seme } of posti) { const e = m.elements, p = { ...aspetto(seme), m, x: e[12], z: e[14], moto: [0, 0, 0, 0] }, k = Math.floor(p.x / 16) * 8192 + Math.floor(p.z / 16); this.posti.push(p); let q = this.celle.get(k); if (!q) this.celle.set(k, (q = [])); q.push(p) } }
  /** Una macchina che andrà per strada: posa da riempire a ogni passo, moto = [giro ruote, sterzo, luci, freno]. */
  nuova(seme) { const a = aspetto(seme); return { ...a, neve: caso(seme, 13) > 0.75 ? 0.3 : 0, s: 0.35 + 0.65 * a.s, m: new THREE.Matrix4(), x: 0, z: 0, moto: [0, 0, 1, 0], modello: this.modelli[a.k], chi: [Math.floor(caso(seme, 15) * 4), caso(seme, 17) > 0.6 ? 4 + Math.floor(caso(seme, 19) * 2) : -1] } }
  /** Contro una macchina ferma: il punto da cui allontanarsi, sull'asse lungo. */
  urto(x, z) {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of this.celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) {
      const e = p.m.elements, u = (x - p.x) * e[8] + (z - p.z) * e[10], v = (x - p.x) * e[0] + (z - p.z) * e[2]; if (Math.abs(v) < 1.3 && Math.abs(u) < 2.6) { const a = Math.max(-1.3, Math.min(1.3, u)); return [p.x + e[8] * a, p.z + e[10] * a] }
    }
    return null
  }
  /** Quando chi guarda si è mosso di qualche metro si rifanno i conti: vicino il modello pieno, poi due più leggeri, oltre VIA niente. */
  aggiorna(x, z) {
    if (!this.posti.length || (Math.abs(x - this.da[0]) < 4 && Math.abs(z - this.da[1]) < 4)) return
    if (!this.maglie) { if (this.chiesto) return; if (!this.posti.some((p) => Math.hypot(p.x - x, p.z - z) < VIA + 250)) return; this.chiesto = true; return carica().then((M) => { this.monta(M); this.aggiorna(x, z) }).catch((e) => console.warn('[macchine]', e)) }
    this.da = [x, z]; const [pieno, quante, medio] = QUANTO[ADESSO.nome] ?? QUANTO.media, L = this.maglie.map((q) => q.map(() => [])), ombre = []
    const vicine = this.posti.map((p) => [Math.hypot(p.x - x, p.z - z), p]).filter(([d]) => d < VIA).sort((a, c) => a[0] - c[0])
    vicine.forEach(([d, p], i) => { const l = d < pieno && i < quante ? 0 : d < medio ? 1 : 2; L[p.k][l].push(p); if (l < 2) L[p.k][3].push(p); if (d < 120) ombre.push(p) })
    L.forEach((q, k) => q.forEach((lista, l) => this.riempi(this.maglie[k][l], lista))); const o = this.sotto; o.ferme = o.count = ombre.length; o.visible = !!o.count; ombre.forEach((p, i) => o.setMatrixAt(i, this.pianta(p))); o.instanceMatrix.needsUpdate = true
  }
  scrivi(o, i, p) { o.setMatrixAt(i, p.m); o.setColorAt(i, p.c); o.neve.setXY(i, p.neve, p.s); o.moto.setXYZW(i, ...p.moto) }
  riempi(o, lista) {
    o.ferme = Math.min(lista.length, o.posti); for (let i = 0; i < o.ferme; i++) this.scrivi(o, i, lista[i]); o.count = o.ferme; if (o.ferme) o.computeBoundingSphere(); else o.boundingSphere = new THREE.Sphere(new THREE.Vector3(), -1); o.base = o.boundingSphere.clone(); this.chiudi(o, o.ferme)
  }
  chiudi(o, n) { o.visible = !!n; for (const a of [o.instanceMatrix, o.instanceColor, o.neve, o.moto]) a.needsUpdate = true; if (o.ombra) { o.quante = n; o.count = 0 } else o.count = n }
  /** A ogni fotogramma: le macchine in marcia si accodano alle ferme nelle stesse maglie, con chi guida dentro quelle vicine. */
  muovi(lista, x, z) {
    if (!this.maglie || (!lista.length && !this.mosse)) return
    this.mosse = lista.length; const [pieno, , medio] = QUANTO[ADESSO.nome] ?? QUANTO.media, dentro = GUIDA.map(() => []), uso = new Map()
    const metti = (o, p) => { const i = o.ferme + (uso.get(o) ?? 0); if (i >= o.posti + IN_MOTO) return; uso.set(o, i - o.ferme + 1); this.scrivi(o, i, p); (o.boundingSphere ??= new THREE.Sphere()).copy(uso.get(o) > 1 ? o.boundingSphere : o.base).union(SFERA.set(PUNTO.set(p.x, p.m.elements[13] + 0.7, p.z), 3.2)) }
    let ombre = this.sotto.ferme ?? 0
    for (const p of lista) {
      const d = Math.hypot(p.x - x, p.z - z), l = d < pieno ? 0 : d < medio * 1.3 ? 1 : 2; metti(this.maglie[p.k][l], p); if (l < 2) metti(this.maglie[p.k][3], p)
      if (d < 120) this.sotto.setMatrixAt(ombre++, this.pianta(p)); if (d < Math.max(pieno, 22) && this.modelli[p.k].volante) { dentro[p.chi[0]].push([p, 1]); if (p.chi[1] > 0) dentro[p.chi[1]].push([p, -1]) }
    }
    const prima = this.usate ?? new Set(); this.usate = new Set(uso.keys()); for (const o of new Set([...prima, ...this.usate])) this.chiudi(o, o.ferme + (uso.get(o) ?? 0))
    if (this.sotto.visible = ombre > 0) { this.sotto.count = ombre; this.sotto.instanceMatrix.needsUpdate = true }
    dentro.forEach((q, i) => { if (q.length) this.persona(i); const o = this.gente[i]; if (!o?.isMesh) return; o.visible = q.length > 0; o.count = Math.min(q.length, 6); q.slice(0, 6).forEach(([p, lato], j) => { const [a, b, c] = this.modelli[p.k].volante; o.setMatrixAt(j, POSA.copy(p.m).multiply(SEDUTO.makeScale(0.93, 0.93, 0.93).setPosition(a * lato, b - 1.09, c - 0.37))) }); if (q.length) o.instanceMatrix.needsUpdate = true })
  }
  /** Chi guida si costruisce la prima volta che serve, nell'operaio della folla. */
  persona(i) {
    if (this.gente[i]) return; this.gente[i] = {}; const [posa, chi] = GUIDA[i]
    modellata('guida', posa, 1).then((g) => { O.indicizza(g); g.morphAttributes = {}; { const I = g.index.array, y = g.attributes.position; g.setIndex(Array.from({ length: I.length / 3 }, (_, k) => [I[k * 3], I[k * 3 + 1], I[k * 3 + 2]]).filter((t) => t.some((v) => y.getY(v) > 0.62)).flat()) } // sotto il cruscotto non si vede niente
    const m = O.materialePersona({ ...O.vestito(chi), corpo: posa % 2 ? 7 : 3, viso: posa % 2 ? 2 : [0, 1, 3][chi % 3] }), o = new THREE.InstancedMesh(g, m, 6); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; this.gruppo.add(o); this.gente[i] = o })
  }
  pianta(p) { const { largo, lungo } = this.modelli[p.k]; return POSA.copy(p.m).multiply(SEDUTO.makeScale(largo * 1.1, 1, lungo * 1.02).setPosition(0, 0.03, 0)) }
  monta(M) {
    this.modelli = M; this.gente = []; const n = M.map((_, k) => this.posti.filter((p) => p.k === k).length)
    this.maglie = M.map(({ livelli, materiali }, k) => [...livelli, livelli[1].clone()].map((g, l) => { // la quarta fa solo ombra: il modello di mezzo, contato zero quando si disegna
      const t = l ? n[k] : Math.min(n[k], 12), N = t + IN_MOTO, o = new THREE.InstancedMesh(g, materiali, N); o.posti = t; o.ferme = 0; o.base = new THREE.Sphere(new THREE.Vector3(), -1); o.setColorAt(0, new THREE.Color()); o.neve = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); o.moto = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('neve', o.neve); g.setAttribute('moto', o.moto)
      o.castShadow = o.ombra = l === 3; o.receiveShadow = true; if (l === 3) { o.onBeforeShadow = () => { o.count = o.quante }; o.onAfterShadow = () => { o.count = 0 } } o.count = 0; o.visible = false; this.gruppo.add(o); return o
    }))
    this.sotto = new THREE.InstancedMesh(...sotto(), this.posti.length + IN_MOTO); this.sotto.frustumCulled = false; this.sotto.visible = false; this.sotto.renderOrder = 1; this.gruppo.add(this.sotto)
  }
}
