// La montagna: pista battuta, bosco, cime, mare di nubi, seggiovia, luce del mattino.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const SOLE = new THREE.Vector3(-0.74, 0.44, -0.42).normalize()
const CIELO_ALTO = new THREE.Color(0.03, 0.17, 0.6), ORIZZONTE = new THREE.Color(0.5, 0.71, 0.94), NUBI = new THREE.Color(0.8, 0.87, 0.97)
export const MEZZA = 15 // mezza larghezza della pista, metri
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

export const centro = (s) => 11 * Math.sin(s * 0.0071) + 5 * Math.sin(s * 0.0163 + 1.3) - 4.82
const GLSL_ALTEZZA = /* glsl */`
uniform float uTan; uniform float uGobbe;
float centro(float s){ return 11.*sin(s*.0071)+5.*sin(s*.0163+1.3)-4.82; }
float altezza(vec2 p){
  float s=-p.y, l=p.x-centro(s), d=abs(l);
  float fuori=smoothstep(15.5,34.,d);
  float h=-s*uTan+.8*sin(s*.031)+.3*sin(s*.087+.6)+uGobbe*(.5-.5*cos(s*.2992));
  h+=fuori*(l<0.?7.5:-5.)+fuori*(1.9*sin(p.x*.09+s*.05)*sin(s*.071)+.8*sin(.23*p.x+1.7)*sin(.19*s));
  h+=smoothstep(34.,110.,d)*(l<0.?34.:-26.);
  h+=.32*exp(-pow((d-15.6)/.9,2.));
  return h; }`

// Rumore per le cime (solo all'avvio)
const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }
const rumore = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v }

export class Mondo {
  constructor(scena, renderer) {
    this.scena = scena; this.tan = Math.tan(13 * Math.PI / 180); this.gobbe = 0
    this.u = { uTan: { value: this.tan }, uGobbe: { value: 0 }, uTempo: { value: 0 }, uSole: { value: SOLE } }
    scena.fog = new THREE.FogExp2(new THREE.Color(0.55, 0.71, 0.9), 0.00155)
    this.luci(); this.cielo(); this.cime(); this.nubi(); this.neve(); this.bosco(); this.arredi(); this.linea(); this.ambiente(renderer)
    this.cella = null
  }

  altezza(x, z) {
    const s = -z, l = x - centro(s), d = Math.abs(l), f = smooth(15.5, 34, d)
    let h = -s * this.tan + 0.8 * Math.sin(s * 0.031) + 0.3 * Math.sin(s * 0.087 + 0.6) + this.gobbe * (0.5 - 0.5 * Math.cos(s * 0.2992))
    h += f * (l < 0 ? 7.5 : -5) + f * (1.9 * Math.sin(x * 0.09 + s * 0.05) * Math.sin(s * 0.071) + 0.8 * Math.sin(0.23 * x + 1.7) * Math.sin(0.19 * s))
    h += smooth(34, 110, d) * (l < 0 ? 34 : -26) + 0.32 * Math.exp(-(((d - 15.6) / 0.9) ** 2))
    return h
  }
  normale(x, z, v = new THREE.Vector3()) { const e = 0.35; return v.set(this.altezza(x - e, z) - this.altezza(x + e, z), 2 * e, this.altezza(x, z - e) - this.altezza(x, z + e)).normalize() }

  prepara({ pendenza, gobbe = 0, linea = null, porte = false }) {
    this.tan = this.u.uTan.value = Math.tan(pendenza * Math.PI / 180); this.gobbe = this.u.uGobbe.value = gobbe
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

  cielo() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { uSole: { value: SOLE }, uT: this.u.uTempo, a: { value: CIELO_ALTO }, b: { value: ORIZZONTE } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
      varying vec3 d; uniform vec3 uSole,a,b; uniform float uT;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; k*=.5; } return s; }
      void main(){ vec3 r=normalize(d); float y=max(r.y,0.); vec3 c=mix(b,a,1.-exp(-y*4.6));
        float s=max(dot(r,uSole),0.); c+=vec3(1.,.72,.42)*(.24*pow(s,6.)+.4*pow(s,40.))+vec3(1.,.93,.8)*(smoothstep(.99925,.99965,s)*18.+pow(s,900.)*2.);
        vec2 q=r.xz/(y+.13); float v=smoothstep(.5,.86,fbm(q*vec2(.55,1.5)+uT*.004))*smoothstep(.03,.25,y); c=mix(c,vec3(1.,.97,.94)*(.95+.3*pow(s,4.)),v*.55);
        gl_FragColor=vec4(c,1.); }`,
    })
    this.volta = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), m)
    this.volta.renderOrder = -10; this.volta.frustumCulled = false
    this.scena.add(this.volta)
  }

  ambiente(renderer) {
    const s = new THREE.Scene(), c = this.volta.clone(); c.renderOrder = 0
    const terra = new THREE.Mesh(new THREE.CircleGeometry(45, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.82, 0.93) }))
    terra.rotation.x = -Math.PI / 2; terra.position.y = -2; s.add(c, terra)
    const p = new THREE.PMREMGenerator(renderer); this.scena.environment = p.fromScene(s, 0.03).texture; this.scena.environmentIntensity = 0.42; p.dispose()
  }

  cime() {
    const NA = 900, NR = 46, pos = [], col = [], idx = []
    const quota = (a, r) => { // a = angolo, r = 0..1 dal fronte alla cresta
      const X = Math.cos(a) * 5.2, Y = Math.sin(a) * 5.2
      let cresta = 0, k = 1, f = 0.9
      for (let i = 0; i < 6; i++) { cresta += k * (1 - Math.abs(2 * rumore(X * f + 9.1 * i + r * f * 1.3, Y * f + 4.7 * i + r * f * 1.3) - 1)); k *= 0.5; f *= 2.07 }
      const torre = Math.pow(rumore(X * 0.55 + 20, Y * 0.55 + 7), 1.6)
      const base = Math.pow(r, 1.15)
      let h = base * (230 + 1050 * torre + 620 * (cresta - 0.9)) + 60 * (cresta - 1)
      const g = 95, q = h / g, fr = q - Math.floor(q) // gradoni dolomitici: pareti verticali e cenge innevate
      h = (Math.floor(q) + smooth(0.38, 0.8, fr)) * g * 0.68 + h * 0.32
      return h * (r > 0.86 ? 1 - (r - 0.86) * 2.4 : 1)
    }
    const alt = new Float32Array((NA + 1) * (NR + 1))
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NR; j++) {
      const a = (i % NA) / NA * Math.PI * 2, r = j / NR, R = 1700 + r * 1500
      const h = quota(a, r); alt[i * (NR + 1) + j] = h
      pos.push(Math.cos(a) * R, h - 330, Math.sin(a) * R)
      if (i < NA && j < NR) { const p = i * (NR + 1) + j, q = p + NR + 1; idx.push(p, p + 1, q, q, p + 1, q + 1) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    const m = new THREE.ShaderMaterial({
      depthWrite: true, fog: false, side: THREE.DoubleSide, uniforms: { uSole: { value: SOLE }, nebbia: { value: ORIZZONTE } },
      vertexShader: 'varying vec3 p,n; void main(){ p=position; n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
      varying vec3 p,n; uniform vec3 uSole,nebbia;
      float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float r2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float f(vec2 q){ return .5*r2(q)+.25*r2(q*2.1)+.125*r2(q*4.3)+.0625*r2(q*8.7); }
      void main(){ vec3 N=normalize(n); if(N.y<0.) N=-N;
        float a=atan(p.z,p.x)*1700.; vec2 v=vec2(a*.011,p.y*.02);
        float e=f(v*1.5); vec3 t=normalize(cross(N,vec3(0,1,0))+1e-4); N=normalize(N+t*(f(v*vec2(3.,.7))-.47)*1.5+vec3(0,1,0)*(f(v*vec2(1.,3.4))-.47)*.9);
        float neve=smoothstep(.56,.74,N.y+(e-.45)*.8);
        vec3 roccia=mix(vec3(.13,.115,.125),vec3(.42,.31,.26),f(vec2(a*.004,p.y*.045)))*(0.72+.55*f(v*vec2(6.,2.)));
        vec3 c=mix(roccia,vec3(.93,.95,1.),neve);
        float l=max(dot(N,uSole),0.); c*=vec3(1.,.8,.58)*l*2.1+vec3(.16,.27,.5)*(.55+.45*N.y);
        float d=length(p.xz); float fg=1.-exp(-d*.00012); fg=mix(fg,1.,smoothstep(130.,-95.,p.y)*.92);
        gl_FragColor=vec4(mix(c,nebbia*1.02,fg),1.); }`,
    })
    this.monti = new THREE.Mesh(g, m); this.monti.frustumCulled = false; this.monti.renderOrder = -5
    this.scena.add(this.monti)
  }

  nubi() {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, uniforms: { uT: this.u.uTempo, c: { value: NUBI }, o: { value: ORIZZONTE }, uSole: { value: SOLE }, uP: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
      varying vec2 p; uniform vec3 c,o,uSole; uniform float uT; uniform vec2 uP;
      float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float b(vec2 q){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*n(q); q=q*2.03+17.; k*=.5; } return s; }
      void main(){ vec2 q=(p+uP)*.0034+vec2(uT*.004,0.); q+=.35*vec2(n(q*1.7),n(q*1.7+9.)); float a=b(q), l=b(q+normalize(uSole.xz)*.09);
        float d=length(p); vec3 k=mix(vec3(.4,.54,.8),vec3(1.06,.97,.88),smoothstep(-.1,.13,a-l))*(.74+.45*a); k=mix(k,o*1.03,1.-exp(-d*.00042));
        gl_FragColor=vec4(k,smoothstep(.12,.42,a)*smoothstep(150.,420.,d)); }`,
    })
    const g = new THREE.RingGeometry(120, 3000, 64, 12); g.rotateX(-Math.PI / 2)
    this.mare = new THREE.Mesh(g, m); this.mare.renderOrder = 3; this.mare.frustumCulled = false
    this.scena.add(this.mare)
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
      Object.assign(s.uniforms, this.u, { uNubi: { value: NUBI }, uCam: { value: 0 } }); this.uNeve = s.uniforms
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;' + GLSL_ALTEZZA)
        .replace('#include <beginnormal_vertex>', `vec2 pm=position.xz+modelMatrix[3].xz; float ee=.35;
          vec3 objectNormal=normalize(vec3(altezza(pm-vec2(ee,0.))-altezza(pm+vec2(ee,0.)),2.*ee,altezza(pm-vec2(0.,ee))-altezza(pm+vec2(0.,ee))));`)
        .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,altezza(pm),position.z); vM=vec3(pm.x,transformed.y,pm.y);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM; uniform vec3 uSole,uNubi; uniform float uCam;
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
          gl_FragColor.rgb=mix(gl_FragColor.rgb,uNubi*.97,smoothstep(-58.,-88.,vM.y-uCam));`)
    }
    this.manto = new THREE.Mesh(g, m); this.manto.receiveShadow = true; this.manto.frustumCulled = false
    this.scena.add(this.manto)
  }

  bosco() {
    const abete = (strati, lati, seme) => {
      const pos = [], col = [], V = (x, y, z, c) => { pos.push(x, y, z); col.push(...c) }
      const verde = [0.012, 0.045, 0.03], chiaro = [0.03, 0.085, 0.05], neve = [0.86, 0.91, 0.98]
      const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t)
      for (let s = 0; s < strati; s++) {
        const t = s / (strati - 1), y = 0.1 + 0.86 * Math.pow(t, 0.92), R = 0.2 * Math.pow(1 - t, 0.8) + 0.012, cad = 0.085 * (1 - t * 0.6), giro = caso(seme + s) * 6.28
        const rr = [], aa = []
        for (let k = 0; k < lati * 2; k++) { rr.push(R * (k % 2 ? 0.5 + 0.12 * caso(seme + s * 31 + k) : 0.86 + 0.3 * caso(seme + s * 17 + k))); aa.push(giro + (k + 0.35 * caso(seme + k * 7 + s)) / (lati * 2) * 6.283) }
        for (let k = 0; k < lati * 2; k++) {
          const q = (k + 1) % (lati * 2), p = (i) => [Math.cos(aa[i]) * rr[i], y - cad * (rr[i] / R) ** 1.4, Math.sin(aa[i]) * rr[i]]
          const m = (i, f) => { const e = p(i); return [e[0] * f, y + 0.035 * (1 - f) - cad * 0.45 * f * (rr[i] / R), e[2] * f] }
          const A = [0, y + 0.05, 0], B = p(k), C = p(q), b = m(k, 0.55), c = m(q, 0.55), n = Math.pow(caso(seme + k * 3 + s * 11), 0.8) * 0.85
          const cm = mix(chiaro, neve, n), cp = mix(verde, neve, n * 0.3)
          V(...A, mix(chiaro, neve, 0.5)); V(...c, cm); V(...b, cm); V(...b, cm); V(...c, cm); V(...C, cp); V(...b, cm); V(...C, cp); V(...B, cp)
          V(0, y - cad * 0.25, 0, [0.012, 0.03, 0.022]); V(...B, verde); V(...C, verde)
        }
      }
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, b = (k + 1) / 6 * 6.283, r = 0.016, c = [0.07, 0.045, 0.03]; V(Math.cos(a) * r, 0.2, Math.sin(a) * r, c); V(Math.cos(b) * r, 0.2, Math.sin(b) * r, c); V(Math.cos(a) * r, -0.08, Math.sin(a) * r, c); V(Math.cos(b) * r, 0.2, Math.sin(b) * r, c); V(Math.cos(b) * r, -0.08, Math.sin(b) * r, c); V(Math.cos(a) * r, -0.08, Math.sin(a) * r, c) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
      const n = g.attributes.normal, p = g.attributes.position // luce morbida: la chioma si comporta come un volume
      for (let i = 0; i < n.count; i++) { const v = new THREE.Vector3(p.getX(i), 0.1, p.getZ(i)).normalize().multiplyScalar(0.85).add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
      return g
    }
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.5 })
    this.alberi = [[abete(27, 11, 1), 90], [abete(23, 12, 50), 90], [abete(9, 5, 9), 900]].map(([g, n], i) => {
      const o = new THREE.InstancedMesh(g, m, n); o.castShadow = i < 2; o.receiveShadow = false; o.frustumCulled = false; o.count = 0; this.scena.add(o); return o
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
    this.funi = [-2.5, 2.5].map((dx) => { const l = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(200 * 3), 3)), new THREE.LineBasicMaterial({ color: 0x1c232b })); l.userData.dx = dx; l.frustumCulled = false; this.scena.add(l); return l })
    // Rifugio
    const R = this.rifugio = new THREE.Group(), legno = std(0x5a3520, { roughness: 0.85 }), bianco = std(0xe9eef5, { roughness: 0.9 }), pietra = std(0x837c75, { roughness: 0.95 })
    const vetro = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, emissive: 0xffa54a, emissiveIntensity: 1.5 })
    const metti = (g, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; R.add(o); return o }
    metti(new THREE.BoxGeometry(11, 4, 8), pietra, 0, 0.6, 0); metti(new THREE.BoxGeometry(11.3, 3, 8.3), legno, 0, 4.1, 0)
    const tim = new THREE.Shape([new THREE.Vector2(-5.65, 0), new THREE.Vector2(5.65, 0), new THREE.Vector2(0, 2.9)]); metti(new THREE.ExtrudeGeometry(tim, { depth: 8.2, bevelEnabled: false }), legno, 0, 5.6, -4.1)
    for (const l of [-1, 1]) { metti(new THREE.BoxGeometry(7.4, 0.16, 10.4), legno, l * 3.15, 7.05, 0, -l * 0.474); metti(new THREE.BoxGeometry(7.3, 0.42, 10.2), bianco, l * 3.28, 7.32, 0, -l * 0.474) }
    for (let i = -2; i <= 2; i++) for (const y of [1.5, 4.3]) metti(new THREE.BoxGeometry(1.05, 1.2, 0.1), vetro, i * 2.05, y, 4.2)
    for (let i = -1; i <= 1; i++) for (const y of [1.5, 4.3]) metti(new THREE.BoxGeometry(0.1, 1.2, 1.05), vetro, 5.68, y, i * 2.3)
    metti(new THREE.BoxGeometry(11.6, 0.12, 1.5), legno, 0, 2.85, 4.8); metti(new THREE.BoxGeometry(11.6, 0.09, 0.09), legno, 0, 3.85, 5.5); metti(new THREE.BoxGeometry(1, 2.4, 1), pietra, 2.4, 8.6, -1.5)
    this.scena.add(R)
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
    const tutti = [...this.alberi, this.pali, this.cime_pali, this.dischi, this.porteR, this.porteB, this.piloni]
    for (const o of tutti) o.count = 0
    const passo = 9, c0 = Math.floor((s0 - 20) / passo)
    for (let c = c0; c < c0 + 52; c++) {
      const vicino = c * passo < s0 + 62
      for (let k = 0; k < 14; k++) {
        const id = c * 17.3 + k * 3.7, lato = k % 2 ? 1 : -1
        if (k > 9 && !vicino && c % 2) continue
        const s = (c + caso(id)) * passo, d = 20.5 + Math.pow(caso(id + 0.31), 1.5) * (lato < 0 ? 78 : 62)
        const radura = Math.sin(s * 0.013 + lato * 2) > 0.72 && d < 40; if (radura) continue
        const seg = lato > 0 && Math.abs(d - 29) < 6; if (seg) continue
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
    const q0 = Math.floor((s0 - 40) / 62)
    for (let q = q0; q < q0 + 8; q++) metti(this.piloni, centro(q * 62) + 29, q * 62, -0.5)
    for (const o of tutti) o.instanceMatrix.needsUpdate = true
    for (const f of this.funi) { const a = f.geometry.attributes.position; for (let i = 0; i < 200; i++) { const s = s0 - 40 + i * 2.2; a.setXYZ(i, this.xFune(s) + f.userData.dx, this.yFune(s), -s) } a.needsUpdate = true }
    const rs = Math.round((s0 + 60) / 420) * 420 + 95, rx = centro(rs) - 27
    this.rifugio.position.set(rx, this.altezza(rx + 4, -rs) - 0.3, -rs); this.rifugio.rotation.y = 0.75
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
    const x = centro(s), y = this.altezza(x, -s)
    this.volta.position.copy(camera.position); this.monti.position.set(camera.position.x, y, camera.position.z)
    this.mare.position.set(camera.position.x, y - 84, camera.position.z); this.mare.material.uniforms.uP.value.set(camera.position.x, camera.position.z)
    this.manto.position.set(x, 0, -s); if (this.uNeve) this.uNeve.uCam.value = y
    const cella = Math.floor(s / 9); if (cella !== this.cella) { this.cella = cella; this.riposiziona(s) }
    // Ombre: seguono lo sciatore a passi di un texel, così non tremano.
    const k = 84 / 2048 * 4, cx = Math.round(x / k) * k, cz = Math.round((-s - 20) / k) * k, cy = Math.round((y - 20 * this.tan) / k) * k
    this.sole.target.position.set(cx, cy, cz); this.sole.position.copy(this.sole.target.position).addScaledVector(SOLE, 110)
    const M = new THREE.Matrix4(); let n = 0
    for (let i = 0; i < 40; i++) { const su = i % 2, base = Math.floor((s - 40) / 18) * 18 + Math.floor(i / 2) * 18, S = base + (su ? -1 : 1) * ((t * 2.4) % 18); M.makeRotationY(su ? 0 : Math.PI); M.setPosition(this.xFune(S) + (su ? -2.5 : 2.5), this.yFune(S), -S); this.seggiole.setMatrixAt(n++, M) }
    this.seggiole.count = n; this.seggiole.instanceMatrix.needsUpdate = true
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
