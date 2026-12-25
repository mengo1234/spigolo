// I disegni degli edifici, tutti fatti qui punto per punto (nessuna immagine copiata): legno, scandole, pietra, intonaco, le stanze
// dietro ai vetri, le tende, gli intagli dei balconi, i rami d'abete, le lavagne e le scritte. E i pochi materiali che li usano:
// uno solo ("muratura") per legni, pietre, tinte, metalli e neve, così un rifugio intero costa una manciata di disegni.
import * as THREE from 'three'
import { aggancia } from './luce.js'

export const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
const PI = Math.PI, tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
/** Il tempo delle bandiere e del fumo: lo porta avanti chi si disegna. */
export const TEMPO = { value: 0 }
export const TAVOLE = 14 // quante assi in una ripetizione della texture del legno

// ───────── Le cinque trame dei muri (512 × 512, si ripetono) e il loro rilievo
/** Rumore a celle che si richiude ai bordi. */
function rumore(seme) { const G = new Float32Array(4096); for (let i = 0; i < 4096; i++) G[i] = caso(i * 1.37 + seme); return (x, y, n) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), g = (p, q) => G[((((p % n) + n) % n) * 57 + (((q % n) + n) % n) * 131) & 4095]; return (g(i, j) * (1 - A) + g(i + 1, j) * A) * (1 - B) + (g(i, j + 1) * (1 - A) + g(i + 1, j + 1) * A) * B } }
const LATO = 512
const TRAME = [
  /** Assi segate: vena, nodi, fessure, teste dei chiodi. In grigio caldo: la tinta la mette il pezzo. */
  (x, y) => {
    const w = LATO, a = w / TAVOLE
    for (let i = 0; i < TAVOLE; i++) {
      const y0 = i * a, l = 186 + 60 * caso(i + 3), r = 6 * (caso(i * 5) - 0.5)
      x.fillStyle = `rgb(${l + 5 + r},${l},${l - 7 - r})`; x.fillRect(0, y0, w, a); y.fillStyle = '#bcbcbc'; y.fillRect(0, y0, w, a)
      // chiazze lunghe: l'asse non ha mai un colore solo
      for (let k = 0; k < 7; k++) { const u = caso(i * 3 + k * 5) * w, L = 60 + 150 * caso(k + i), su = caso(k * 9 + i) > 0.5; for (const X of [u, u - w]) { const g = x.createLinearGradient(X, 0, X + L, 0), c = su ? '255,244,224' : '58,40,26'; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},${su ? 0.12 : 0.15})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X, y0 + a * 0.5 * caso(k + i * 2), L, a * (0.35 + 0.4 * caso(k * 2 + i))) } }
      const nodi = [0, 1].map((k) => [caso(i * 7 + k * 3) * w, y0 + a * (0.3 + 0.4 * caso(i + k * 5))]).filter((_, k) => caso(i * 11 + k) > 0.35)
      for (let k = 0; k < 15; k++) { // la vena scansa i nodi
        const yy = y0 + (k + 0.5 * caso(i + k)) / 15 * a, al = 0.07 + 0.2 * caso(k * 3 + i)
        for (const [ctx, col] of [[x, `rgba(62,38,20,${al})`], [y, `rgba(0,0,0,${al * 0.6})`]]) {
          ctx.strokeStyle = col; ctx.lineWidth = 0.6 + caso(k + i * 2) * 1.4; ctx.beginPath()
          for (let s = 0; s <= w; s += 12) { let d = Math.sin(s / w * 2 * PI * 2 + k * 0.5 + i) * 1.1; for (const [nx, ny] of nodi) { const u = (s - nx) / 26; d += (yy >= ny ? 1 : -1) * 4.2 * Math.exp(-u * u) } ctx[s ? 'lineTo' : 'moveTo'](s, Math.min(y0 + a - 1.5, Math.max(y0 + 1.5, yy + d))) }
          ctx.stroke()
        }
      }
      for (const [nx, ny] of nodi) { const g = x.createRadialGradient(nx, ny, 0, nx, ny, 6); g.addColorStop(0, 'rgba(48,26,12,.85)'); g.addColorStop(0.6, 'rgba(70,42,22,.6)'); g.addColorStop(1, 'rgba(90,60,36,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(nx, ny, 7, 5, 0, 0, 7); x.fill() }
      if (caso(i * 17) > 0.5) { x.strokeStyle = 'rgba(20,10,5,.5)'; x.lineWidth = 1; const s0 = caso(i * 19) * w * 0.6; x.beginPath(); x.moveTo(s0, y0 + a * 0.5); x.lineTo(s0 + 60 + 90 * caso(i), y0 + a * 0.53); x.stroke() }
      x.fillStyle = 'rgba(18,10,5,.85)'; x.fillRect(0, y0, w, 1.8); x.fillStyle = 'rgba(255,240,215,.2)'; x.fillRect(0, y0 + 2, w, 1.2); x.fillStyle = 'rgba(30,16,8,.25)'; x.fillRect(0, y0 + a - 2, w, 2); y.fillStyle = '#111'; y.fillRect(0, y0, w, 2.6)
      const g1 = caso(i * 3.7) * w; x.fillStyle = 'rgba(18,10,5,.8)'; x.fillRect(g1, y0, 1.4, a); y.fillStyle = '#222'; y.fillRect(g1, y0, 2.4, a)
      x.fillStyle = 'rgba(34,32,32,.75)'; for (const d of [-6, 7]) for (const e of [0.27, 0.73]) { x.fillRect(g1 + d, y0 + a * e, 1.7, 1.7); x.fillStyle = 'rgba(60,40,26,.16)'; x.fillRect(g1 + d, y0 + a * e + 1.7, 1.4, 6); x.fillStyle = 'rgba(34,32,32,.75)' }
    }
    return 2.2
  },
  /** Scandole: file sfalsate, bordi irregolari, l'ombra della fila di sopra. */
  (x, y) => {
    const w = LATO, file = 12, a = w / file
    x.fillStyle = '#4a4540'; x.fillRect(0, 0, w, w); y.fillStyle = '#222'; y.fillRect(0, 0, w, w)
    for (let r = 0; r < file; r++) for (let k = 0, xx = -caso(r * 7) * 30; xx < w; k++) {
      const l = 21 + 24 * caso(r * 31 + k), v = 158 + 88 * caso(r * 5 + k * 3.3), giu = 4 * caso(r * 13 + k * 7)
      for (const X of [xx, xx + w]) {
        x.fillStyle = `rgb(${v + 6},${v},${v - 8})`; x.fillRect(X, r * a + giu - 4, l - 2, a)
        for (let q = 0; q < 6; q++) { x.fillStyle = `rgba(50,32,18,${0.08 + 0.2 * caso(q + k)})`; x.fillRect(X + 2 + caso(q * 3 + k + r) * (l - 6), r * a, 1, a - 3 + giu) }
        const g = y.createLinearGradient(0, r * a, 0, r * a + a); g.addColorStop(0, '#4a4a4a'); g.addColorStop(1, '#eeeeee'); y.fillStyle = g; y.fillRect(X, r * a + giu - 4, l - 2, a)
      }
      xx += l
    }
    for (let r = 0; r < file; r++) { const g = x.createLinearGradient(0, r * a, 0, r * a + 11); g.addColorStop(0, 'rgba(14,8,4,.7)'); g.addColorStop(1, 'rgba(14,8,4,0)'); x.fillStyle = g; x.fillRect(0, r * a, w, 11) }
    return 3
  },
  /** Muro a secco come quelli di qui: sassi di fiume e di cava, grigi e ruggine, nella malta chiara. */
  (x, y) => {
    const w = LATO, nx = 7, ny = 11, I = x.createImageData(w, w), J = y.createImageData(w, w), r1 = rumore(3), r2 = rumore(11), P = []
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; P.push([(i + 0.18 + 0.64 * caso(k * 3.1) + (j % 2) * 0.5) / nx, (j + 0.2 + 0.6 * caso(k * 7.7)) / ny, 0.72 + 0.56 * caso(k * 5.3), k]) }
    const TONI = [[160, 156, 148], [178, 171, 158], [144, 140, 133], [170, 156, 134], [156, 138, 118], [188, 183, 172], [136, 134, 131], [164, 150, 132]]
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) {
      const s = u / w, t = v / w, ds = (r1(s, t, 16) - 0.5) * 0.03 + (r2(s, t, 48) - 0.5) * 0.008, dt = (r2(s, t, 16) - 0.5) * 0.02 + (r1(s, t, 48) - 0.5) * 0.006
      let a = 9, b = 9, q = null
      const jj = Math.floor(t * ny), ii = Math.floor(s * nx)
      for (let j = jj - 1; j <= jj + 1; j++) for (let i = ii - 2; i <= ii + 1; i++) { // il sasso più vicino, con una distanza un po' squadrata
        const p = P[((j % ny) + ny) % ny * nx + ((i % nx) + nx) % nx]; let dx = s + ds - p[0], dy = t + dt - p[1]; dx -= Math.round(dx); dy -= Math.round(dy); dx = Math.abs(dx) * nx; dy = Math.abs(dy) * ny
        const d = (0.8 * Math.max(dx, dy) + 0.2 * (dx + dy)) / p[2]; if (d < a) { b = a; a = d; q = p } else if (d < b) b = d
      }
      const orlo = b - a, sasso = Math.min(1, Math.max(0, (orlo - 0.03) / 0.09)), T = TONI[q[3] % 8], luce = 0.8 + 0.34 * caso(q[3] * 2.9), g = r1(s, t, 64) - 0.5, gg = r2(s, t, 24) - 0.5, bordo = 1 - 0.13 * Math.max(0, 1 - (orlo - 0.06) / 0.2), z = (v * w + u) * 4
      for (let c = 0; c < 3; c++) I.data[z + c] = (T[c] * luce * (1 + 0.2 * g + 0.26 * gg) * bordo) * sasso + ([158, 153, 143][c] * (0.9 + 0.3 * g)) * (1 - sasso)
      J.data[z] = 60 + 150 * sasso * Math.min(1, 0.55 + orlo * 1.5) + 34 * gg + 22 * g; I.data[z + 3] = J.data[z + 3] = 255
    }
    x.putImageData(I, 0, 0); y.putImageData(J, 0, 0); return 2.4
  },
  /** Intonaco a frattazzo: quasi bianco, mosso dalla mano, con pochissime gore. */
  (x, y) => {
    const w = LATO, I = x.createImageData(w, w), J = y.createImageData(w, w), r1 = rumore(5), r2 = rumore(23)
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) {
      const s = u / w, t = v / w, a = r1(s, t, 5) - 0.5, b = r2(s, t, 22) - 0.5, c = r1(s, t, 62) - 0.5, d = r2(s, t, 63) - 0.5, z = (v * w + u) * 4, l = 240 + 9 * a + 5 * b + 6 * c
      I.data[z] = l + 1; I.data[z + 1] = l - 1; I.data[z + 2] = l - 5 - 5 * a; J.data[z] = 128 + 70 * a + 60 * b + 46 * c + 40 * d; I.data[z + 3] = J.data[z + 3] = 255
    }
    x.putImageData(I, 0, 0); y.putImageData(J, 0, 0); return 0.7
  },
  /** Conci e lastre: filari diritti di pietra segata, larghi e stretti, coi giunti sottili. */
  (x, y) => {
    const w = LATO, I = x.createImageData(w, w), J = y.createImageData(w, w), r1 = rumore(61), r2 = rumore(73), file = [0, 0.13, 0.24, 0.39, 0.5, 0.635, 0.75, 0.88, 1], tagli = file.map((_, r) => { const o = [0.1 * caso(r * 3)]; while (o.at(-1) < 0.9 + o[0]) o.push(o.at(-1) + 0.12 + 0.17 * caso(r * 7 + o.length * 3)); o[o.length - 1] = o[0] + 1; return o })
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) {
      const s = u / w + (r1(u / w, v / w, 20) - 0.5) * 0.006, t = Math.min(0.9999, Math.max(0, v / w + (r2(u / w, v / w, 20) - 0.5) * 0.006)); let r = 0; while (t >= file[r + 1]) r++
      const T = tagli[r], q = s < T[0] ? s + 1 : s; let k = 0; while (k < T.length - 2 && q >= T[k + 1]) k++
      const e = Math.min(t - file[r], file[r + 1] - t, q - T[k], T[k + 1] - q), dentro = Math.min(1, Math.max(0, (e - 0.0035) / 0.007)), c = caso(r * 13 + k * 5.1), g = r1(s, t, 64) - 0.5, gg = r2(s, t, 26) - 0.5, z = (v * w + u) * 4, l = 172 + 44 * c + 34 * g + 26 * gg
      for (const [i, m] of [[0, 1.01], [1, 0.985], [2, 0.93 + 0.05 * caso(r * 5 + k * 3)]]) I.data[z + i] = l * m * dentro + (128 + 30 * g) * (1 - dentro)
      J.data[z] = 80 + dentro * (110 + 30 * (c - 0.5)) + 40 * gg + 26 * g; I.data[z + 3] = J.data[z + 3] = 255
    }
    x.putImageData(I, 0, 0); y.putImageData(J, 0, 0); return 1.8
  },
]
let trame = null
/** Disegna una trama per volta (così si può preparare a pezzetti): colore e rilievo in due pile di fogli. */
function* faiTrame() {
  if (trame) return
  const n = TRAME.length, m = LATO / 2, A = new Uint8Array(LATO * LATO * 4 * n), B = new Uint8Array(m * m * 4 * n)
  for (let k = 0; k < n; k++) {
    const c = tela(LATO), a = tela(LATO), x = c.getContext('2d', { willReadFrequently: true }), y = a.getContext('2d', { willReadFrequently: true }), forza = TRAME[k](x, y); yield
    const D = x.getImageData(0, 0, LATO, LATO).data, L4 = LATO * 4; for (let j = 0; j < LATO; j++) A.set(D.subarray(j * L4, (j + 1) * L4), (k * LATO + LATO - 1 - j) * L4) // la prima riga in alto, come in un foglio
    const b = tela(m), bk = b.getContext('2d', { willReadFrequently: true }); bk.drawImage(a, 0, 0, m, m)
    const alte = bk.getImageData(0, 0, m, m).data, q = (u, v) => alte[(((v + m) % m) * m + ((u + m) % m)) * 4] / 255
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      const dx = (q(i - 1, j) - q(i + 1, j)) * forza, dy = (q(i, j + 1) - q(i, j - 1)) * forza, l = Math.hypot(dx, dy, 1), z = ((k * m + m - 1 - j) * m + i) * 4
      B[z] = 127.5 + 127.5 * dx / l; B[z + 1] = 127.5 + 127.5 * dy / l; B[z + 2] = 127.5 + 127.5 / l; B[z + 3] = 255
    }
    yield
  }
  const pila = (d, l, colore) => { const t = new THREE.DataArrayTexture(d, l, l, n); t.format = THREE.RGBAFormat; if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t }
  trame = { colori: pila(A, LATO, true), rilievi: pila(B, m) }
}

// ───────── Materiali che si portano dietro il loro pezzo di shader
/** ombre.js fa di ogni materiale una copia con la neve e l'ombra negli angoli: qui la copia tiene anche `opera`, che scrive dopo. */
function conOpera(m, nome, opera) {
  m.clone = () => {
    const c = THREE.MeshStandardMaterial.prototype.clone.call(m); let f = null, k = null
    Object.defineProperty(c, 'onBeforeCompile', { configurable: true, get: () => (s, r) => { f?.(s, r); opera(s); aggancia(c, s) }, set: (v) => { f = v } })
    Object.defineProperty(c, 'customProgramCacheKey', { configurable: true, get: () => () => (k?.() ?? '') + nome, set: (v) => { k = v } })
    return c
  }
  return m
}
const sost = (s, dove, che) => s.replace(dove, () => che)
/** Che cos'è ogni pezzo della muratura: il numero sta nell'attributo `strato`. I primi cinque sono i fogli della pila. */
export const STRATI = { legno: 0, scandole: 1, pietra: 2, intonaco: 3, conci: 4, tinta: 5, metallo: 6, neve: 7, drappo: 8, luce: 9 }
/** Fin dove il materiale dei muri calcola lo sporco delle pareti e la crosta della neve sui tetti, in metri. Li può abbassare il livello di grafica prima di costruire i materiali (0: spenti). */
export const DISTANZE_MURI = { sporco: 26, crosta: 20 }
export function muratura() {
  const sporco = `${DISTANZE_MURI.sporco}.`, crosta = `${DISTANZE_MURI.crosta}.`
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })
  return conOpera(m, 'muratura', (s) => {
    s.uniforms.tavole = { value: trame.colori }; s.uniforms.rilievi = { value: trame.rilievi }; s.uniforms.tempo = TEMPO
    s.vertexShader = sost(sost(sost(s.vertexShader, '#include <common>', '#include <common>\nattribute float strato; varying vec2 vUvM; varying float vStr; uniform float tempo;'),
      '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vUvM=uv; vStr=strato; float ondaM=0., vento=0.;
        if(strato>7.5&&strato<8.5){ float f=uv.x*3.1-tempo*5.2+uv.y; vento=min(1.,uv.x*1.3); ondaM=vento*(.13*sin(f)+.05*sin(f*2.3+1.7)); objectNormal=normalize(objectNormal+vec3(cos(f)*.42*vento,0.,0.)*sign(objectNormal.z+.001)); }`),
      '#include <begin_vertex>', '#include <begin_vertex>\nif(vento>0.){ transformed.z+=ondaM; transformed.y-=.05*vento*(1.+sin(tempo*2.1+uv.y)); }')
    let f = sost(s.fragmentShader, '#include <common>', `#include <common>
      uniform sampler2DArray tavole, rilievi; varying vec2 vUvM; varying float vStr;
      const float RUV[10]=float[10](.8,.86,.93,.93,.9,.78,.42,.93,.85,.5); const float MET[10]=float[10](0.,0.,0.,0.,0.,0.,.55,0.,0.,0.);`)
    f = sost(f, '#include <map_fragment>', 'int st=int(vStr+.5); float lungi=length(vViewPosition); { vec3 dis=texture(tavole,vec3(vUvM,float(min(st,4)))).rgb; if(st<5) diffuseColor.rgb*=dis; }')
    f = sost(f, '#include <color_fragment>', `#include <color_fragment>
      if(lungi<8.&&st<5){ float qv=1.-smoothstep(2.,8.,lungi), gr=st==0?in3(vec3(vUvM.x*24.,vUvM.y*430.,3.)):in3(vPm*85.); diffuseColor.rgb*=1.+qv*(gr-.5)*(st==0?.3:st==3?.09:.24); } // da un metro si vede la fibra
      if(st==0){ // ogni asse ha il suo tono, anche dove il disegno si ripete, e il legno vecchio perde un po' di colore
        float asse=floor(vUvM.y*${TAVOLE}.), ta=fract(sin(asse*12.9898+floor(vUvM.x*.23)*4.1)*43758.5453); diffuseColor.rgb*=.86+.28*ta;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(1.06,1.,.92),.16+.2*ta*ta); }
      ${f.includes('vAO') ? `if(st==0){ float esp=smoothstep(.66,.98,vAO)*smoothstep(.2,.8,in3(vPm*vec3(.8,1.7,.8))); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb,vec3(.34,.42,.24)))*vec3(1.04,1.,.94), .42*esp); }` : ''} // dove prende sole e pioggia il larice ingrigisce
      ${f.includes('vAO') ? `if(st<5&&lungi<${sporco}){ // le pareti si sporcano: colature sotto gronde e davanzali, schizzi e umido al piede del muro
        float par=(1.-smoothstep(.35,.7,abs(vNm.y)))*(1.-smoothstep(${sporco}*.5,${sporco},lungi)), riga=in3(vec3((vPm.x+vPm.z*.83)*5.5,vPm.y*.32,vPm.x-vPm.z)), cola=smoothstep(.6,.92,riga)*(.4+.6*in3(vPm*1.3));
        float umido=(1.-smoothstep(.5,.95,vAO))*(.45+.55*in3(vPm*vec3(2.6,1.1,2.6)));
        diffuseColor.rgb*=mix(vec3(1.),st==3?vec3(.7,.68,.63):vec3(.66,.63,.6),par*cola)*(st==3?.84+.2*in3(vPm*.8)*in3(vPm*3.1+4.):1.); diffuseColor.rgb*=mix(vec3(1.),st==3?vec3(.74,.69,.6):vec3(.62,.57,.52),par*umido*.85); }` : ''}`)
    if (f.includes('vAO')) f = f.replace(/posata\*=vColor\.a;/, 'posata*=vColor.a*smoothstep(.5,.8,vAO);') // sotto le gronde la neve non arriva
    f = sost(f, '#include <roughnessmap_fragment>', 'float roughnessFactor=RUV[st];'); f = sost(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=MET[st];')
    f = sost(f, '#include <emissivemap_fragment>', 'if(st==9) totalEmissiveRadiance+=vColor.rgb*1.15;')
    f = sost(f, '#include <normal_fragment_maps>', `{ vec3 rn=texture(rilievi,vec3(vUvM,float(min(st,4)))).xyz*2.-1.; vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vUvM), s1=dFdy(vUvM);
      if(st>1) rn.xy*=st==3?1.9:1.25; if(st<5){ vec3 a=cross(q1,normal), b=cross(normal,q0), T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float dd=max(dot(T,T),dot(B,B)); if(dd>0.){ dd=inversesqrt(dd); normal=normalize(T*dd*rn.x+B*dd*rn.y+normal*rn.z); } }
      if(st==7&&lungi<${crosta}){ // la neve vera non è liscia: gobbe del vento, crosta, grani
        float qn=1.-smoothstep(${crosta}*.35,${crosta},lungi), hn=.05*in3(vPm*1.6)+.011*(1.-smoothstep(6.,15.,lungi))*in3(vPm*6.)+(lungi<8.?.003*in3(vPm*30.):0.); vec3 r1=cross(q1,normal), r2=cross(normal,q0); float de=dot(q0,r1);
        vec3 gr2=sign(de)*(dFdx(hn)*r1+dFdy(hn)*r2); float lim=abs(de)*.55, lg=length(gr2); if(lg>lim) gr2*=lim/lg; normal=normalize(abs(de)*normal-qn*gr2); } }`)
    s.fragmentShader = f
  })
}

// ───────── I vetri: dentro c'è una stanza che scorre quando ti sposti, davanti le tende, sopra il cielo riflesso
/** Quattro file: 0 stanze buie, 1 accese (quattro finestre), 2 e 3 le stesse per le vetrate grandi (due per fila). */
function stanze() {
  const c = tela(1024), x = c.getContext('2d'), S = 256
  for (let r = 0; r < 4; r++) for (let k = 0, n = r < 2 ? 4 : 2; k < n; k++) {
    const w = 1024 / n, X = k * w, Y = r * S, accesa = r % 2, grande = r > 1, C = (q) => caso(q * 1.7 + k * 5.3 + (r >> 1) * 11.9)
    x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip(); x.translate(X, Y)
    x.fillStyle = '#b98248'; x.fillRect(0, 0, w, S)
    for (let u = 0, q = 0; u < w; u += 15 + 9 * C(q), q++) { const l = 0.05 + 0.2 * C(q * 3); x.fillStyle = C(q) > 0.5 ? `rgba(60,30,10,${l})` : `rgba(255,214,150,${l})`; x.fillRect(u, 0, 14, S); x.fillStyle = 'rgba(40,20,8,.5)'; x.fillRect(u, 0, 1.4, S) } // la boiserie
    x.fillStyle = '#6b4322'; x.fillRect(0, 0, w, 34); for (let u = C(1) * 30; u < w; u += 52) { x.fillStyle = '#3d2512'; x.fillRect(u, 0, 15, 36) } x.fillStyle = 'rgba(30,14,6,.55)'; x.fillRect(0, 34, w, 7) // soffitto e travi
    // in fondo: una finestra dall'altra parte, quadretti, corna, la mensola coi piatti
    for (let q = 0, u = 18 + 30 * C(2); u < w - 60; q++, u += 74 + 50 * C(q + 4)) {
      const t = C(q * 7 + 3); if (t < 0.34) { x.fillStyle = '#5a371b'; x.fillRect(u - 5, 62, 58, 66); x.fillStyle = '#cfe2f4'; x.fillRect(u, 67, 48, 56); x.fillStyle = '#5a371b'; x.fillRect(u + 22, 67, 4, 56); x.fillRect(u, 92, 48, 4); x.fillStyle = 'rgba(250,246,236,.85)'; x.fillRect(u, 67, 9, 56); x.fillRect(u + 39, 67, 9, 56) }
      else if (t < 0.6) { x.fillStyle = '#3a2412'; x.fillRect(u, 66, 40, 34); x.fillStyle = ['#7fa08a', '#8fa7c0', '#c9b287'][Math.floor(C(q) * 3)]; x.fillRect(u + 5, 71, 30, 24); x.fillStyle = '#e8e4da'; x.beginPath(); x.moveTo(u + 5, 92); x.lineTo(u + 17, 76); x.lineTo(u + 35, 95); x.lineTo(u + 5, 95); x.fill() }
      else if (t < 0.82) { x.fillStyle = '#4a2c14'; x.fillRect(u, 96, 58, 5); for (let e = 0; e < 5; e++) { x.fillStyle = ['#e9e2d2', '#7a2b20', '#e9e2d2', '#2f5a48', '#caa25a'][e]; if (e % 2) x.fillRect(u + 4 + e * 11, 78, 7, 18); else { x.beginPath(); x.arc(u + 8 + e * 11, 87, 8, 0, 7); x.fill() } } }
      else { x.strokeStyle = '#e4d6b8'; x.lineWidth = 4; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(u + 22, 98); x.quadraticCurveTo(u + 22 + l * 26, 92, u + 22 + l * 24, 66); x.moveTo(u + 22 + l * 17, 90); x.lineTo(u + 22 + l * 34, 80); x.stroke() } x.fillStyle = '#4a2c14'; x.beginPath(); x.ellipse(u + 22, 104, 9, 12, 0, 0, 7); x.fill() }
    }
    if (C(20) > 0.55) { const u = w * (0.1 + 0.6 * C(21)); x.fillStyle = '#4f7a63'; x.fillRect(u, 84, 74, 130); for (let a = 0; a < 4; a++) for (let b = 0; b < 7; b++) { x.fillStyle = `rgba(${210 + 30 * C(a + b * 4)},${226},${200},.24)`; x.beginPath(); x.arc(u + 11 + a * 17.5, 96 + b * 18, 6, 0, 7); x.fill() } x.fillStyle = '#3a5a49'; x.fillRect(u - 5, 78, 84, 8) } // la stufa di maiolica
    // i tavoli apparecchiati, le panche con lo schienale, le sedie col cuore
    x.fillStyle = 'rgba(48,26,12,.92)'; x.fillRect(0, 168, w, 9); for (let u = 6; u < w; u += 21) x.fillRect(u, 176, 9, 50)
    for (let q = 0, m = grande ? 3 : 1; q < m; q++) {
      const cx = w * ((q + 0.5) / m) + 16 * (C(q + 30) - 0.5), L = grande ? 66 : 82
      x.fillStyle = ['#b8322a', '#f0e6d2', '#3f6a55'][Math.floor(C(q + 31) * 3)]; x.fillRect(cx - L, 184, 2 * L, 26); x.fillStyle = 'rgba(255,250,238,.75)'; x.fillRect(cx - L * 0.45, 184, L * 0.9, 34); x.fillStyle = '#5b3417'; x.fillRect(cx - L - 4, 181, 2 * L + 8, 6)
      for (let e = 0; e < 5; e++) { const u = cx - L * 0.8 + e * L * 0.38; if (C(e + q * 9 + 40) > 0.55) { x.fillStyle = '#f6c55a'; x.fillRect(u, 164, 9, 17); x.fillStyle = '#fff'; x.fillRect(u, 160, 9, 5) } else if (C(e * 3 + q + 50) > 0.4) { x.fillStyle = '#f4efe4'; x.beginPath(); x.ellipse(u + 5, 180, 12, 3.4, 0, 0, 7); x.fill() } }
      x.fillStyle = '#fff2b8'; x.fillRect(cx - 2, 166, 4, 14); x.fillStyle = '#ffd36a'; x.beginPath(); x.ellipse(cx, 162, 3, 5, 0, 0, 7); x.fill()
      for (const l of [-1, 1]) { const u = cx + l * L * 0.62; x.fillStyle = '#4a2a12'; x.beginPath(); x.moveTo(u - 21, 256); x.lineTo(u - 17, 196); x.quadraticCurveTo(u, 184, u + 17, 196); x.lineTo(u + 21, 256); x.fill(); x.fillStyle = '#b98248'; x.beginPath(); x.moveTo(u, 219); x.bezierCurveTo(u - 13, 206, u - 5, 199, u, 207); x.bezierCurveTo(u + 5, 199, u + 13, 206, u, 219); x.fill() }
    }
    // di giorno le stanze spente restano in penombra; poi la lampada, che si accende sopra tutto
    x.fillStyle = accesa ? 'rgba(120,52,8,.2)' : 'rgba(20,20,26,.72)'; x.fillRect(0, 0, w, S)
    const b = x.createLinearGradient(0, 120, 0, S); b.addColorStop(0, 'rgba(16,8,4,0)'); b.addColorStop(1, `rgba(16,8,4,${accesa ? 0.5 : 0.62})`); x.fillStyle = b; x.fillRect(0, 0, w, S)
    for (let q = 0, m = grande ? 3 : 1; q < m; q++) {
      const cx = w * ((q + 0.5) / m) + 16 * (C(q + 30) - 0.5), cy = 84 + 14 * C(q + 60), R = accesa ? 150 : 74, g = x.createRadialGradient(cx, cy + 12, 0, cx, cy + 12, R)
      g.addColorStop(0, `rgba(255,224,150,${accesa ? 0.95 : 0.7})`); g.addColorStop(0.22, `rgba(255,190,96,${accesa ? 0.5 : 0.24})`); g.addColorStop(1, 'rgba(255,160,60,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, w, S); x.globalCompositeOperation = 'source-over'
      x.fillStyle = '#23150a'; x.fillRect(cx - 1, 0, 2, cy - 16); x.fillStyle = accesa ? '#ffe9b4' : '#e9b765'; x.beginPath(); x.moveTo(cx - 7, cy - 16); x.lineTo(cx + 7, cy - 16); x.lineTo(cx + 25, cy + 8); x.lineTo(cx - 25, cy + 8); x.fill(); x.fillStyle = '#fffbe8'; x.beginPath(); x.ellipse(cx, cy + 9, 13, 4, 0, 0, 7); x.fill()
    }
    x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}
function tende() {
  const c = tela(1024), x = c.getContext('2d'), S = 256
  const piega = (x0, x1, y0, y1, col, stringi = 0.6, quadri = false) => { // un telo che si raccoglie verso il basso, con le pieghe
    const W = x1 - x0, P = (t, v) => x0 + W * t * (1 - stringi * v * v), n = 9
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; x.fillStyle = col; x.beginPath(); x.moveTo(P(a, 0), y0); for (let v = 0; v <= 1.001; v += 0.125) x.lineTo(P(b, v) + Math.sign(W), y0 + (y1 - y0) * v); for (let v = 1; v >= -0.001; v -= 0.125) x.lineTo(P(a, v), y0 + (y1 - y0) * v); x.fill(); x.fillStyle = `rgba(90,76,60,${i % 2 ? 0.26 : 0.05})`; x.fill() }
    if (quadri) for (let v = 0.04; v < 1; v += 0.11) { x.fillStyle = 'rgba(176,34,30,.42)'; x.beginPath(); x.moveTo(P(0, v), y0 + (y1 - y0) * v); x.lineTo(P(1, v), y0 + (y1 - y0) * v); x.lineTo(P(1, v + 0.05), y0 + (y1 - y0) * (v + 0.05)); x.lineTo(P(0, v + 0.05), y0 + (y1 - y0) * (v + 0.05)); x.fill() }
  }
  const pizzo = (X, W, y0, h, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(X, y0); x.lineTo(X + W, y0); x.lineTo(X + W, y0 + h); for (let u = W; u > 0; u -= 16) x.arc(X + u - 8, y0 + h, 8, 0, PI); x.lineTo(X, y0 + h); x.fill(); for (let u = 0; u < W; u += 16) { x.fillStyle = 'rgba(100,86,70,.2)'; x.fillRect(X + u, y0, 6, h) } for (let u = 8; u < W; u += 16) { x.clearRect(X + u - 1.5, y0 + h - 4, 4, 4) } }
  for (let r = 0; r < 4; r++) for (let k = 0, n = r < 2 ? 4 : 2; k < n; k++) {
    const w = 1024 / n, X = k * w, Y = r * S, p = 'rgba(247,243,234,.96)'; x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip()
    if (r > 1) { if (k) { piega(X, X + 74, Y, Y + S, p, 0.35); piega(X + w, X + w - 74, Y, Y + S, p, 0.35) } }
    else if (k === 0) { piega(X, X + 104, Y, Y + S, p); piega(X + w, X + w - 104, Y, Y + S, p) }
    else if (k === 1) { pizzo(X, w, Y, 44, p); pizzo(X, w, Y + 142, 100, 'rgba(247,243,234,.9)'); x.fillStyle = 'rgba(120,84,40,.95)'; x.fillRect(X, Y + 139, w, 4) }
    else if (k === 2) { piega(X, X + 92, Y, Y + S, p, 0.5, true); piega(X + w, X + w - 92, Y, Y + S, p, 0.5, true); pizzo(X, w, Y, 30, 'rgba(200,60,52,.95)') }
    else { pizzo(X, w, Y, 52, p); x.fillStyle = '#5b3417'; x.beginPath(); x.moveTo(X + 58, Y + 248); x.quadraticCurveTo(X + 128, Y + 150, X + 198, Y + 248); x.lineTo(X + 188, Y + 248); x.quadraticCurveTo(X + 128, Y + 166, X + 68, Y + 248); x.fill(); for (let q = 0; q < 7; q++) { const a = PI * (q + 0.7) / 7.4, u = X + 128 - Math.cos(a) * 66, v = Y + 246 - Math.sin(a) * 50; x.fillStyle = '#f7f0dc'; x.fillRect(u - 2, v - 16, 4, 16); x.fillStyle = '#ffe08a'; x.beginPath(); x.ellipse(u, v - 20, 3, 5, 0, 0, 7); x.fill() } } // l'arco con le candele
    x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; return t
}
let vetrina = null
function* faiVetri() { if (!vetrina) { const a = stanze(); yield; const b = tende(); yield; vetrina = { stanze: a, tende: b } } }
export function vetri() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.06, metalness: 0, emissive: 0xffffff, emissiveIntensity: 1, envMapIntensity: 1.7 })
  return conOpera(m, 'vetri', (s) => {
    s.uniforms.stanze = { value: vetrina.stanze }; s.uniforms.tende = { value: vetrina.tende }
    s.vertexShader = sost(sost(s.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vUvV;'), '#include <begin_vertex>', '#include <begin_vertex>\nvUvV=uv;')
    let f = sost(s.fragmentShader, '#include <common>', '#include <common>\nuniform sampler2D stanze, tende; varying vec2 vUvV; vec3 dentro, telo; float copre, vivo;')
    f = sost(f, '#include <map_fragment>', `{
      float riga=clamp(floor((1.-vUvV.y)*4.),0.,3.), n=riga<2.?4.:2.; vec2 passo=vec2(1./n,.25), cas=vec2(floor(vUvV.x*n),3.-riga), l=(vUvV-cas*passo)/passo;
      vec3 P=-vViewPosition, px=dFdx(P), py=dFdy(P), N=normalize(cross(px,py)), R=normalize(P); if(dot(N,R)>0.) N=-N;
      vec2 ux=dFdx(vUvV), uy=dFdy(vUvV); float giu=max(.16,-dot(R,N)), E=dot(px,px), F=dot(px,py), G=dot(py,py), D=max(E*G-F*F,1e-14);
      vec3 L=R/giu+N; float dx=dot(L,px), dy=dot(L,py); vec2 sposta=((G*dx-F*dy)/D*ux+(E*dy-F*dx)/D*uy)/passo; // un metro dentro, in quadri della finestra
      float fondo=riga<2.?.95:1.5, K=riga<2.?.6:.74; vec2 r=clamp(.5+(l-.5+clamp(sposta*fondo,-1.2,1.2))*K,.006,.994);
      dentro=textureGrad(stanze,(cas+r)*passo,ux*K,uy*K).rgb; vec4 t=textureGrad(tende,(cas+clamp(l+sposta*.05,.004,.996))*passo,ux,uy);
      telo=t.rgb; copre=t.a; vivo=mod(riga,2.); diffuseColor.rgb=telo*.8+vec3(.012)*(1.-copre); }`)
    f = sost(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance=dentro*(1.-copre*.93)*(vivo>.5?1.15:.8)+telo*(vivo>.5?vec3(.5,.36,.2):vec3(.02));')
    f = sost(f, '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.1); material.specularColorBlended=vec3(.1);')
    s.fragmentShader = f
  })
}

// ───────── Le stampe: tutto quello che ha un contorno ritagliato, in un foglio solo
const STAMPA = 1024
/** Le caselle del foglio: [x, y, largo, alto]. */
export const CASELLE = {
  cuori: [0, 0, 256, 256], barocco: [256, 0, 256, 256], fessure: [512, 0, 256, 256], rombi: [768, 0, 256, 256],
  ramo: [0, 256, 256, 256], ramo2: [256, 256, 256, 256], cassetta: [512, 256, 512, 256],
  corona: [0, 512, 256, 256], pelle: [256, 512, 256, 256], menu: [512, 512, 192, 256], menu2: [704, 512, 192, 256], zerbino: [896, 512, 128, 80], carta: [896, 592, 128, 176],
  festone: [0, 768, 512, 128], ramaglia: [0, 896, 512, 128], albero: [512, 768, 256, 256], quadretti: [768, 768, 128, 128], erba: [896, 768, 128, 128], legnetti: [768, 896, 256, 128],
}
/** Gli angoli di una casella, da usare come punti del disegno: sotto a sinistra, sotto a destra, sopra a destra, sopra a sinistra. */
export const ritaglio = (nome, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const [x, y, w, h] = CASELLE[nome], e = 1.5, X = (t) => (x + e + (w - 2 * e) * t) / STAMPA, Y = (t) => (y + h - e - (h - 2 * e) * t) / STAMPA; return [[X(u0), Y(v0)], [X(u1), Y(v0)], [X(u1), Y(v1)], [X(u0), Y(v1)]] }
function rametto(x, x0, y0, a, L, seme, livello = 0) {
  const n = Math.round(L / (livello ? 7 : 11)), P = (t) => [x0 + Math.cos(a + 0.25 * t) * L * t, y0 + Math.sin(a + 0.25 * t) * L * t + (livello ? 0 : 10 * t * t)]
  x.strokeStyle = '#4a3320'; x.lineWidth = livello ? 1.6 : 3.4; x.beginPath(); x.moveTo(x0, y0); for (let t = 0.2; t <= 1.01; t += 0.2) x.lineTo(...P(t)); x.stroke()
  if (!livello) for (let k = 1; k < n; k++) { const t = k / n; for (const l of [-1, 1]) if (caso(seme + k * 3 + l) > 0.12) rametto(x, ...P(t), a + l * (0.75 + 0.2 * caso(k + seme)), L * 0.42 * (1.15 - t), seme + k * 7 + l, 1) }
  for (let t = livello ? 0 : 0.35; t <= 1; t += (livello ? 2.1 : 2.6) / L) for (const l of [-1, 1]) { const [u, v] = P(t), q = caso(seme + t * 97 + l * 5), b = a + 0.25 * t + l * (0.62 + 0.4 * q), h = (livello ? 11 : 14) * (0.75 + 0.5 * q) * (1.1 - 0.35 * t), su = -Math.sin(b); x.strokeStyle = q > 0.86 ? '#7fa07c' : `rgb(${26 + 34 * q + 10 * su},${62 + 52 * q + 16 * su},${34 + 26 * q})`; x.lineWidth = 1.7; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(b) * h, v + Math.sin(b) * h); x.stroke() }
}
const bacche = (x, u, v, seme, n = 3) => { for (let k = 0; k < n; k++) { const a = u + 11 * (caso(seme + k) - 0.5) * 2, b = v + 8 * (caso(seme + k * 3) - 0.5) * 2; x.fillStyle = '#a3141a'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,190,180,.75)'; x.beginPath(); x.arc(a - 1.5, b - 1.6, 1.4, 0, 7); x.fill() } }
let foglio = null
function* faiStampe() {
  if (foglio) return
  const c = tela(STAMPA), x = c.getContext('2d', { willReadFrequently: true }); x.lineCap = 'round'
  // gli assi intagliati dei balconi, in grigio caldo: il colore lo dà il legno del pezzo
  const asse = (X, w, seme, contorno) => {
    x.save(); x.beginPath(); contorno(X, w); x.clip(); const l = 206 + 38 * caso(seme); x.fillStyle = `rgb(${l + 5},${l - 1},${l - 9})`; x.fillRect(X - 4, 0, w + 8, 256)
    for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(64,40,22,${0.08 + 0.2 * caso(seme + k)})`; x.lineWidth = 0.7 + caso(k + seme); x.beginPath(); x.moveTo(X + (k + 0.5) / 9 * w, 0); x.bezierCurveTo(X + (k + 0.5 + caso(k)) / 9 * w, 90, X + (k + caso(k + 2)) / 9 * w, 170, X + (k + 0.5) / 9 * w, 256); x.stroke() }
    x.restore(); x.beginPath(); contorno(X, w); x.strokeStyle = 'rgba(38,22,12,.6)'; x.lineWidth = 3; x.stroke()
  }
  const taglia = (via) => { x.beginPath(); via(); x.strokeStyle = 'rgba(38,22,12,.8)'; x.lineWidth = 5; x.stroke(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); via(); x.fill(); x.globalCompositeOperation = 'source-over' }
  const dritto = (X, w) => x.rect(X + 1.5, -4, w - 3, 264), cuore = (u, v, s) => { x.moveTo(u, v + s); x.bezierCurveTo(u - 1.5 * s, v - 0.1 * s, u - 0.8 * s, v - 1.1 * s, u, v - 0.35 * s); x.bezierCurveTo(u + 0.8 * s, v - 1.1 * s, u + 1.5 * s, v - 0.1 * s, u, v + s) }
  x.save(); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(k * 51.2, 51.2, k, dritto); for (let k = 0; k < 6; k++) { const u = k * 51.2; if (k % 2) taglia(() => cuore(u, 92, 12)); taglia(() => { x.ellipse(u, 176, 5, k % 2 ? 26 : 40, 0, 0, 7) }); if (!(k % 2)) taglia(() => x.arc(u, 112, 7, 0, 7)) } x.restore()
  x.save(); x.beginPath(); x.rect(256, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(256 + k * 51.2, 51.2, k + 9, (X, w) => { const m = X + w / 2, K = [[-4, 0.46], [20, 0.46], [34, 0.3], [52, 0.46], [78, 0.47], [104, 0.24], [128, 0.2], [150, 0.36], [176, 0.47], [206, 0.44], [222, 0.28], [236, 0.46], [262, 0.46]]; for (const l of [1, -1]) { const q = l > 0 ? K : [...K].reverse(); q.forEach(([v, h], i) => { if (!i && l > 0) x.moveTo(m + l * h * w, v); else { const [v0, h0] = q[i - 1] ?? q[i]; x.quadraticCurveTo(m + l * h0 * w, (v0 + v) / 2, m + l * h * w, v) } }) } x.closePath() }); x.restore()
  x.save(); x.beginPath(); x.rect(512, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(512 + k * 51.2, 51.2, k + 20, dritto); for (let k = 0; k < 6; k++) taglia(() => { const u = 512 + k * 51.2; x.moveTo(u - 3, 62); x.lineTo(u + 3, 62); x.lineTo(u + 5, 128); x.lineTo(u + 3, 196); x.lineTo(u - 3, 196); x.lineTo(u - 5, 128); x.closePath() }); x.restore()
  x.save(); x.beginPath(); x.rect(768, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(768 + k * 51.2, 51.2, k + 31, dritto); for (let k = 0; k < 6; k++) { const u = 768 + k * 51.2; taglia(() => { x.moveTo(u, 84); x.lineTo(u + 13, 108); x.lineTo(u, 132); x.lineTo(u - 13, 108); x.closePath() }); taglia(() => { x.rect(u - 2.6, 142, 5.2, 58) }); taglia(() => x.arc(u, 56, 6, 0, 7)) } x.restore(); yield
  // l'abete: due rami, la cassetta d'inverno, la corona, il festone, la ramaglia fitta e l'alberello
  const dentro = (n, fai) => { const [X, Y, w, h] = CASELLE[n]; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); fai(w, h); x.restore() }
  dentro('ramo', () => rametto(x, 10, 120, 0.02, 232, 5)); dentro('ramo2', () => { rametto(x, 14, 150, -0.25, 214, 41); rametto(x, 14, 150, 0.2, 180, 77) })
  dentro('cassetta', (w, h) => { for (let k = 0; k < 26; k++) { const t = k / 25; rametto(x, 24 + t * (w - 48), h - 26 + 6 * caso(k), -PI / 2 + (t - 0.5) * 1.3 + 0.9 * (caso(k * 3) - 0.5), 96 + 96 * caso(k * 7), k * 13, k % 3 ? 1 : 0) } for (let k = 0; k < 16; k++) rametto(x, 20 + caso(k) * (w - 40), h - 44, PI / 2 + 1.1 * (caso(k + 5) - 0.5), 44 + 26 * caso(k * 2), k * 17, 1); for (let k = 0; k < 13; k++) bacche(x, 34 + caso(k * 5) * (w - 68), 96 + caso(k * 9) * 110, k * 3); for (const u of [120, 300, 420]) { x.fillStyle = '#7a4e28'; x.beginPath(); x.ellipse(u, 176, 11, 17, 0.4, 0, 7); x.fill(); x.strokeStyle = 'rgba(40,22,10,.7)'; x.lineWidth = 2; for (let q = -2; q < 3; q++) { x.beginPath(); x.arc(u, 170 + q * 7, 11, 0.3, 2.8); x.stroke() } } })
  yield
  dentro('corona', () => { for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI, r = 78 + 14 * (caso(k) - 0.5); rametto(x, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, a + PI / 2 + 0.7 * (caso(k * 3) - 0.5), 42, k * 7, 1) } for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; bacche(x, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80, k, 2) } x.fillStyle = '#b01c1c'; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(128, 208); x.quadraticCurveTo(128 + l * 40, 182, 128 + l * 38, 212); x.quadraticCurveTo(128 + l * 30, 226, 128, 208); x.fill(); x.beginPath(); x.moveTo(128, 208); x.lineTo(128 + l * 22, 250); x.lineTo(128 + l * 8, 246); x.fill() } })
  dentro('festone', (w) => { for (let k = 0; k < 74; k++) { const t = k / 73, u = 6 + t * (w - 12), v = 26 + 58 * (1 - (2 * t - 1) ** 2); for (const l of [-1, 1]) rametto(x, u, v, l * (0.8 + 0.9 * caso(k * 3 + l)), 24 + 10 * caso(k), k * 5 + l, 1) } for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14; x.fillStyle = '#ffe7a0'; x.beginPath(); x.arc(6 + t * (w - 12), 30 + 58 * (1 - (2 * t - 1) ** 2) + 8 * (caso(k) - 0.5), 4, 0, 7); x.fill() } })
  dentro('ramaglia', (w, h) => { for (let k = 0; k < 64; k++) rametto(x, k / 63 * w, 26 + 70 * caso(k), PI / 2 + 2 * (caso(k * 3) - 0.5), 46, k * 11, 1); for (let k = 0; k < 8; k++) bacche(x, 30 + k * 62, 40 + 50 * caso(k * 5), k * 5, 2) })
  dentro('albero', (w, h) => { x.fillStyle = '#4a3320'; x.fillRect(w / 2 - 4, 30, 8, h - 34); rametto(x, w / 2, 40, -PI / 2, 34, 3, 1); for (let r = 0; r < 15; r++) { const v = 26 + r * 14.5, l = 1 + r * 6.1; for (const s of [-1, 1]) for (let q = 0; q < 2; q++) rametto(x, w / 2, v, PI / 2 - s * (1.12 - 0.1 * q) + 0.1 * caso(r + q), l * (1 - 0.3 * q) + 12, r * 13 + q * 5 + s, r > 5 ? 0 : 1) } for (let k = 0; k < 16; k++) { const v = 60 + 170 * caso(k * 3), l = (v - 20) * 0.32; x.fillStyle = ['#b3141c', '#d9a93a', '#e9e4d8'][k % 3]; x.beginPath(); x.arc(w / 2 + (caso(k * 7) * 2 - 1) * l, v, 6, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(w / 2 + (caso(k * 7) * 2 - 1) * l - 2, v - 2, 1.8, 0, 7); x.fill() } })
  yield
  // la pelle di pecora, le lavagne, il menù di carta, lo zerbino, la tovaglia, l'erba secca, i ceppi
  dentro('pelle', () => { const R = (a) => 92 + 14 * Math.sin(a * 2 + 0.6) + 9 * Math.sin(a * 5) + 6 * Math.sin(a * 11); x.fillStyle = '#ddd2be'; x.beginPath(); for (let a = 0; a < 6.3; a += 0.1) x.lineTo(128 + Math.cos(a) * R(a) * 0.82, 128 + Math.sin(a) * R(a) * 1.15); x.fill(); for (let k = 0; k < 900; k++) { const a = caso(k) * 6.28, r = Math.sqrt(caso(k * 3)) * R(a), u = 128 + Math.cos(a) * r * 0.86, v = 128 + Math.sin(a) * r * 1.18, q = caso(k * 5); x.strokeStyle = `rgba(${196 + 58 * q},${184 + 60 * q},${160 + 72 * q},.8)`; x.lineWidth = 2.4; x.beginPath(); x.arc(u, v, 3 + 4 * q, q * 6, q * 6 + 2.6); x.stroke() } })
  const gesso = (n, titolo, righe) => dentro(n, (w, h) => { x.fillStyle = '#5d3b20'; x.fillRect(0, 0, w, h); x.fillStyle = '#232826'; x.fillRect(11, 11, w - 22, h - 22); for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(220,225,220,.045)'; x.beginPath(); x.ellipse(20 + caso(k) * (w - 40), 30 + caso(k * 3) * (h - 60), 34, 9, caso(k), 0, 7); x.fill() } x.textAlign = 'center'; x.fillStyle = '#f3e9c6'; x.font = 'italic 700 25px Georgia, serif'; x.fillText(titolo, w / 2, 42, w - 34); x.strokeStyle = '#d9b04a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(36, 51); x.quadraticCurveTo(w / 2, 58, w - 36, 51); x.stroke(); x.font = 'italic 17px "Segoe Print", "Comic Sans MS", cursive'; righe.forEach(([t, p], i) => { x.fillStyle = i % 3 === 1 ? '#f0c9a8' : '#eef1ee'; x.textAlign = 'left'; x.fillText(t, 20, 78 + i * 25, w - 72); x.textAlign = 'right'; x.fillText(p, w - 20, 78 + i * 25) }) })
  gesso('menu', 'Heute · Oggi', [['Speckknödel', '9'], ['Gulasch', '14'], ['Kasnocken', '12'], ['Polenta', '11'], ['Strudel', '5'], ['Kaiserschmarrn', '10'], ['Glühwein', '4']]); gesso('menu2', 'Grüß Gott!', [['Bombardino', '5'], ['Vin brulé', '4'], ['Kakao', '4'], ['Hugo', '6'], ['Weißbier', '5'], ['Schüttelbrot', '3'], ['Marende', '15']])
  dentro('zerbino', (w, h) => { x.fillStyle = '#5a4630'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = caso(k) > 0.5 ? 'rgba(140,112,76,.5)' : 'rgba(30,20,12,.45)'; x.fillRect(caso(k * 3) * w, caso(k * 7) * h, 1.6, 3.4) } x.strokeStyle = '#2a1e12'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10); for (let k = 0; k < 22; k++) { x.fillStyle = 'rgba(232,240,250,.75)'; x.beginPath(); x.ellipse(caso(k) * w, caso(k * 5) * h, 3 + 5 * caso(k * 2), 2 + 2 * caso(k), 0, 0, 7); x.fill() } })
  dentro('carta', (w, h) => { x.fillStyle = '#5d3b20'; x.fillRect(0, 0, w, h); x.fillStyle = '#f3eddc'; x.fillRect(9, 9, w - 18, h - 18); x.fillStyle = '#7a1f1a'; x.font = '700 19px Georgia, serif'; x.textAlign = 'center'; x.fillText('Speisekarte', w / 2, 34, w - 26); for (let k = 0; k < 11; k++) { x.fillStyle = k % 4 ? 'rgba(60,50,40,.7)' : 'rgba(122,31,26,.8)'; x.fillRect(18, 48 + k * 10.6, 42 + 30 * caso(k), 2.6); x.fillRect(w - 28, 48 + k * 10.6, 10, 2.6) } })
  dentro('quadretti', (w, h) => { x.fillStyle = '#f5f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(176,30,28,.55)'; for (let k = 0; k < 8; k += 2) { x.fillRect(k * 16, 0, 16, h); x.fillRect(0, k * 16, w, 16) } })
  dentro('erba', (w, h) => { for (let k = 0; k < 70; k++) { const u = 14 + caso(k) * (w - 28), q = caso(k * 3), L = 50 + 66 * q; x.strokeStyle = `rgb(${170 + 50 * q},${142 + 40 * q},${88 + 30 * q})`; x.lineWidth = 1.7; x.beginPath(); x.moveTo(u, h); x.quadraticCurveTo(u + 6, h - L * 0.6, u + 26 * (q - 0.5) * 2, h - L); x.stroke() } })
  dentro('legnetti', (w, h) => { x.fillStyle = '#20140b'; x.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { const q = caso(r * 13 + k), R = 12.6 + 3 * q, u = (k + (r % 2) * 0.5) * 26 + 3, v = r * 25.6 + 13; x.fillStyle = `rgb(${120 + 50 * q},${84 + 40 * q},${54 + 26 * q})`; x.beginPath(); x.ellipse(u, v, R + 1.6, R + 1, 0, 0, 7); x.fill(); x.fillStyle = `rgb(${206 + 34 * q},${166 + 30 * q},${112 + 26 * q})`; x.beginPath(); if (q > 0.6) x.ellipse(u, v, R - 1, R - 1.4, 0, 0, 7); else { x.moveTo(u, v); x.arc(u, v, R - 1, q * 9, q * 9 + 3.6) } x.fill(); x.strokeStyle = 'rgba(110,70,36,.5)'; x.lineWidth = 1; for (const e of [0.35, 0.65]) { x.beginPath(); x.arc(u, v, R * e, 0, 7); x.stroke() } } })
  yield
  // dove è vuoto il colore dei vicini resta sotto: da lontano i ritagli non prendono l'orlo nero
  const D = x.getImageData(0, 0, STAMPA, STAMPA).data
  for (const [X, Y, w, h] of Object.values(CASELLE)) { let r = 0, g = 0, b = 0, n = 0; for (let j = Y; j < Y + h; j += 3) for (let i = X; i < X + w; i += 3) { const z = (j * STAMPA + i) * 4; if (D[z + 3] > 200) { r += D[z]; g += D[z + 1]; b += D[z + 2]; n++ } } if (n) for (let j = Y; j < Y + h; j++) for (let i = X; i < X + w; i++) { const z = (j * STAMPA + i) * 4; if (D[z + 3] < 90) { D[z] = r / n; D[z + 1] = g / n; D[z + 2] = b / n } } }
  const t = new THREE.DataTexture(new Uint8Array(D.buffer), STAMPA, STAMPA); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; foglio = t
}
export const stampe = () => conOpera(new THREE.MeshStandardMaterial({ map: foglio, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86 }), 'stampe', (s) => { s.fragmentShader = sost(s.fragmentShader, '#include <alphatest_fragment>', 'diffuseColor.a=sampledDiffuseColor.a;\n#include <alphatest_fragment>') }) // il quarto canale dei vertici è la neve, non il ritaglio

// ───────── La neve pestata sulle terrazze e i vialetti
/** Vialetto: impronte e strisce, più fitte in mezzo. */
export function orme() {
  const c = tela(256, 512), x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(150,160,178,0)'); g.addColorStop(0.25, 'rgba(150,160,178,.36)'); g.addColorStop(0.75, 'rgba(150,160,178,.36)'); g.addColorStop(1, 'rgba(150,160,178,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 512)
  for (let k = 0; k < 74; k++) impronta(x, 46 + 164 * caso(k * 3), caso(k * 7) * 512, (caso(k) - 0.5) * 0.7 + (k % 2 ? 0 : PI), k, 512, 0.75)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
}
/** La suola di uno scarpone: punta, tacco e l'orlo di neve spinta fuori. */
function impronta(x, X, Y, a, k, giro, forza = 1) {
  for (const dy of [-giro, 0, giro]) for (const dx of giro === 512 && x.canvas.width === 512 ? [-512, 0, 512] : [0]) {
    x.save(); x.translate(X + dx, Y + dy); x.rotate(a); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(1.6, 1.8, 10.5, 21, 0, 0, 7); x.fill()
    x.fillStyle = `rgba(${112 + 26 * caso(k)},${128 + 22 * caso(k)},${160},${(0.34 + 0.26 * caso(k * 9)) * forza})`; x.beginPath(); x.ellipse(0, -7, 8.6, 13, 0, 0, 7); x.ellipse(0, 14, 7, 7.6, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(84,98,130,.16)'; x.lineWidth = 2; for (const q of [-3, -1, 1]) { x.beginPath(); x.moveTo(-5, q * 4.4 - 5); x.lineTo(5, q * 4.4 - 5); x.stroke() } x.restore()
  }
}
/** Neve calpestata: chiazze bucate dal passaggio, orme in ogni verso, righe di sci. Si ripete ogni 3 m. */
export function pesta() {
  const w = 512, c = tela(w), x = c.getContext('2d'), I = x.createImageData(w, w), r1 = rumore(31), r2 = rumore(47)
  for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) { const s = u / w, t = v / w, n = 0.55 * r1(s, t, 5) + 0.3 * r2(s, t, 13) + 0.15 * r1(s, t, 40), z = (v * w + u) * 4, l = 226 + 26 * (r2(s, t, 30) - 0.5) + 14 * (n - 0.5); I.data[z] = l; I.data[z + 1] = l + 5; I.data[z + 2] = l + 14; I.data[z + 3] = 255 * Math.min(1, Math.max(0, (n - 0.36) / 0.16)) }
  x.putImageData(I, 0, 0); x.globalCompositeOperation = 'source-atop'
  for (let k = 0; k < 24; k++) { const a = caso(k * 5) * 6.28, X = caso(k * 3) * w, Y = caso(k * 7) * w; for (const s of [-1, 1]) impronta(x, X + Math.cos(a) * 16 * s + Math.sin(a) * 26 * s, Y + Math.sin(a) * 16 * s - Math.cos(a) * 26 * s, a + 0.12 * s, k, 512, 0.62) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })
}

// ───────── Il fumo dei camini: quadretti che salgono, si allargano e si sciolgono, sempre girati verso chi guarda
let matFumo = null
export function fumo(punti) {
  if (!matFumo) {
    const c = tela(64), x = c.getContext('2d'); for (let k = 0; k < 16; k++) { const w = k * 2.4, d = k ? 5 + 9 * caso(k) : 0, u = 32 + d * Math.cos(w), v = 32 + d * Math.sin(w), r = k ? 8 + 9 * caso(k, 2) : 22, g = x.createRadialGradient(u, v, 0, u, v, r), l = 214 + Math.round(41 * caso(k, 5)); g.addColorStop(0, `rgba(${l},${l},${l + 0},.5)`); g.addColorStop(1, `rgba(${l},${l},${l},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }
    matFumo = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), color: 0xe6ebf2, emissive: 0x39424e, transparent: true, depthWrite: false })
    matFumo.onBeforeCompile = (s) => {
      s.uniforms.tempo = TEMPO
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fase; uniform float tempo; varying float vFu;')
        .replace('#include <project_vertex>', `float tf=fract(fase+tempo*.085); vec2 ang=uv*2.-1.; vFu=smoothstep(0.,.08,tf)*(1.-tf);
          vec3 cen=position+vec3((.5+1.9*tf)*tf*1.6+.16*sin(tf*9.+fase*40.), 4.6*pow(tf,.8), .35*sin(tf*5.+fase*17.)*tf);
          vec4 mvPosition=modelViewMatrix*vec4(cen,1.); mvPosition.xy+=ang*(.26+1.0*tf); gl_Position=projectionMatrix*mvPosition;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFu;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a=min(1.,diffuseColor.a*1.7)*vFu;')
    }
    matFumo.customProgramCacheKey = () => 'fumo'
  }
  const p = [], u = [], n = [], f = [], I = [], S = 11
  punti.forEach(([x, y, z], c) => { for (let k = 0; k < S; k++) { const b = p.length / 3; for (const [a, e] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { p.push(x, y, z); u.push(a, e); n.push(0, 1, 0); f.push(k / S + caso(c * 7) * 0.1) } I.push(b, b + 1, b + 2, b, b + 2, b + 3) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('fase', new THREE.Float32BufferAttribute(f, 1)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 6
  const m = new THREE.Mesh(g, matFumo); m.renderOrder = 4; return m
}

// ───────── Le scritte: tutte quelle di un edificio in un foglio solo
/** Le lettere gotiche delle insegne tirolesi: se il telefono non le ha, resta il carattere con le grazie. */
let gotiche = null
const gotico = (t) => {
  if (gotiche === null) { const x = tela(8).getContext('2d'); x.font = '700 60px Georgia, serif'; const l = (q) => x.measureText(q).width; gotiche = Math.abs(l('\u{1D56C}') - l('\u{1D588}')) > 1 && Math.abs(l('\u{1D56C}') - l('\u{10FFFE}')) > 0.5 }
  return gotiche ? [...t].map((c) => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(0x1D56C + c.charCodeAt(0) - 65) : c >= 'a' && c <= 'z' ? String.fromCodePoint(0x1D586 + c.charCodeAt(0) - 97) : c)).join('') : t
}
/** Una scritta: `stile` = piena, incisa (scavata nel legno), rilievo (lettere riportate), gotica; `fondo` la tavola dietro. */
function dipingi(k, testo, W, H, { fondo = null, colore = '#4a2d18', tavola = false, serif = false, corsivo = false, stile = 'piena', abete = false, sotto = null }) {
  const go = stile === 'gotica' && gotico(testo) !== testo, tipo = (f) => `${corsivo ? 'italic ' : ''}${go ? 400 : 700} ${f}px ${serif || stile === 'gotica' ? 'Georgia, "Noto Serif", serif' : '"Barlow Condensed", sans-serif'}`, T = stile === 'gotica' ? gotico(testo) : testo
  if (fondo) {
    k.save(); k.beginPath()
    if (tavola) { const a = H * 0.05, r = H * 0.24, onda = (x0, x1, y, s) => k.bezierCurveTo(x0 + (x1 - x0) * 0.3, y + s * a, x0 + (x1 - x0) * 0.7, y - s * a * 0.7, x1, y); k.moveTo(r, a); onda(r, W - r, a, 0.8); for (const [x0, l] of [[W, 1], [0, -1]]) { if (l < 0) onda(W - r, r, H - a, -0.8); const b = x0 - l * r, c = x0 - l * r * 0.55; k.quadraticCurveTo(c, l > 0 ? a : H - a, c, l > 0 ? H * 0.24 : H * 0.76); k.quadraticCurveTo(x0, l > 0 ? H * 0.3 : H * 0.7, x0 - l * 2, H / 2); k.quadraticCurveTo(x0, l > 0 ? H * 0.7 : H * 0.3, c, l > 0 ? H * 0.76 : H * 0.24); k.quadraticCurveTo(c, l > 0 ? H - a : a, b, l > 0 ? H - a : a) } k.closePath() } else k.rect(0, 0, W, H) // la tavola ha le teste sagomate a punta
    k.clip(); k.fillStyle = fondo; k.fillRect(0, 0, W, H); for (let i = 0; i < 34; i++) { k.strokeStyle = `rgba(44,26,14,${0.06 + 0.18 * caso(i * 3)})`; k.lineWidth = 0.8 + 2 * caso(i); const y = H * (i + 0.5) / 34; k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(W * 0.3, y + H * 0.05 * (caso(i) - 0.5), W * 0.62, y - H * 0.06 * (caso(i + 9) - 0.5), W, y + H * 0.03 * (caso(i + 4) - 0.5)); k.stroke() }
    k.restore()
  }
  const posto = abete ? 0.76 : 0.93, alt = sotto ? 0.62 : 1; k.font = tipo(100); const f = Math.min(W * posto / (k.measureText(T).width / 100), H * alt * 0.86), X = abete ? W * 0.59 : W / 2, Y = H * (sotto ? 0.36 : 0.53)
  k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = tipo(f)
  if (stile === 'incisa') { k.fillStyle = 'rgba(255,238,208,.55)'; k.fillText(T, X + f * 0.018, Y + f * 0.024, W * posto); k.fillStyle = 'rgba(16,8,4,.85)'; k.fillText(T, X - f * 0.01, Y - f * 0.014, W * posto) }
  if (stile === 'rilievo') for (let i = 5; i > 0; i--) { k.fillStyle = 'rgba(14,9,6,.55)'; k.fillText(T, X + f * 0.008 * i, Y + f * 0.011 * i, W * posto) }
  k.fillStyle = colore; k.fillText(T, X, Y, W * posto)
  if (sotto) { k.font = tipo(f * 0.46); k.fillText(stile === 'gotica' ? gotico(sotto) : sotto, X, H * 0.8, W * posto) }
  if (abete) { k.fillStyle = '#1f6b3a'; const a = W * 0.11; for (const [dy, l] of [[0, 0.22], [0.2, 0.32], [0.4, 0.42]]) { k.beginPath(); k.moveTo(a, H * (0.08 + dy)); k.lineTo(a + H * l, H * (0.44 + dy)); k.lineTo(a - H * l, H * (0.44 + dy)); k.fill() } k.fillStyle = '#5a3a20'; k.fillRect(a - H * 0.04, H * 0.84, H * 0.08, H * 0.13) }
}
/** Da [testo, larghezza, matrice, opzioni] a una maglia sola. */
export function insegne(lista) {
  const W = 1024, righe = lista.map(([, , , o]) => Math.max(40, Math.round(W * (o.alto ?? 0.2)))), H = righe.reduce((a, b) => a + b + 4, 0), scala = H > 2048 ? 2048 / H : 1, c = tela(Math.round(W * scala), Math.round(H * scala)), k = c.getContext('2d'); k.scale(scala, scala)
  const p = [], n = [], u = [], I = [], v = new THREE.Vector3(); let y = 0
  lista.forEach(([testo, w, m, o], i) => {
    const h = righe[i]; k.save(); k.translate(0, y); dipingi(k, testo, W, h, o); k.restore()
    const b = p.length / 3, a = w * h / W; for (const [q, r] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(q * w / 2, r * a / 2, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); v.set(0, 0, 1).transformDirection(m); n.push(v.x, v.y, v.z); u.push(q > 0 ? 1 : 0, 1 - (y + (r > 0 ? 0 : h)) / H) } I.push(b, b + 1, b + 2, b, b + 2, b + 3); y += h + 4
  })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const s = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false, roughness: 0.75, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); s.receiveShadow = true; s.renderOrder = 1; return s
}

/** Tutto il lavoro di pennello a passi brevi; chi arriva prima della fine lo completa in un colpo. */
let lavoro = null
export function* prepara() { yield* faiTrame(); yield* faiVetri(); yield* faiStampe() }
export function pronti() { if (!(trame && vetrina && foglio)) { lavoro ??= prepara(); for (const _ of lavoro) void _ } }
/** Quello che manca, un passo per volta. */
export function* disegniAPassi() { lavoro ??= prepara(); while (!(trame && vetrina && foglio) && !lavoro.next().done) yield }
/** Un passo quando il telefono non ha altro da fare, a partire dalla schermata di casa. */
export function scalda() {
  lavoro ??= prepara(); const riposo = globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 60))
  const passo = () => { if (!lavoro.next().done) riposo(passo, { timeout: 900 }) }; riposo(passo, { timeout: 1500 })
}
