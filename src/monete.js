// I gettoni di Racines, fatti come medaglie vere: tondello coniato col bordo a gradino e la zigrinatura, la scritta in giro, la stella alpina
// in rilievo con le nervature, smalto blu steso a mano, graffi, tacche e lo sporco scuro negli incavi. L'oro specchia neve, bosco e cielo.
// Quando li prendi il gettone gira forte, ti vola sopra la testa e si rompe in polvere d'oro; ogni gettone della fila sale di una nota.
import * as THREE from 'three'
import { ARREDO } from './sostanze.js'
import { LUCE } from './luce.js'

const PI2 = Math.PI * 2, QUANTI = 64, SCOPPI = 8, DURA = 1.15, caso = (a) => { const v = Math.sin(a * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
/** I colori della fila, uno per moneta: si vedono bene anche sul bianco. */
export const FILA = ['#ff9a00', '#ff5a1f', '#f0286e', '#a03cf0', '#2a6cf5', '#00a8b8', '#12a85a']

// ───────── Il conio: una carta sola con le pendenze del rilievo (r, g), lo sporco negli incavi (b) e dove c'è smalto (a)
const LATO = 640, RAGGIO = 0.306, liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const BRATTEE = Array.from({ length: 15 }, (_, k) => { const sotto = k > 7, n = sotto ? 7 : 8, i = sotto ? k - 8 : k; return { a: (i + (sotto ? 0.5 : 0)) / n * PI2 + (caso(k + 3) - 0.5) * 0.17, L: (sotto ? 0.112 : k % 2 ? 0.137 : 0.160) * (0.93 + 0.14 * caso(k + 11)), W: (sotto ? 0.021 : 0.026) * (0.88 + 0.26 * caso(k + 23)), piega: (caso(k + 31) - 0.5) * 0.022, sotto } }) // vere: nessuna uguale all'altra
let _conio
function conio() {
  if (_conio) return _conio
  const N = LATO, t = document.createElement('canvas'); t.width = t.height = N; const c = t.getContext('2d', { willReadFrequently: true }), m = N / 2, px = m / RAGGIO
  const leggi = () => { const d = c.getImageData(0, 0, N, N).data, o = new Float32Array(N * N); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255; c.fillStyle = '#000'; c.fillRect(0, 0, N, N); return o }
  const arco = (testo, mezzo, verso, passo) => { c.font = `700 ${0.040 * px}px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; [...testo].forEach((q, i) => { const a = mezzo + verso * (i - (testo.length - 1) / 2) * passo; c.save(); c.translate(m + Math.cos(a) * 0.2335 * px, m + Math.sin(a) * 0.2335 * px); c.rotate(a + verso * Math.PI / 2); c.fillText(q, 0, 0); c.restore() }) }
  c.fillStyle = '#000'; c.fillRect(0, 0, N, N); arco('RACINES · RATSCHINGS', -Math.PI / 2, 1, 0.158); arco('PASSO GIOVO', Math.PI / 2, -1, 0.158); const lettere = leggi()
  // i segni dell'uso: graffi lunghi sottilissimi, tacche corte sul bordo
  c.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = caso(i) * N, y = caso(i + 300) * N, a = caso(i + 600) * PI2, l = (0.02 + 0.22 * caso(i + 900) ** 3) * N; c.strokeStyle = `rgba(255,255,255,${0.12 + 0.5 * caso(i + 1200) ** 3})`; c.lineWidth = 0.6 + 0.9 * caso(i + 1500) ** 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + 6 * (caso(i + 77) - 0.5), y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke() }
  for (let i = 0; i < 46; i++) { const a = caso(i + 40) * PI2, r = (0.276 + 0.022 * caso(i + 140)) * px; c.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * caso(i + 240)})`; c.beginPath(); c.ellipse(m + Math.cos(a) * r, m + Math.sin(a) * r, 1 + 2.6 * caso(i + 340), 0.8 + 1.2 * caso(i + 440), a + caso(i + 540) * 3, 0, PI2); c.fill() }
  const segni = leggi(), rum = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), k = (a, b) => caso(a * 1.37 + b * 57.31); return (k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - v) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * v }
  let h = new Float32Array(N * N); const smalto = new Float32Array(N * N)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5 - m) / px, y = -(j + 0.5 - m) / px, r = Math.hypot(x, y), q = j * N + i; if (r > RAGGIO) continue
    const a = Math.atan2(y, x); let z = 0, dentro = 0
    if (r < 0.196) {
      let su = 0
      for (const b of BRATTEE) { const d = x * Math.cos(b.a) + y * Math.sin(b.a); if (d < 0 || d > b.L) continue; const v = d / b.L, l = -x * Math.sin(b.a) + y * Math.cos(b.a) - b.piega * v * v, w = b.W * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * v ** 0.8)) ** 0.75; const e = Math.abs(l) / Math.max(1e-4, w); if (e >= 1) continue
        const dorso = (1 - e * e) ** 0.55, costa = -0.0010 * Math.exp(-((l / 0.0016) ** 2)) * (1 - v), vene = 0.00035 * Math.sin(l * 1900 + v * 5) * dorso; su = Math.max(su, (b.sotto ? 0.0022 : 0.0052) * dorso * (1 - 0.35 * v) + 0.0012 + costa + vene) }
      if (r < 0.052) for (let k = 0; k < 8; k++) { const ca = k / 7 * PI2 + 0.2, cr = k === 7 ? 0 : 0.0305, dx = x - Math.cos(ca) * cr, dy = y - Math.sin(ca) * cr, d = Math.hypot(dx, dy) / 0.0165; if (d < 1) su = Math.max(su, 0.0058 + 0.0040 * Math.sqrt(1 - d * d) + 0.0007 * Math.sin(dx * 1500) * Math.sin(dy * 1500)) }
      if (su > 0) z = su; else { dentro = 1; z = 0.0016 + 0.00022 * rum(x * 34 + 9, y * 34 + 4) } // lo smalto riempie il campo quasi a filo, un po' ondulato
    } else if (r < 0.2035) z = 0.0042 * Math.sin((r - 0.196) / 0.0075 * Math.PI) ** 0.6
    else if (r < 0.271) { z = 0.00030 * caso(i * 1.7 + j * 311.3) + 0.0034 * liscio(0.25, 0.75, lettere[q]); const n = 104, k = Math.cos(a * n) * 0.5 + 0.5, d = Math.abs(r - 0.2655) / 0.0045; if (d < 1) z = Math.max(z, 0.0040 * Math.sqrt(1 - d * d) * Math.sqrt(k)) } // campo sabbiato, lettere, perlinato
    else z = 0.004
    h[q] = Math.min(z, 0.0088) - segni[q] * (dentro ? 0.00028 : 0.00042); smalto[q] = dentro
  }
  const sfoca = (A, k) => { let o = A; for (const [dx, dy] of [[1, 0], [0, 1]]) { const n = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let e = -k; e <= k; e++) s += o[Math.min(N - 1, Math.max(0, j + dy * e)) * N + Math.min(N - 1, Math.max(0, i + dx * e))]; n[j * N + i] = s / (2 * k + 1) } o = n } return o }
  h = sfoca(h, 1); const largo = sfoca(h, 6), sm = sfoca(smalto, 1), D = new Uint8Array(N * N * 4), u8 = (v) => Math.max(0, Math.min(255, Math.round(v)))
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, J = N - 1 - j, o = (J * N + i) * 4, sx = (h[j * N + Math.min(N - 1, i + 1)] - h[j * N + Math.max(0, i - 1)]) * px / 2, sy = (h[Math.max(0, j - 1) * N + i] - h[Math.min(N - 1, j + 1) * N + i]) * px / 2; D[o] = u8(127.5 + sx * 85); D[o + 1] = u8(127.5 + sy * 85); D[o + 2] = u8(128 + (h[q] - largo[q]) * 52000); D[o + 3] = u8(sm[q] * 255) }
  const T = new THREE.DataTexture(D, N, N); T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.anisotropy = 8; T.needsUpdate = true
  return (_conio = { T, alto: (x, y) => h[Math.min(N - 1, Math.max(0, Math.floor(m - y * px))) * N + Math.min(N - 1, Math.max(0, Math.floor(m + x * px)))] })
}

/** Il tondello. `parte`: +1 una faccia, −1 l'altra, 0 il taglio. Il rilievo sta nella carta; da vicino anche nei vertici. */
function forma(grado) {
  const P = [], N = [], S = [], I = [], lati = [18, 32, 80][grado], C = grado > 1 ? conio() : null, fascia = (righe, f) => { const b = P.length / 3; for (let j = 0; j < righe; j++) for (let i = 0; i <= lati; i++) f(i / lati * PI2, j); return (gira) => { for (let j = 0; j < righe - 1; j++) for (let i = 0; i < lati; i++) { const a = b + j * (lati + 1) + i, c = a + lati + 1; if (gira) I.push(a, a + 1, c, a + 1, c + 1, c); else I.push(a, c, a + 1, a + 1, c, c + 1) } } }
  for (const s of [1, -1]) {
    const G = grado > 1 ? 20 : 1
    fascia(G + 1, (a, j) => { const r = 0.271 * j / G, x = Math.cos(a) * r, y = Math.sin(a) * r; P.push(x, y, s * (0.0165 + (grado > 1 ? C.alto(s * x, y) : 0.002))); N.push(0, 0, s); S.push(s) })(s < 0)
    const orlo = !grado ? [[0.271, 0.0185, -0.5, 0.8], [0.2745, 0.0256, 0, 1], [0.3035, 0.0205, 0.7, 0.7]] : [[0.271, 0.0185, 0, 1], [0.2712, 0.0195, -0.8, 0.6], [0.2728, 0.0248, -0.7, 0.7], [0.2745, 0.0256, 0, 1], [0.2975, 0.0252, 0, 1], [0.3015, 0.0238, 0.6, 0.8], [0.3035, 0.0205, 1, 0.1]]
    fascia(orlo.length, (a, j) => { const [r, z, n, k] = orlo[j], l = Math.hypot(n, k); P.push(Math.cos(a) * r, Math.sin(a) * r, s * z); N.push(Math.cos(a) * n / l, Math.sin(a) * n / l, s * k / l); S.push(s) })(s < 0)
  }
  fascia(2, (a, j) => { P.push(Math.cos(a) * 0.3035, Math.sin(a) * 0.3035, (0.5 - j) * 0.041); N.push(Math.cos(a), Math.sin(a), 0); S.push(0) })(false)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('parte', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g
}

/** Quello che si specchia nell'oro: lo usa anche la stella dorata (src/premi.js). `attorno(verso, ruvido)`. */
export const GLSL_ATTORNO = /* glsl */`
      float cM(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float rM(vec2 p){ p+=60.; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cM(i),cM(i+vec2(1,0)),f.x),mix(cM(i+vec2(0,1)),cM(i+vec2(1,1)),f.x),f.y); }
      // quello che c'è attorno a una moneta su una pista: neve sotto, bosco e montagne all'orizzonte, foschia chiara e poi il blu
      vec3 attorno(vec3 r,float q){ float a=atan(r.z,r.x)*2.2, m=.10+.10*rM(vec2(a*1.6,3.))+.05*rM(vec2(a*6.,9.)), w=.015+q*.42, h=r.y;
        vec3 cielo=mix(vec3(.86,.91,.98),vec3(.17,.33,.68),smoothstep(.02,.75,h)), monti=mix(vec3(.055,.065,.070),vec3(.42,.47,.55),smoothstep(.35,.75,rM(vec2(a*3.3,h*16.)))), neve=vec3(.80,.84,.92)*mix(1.,.50,smoothstep(-.25,-.95,h))*(.86+.28*rM(r.xz*5.));
        return mix(neve,mix(monti,cielo,smoothstep(m-w,m+w,h)),smoothstep(-.05-w,-.01+w*.6,h)); }`
/** Oro vero e smalto a fuoco. */
function oro() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 0.25 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uConio = { value: conio().T }; s.uniforms.uLuceG = LUCE.uGiorno
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float parte; varying vec3 vSuo,vTx,vTy; varying float vParte,vFase;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuo=position; vParte=parte; { mat3 M=mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix); vTx=normalize(M*vec3(1.,0.,0.)); vTy=normalize(M*vec3(0.,1.,0.)); vFase=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.23); }')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSuo,vTx,vTy; varying float vParte,vFase; uniform sampler2D uConio; uniform vec4 uLuceG; float smalto,patina,lucido;
${GLSL_ATTORNO}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 uvM=vec2(vParte<0.?-vSuo.x:vSuo.x,vSuo.y)/${(RAGGIO * 2).toFixed(3)}+.5; float faccia=step(.5,abs(vParte)); vec4 co=texture2D(uConio,uvM); vec2 pe=(co.rg*2.-1.)*1.5;
      smalto=faccia*co.a; patina=faccia*smoothstep(.02,-.30,co.b*2.-1.); lucido=faccia*max(smoothstep(.10,.55,co.b*2.-1.),.85*smoothstep(.2715,.273,length(vSuo.xy)));
      { vec3 pende=-(vTx*(vParte<0.?-pe.x:pe.x)+vTy*pe.y)*faccia*1.25; float an=atan(vSuo.y,vSuo.x)*132., fz=1.-smoothstep(.6,2.2,fwidth(an)); // la zigrinatura del taglio
        vec3 tg=-vTx*sin(an/132.)+vTy*cos(an/132.); pende+=tg*sin(an)*.85*fz*(1.-faccia); patina+=(1.-faccia)*smoothstep(.2,-1.,cos(an))*.75*fz;
        vec2 g=vSuo.xy*210.; float vic=1.-smoothstep(.3,1.2,fwidth(g.x)); pende+=(vTx*(rM(g)-.5)+vTy*(rM(g+31.)-.5))*.10*vic*(1.-smalto)*(1.-lucido*.8); normal=normalize(normal+pende); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>')
    // il colore si decide dopo il rilievo: qui i pezzi che three.js mette prima vengono rifatti al posto delle luci
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `
      { float usura=rM(vSuo.xy*23.+vFase*40.), r=length(vSuo.xy), a=atan(vSuo.y,vSuo.x);
        vec3 au=mix(vec3(1.,.600,.130),vec3(.86,.440,.075),usura*.55+.25*rM(vSuo.xy*90.)); au=mix(au,vec3(1.,.70,.24),lucido*.6); au=mix(au,vec3(.115,.062,.026),min(1.,patina*.88)); // oro 18 carati, consumato chiaro sui rilievi, bruno negli incavi
        float raggi=.5+.5*cos(a*60.+7.*sin(r*70.)), fr=fwidth(a*60.); raggi=mix(raggi,.5,smoothstep(1.,3.,fr)); float denso=rM(vSuo.xy*17.+5.)*.5+rM(vSuo.xy*55.)*.25;
        vec3 sm=mix(vec3(.002,.016,.110),vec3(.006,.075,.42),raggi*.55+denso*.5-.1); sm*=mix(.45,1.,smoothstep(.196,.182,r)); sm=mix(sm,vec3(.23,.25,.27),.35*smoothstep(.80,.92,rM(vSuo.xy*140.+vFase*9.))); // qualche puntino opaco dove lo smalto s'è scheggiato
        diffuseColor.rgb=mix(au,sm,smalto); metalnessFactor=1.-smalto; roughnessFactor=mix(mix(.40,.20,lucido)+.22*patina+.12*(usura-.5),.10+.16*usura,smalto); }
      #include <lights_physical_fragment>`)
      .replace('#include <opaque_fragment>', `
      { vec3 vv=inverseTransformDirection(normalize(vViewPosition),viewMatrix), nn=inverseTransformDirection(normal,viewMatrix), rr=reflect(-vv,nn); float nv=max(0.,dot(vv,nn)), fr=pow(1.-nv,5.); vec3 e=attorno(rr,roughnessFactor)*uLuceG.x;
        outgoingLight+=mix(e*mix(diffuseColor.rgb,vec3(1.),fr*.6)*(1.-.55*patina)*.56,e*(.030+.50*fr),smalto); }
      #include <opaque_fragment>`)
  }
  return m
}

// Anche i premi dei percorsi usano lo stesso conio. Il disegno è nelle
// coordinate originali del tondello, la misura va sulla singola istanza.
const stampiPremio = []
let finituraPremio
export function medagliePremio(n, grado = 1) {
  return new THREE.InstancedMesh(stampiPremio[grado] ??= forma(grado), finituraPremio ??= oro(), n)
}

/** Tutti i gettoni: tre livelli di dettaglio, e gli scoppi di quando li prendi. */
export class Monete {
  constructor(scena, quante) {
    this.uT = { value: 0 }; this.m = [2, 1, 0].map(forma).map((g, i) => { const o = new THREE.InstancedMesh(g, null, i > 1 ? quante : 40); o.userData.inAria = true; o.material = this.oro ??= oro(); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.castShadow = i < 2; o.count = 0; o.renderOrder = 3 - i; scena.add(o); return o })
    // gli scoppi: petali e cristalli mossi tutti dalla scheda grafica; qui si scrive solo dove e quando
    const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const N = QUANTI * SCOPPI, A = (n, k, d = true) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); if (d) a.setUsage(THREE.DynamicDrawUsage); q.setAttribute(n, a); return a }
    this.da = A('da', 4); this.tinta = A('tinta', 3); const seme = A('seme', 4, false); for (let i = 0; i < N; i++) seme.setXYZW(i, i % QUANTI, caso(i), caso(i + 500), caso(i + 900)); for (let i = 0; i < N; i++) this.da.setW(i, -99); q.instanceCount = N
    this.uTu = { value: new THREE.Vector3() }; this.scoppi = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: this.uT, uTu: this.uTu },
      vertexShader: /* glsl */`attribute vec4 da, seme; attribute vec3 tinta; uniform float uT; uniform vec3 uTu; varying vec2 vU; varying vec4 vC; varying float vTipo;
        void main(){ float t=(uT-da.w)/${DURA}; vU=position.xy; if(t<0.||t>1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
          vec3 c=uTu+da.xyz; float e=1.-pow(1.-t,3.); vec4 q; float lato;
          if(seme.x<.5){ vTipo=1.; float k=smoothstep(0.,.05,t); lato=(.25+.55*k)*(1.-smoothstep(.05,.26,t)); vC=vec4(1.,.90,.66,.9); q=viewMatrix*vec4(c,1.); q.xy+=position.xy*lato; }      // un lampo solo, breve
          else { float a=seme.x*2.399+seme.y, g=mix(-.6,1.,seme.z); vec3 v=vec3(cos(a)*sqrt(1.-g*g*.6),g,sin(a)*sqrt(1.-g*g*.6)); float via=.12+1.5*seme.y*seme.y; vec3 p=c+v*via*e+vec3(sin(uT*2.+a)*.05*t,-1.25*t*t*(.5+seme.w),0.); q=viewMatrix*vec4(p,1.);
            if(seme.w<.30){ vTipo=2.; vec4 q2=viewMatrix*vec4(p+v*via*(1.-t)*(1.-t)*.30+vec3(0.,-.05,0.),1.); vec2 d=q2.xy-q.xy; float L=length(d)+1e-4; d/=L; float da=smoothstep(.6,2.4,-q.z); vec2 s=position.xy*vec2((.006+.006*seme.z)*mix(1.7,1.,da),(L*.5+.02)*mix(.35,1.,da)); /* davanti al viso erano lame lunghe e dure */ q.xy+=mat2(d.y,-d.x,d.x,d.y)*s; vC=vec4(mix(vec3(1.,.95,.80),vec3(1.,.52,.08),smoothstep(.0,.5,t)),(1.-smoothstep(.35,.9,t))*mix(.55,1.,da)); }   // schegge incandescenti
            else { vTipo=3.; float br=pow(.5+.5*sin(uT*(17.+23.*seme.y)+a*5.),4.); lato=mix(.010,.022,seme.z)*(1.+3.2*br)*(1.-t*t); q.xy+=position.xy*lato; vC=vec4(mix(mix(vec3(.80,.47,.10),vec3(1.,.93,.72),br),tinta,.22*step(.86,seme.z)),(1.-t*t)*(.55+.45*br)); } }   // polvere d'oro che volteggia e luccica
          vC.a*=smoothstep(.30,.80,-q.z); // a pochi centimetri dall'obiettivo una scheggia o il lampo diventavano un velo dorato su tutto lo schermo
          gl_Position=projectionMatrix*q; }`,
      fragmentShader: /* glsl */`varying vec2 vU; varying vec4 vC; varying float vTipo;
        void main(){ float r=length(vU), a; vec3 c=vC.rgb;
          if(vTipo<1.5){ a=pow(max(0.,1.-r),2.6); }
          else if(vTipo>2.5){ float g=max(0.,1.-abs(vU.x)*16.*(.3+abs(vU.y)))*(1.-abs(vU.y))+max(0.,1.-abs(vU.y)*16.*(.3+abs(vU.x)))*(1.-abs(vU.x)); a=clamp(smoothstep(.55,.15,r)+g*.7,0.,1.); }
          else { float w=.12+.88*smoothstep(-1.,.8,vU.y); a=smoothstep(1.,.0,abs(vU.x)/w)*smoothstep(-1.,-.2,vU.y)*smoothstep(1.,.88,vU.y); }
          a*=vC.a; if(a<.01) discard; gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }` })); this.scoppi.frustumCulled = false; this.scoppi.renderOrder = 6; this.scoppi.visible = false; scena.add(this.scoppi); this.prossimo = 0; this.fine = -1; this.base = FILA.map((c) => new THREE.Color(c)); this.n = [0, 0, 0]
  }
  inizia(t) { this.uT.value = t; this.n.fill(0) }
  /** Una moneta da disegnare: vicina pezzo per pezzo, lontana in forma semplice. */
  metti(matrice, lontana) { const v = Math.min(30, ARREDO.pezziVicini * 1.1); let k = lontana < 5.5 ? 0 : lontana < v ? 1 : 2; while (k < 2 && this.n[k] >= 40) k++; this.m[k].setMatrixAt(this.n[k]++, matrice) }
  finisci() { for (let k = 0; k < 3; k++) { this.m[k].count = this.n[k]; this.m[k].visible = this.n[k] > 0; this.m[k].instanceMatrix.needsUpdate = true } this.scoppi.visible = this.uT.value < this.fine }
  /** Lo scoppio resta con chi scia: (dx, dy, dz) è la moneta vista da lui, fila è la quante-esima di seguito. */
  scoppia(dx, dy, dz, fila) {
    const c = this.base[fila % FILA.length], i0 = this.prossimo * QUANTI; this.prossimo = (this.prossimo + 1) % SCOPPI; for (let i = i0; i < i0 + QUANTI; i++) { this.da.setXYZW(i, dx, dy, dz, this.uT.value); this.tinta.setXYZ(i, c.r, c.g, c.b) }
    this.da.needsUpdate = this.tinta.needsUpdate = true; this.fine = this.uT.value + DURA
  }
}

const SCALA = [0, 2, 4, 7, 9, 12, 14, 16] // pentatonica: qualunque fila suona bene
/** Il tintinnio: due colpi di campanella con gli armonici storti del metallo, un soffio di vetro e, alla sesta di fila, un accordo. */
export function suonaMoneta(suono, fila = 0) {
  const c = suono?.c; if (!c) return; const t = c.currentTime, f = 1174.7 * 2 ** (SCALA[Math.min(fila, SCALA.length - 1)] / 12)
  const colpo = (freq, vol, dur, dopo) => { for (const [k, v, d] of [[1, 1, 1], [2.756, 0.34, 0.5], [5.404, 0.13, 0.22]]) { if (freq * k > 15000) continue; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = freq * k; g.gain.setValueAtTime(0.0001, t + dopo); g.gain.exponentialRampToValueAtTime(vol * v, t + dopo + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dopo + dur * d); o.connect(g).connect(suono.g); o.start(t + dopo); o.stop(t + dopo + dur * d + 0.02) } }
  colpo(f, 0.085, 0.22, 0); colpo(f * 1.4983, 0.095, 0.5, 0.062); suono.soffio(suono.buf, 'highpass', 7200, 0.05, 0.12)
  if (fila % 6 === 5) [1, 1.26, 1.4983, 2].forEach((k, i) => colpo(f * k * 0.5, 0.05, 0.75, 0.13 + i * 0.055))
}
