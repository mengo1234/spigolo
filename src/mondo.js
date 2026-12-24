// La montagna: pista battuta, bosco, cime, mare di nubi, seggiovia, luce del mattino.
import * as THREE from 'three'
import { creaRifugio } from './rifugio.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { LUNGO, costante, rampa, RAMPA } from './pista.js'

export const SOLE = new THREE.Vector3(-0.74, 0.44, -0.42).normalize()
const FOSCHIA = new THREE.Color(0.46, 0.66, 1.02), MAX_SALTI = 12
export const MEZZA = 15 // mezza larghezza della pista, metri
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

export const centro = (s) => 11 * Math.sin(s * 0.0071) + 5 * Math.sin(s * 0.0163 + 1.3) - 4.82
const GLSL_ALTEZZA = /* glsl */`
uniform sampler2D uProf; uniform float uGobbe; uniform vec3 uSalti[${MAX_SALTI}]; uniform int uNSalti; uniform vec4 uPiano;
float centro(float s){ return 11.*sin(s*.0071)+5.*sin(s*.0163+1.3)-4.82; }
float profilo(float s){ float i=clamp(floor(s),0.,${LUNGO - 2}.); float a=texelFetch(uProf,ivec2(int(i),0),0).r, b=texelFetch(uProf,ivec2(int(i)+1,0),0).r; return a+(b-a)*(s-i); }
float rampe(float s,float l){ float h=0.; for(int k=0;k<uNSalti;k++){ float d=s-uSalti[k].x, q=abs(l-uSalti[k].y);
  if(d<-${RAMPA.lunga}.||d>.8||q>${RAMPA.mezza + 1}) continue;
  float su=d<=0.?pow((d+${RAMPA.lunga}.)/${RAMPA.lunga}.,2.):1.-d/.8; h+=uSalti[k].z*su*(1.-clamp(q-${RAMPA.mezza},0.,1.)); } return h; }
float altezza(vec2 p){
  float s=-p.y, l=p.x-centro(s), d=abs(l);
  float fuori=smoothstep(15.5,34.,d);
  float h=profilo(s)+.8*sin(s*.031)+.3*sin(s*.087+.6)+uGobbe*(.5-.5*cos(s*.2992));
  h+=fuori*(l<0.?7.5:-5.)+fuori*(1.9*sin(p.x*.09+s*.05)*sin(s*.071)+.8*sin(.23*p.x+1.7)*sin(.19*s));
  h+=smoothstep(34.,110.,d)*(l<0.?34.:-26.);
  h+=.32*exp(-pow((d-15.6)/.9,2.));
  float k=uPiano.w>0.?(1.-smoothstep(uPiano.w,uPiano.w+13.,length(p-uPiano.xy)))*smoothstep(13.,17.,d):0.; // lo spiazzo del rifugio
  return mix(h,uPiano.z,k)+rampe(s,l); }`

export class Mondo {
  constructor(scena, renderer) {
    this.scena = scena; this.gobbe = 0; this.profilo = costante(13); this.salti = []; this.oggetti = []; this.presi = new Set()
    this.quote = new THREE.DataTexture(new Float32Array(this.profilo.quota), LUNGO, 1, THREE.RedFormat, THREE.FloatType); this.quote.needsUpdate = true
    this.u = { uProf: { value: this.quote }, uGobbe: { value: 0 }, uTempo: { value: 0 }, uSole: { value: SOLE }, uNSalti: { value: 0 }, uPiano: { value: new THREE.Vector4() }, uSalti: { value: Array.from({ length: MAX_SALTI }, () => new THREE.Vector3()) } }
    scena.fog = new THREE.FogExp2(FOSCHIA, 0.00155)
    this.luci(); this.cielo(renderer); this.neve(); this.bosco(); this.arredi(); this.gioco(); this.linea()
    this.cella = null
  }

  altezza(x, z) {
    const s = -z, l = x - centro(s), d = Math.abs(l), f = smooth(15.5, 34, d)
    let h = this.profilo.y(s) + 0.8 * Math.sin(s * 0.031) + 0.3 * Math.sin(s * 0.087 + 0.6) + this.gobbe * (0.5 - 0.5 * Math.cos(s * 0.2992))
    h += f * (l < 0 ? 7.5 : -5) + f * (1.9 * Math.sin(x * 0.09 + s * 0.05) * Math.sin(s * 0.071) + 0.8 * Math.sin(0.23 * x + 1.7) * Math.sin(0.19 * s))
    h += smooth(34, 110, d) * (l < 0 ? 34 : -26) + 0.32 * Math.exp(-(((d - 15.6) / 0.9) ** 2))
    const P = this.u.uPiano.value
    if (P.w > 0) { const k = (1 - smooth(P.w, P.w + 13, Math.hypot(x - P.x, z - P.y))) * smooth(13, 17, d); h += (P.z - h) * k }
    return h + rampa(this.salti, l, s)
  }
  normale(x, z, v = new THREE.Vector3()) { const e = 0.35; return v.set(this.altezza(x - e, z) - this.altezza(x + e, z), 2 * e, this.altezza(x, z - e) - this.altezza(x, z + e)).normalize() }

  prepara({ pendenza = 13, profilo = null, salti = [], oggetti = [], fine = null, gobbe = 0, linea = null, porte = false }) {
    this.profilo = profilo ?? costante(pendenza); this.quote.image.data.set(this.profilo.quota); this.quote.needsUpdate = true
    this.salti = salti; this.u.uNSalti.value = salti.length; salti.forEach((j, i) => this.u.uSalti.value[i].set(j.s, j.l, j.h))
    this.oggetti = oggetti; this.fine = fine; this.rotta = null; this.impianto = null; this.presi.clear(); this.u.uPiano.value.set(0, 0, 0, 0); this.gobbe = this.u.uGobbe.value = gobbe
    this.funzioneLinea = linea; this.conPorte = porte; this.cella = null
  }

  luci() {
    this.sole = new THREE.DirectionalLight(new THREE.Color(1, 0.88, 0.71), 4.4)
    this.sole.castShadow = true
    this.sole.shadow.mapSize.set(2048, 2048)
    Object.assign(this.sole.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 220 })
    this.sole.shadow.bias = -0.00006; this.sole.shadow.normalBias = 0.015; this.sole.shadow.radius = 2
    this.scena.add(this.sole, this.sole.target, new THREE.HemisphereLight(new THREE.Color(0.32, 0.54, 1), new THREE.Color(0.6, 0.7, 0.92), 0.8))
  }

  cielo(renderer) {
    const vuoto = new THREE.DataTexture(new Uint8Array([120, 165, 225, 255]), 1, 1); vuoto.colorSpace = THREE.SRGBColorSpace; vuoto.needsUpdate = true
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { mappa: { value: vuoto }, giro: { value: 0 }, lontane: { value: 1.45 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
      varying vec3 d; uniform sampler2D mappa; uniform float giro, lontane;
      void main(){ vec3 r=normalize(d); float el=asin(clamp(r.y,-1.,1.)); el=clamp(el>0.?el*lontane:el,-1.57,1.57); // le cime un po' più lontane
        vec2 uv=vec2(fract(atan(r.x,-r.z)/6.2831853+.5+giro), el/3.14159265+.5);
        vec3 k=texture2D(mappa,uv).rgb*1.34; k=mix(k,vec3(dot(k,vec3(.25,.6,.15))),.18); k=mix(k,vec3(.66,.82,1.06),.2*(1.-smoothstep(.0,.6,el))); // aria fra te e le cime
        gl_FragColor=vec4(k,1.); }`,
    })
    this.volta = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 48), m)
    this.volta.renderOrder = -10; this.volta.frustumCulled = false
    this.scena.add(this.volta)
    this.ambiente(renderer)
    this.cielo_ = m; this.sfondi = {}; this.renderer = renderer
    this.pronto = Promise.all([this.sfondo('alpi'), this.sfondo('racines').catch(() => {})]).then(() => this.zona(this.zonaOra ?? 'alpi')).catch((e) => console.warn('[cielo]', e))
  }

  async sfondo(nome) {
    const t = await new THREE.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}cielo/${nome}.jpg`)
    t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping
    this.sfondi[nome] = t
  }

  /** 'racines' = il panorama vero, dal rilievo; 'alpi' = quello inventato. */
  zona(nome) {
    this.zonaOra = nome; const t = this.sfondi[nome] ?? this.sfondi.alpi; if (!t) return
    const u = this.cielo_.uniforms; u.mappa.value = t; u.lontane.value = nome === 'racines' ? 1 : 1.45; u.giro.value = 0; this.ambiente(this.renderer)
  }

  ambiente(renderer) {
    const s = new THREE.Scene(), c = this.volta.clone(); c.renderOrder = 0
    const terra = new THREE.Mesh(new THREE.CircleGeometry(45, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.82, 0.93) }))
    terra.rotation.x = -Math.PI / 2; terra.position.y = -2; s.add(c, terra)
    const p = new THREE.PMREMGenerator(renderer); this.scena.environment?.dispose(); this.scena.environment = p.fromScene(s, 0.03).texture; this.scena.environmentIntensity = 0.42; p.dispose()
  }

  neve() {
    // Griglia fitta vicino allo sciatore e rada lontano; l'altezza è calcolata sulla scheda grafica.
    const nx = 150, nz = 230, pos = [], idx = []
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const a = i / nx * 2 - 1, b = j / nz
      pos.push(Math.sign(a) * (Math.abs(a) * 26 + Math.pow(Math.abs(a), 3.4) * 230), 0, 22 - (b * 90 + Math.pow(b, 2.8) * 560))
      if (i < nx && j < nz) { const p = j * (nx + 1) + i, q = p + nx + 1; idx.push(p, p + 1, q, q, p + 1, q + 1) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx)
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.86, 0.9, 0.955), roughness: 0.82, metalness: 0, envMapIntensity: 0.55 })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u, { uFoschia: { value: FOSCHIA } })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;' + GLSL_ALTEZZA)
        .replace('#include <beginnormal_vertex>', `vec2 pm=position.xz+modelMatrix[3].xz; float ee=.35;
          vec3 objectNormal=normalize(vec3(altezza(pm-vec2(ee,0.))-altezza(pm+vec2(ee,0.)),2.*ee,altezza(pm-vec2(0.,ee))-altezza(pm+vec2(0.,ee))));`)
        .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,altezza(pm),position.z); vM=vec3(pm.x,transformed.y,pm.y);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM; uniform vec3 uSole,uFoschia;
        float centro(float s){ return 11.*sin(s*.0071)+5.*sin(s*.0163+1.3)-4.82; }
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float gb(vec2 p){ return nn(p)*.6+nn(p*2.3+7.)*.28+nn(p*5.1+3.)*.12; }
        float battuta(){ return 1.-smoothstep(14.4,15.4,abs(vM.x-centro(-vM.z))); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float bt=battuta(), lat=vM.x-centro(-vM.z), dst=length(vViewPosition);
          float corsia=abs(fract(lat/4.6+.5)-.5)*4.6; diffuseColor.rgb*=1.-bt*.055*exp(-corsia*corsia*60.);
          diffuseColor.rgb*=.955+.075*gb(vM.xz*vec2(.22,.07));`)
        .replace('#include <normal_fragment_maps>', `
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smoothstep(.22,.6,fw));
            float riga=cos(lat/per*6.28318)*.24*k*(.65+.5*nn(vM.xz*vec2(1.2,.35)));
            float e=.06, l1=1.-smoothstep(12.,45.,dst); vec2 q=vM.xz*1.6; float g0=gb(q);
            vec2 gr=vec2(gb(q+vec2(e,0.))-g0,gb(q+vec2(0.,e))-g0)/e*mix(.42,.06,bt)*l1;
            vec2 q2=vM.xz*.3; float g2=gb(q2); gr+=vec2(gb(q2+vec2(e,0.))-g2,gb(q2+vec2(0.,e))-g2)/e*mix(.5,.05,bt);
            normal=normalize(normal-(viewMatrix*vec4(gr.x+riga,0.,gr.y,0.)).xyz); }`)
        .replace('#include <opaque_fragment>', `
          { // cristalli che brillano verso il sole
            vec2 cel=floor(vM.xz*150.); float r1=hh(cel), r2=hh(cel+91.7); vec3 V=normalize(vViewPosition);
            vec3 gm=normalize(vec3(r1-.5,.62,r2-.5)); vec3 H=normalize(V+(viewMatrix*vec4(uSole,0.)).xyz);
            float br=pow(max(dot(normalize((viewMatrix*vec4(gm,0.)).xyz),H),0.),260.)*step(.8,hh(cel+13.1));
            outgoingLight+=vec3(1.,.95,.86)*br*9.*(1.-smoothstep(5.,16.,dst))*smoothstep(.12,.5,dot(reflectedLight.directDiffuse,vec3(.33)));
            outgoingLight+=vec3(.02,.045,.085)*(1.-smoothstep(.0,.45,dot(reflectedLight.directDiffuse,vec3(.33)))); }
          #include <opaque_fragment>`)
        .replace('#include <fog_fragment>', `#include <fog_fragment>
          gl_FragColor.rgb=mix(gl_FragColor.rgb,uFoschia,smoothstep(330.,640.,length(vViewPosition))*.85);`)
    }
    this.manto = new THREE.Mesh(g, m); this.manto.receiveShadow = true; this.manto.frustumCulled = false
    this.scena.add(this.manto)
  }

  bosco() {
    const ramo = () => { // un ramo visto dall'alto: aghi scuri e neve appoggiata
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let k = 1
      const tratto = (ax, ay, bx, by, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke() }
      const aghi = (ax, ay, bx, by, lun) => { for (let t = 0; t <= 1; t += 0.035) for (const l of [-1, 1]) { const px = ax + (bx - ax) * t, py = ay + (by - ay) * t, a = Math.atan2(by - ay, bx - ax) + l * (0.75 + 0.3 * caso(++k)), L = lun * (1 - t * 0.55) * (0.6 + 0.6 * caso(++k)); tratto(px, py, px + Math.cos(a) * L, py + Math.sin(a) * L, 3.2, `rgb(${18 + 22 * caso(++k)},${48 + 34 * caso(++k)},${34 + 20 * caso(++k)})`) } }
      const rami = [[128, 250, 128, 12]]
      for (let i = 0; i < 8; i++) { const y = 225 - i * 26, L = 100 * (1 - i / 10); for (const l of [-1, 1]) rami.push([128, y, 128 + l * L, y - 34 - 10 * caso(++k)]) }
      for (const r of rami) { tratto(...r, 4, '#3a2a1c'); aghi(...r, 27) }
      for (const [ax, ay, bx, by] of rami) for (let t = 0.05; t < 0.95; t += 0.07) { if (caso(++k) < 0.3) continue; const px = ax + (bx - ax) * t + (caso(++k) - 0.5) * 9, py = ay + (by - ay) * t + (caso(++k) - 0.5) * 9; x.fillStyle = `rgba(${228 + 24 * caso(++k)},${238 + 16 * caso(++k)},255,${0.75 + 0.25 * caso(++k)})`; x.beginPath(); x.ellipse(px, py, 5 + 8 * caso(++k) * (1 - t * 0.5), 3.5 + 4 * caso(++k), Math.atan2(by - ay, bx - ax), 0, 7); x.fill() }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
    }
    const abete = (strati, perGiro, seme, spesso) => {
      const pos = [], uv = [], nor = [], idx = []
      const punto = (x, y, z, u, v) => { pos.push(x, y, z); uv.push(u, v); const n = new THREE.Vector3(x * 4, 0.45, z * 4).normalize(); nor.push(n.x, n.y, n.z) }
      for (let i = 0; i < strati; i++) {
        const t = i / (strati - 1), y = 0.1 + 0.86 * t, R = 0.24 * Math.pow(1 - t, 0.85) + 0.025
        for (let k = 0; k < perGiro; k++) {
          const a = (k + 0.6 * caso(seme + i * 13 + k)) / perGiro * 6.283 + i * 2.4, L = R * (0.8 + 0.4 * caso(seme + i * 7 + k * 3)), w = L * spesso, cad = L * (0.35 + 0.25 * caso(seme + k + i))
          const c = Math.cos(a), s = Math.sin(a), b = pos.length / 3, dy = 0.02 * caso(seme + k * 5 + i)
          for (const [d, alt, v] of [[0.006, 0.05, 0], [L * 0.6, -cad * 0.25, 0.6], [L, -cad, 1]]) for (const l of [-1, 1]) punto(c * d - s * l * w * 0.5, y + alt + dy - (l > 0 ? w * 0.12 : 0), s * d + c * l * w * 0.5, l > 0 ? 1 : 0, v)
          idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4, b + 4, b + 3, b + 5)
        }
      }
      for (let k = 0; k < 3; k++) { const a = k / 3 * 3.1416, c = Math.cos(a) * 0.022, s = Math.sin(a) * 0.022, b = pos.length / 3; punto(-c, -0.06, -s, 0.49, 0.02); punto(c, -0.06, s, 0.51, 0.02); punto(-c * 0.2, 1.02, -s * 0.2, 0.49, 0.12); punto(c * 0.2, 1.02, s * 0.2, 0.51, 0.12); idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g
    }
    const map = ramo(), m = new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.32, envMapIntensity: 0.7 })
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);') } // luce morbida anche sul rovescio dei rami
    this.alberi = [[abete(30, 9, 1, 0.8), 90], [abete(26, 8, 50, 0.9), 90], [abete(13, 6, 9, 1.2), 900]].map(([g, n], i) => {
      const o = new THREE.InstancedMesh(g, m, n); o.castShadow = i < 2; o.frustumCulled = false; const c = new THREE.Color(); for (let k = 0; k < n; k++) { const q = 0.72 + 0.42 * caso(k * 7.1 + i); o.setColorAt(k, c.setRGB(q * (0.92 + 0.16 * caso(k + 3)), q, q * (0.95 + 0.12 * caso(k + 9)))) } o.count = 0; this.scena.add(o); return o
    })
  }

  arredi() {
    const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
    const ist = (g, m, n, ombra = true) => { const o = new THREE.InstancedMesh(g, m, n); o.castShadow = ombra; o.frustumCulled = false; o.count = 0; this.scena.add(o); return o }
    const cil = (r, h, y = h / 2, k = 8) => { const g = new THREE.CylinderGeometry(r, r, h, k); g.translate(0, y, 0); return g }
    this.pali = ist(cil(0.035, 1.9), std(0x1d4f9e), 60); this.cime_pali = ist(cil(0.04, 0.42, 1.95), std(0xf2601d), 60)
    this.dischi = ist(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 32).rotateX(Math.PI / 2).translate(0, 1.55, 0.06), std(0xffffff), 60)
    // Porte da gigante: due pali e un telo
    const porta = mergeGeometries([cil(0.017, 1.95), cil(0.017, 1.95).translate(0.72, 0, 0), new THREE.BoxGeometry(0.72, 0.5, 0.012).translate(0.36, 1.35, 0)])
    this.porteR = ist(porta, std(0xd9201c), 14); this.porteB = ist(porta, std(0x1657b8), 14)
    // Seggiovia
    const pil = mergeGeometries([new THREE.CylinderGeometry(0.22, 0.42, 13, 12).translate(0, 6.5, 0), new THREE.BoxGeometry(5.4, 0.3, 0.4).translate(0, 12.8, 0), new THREE.BoxGeometry(0.25, 0.5, 2.2).translate(-2.5, 12.5, 0), new THREE.BoxGeometry(0.25, 0.5, 2.2).translate(2.5, 12.5, 0)])
    this.piloni = ist(pil, std(0x7d8894, { metalness: 0.5, roughness: 0.5 }), 8)
    const seg = mergeGeometries([cil(0.03, 2.3, -1.15, 6), new THREE.BoxGeometry(2, 0.09, 0.5).translate(0, -2.75, 0), new THREE.BoxGeometry(2, 0.62, 0.06).translate(0, -2.45, 0.27), cil(0.025, 0.9, -2.5, 6).translate(-1, 0, 0), cil(0.025, 0.9, -2.5, 6).translate(1, 0, 0), new THREE.BoxGeometry(2.05, 0.04, 0.04).translate(0, -2.1, 0)])
    this.seggiole = ist(seg, std(0x24303c, { roughness: 0.45 }), 40)
    // Cupole antivento: fumé sopra, fascia colorata (a Racines turchese o blu)
    const cupola = new THREE.CylinderGeometry(0.86, 0.86, 2.14, 20, 1, true, 1.15, 2.25).rotateZ(Math.PI / 2).translate(0, -2.3, 0.12)
    this.cupole = ist(cupola, new THREE.MeshStandardMaterial({ color: 0x22323f, roughness: 0.08, metalness: 0.6, transparent: true, opacity: 0.62, side: THREE.DoubleSide }), 40, false)
    this.fasce = ist(mergeGeometries([new THREE.BoxGeometry(2.2, 0.34, 0.08).translate(0, -2.62, 0.34), new THREE.BoxGeometry(2.2, 0.2, 0.08).translate(0, -2.5, -0.74)]), std(0x1aa6b4, { roughness: 0.3 }), 40)
    this.funi = [-2.5, 2.5].map((dx) => { const l = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(200 * 3), 3)), new THREE.LineBasicMaterial({ color: 0x1c232b })); l.userData.dx = dx; l.frustumCulled = false; this.scena.add(l); return l })
    const R = this.rifugio = creaRifugio(); this.scena.add(R)
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    this.cartello = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false })); this.cartello.scale.set(10, 1.9, 1); this.cartello.position.set(0, 9.5, 0); this.cartello.visible = false; R.add(this.cartello)
  }

  scrivi(nome) {
    const t = this.cartello.material.map, x = t.image.getContext('2d'); x.clearRect(0, 0, 512, 96)
    x.fillStyle = 'rgba(11,42,82,.86)'; x.beginPath(); x.roundRect(4, 6, 504, 84, 18); x.fill()
    x.fillStyle = '#fff'; x.font = '700 54px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nome, 256, 50, 480); t.needsUpdate = true
  }

  gioco() {
    const ist = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.castShadow = true; this.scena.add(o); return o }
    this.gettoni = ist(mergeGeometries([new THREE.TorusGeometry(0.42, 0.085, 12, 32), new THREE.OctahedronGeometry(0.17).toNonIndexed().scale(1, 1.5, 0.5)].map((g) => (g.index ? g.toNonIndexed() : g))), new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.85, roughness: 0.22, emissive: 0x8a5200, emissiveIntensity: 0.9 }), 48)
    const asta = (x) => new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8).translate(x, 1.1, 0)
    const bandiera = mergeGeometries([asta(-0.45), asta(0.45), new THREE.BoxGeometry(0.9, 0.55, 0.02).translate(0, 1.65, 0)])
    this.bandiere = [0xd9201c, 0x1657b8].map((c) => ist(bandiera, new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, emissive: c, emissiveIntensity: 0.18 }), 24))
    this.segnali = ist(mergeGeometries([asta(0), new THREE.ConeGeometry(0.22, 0.5, 4).translate(0, 2.4, 0)]), new THREE.MeshStandardMaterial({ color: 0xff6a12, roughness: 0.6, emissive: 0x7a2c00 }), 30)
    const scritta = document.createElement('canvas'); scritta.width = 1024; scritta.height = 160; const x = scritta.getContext('2d'); x.fillStyle = '#c4161c'; x.fillRect(0, 0, 1024, 160); x.fillStyle = '#fff'; x.font = '700 120px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ARRIVO', 512, 86)
    const t = new THREE.CanvasTexture(scritta); t.colorSpace = THREE.SRGBColorSpace
    const rosso = new THREE.MeshStandardMaterial({ color: 0xc4161c, roughness: 0.5 })
    this.arco = new THREE.Group(); for (const l of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 6, 16).translate(l * 9, 3, 0), rosso); p.castShadow = true; this.arco.add(p) }
    const telo = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.6, 0.5).translate(0, 6, 0), [rosso, rosso, rosso, rosso, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), rosso]); telo.castShadow = true; this.arco.add(telo); this.arco.visible = false; this.scena.add(this.arco)
  }

  muoviGettoni(s, t) {
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0); let n = 0
    this.oggetti.forEach((o, i) => {
      if (o.tipo !== 'gettone' || this.presi.has(i) || o.s < s - 4 || o.s > s + 130 || n >= 48) return
      const x = centro(o.s) + o.l; M.compose(V.set(x, this.altezza(x, -o.s) + o.alto, -o.s), Q.setFromAxisAngle(Y, t * 3 + i), S); this.gettoni.setMatrixAt(n++, M)
    })
    this.gettoni.count = n; this.gettoni.instanceMatrix.needsUpdate = true
  }

  linea() {
    // La linea del maestro, come la tinta blu che si spruzza sulle piste da gara.
    const n = this.nLinea = 220, g = new THREE.BufferGeometry(), idx = [], uv = []
    for (let i = 0; i < n; i++) { uv.push(0, i, 1, i); if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 v; varying float d; void main(){ v=uv; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying vec2 v; varying float d; void main(){ float a=smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x); gl_FragColor=vec4(.02,.2,.62,a*.62*(1.-smoothstep(60.,130.,d))*smoothstep(2.,8.,d)); }' })
    this.striscia = new THREE.Mesh(g, m); this.striscia.frustumCulled = false; this.striscia.renderOrder = 1; this.scena.add(this.striscia)
  }

  riposiziona(s0) {
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0)
    const metti = (o, x, s, y = 0, sc = 1, ry = 0, sx = sc) => { if (o.count >= o.instanceMatrix.count) return; const z = -s; M.compose(V.set(x, this.altezza(x, z) + y, z), Q.setFromAxisAngle(Y, ry), S.set(sx, sc, sx)); o.setMatrixAt(o.count++, M) }
    const tutti = [...this.alberi, this.pali, this.cime_pali, this.dischi, this.porteR, this.porteB, this.piloni, ...this.bandiere, this.segnali]
    for (const o of tutti) o.count = 0
    let rs = Math.round((s0 + 60) / 420) * 420 + 95, latoRifugio = -1, nome = null
    if (this.rifugiVeri) { const r = this.rifugiVeri.find(([q]) => q > s0 - 25) ; rs = r ? r[0] : -1000; latoRifugio = r?.[1] ?? -1; nome = r?.[2] ?? null }
    const fuori = latoRifugio > 0 ? 44 : 27 // a destra passa la seggiovia: il rifugio sta oltre
    const rx = centro(rs) + latoRifugio * fuori, P = this.u.uPiano.value
    P.set(0, 0, 0, 0); const piano = this.altezza(rx - latoRifugio * 8, -rs)
    if (rs > -500) P.set(rx, -rs + 2, piano, 13)
    const passo = 9, c0 = Math.floor((s0 - 20) / passo)
    for (let c = c0; c < c0 + 52; c++) {
      const vicino = c * passo < s0 + 62
      for (let k = 0; k < 14; k++) {
        const id = c * 17.3 + k * 3.7, lato = k % 2 ? 1 : -1
        if (k > 9 && !vicino && c % 2) continue
        const s = (c + caso(id)) * passo, d = 20.5 + Math.pow(caso(id + 0.31), 1.5) * (lato < 0 ? 78 : 62)
        const radura = Math.sin(s * 0.013 + lato * 2) > 0.72 && d < 40; if (radura) continue
        const seg = lato > 0 && Math.abs(d - 29) < 6; if (seg) continue
        if (rs > -500 && lato === latoRifugio && s > rs - 30 && s < rs + 14 && d < fuori + 17) continue // radura davanti al rifugio
        const h = 6.5 + 9.5 * caso(id + 0.77), t = vicino && d < 48 ? (caso(id + 0.5) > 0.5 ? 0 : 1) : 2
        metti(this.alberi[t], centro(s) + lato * d, s, -0.25, h, caso(id + 0.9) * 6.28, h * (0.95 + 0.4 * caso(id + 0.2)))
      }
    }
    const p0 = Math.floor((s0 - 15) / 22)
    for (let p = p0; p < p0 + 15; p++) for (const l of [-1, 1]) { const s = p * 22, x = centro(s) + l * 14.7; metti(this.pali, x, s); metti(this.cime_pali, x, s); if (p % 3 === 0) metti(this.dischi, x, s) }
    if (this.conPorte && this.funzioneLinea) {
      const L = this.passoPorte, k0 = Math.max(0, Math.floor((s0 - 40) / (L / 2)))
      for (let k = k0; k < k0 + 10; k++) { const s = 25 + L / 4 + k * L / 2, lx = this.funzioneLinea(s); if (s < 45) continue; const l = Math.sign(lx); metti(k % 2 ? this.porteR : this.porteB, centro(s) + lx - l * (l < 0 ? 0.65 : 1.4), s) }
    }
    for (const o of this.oggetti) if (o.tipo === 'porta' && o.s > s0 - 20 && o.s < s0 + 200) for (const l of [-1, 1]) metti(this.bandiere[o.colore], centro(o.s) + o.l + l * 2.6, o.s)
    for (const j of this.salti) if (j.s > s0 - 20 && j.s < s0 + 220) for (const l of [-1, 1]) metti(this.segnali, centro(j.s) + j.l + l * (RAMPA.mezza + 0.5), j.s - 0.4)
    this.arco.visible = !!this.fine && this.fine < s0 + 500 && this.fine > s0 - 40
    if (this.arco.visible) this.arco.position.set(centro(this.fine), this.altezza(centro(this.fine), -this.fine) - 0.3, -this.fine)
    const q0 = Math.floor((s0 - 40) / 62)
    for (let q = q0; q < q0 + 8; q++) metti(this.piloni, centro(q * 62) + 29, q * 62, -0.5)
    for (const o of tutti) o.instanceMatrix.needsUpdate = true
    for (const f of this.funi) { const a = f.geometry.attributes.position; for (let i = 0; i < 200; i++) { const s = s0 - 40 + i * 2.2; a.setXYZ(i, this.xFune(s) + f.userData.dx, this.yFune(s), -s) } a.needsUpdate = true }
    this.rifugio.visible = rs > -500
    this.rifugio.position.set(rx, piano - 0.15, -rs); this.rifugio.rotation.y = -latoRifugio * 0.7
    if (nome !== this.nomeRifugio) { this.nomeRifugio = nome; this.cartello.visible = !!nome; if (nome) this.scrivi(nome) }
    this.striscia.visible = !!this.funzioneLinea
    if (this.funzioneLinea) {
      const a = this.striscia.geometry.attributes.position
      for (let i = 0; i < this.nLinea; i++) { const s = Math.max(0, s0 - 10) + i * 0.7, x = centro(s) + this.funzioneLinea(s), w = 0.17; for (const l of [0, 1]) { const X = x + (l ? w : -w); a.setXYZ(i * 2 + l, X, this.altezza(X, -s) + 0.035, -s) } }
      a.needsUpdate = true
    }
  }
  xFune(s) { const q = Math.floor(s / 62), t = s / 62 - q; return centro(q * 62) * (1 - t) + centro((q + 1) * 62) * t + 29 }
  yFune(s) { const q = Math.floor(s / 62), t = s / 62 - q, y = (k) => { const S = k * 62; return this.altezza(centro(S) + 29, -S) + 12.1 }; return y(q) * (1 - t) + y(q + 1) * t - 7 * t * (1 - t) }

  aggiorna(camera, s, t) {
    this.u.uTempo.value = t
    const x = centro(s), y = this.altezza(x, -s), tan = Math.tan(this.profilo.pendenza(s + 20) * Math.PI / 180)
    this.volta.position.copy(camera.position)
    if (this.rotta) { const i = Math.min(this.rotta.length - 2, Math.max(0, s / 25)), k = Math.floor(i), h = this.rotta[k] + (this.rotta[k + 1] - this.rotta[k]) * (i - k); this.cielo_.uniforms.giro.value = h / 6.2831853 }
    this.manto.position.set(x, 0, -s); this.muoviGettoni(s, t)
    const cella = Math.floor(s / 9); if (cella !== this.cella) { this.cella = cella; this.riposiziona(s) }
    // Ombre: seguono lo sciatore a passi di un texel, così non tremano.
    const k = 84 / 2048 * 4, cx = Math.round(x / k) * k, cz = Math.round((-s - 20) / k) * k, cy = Math.round((y - 20 * tan) / k) * k
    this.sole.target.position.set(cx, cy, cz); this.sole.position.copy(this.sole.target.position).addScaledVector(SOLE, 110)
    const M = new THREE.Matrix4(); let n = 0
    const imp = this.impianto, largo = new THREE.Vector3((imp?.posti ?? 4) / 4, 1, 1)
    for (let i = 0; i < 40; i++) { const su = i % 2, base = Math.floor((s - 40) / 18) * 18 + Math.floor(i / 2) * 18, S = base + (su ? -1 : 1) * ((t * 2.4) % 18); M.makeRotationY(su ? 0 : Math.PI); M.scale(largo); M.setPosition(this.xFune(S) + (su ? -2.5 : 2.5), this.yFune(S), -S); this.seggiole.setMatrixAt(n, M); this.cupole.setMatrixAt(n, M); this.fasce.setMatrixAt(n++, M) }
    for (const o of [this.seggiole, this.cupole, this.fasce]) { o.count = n; o.instanceMatrix.needsUpdate = true }
    this.cupole.visible = this.fasce.visible = !!imp
    if (imp) this.fasce.material.color.setHex(imp.colore)
  }
}

/** Neve sollevata dagli sci e cristalli nell'aria. */
export class Polvere {
  constructor(scena, n = 1100) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.d = new Float32Array(n * 2)
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('dati', new THREE.BufferAttribute(this.d, 2))
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 900 } },
      vertexShader: 'attribute vec2 dati; varying float a; uniform float px; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); a=dati.x; gl_PointSize=min(90.,dati.y*(1.6-.9*dati.x)*px/max(.5,-p.z)); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; float k=exp(-r*r*3.2)-.04; if(k*a<.01) discard; gl_FragColor=vec4(mix(vec3(.78,.87,1.),vec3(1.05,1.,.94),1.-gl_PointCoord.y),k*a*.55); }' })
    this.m = new THREE.Points(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; scena.add(this.m)
  }
  lancia(x, y, z, vx, vy, vz, dim = 0.16) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.d[i * 2] = 0.75 + Math.random() * 0.25; this.d[i * 2 + 1] = dim * (0.5 + Math.random()) }
  aggiorna(dt, altezzaPx, fov) {
    this.m.material.uniforms.px.value = altezzaPx / (2 * Math.tan(fov * Math.PI / 360))
    const f = Math.exp(-dt * 2.2)
    for (let i = 0; i < this.n; i++) { if (this.d[i * 2] <= 0) continue; const k = i * 3; this.v[k] *= f; this.v[k + 2] *= f; this.v[k + 1] = this.v[k + 1] * f - 4.2 * dt; for (let q = 0; q < 3; q++) this.p[k + q] += this.v[k + q] * dt; this.d[i * 2] -= dt * 1.25 }
    this.g.attributes.position.needsUpdate = this.g.attributes.dati.needsUpdate = true
  }
}

/** Le due tracce lasciate dagli sci. */
export class Tracce {
  constructor(scena, mondo, n = 420) {
    Object.assign(this, { mondo, n }); this.k = 0
    this.nastri = [0, 1].map(() => {
      const g = new THREE.BufferGeometry(), idx = [], u = []
      for (let i = 0; i < n; i++) { u.push(0, 1); if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(u, 1)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 2), 1)); g.setIndex(idx)
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
        vertexShader: 'attribute float u,a; varying float U,A; void main(){ U=u; A=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying float U,A; void main(){ float o=smoothstep(0.,.25,U)*smoothstep(1.,.75,U); vec3 c=mix(vec3(.38,.52,.78),vec3(.98,.98,1.),smoothstep(.55,.95,U)); gl_FragColor=vec4(c,o*A); }' })
      const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; scena.add(o); return o
    })
  }
  azzera() { this.k = 0; for (const o of this.nastri) { o.geometry.attributes.a.array.fill(0); o.geometry.attributes.a.needsUpdate = true; o.geometry.attributes.position.array.fill(0) } }
  /** piedi: due punti nel mondo; dir: direzione orizzontale; largo: quanto sbandano gli sci */
  aggiungi(piedi, dir, largo) {
    if (this.ult && this.k && this.ult.distanceTo(piedi[0]) < 0.28) return
    this.ult = piedi[0].clone(); const px = -dir.z, pz = dir.x
    this.nastri.forEach((o, j) => {
      const P = o.geometry.attributes.position, A = o.geometry.attributes.a
      if (this.k >= this.n) { P.array.copyWithin(0, 6); A.array.copyWithin(0, 2) }
      const i = Math.min(this.k, this.n - 1), w = 0.05 + largo * 0.35, q = piedi[j]
      for (const l of [0, 1]) { const x = q.x + px * (l ? w : -w), z = q.z + pz * (l ? w : -w); P.setXYZ(i * 2 + l, x, this.mondo.altezza(x, z) + 0.022, z); A.setX(i * 2 + l, 0.6) }
      P.needsUpdate = A.needsUpdate = true; o.geometry.setDrawRange(0, Math.max(0, i) * 6)
    })
    this.k++
  }
}
