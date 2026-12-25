// Racines mondo aperto: il rilievo vero, le piste, gli impianti e i rifugi alle loro coordinate (x = est, z = sud).
import * as THREE from 'three'
import { abete, materialeAbete } from './mondo.js'
import { Impianti, stazione, scarpata, annesso, ANNESSI, cupolaMondo } from './impianti.js'
import { seggiola, cabina, targaCabina, genteSeduta, genteCabina, sciSeduti } from './veicoli.js'
import { fune } from './funi.js'
import { cartelliPiloni, cannoni } from './arredo.js'
import { folla, materialeGente } from './folla.js'
import { inverno } from './ombre.js'
import { creaRifugio } from './rifugio.js'
import { INGOMBRO } from './rifugi-veri.js'
import { Paese, posaRifugi, livella } from './paese.js'

const TASS = 160, ALTO = 12.6, BASSO = 8.4, DIST = 2.5, TRA = 19, SOLE = new THREE.Vector3(-0.56, 0.47, 0.68).normalize()
export const TINTA = { blu: 0x1160c2, rossa: 0xd3231f, nera: 0x16191d }
const pancia = (l) => Math.min(2.2, l * 0.018) // quanto la fune si abbassa in mezzo a una campata
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }
const cubica = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

export async function scaricaRacines() {
  const base = `${import.meta.env.BASE_URL}racines/`
  const scarica = async (nome) => { // alcuni server decomprimono da soli: si guarda com'è arrivato
    const g = await fetch(base + nome).then((r) => r.arrayBuffer()), primi = new Uint8Array(g, 0, 2)
    return primi[0] === 0x1f && primi[1] === 0x8b ? new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  }
  const [M, b, alberi] = await Promise.all([fetch(base + 'mappa.json').then((r) => r.json()), scarica('rilievo.dat'), scarica('bosco.dat')])
  const d = new Uint16Array(b)
  const leggi = (da, w, h) => { const q = new Float32Array(w * h); for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { s = (s + d[da + j * w + i]) & 0xffff; q[j * w + i] = s / 10 + 500 - M.h0 } } return q }
  let da = M.w * M.h; const anelli = M.anelli.map((n) => { const q = leggi(da, n.w, n.w); da += n.w * n.w; return { ...n, q } })
  return { M, vicino: leggi(0, M.w, M.h), anelli, bosco: new Uint8Array(alberi) }
}

/** La rete delle piste: quanto sei lontano dal centro della più vicina, e da che parte scende. */
class Piste {
  constructor(piste) {
    this.lista = piste; this.celle = new Map()
    piste.forEach((p, i) => { for (let k = 0; k + 1 < p.p.length; k++) {
      const [ax, az] = p.p[k], [bx, bz] = p.p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue
      const s = { ax, az, tx: (bx - ax) / L, tz: (bz - az) / L, L, w: p.w, i }, m = p.w / 2 + 16
      for (let cx = Math.floor((Math.min(ax, bx) - m) / 60); cx <= Math.floor((Math.max(ax, bx) + m) / 60); cx++) for (let cz = Math.floor((Math.min(az, bz) - m) / 60); cz <= Math.floor((Math.max(az, bz) + m) / 60); cz++) {
        const key = cx * 4096 + cz; let c = this.celle.get(key); if (!c) this.celle.set(key, (c = [])); c.push(s)
      }
    } })
    this.vuoto = { margine: -99, lat: 99, i: -1, tx: 0, tz: 1 }
  }
  /** margine > 0: dentro la pista (metri dal bordo). lat: distanza con segno dal centro. */
  vicina(x, z, out = { }) {
    Object.assign(out, this.vuoto)
    const c = this.celle.get(Math.floor(x / 60) * 4096 + Math.floor(z / 60)); if (!c) return out
    for (const s of c) {
      const dx = x - s.ax, dz = z - s.az, t = Math.min(s.L, Math.max(0, dx * s.tx + dz * s.tz)), ex = dx - s.tx * t, ez = dz - s.tz * t, d = Math.hypot(ex, ez), m = s.w / 2 - d
      if (m > out.margine) { out.margine = m; out.lat = d * Math.sign(ex * s.tz - ez * s.tx || 1); out.i = s.i; out.tx = s.tx; out.tz = s.tz; out.w = s.w }
    }
    return out
  }
}

export class Aperto {
  constructor(renderer, dati) {
    this.r = renderer; this.M = dati.M; this.q = dati.vicino; this.anelli = dati.anelli; this.selva = dati.bosco
    const M = this.M; this.min = [M.x0, M.z0]; this.max = [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo]
    this.scena = new THREE.Scene(); this.scena.fog = new THREE.FogExp2(new THREE.Color(0.36, 0.53, 0.83), 0.000085)
    this.piste = new Piste(M.piste); this._p = {}
    this.funi = new Impianti(new THREE.Group(), () => 0) // ne uso materiali e forme
    this.impianti = M.impianti.map((d) => { const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz); return { ...d, L, ux: ux / L, uz: uz / L } })
    this.piazzaAnnessi()
    posaRifugi(M.rifugi)
    this.spiana()
    this.luci(); this.cielo(); this.terreno(); this.montagne(); this.alberi(); this.risalite(); this.rifugi(); this.segnaletica()
    this.paese = new Paese(this)
    this.ultimo = new THREE.Vector3(1e9, 0, 0)
  }

  // ───────── Quote
  grezza(x, z) {
    const M = this.M, w = M.w, q = this.q
    let u = (x - M.x0) / M.passo, v = (z - M.z0) / M.passo
    u = Math.min(w - 1.001, Math.max(0, u)); v = Math.min(M.h - 1.001, Math.max(0, v))
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    const riga = (k) => { const r = Math.min(M.h - 1, Math.max(0, j + k)) * w; return cubica(q[r + Math.max(0, i - 1)], q[r + i], q[r + i + 1], q[r + Math.min(w - 1, i + 2)], a) }
    return cubica(riga(-1), riga(0), riga(1), riga(2), b)
  }
  /** La neve: liscia in pista, con cunette e accumuli fuori. */
  altezza(x, z) { const p = this.piste.vicina(x, z, this._p); return this.grezza(x, z) + (this.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) ? 0 : this.cunette(x, z, p.margine)) }
  cunette(x, z, margine) { const fuori = 1 - smooth(-3, 1, margine), orlo = margine > -5 && margine < 3 ? Math.exp(-(((margine + 1.2) / 1.1) ** 2)) : 0; return fuori * 0.66 * (rumore(x / 11, z / 11) - 0.5) + 0.09 * (rumore(x / 14, z / 14) - 0.5) + orlo * (0.16 + 0.22 * rumore(x / 6, z / 6)) }
  normale(x, z, v = new THREE.Vector3()) { const e = 0.8; return v.set(this.altezza(x - e, z) - this.altezza(x + e, z), 2 * e, this.altezza(x, z - e) - this.altezza(x, z + e)).normalize() }

  /** Dove cade nel mondo un punto dato nelle coordinate di una stazione. */
  accanto(imp, capo, dx, dz) {
    const p = imp[capo], v = capo === 'valle' ? -1 : 1, a = Math.atan2(imp.ux * v, imp.uz * v)
    return [p[0] + dx * Math.cos(a) + dz * Math.sin(a), p[1] - dx * Math.sin(a) + dz * Math.cos(a)]
  }

  /** Capannoni ed edifici di partenza: dal lato vero, ma le piste del gioco sono più larghe di quelle vere,
   *  quindi si spostano (o passano dall'altra parte) finché non stanno fuori dalla neve battuta. */
  piazzaAnnessi() {
    for (const imp of this.impianti) imp.annessi = Object.entries(ANNESSI[imp.nome] ?? {}).flatMap(([capo, D]) => {
      const libero = (dx, dz) => {
        for (let u = -D.w / 2; u <= D.w / 2; u += 3) for (let v = -D.d / 2; v <= D.d / 2; v += 3) {
          const [x, z] = this.accanto(imp, capo, dx + u, dz + v)
          if (this.piste.vicina(x, z, this._p).margine > -0.5) return false
        }
        return true
      }
      const lati = D.x ? [Math.sign(D.x), -Math.sign(D.x)] : [0], da = Math.abs(D.x)
      for (const lato of lati) for (let oltre = 0; oltre <= 24; oltre += 3) for (const lungo of [0, 8, -8, 16, -16]) {
        const dx = lato * (da + oltre), dz = D.z + (D.x ? lungo : Math.sign(D.z) * oltre)
        if (libero(dx, dz)) { const [x, z] = this.accanto(imp, capo, dx, dz); return [{ capo, D, x, z }] }
      }
      return [] // non c'è posto: meglio niente che un muro in mezzo alla pista
    })
  }

  /** Rifugi e stazioni stanno in piano: si spiana il rilievo sotto di loro, una volta per tutte. */
  spiana() {
    const M = this.M, fai = (x, z, r, sfuma) => {
      const h = this.grezza(x, z)
      for (let j = Math.floor((z - r - sfuma - M.z0) / M.passo); j <= Math.ceil((z + r + sfuma - M.z0) / M.passo); j++) for (let i = Math.floor((x - r - sfuma - M.x0) / M.passo); i <= Math.ceil((x + r + sfuma - M.x0) / M.passo); i++) {
        if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
        const k = 1 - smooth(r, r + sfuma, Math.hypot(M.x0 + i * M.passo - x, M.z0 + j * M.passo - z)); this.q[j * M.w + i] += (h - this.q[j * M.w + i]) * k
      }
    }
    for (const i of this.impianti) { fai(i.valle[0], i.valle[1], 12, 16); fai(i.monte[0], i.monte[1], 12, 16) }
    for (const i of this.impianti) for (const { D, x, z } of i.annessi) fai(x, z, Math.max(D.w, D.d) / 2 + 2, 10)
    for (const r of M.rifugi) { // lo spiazzo arriva fin sotto la pista più vicina, se c'è posto
      const libero = M.piste.reduce((m, p) => p.p.reduce((n, [x, z]) => Math.min(n, Math.hypot(x - r.p[0], z - r.p[1])), m), 1e9)
      fai(r.p[0], r.p[1], Math.max(r.raggio ?? 0, Math.min(17, Math.max(11, libero - 4))), 15)
    }
    livella(this)
  }

  /** Quanto è fitto il bosco qui (0–1): sotto il limite degli alberi, fuori da piste, impianti e spiazzi. */
  /** Quanto è bosco (0–1) secondo i contorni di OpenStreetMap, o −1 se fuori dalla zona scaricata. */
  coperto(x, z) {
    const B = this.M.bosco, i = (x - B.x0) / B.passo, j = (z - B.z0) / B.passo
    if (i < 0 || j < 0 || i >= B.w - 1 || j >= B.w - 1) return -1
    const I = i | 0, J = j | 0, u = i - I, v = j - J, q = this.selva, k = J * B.w + I
    return ((q[k] * (1 - u) + q[k + 1] * u) * (1 - v) + (q[k + B.w] * (1 - u) + q[k + B.w + 1] * u) * v) / 255
  }

  bosco(x, z, h, margine) {
    if (margine > -4 || this.paese?.occupato(x, z)) return 0
    const vero = this.coperto(x, z)
    for (const i of this.impianti) { const dx = x - i.valle[0], dz = z - i.valle[1], t = dx * i.ux + dz * i.uz; if (t > -22 && t < i.L + 22 && Math.abs(dx * i.uz - dz * i.ux) < 10) return 0 }
    for (const i of this.impianti) if (Math.hypot(x - i.valle[0], z - i.valle[1]) < 34 || Math.hypot(x - i.monte[0], z - i.monte[1]) < 34) return 0 // spiazzo delle stazioni
    for (const r of this.M.rifugi) if (Math.abs(x - r.p[0]) < 30 && Math.abs(z - r.p[1]) < 30) return 0
    // dentro il bosco vero qualche radura; fuori, solo qualche pianta isolata sotto i 2100 m
    const radure = 0.72 + 0.28 * smooth(0.3, 0.55, rumore(x / 47, z / 47 + 7)), sparsi = h + this.M.h0 < 2100 && rumore(x / 90 + 3, z / 90) > 0.68 ? 0.05 : 0
    return Math.max(vero * radure * 0.95, sparsi) * smooth(-4, -11, margine)
  }

  // ───────── Luce e cielo
  luci() {
    this.sole = new THREE.DirectionalLight(new THREE.Color(1, 0.86, 0.66), 4.5)
    this.sole.castShadow = true; this.sole.shadow.mapSize.set(2048, 2048)
    Object.assign(this.sole.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 })
    this.sole.shadow.bias = -0.00006; this.sole.shadow.normalBias = 0.02; this.sole.shadow.radius = 2
    this.scena.add(this.sole, this.sole.target, new THREE.HemisphereLight(new THREE.Color(0.36, 0.56, 1), new THREE.Color(0.66, 0.68, 0.78), 0.85))
  }

  cielo() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { uSole: { value: SOLE }, uTempo: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
      varying vec3 d; uniform vec3 uSole; uniform float uTempo;
      float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*nn(p); p=p*2.13+vec2(7.3,3.1); a*=.5; } return s; }
      void main(){ vec3 r=normalize(d); float y=max(r.y,0.), s=max(dot(r,uSole),0.);
        vec3 c=mix(vec3(.45,.63,.90),vec3(.028,.13,.44),pow(y,.5));
        c+=vec3(1.,.72,.42)*(pow(s,5.)*.16+pow(s,60.)*.4)+vec3(1.,.93,.8)*smoothstep(.9992,.99965,s)*9.;
        vec2 p=r.xz/(y+.13)*1.25+vec2(uTempo*.003,0.);
        float n=fbm(p*vec2(1.,1.35)), velo=fbm(p*vec2(.6,3.4)+21.);
        c=mix(c,vec3(.72,.82,.98),smoothstep(.5,.85,velo)*.38*smoothstep(.05,.3,y));
        float nube=smoothstep(.55,.8,n)*smoothstep(.015,.14,y);
        float ombra=smoothstep(.45,.8,fbm(p*vec2(1.,1.35)+uSole.xz*.16));
        c=mix(c,mix(vec3(1.06,1.02,.98),vec3(.40,.50,.70),ombra)*(1.+pow(s,4.)*.3),nube*.93);
        c=mix(vec3(.36,.53,.83),c,smoothstep(-.02,.09,r.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    })
    this.volta = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), m); this.volta.renderOrder = -10; this.volta.frustumCulled = false; this.scena.add(this.volta)
    const s = new THREE.Scene(), c = this.volta.clone(); c.renderOrder = 0
    const terra = new THREE.Mesh(new THREE.CircleGeometry(55, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.78, 0.92) }))
    terra.rotation.x = -Math.PI / 2; terra.position.y = -2; s.add(c, terra)
    const p = new THREE.PMREMGenerator(this.r); this.scena.environment = p.fromScene(s, 0.03).texture; this.scena.environmentIntensity = 0.4; p.dispose()
  }

  // ───────── La neve vicina, a tasselli
  materialeNeve() {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.86, 0.9, 0.955), roughness: 0.8, metalness: 0, envMapIntensity: 0.55 })
    m.onBeforeCompile = (s) => {
      s.uniforms.uSole = { value: SOLE }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dati; varying vec3 vM,vD,vN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=position; vD=dati; vN=normal;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM,vD,vN; uniform vec3 uSole;
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float gb(vec2 p){ return nn(p)*.6+nn(p*2.3+7.)*.28+nn(p*5.1+3.)*.12; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float lat=vD.x, bt=smoothstep(-.4,.7,vD.y), dst=length(vViewPosition);
          float fr=1.-smoothstep(-2.8,-.6,vD.y), ciglio=exp(-pow((vD.y+.9)/.8,2.)), qui=1.-smoothstep(25.,110.,dst);   // neve fresca, e la neve spinta sul ciglio
          float ripido=1.-normalize(vN).y;
          float wx=vN.x*vN.x/(vN.x*vN.x+vN.z*vN.z+1e-5), canali=mix(gb(vM.xz*vec2(.16,.028)),gb(vM.zx*vec2(.16,.028)),wx), tx=mix(vM.x,vM.z,wx), vicina=1.-smoothstep(70.,260.,dst);
          // da lontano la parete non e' solo una grana scura: cenge di neve spezzate e qualche canalone
          float colate=0.;   // i conti in piu' si fanno solo dove serve: sul telefono ogni pixel costa
          if(ripido>.05){ float cenge=smoothstep(.53,.72,gb(vec2(vM.y*.21+5.*gb(vM.xz*.045),(vM.x+vM.z)*.05)))*smoothstep(.3,.62,gb(vM.xz*.11+vM.y*.06)); colate=max(.75*cenge, .6*smoothstep(.45,.75,canali)); }
          float roccia=smoothstep(.25,.33,ripido+.3*(canali-.5)+.1*(nn(vM.xz*.6)-.5))*(1.-bt)*(1.-mix(colate,.75*smoothstep(.56,.7,gb(vec2(vM.y*.55,tx*.04))),vicina));
          vec3 pietra=mix(mix(vec3(.085,.077,.07),vec3(.065,.06,.058),vicina),mix(vec3(.27,.235,.20),vec3(.23,.20,.17),vicina),mix(gb(vM.xz*.09+vec2(vM.y*.13,vM.y*.07)),gb(vec2(tx*.3,vM.y*1.5)),vicina))*(1.+(.6*nn(vM.xz*2.3)-.3)*vicina);
          diffuseColor.rgb*=.95+.085*gb(vM.xz*vec2(.11,.08));
          diffuseColor.rgb*=1.-bt*.05*smoothstep(.45,.75,gb(vM.xz*.17+9.));               // neve piu' battuta e neve smossa
          diffuseColor.rgb*=mix(vec3(.955,.968,.99),vec3(1.025,1.015,1.),fr);             // la fresca e' piu' bianca del battuto
          if(fr*qui>.002){
            float cuscini=gb(vM.xz*vec2(.55,.38)+3.);
            diffuseColor.rgb*=1.-fr*qui*.11*smoothstep(.52,.2,cuscini)*vec3(1.,.72,.35);      // le conche fra un accumulo e l'altro, azzurrine
            if(dst<30.) diffuseColor.rgb*=1.+fr*(1.-smoothstep(8.,30.,dst))*.16*(gb(vM.xz*5.2)-.5);         // la grana a fiocchi
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,pietra,roccia);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.5,.56),vD.z*smoothstep(90.,420.,dst));  // da lontano il suolo del bosco e' scuro
          diffuseColor.rgb*=1.-.14*vD.z;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,roccia);')
        .replace('#include <normal_fragment_maps>', `
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smoothstep(.12,.34,fw))*(1.-smoothstep(7.,19.,dst));
            float riga=cos(lat/per*6.28318)*.15*k*(.65+.5*nn(vM.xz*vec2(1.1,.9)));
            float e=.06, l1=1.-smoothstep(14.,60.,dst); vec2 q=vM.xz*1.5; float g0=gb(q);
            vec2 gr=vec2(gb(q+vec2(e,0.))-g0,gb(q+vec2(0.,e))-g0)/e*mix(mix(.24,.13,fr),.06,bt)*l1;
            if(fr*qui>.002){ vec2 q5=vM.xz*vec2(.55,.38)+3.; float g5=gb(q5); gr+=vec2(gb(q5+vec2(e,0.))-g5,gb(q5+vec2(0.,e))-g5)/e*.2*fr*qui; }   // accumuli morbidi
            if(dst<26. && fr+ciglio>.02){ vec2 q6=vM.xz*3.4; float g6=gb(q6); gr+=vec2(gb(q6+vec2(e,0.))-g6,gb(q6+vec2(0.,e))-g6)/e*(.2*fr+.3*ciglio)*(1.-smoothstep(6.,26.,dst)); }   // zolle
            vec2 q2=vM.xz*.27; float g2=gb(q2); gr+=vec2(gb(q2+vec2(e,0.))-g2,gb(q2+vec2(0.,e))-g2)/e*mix(mix(.15,.085,fr),.06,bt)*(1.-.85*smoothstep(50.,220.,dst));   // da lontano le gobbette farebbero un mimetico
            vec2 q3=vM.xz*.8; float g3=gb(q3); gr+=vec2(gb(q3+vec2(e,0.))-g3,gb(q3+vec2(0.,e))-g3)/e*roccia*1.4*(1.-.65*smoothstep(60.,220.,dst));
            vec2 q4=vM.xz*.045; float g4=gb(q4); gr+=vec2(gb(q4+vec2(e,0.))-g4,gb(q4+vec2(0.,e))-g4)/e*.11*(1.-bt)*smoothstep(60.,200.,dst);
            vec3 lato=normalize(vec3(vN.z,0.,-vN.x)+vec3(1e-4));
            normal=normalize(normal-(viewMatrix*vec4(gr.x,0.,gr.y,0.)).xyz-riga*normalize((viewMatrix*vec4(lato,0.)).xyz)); }`)
        .replace('#include <opaque_fragment>', `
          { vec2 cel=floor(vM.xz*140.); float r1=hh(cel), r2=hh(cel+91.7); vec3 V=normalize(vViewPosition);
            vec3 gm=normalize(vec3(r1-.5,.62,r2-.5)); vec3 H=normalize(V+(viewMatrix*vec4(uSole,0.)).xyz);
            float br=pow(max(dot(normalize((viewMatrix*vec4(gm,0.)).xyz),H),0.),260.)*step(.8-.18*(1.-smoothstep(-2.8,-.6,vD.y)),hh(cel+13.1))*(1.-roccia);
            float diretta=dot(reflectedLight.directDiffuse,vec3(.33));
            outgoingLight+=vec3(1.,.95,.86)*br*9.*(1.-smoothstep(5.,18.,dst))*smoothstep(.12,.5,diretta);
            outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(.0,.45,diretta))*(1.-roccia); }
          #include <opaque_fragment>`)
    }
    return m
  }

  terreno() {
    this.matNeve = this.materialeNeve(); this.tasselli = new Map(); this.gruppoNeve = new THREE.Group(); this.scena.add(this.gruppoNeve)
    this.nx = Math.ceil((this.max[0] - this.min[0]) / TASS); this.nz = Math.ceil((this.max[1] - this.min[1]) / TASS)
    this.coda = []
  }

  tassello(i, j, n) {
    const passo = TASS / n, x0 = this.min[0] + i * TASS, z0 = this.min[1] + j * TASS, W = n + 1, E = n + 3
    const alt = new Float32Array(E * E), mar = new Float32Array(E * E), lat = new Float32Array(E * E), p = {}
    for (let b = 0; b < E; b++) for (let a = 0; a < E; a++) {
      const x = Math.min(this.max[0], x0 + (a - 1) * passo), z = Math.min(this.max[1], z0 + (b - 1) * passo), k = b * E + a
      this.piste.vicina(x, z, p); mar[k] = p.margine; lat[k] = p.lat; alt[k] = this.grezza(x, z) + this.cunette(x, z, p.margine)
    }
    const nV = W * W + 4 * W, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), dati = new Float32Array(nV * 3), idx = []
    const rado = n < 32 // il bosco al suolo serve solo a distanza
    for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) {
      const k = b * W + a, e = (b + 1) * E + a + 1, x = Math.min(this.max[0], x0 + a * passo), z = Math.min(this.max[1], z0 + b * passo)
      pos.set([x, alt[e], z], k * 3)
      const nx = alt[e - 1] - alt[e + 1], nz = alt[e - E] - alt[e + E], ny = 2 * passo, L = Math.hypot(nx, ny, nz); nor.set([nx / L, ny / L, nz / L], k * 3)
      dati.set([lat[e], Math.max(-4, Math.min(4, mar[e])), rado || (a % 4 === 0 && b % 4 === 0) ? this.bosco(x, z, alt[e], mar[e]) : 0], k * 3)
    }
    if (!rado) for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) { // il bosco calcolato ogni quattro e sfumato in mezzo
      const a0 = a - (a % 4), b0 = b - (b % 4), a1 = Math.min(n, a0 + 4), b1 = Math.min(n, b0 + 4), u = (a - a0) / 4, v = (b - b0) / 4, g = (A, B) => dati[(B * W + A) * 3 + 2]
      if (a % 4 || b % 4) dati[(b * W + a) * 3 + 2] = (g(a0, b0) * (1 - u) + g(a1, b0) * u) * (1 - v) + (g(a0, b1) * (1 - u) + g(a1, b1) * u) * v
    }
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const k = b * W + a; idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1) }
    // un orlo verso il basso chiude le fessure fra tasselli di finezza diversa
    let v = W * W
    for (const [da, di, verso] of [[0, 1, 1], [n * W, 1, 0], [0, W, 0], [n, W, 1]]) {
      const primo = v
      for (let t = 0; t < W; t++) { const s = da + t * di; pos.set([pos[s * 3], pos[s * 3 + 1] - 1 - passo * 0.5, pos[s * 3 + 2]], v * 3); nor.set(nor.subarray(s * 3, s * 3 + 3), v * 3); dati.set(dati.subarray(s * 3, s * 3 + 3), v * 3); v++ }
      for (let t = 0; t < n; t++) { const a = da + t * di, b = a + di, c = primo + t, d = c + 1; if (verso) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('dati', new THREE.BufferAttribute(dati, 3)); g.setIndex(idx); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, this.matNeve); o.receiveShadow = true; o.userData.n = n; return o
  }

  /** Sceglie la finezza di ogni tassello; ne rifà pochi per volta, così non si vedono scatti. */
  aggiornaNeve(x, z, tutto) {
    if (tutto || !this.coda.length) {
      this.coda.length = 0
      for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
        const d = Math.hypot(this.min[0] + (i + 0.5) * TASS - x, this.min[1] + (j + 0.5) * TASS - z), o = this.tasselli.get(j * 100 + i)
        let n = d < 185 ? 64 : d < 420 ? 32 : d < 900 ? 16 : 8
        if (o && n < o.userData.n && d < (o.userData.n === 64 ? 215 : o.userData.n === 32 ? 470 : 980)) n = o.userData.n // un margine, per non fare avanti e indietro
        if (!o || o.userData.n !== n) this.coda.push([d, i, j, n])
      }
      this.coda.sort((a, b) => b[0] - a[0])
    }
    let spesa = 0
    while (this.coda.length && (tutto || spesa < 4200)) {
      const [, i, j, n] = this.coda.pop(), k = j * 100 + i, vecchio = this.tasselli.get(k), o = this.tassello(i, j, n)
      if (vecchio) { this.gruppoNeve.remove(vecchio); vecchio.geometry.dispose() }
      this.gruppoNeve.add(o); this.tasselli.set(k, o); spesa += n * n + 200
    }
  }

  // ───────── Le montagne lontane: rilievo vero; roccia, neve e bosco si decidono punto per punto
  montagne() {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.55 })
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float alberi; varying vec3 vM,vN; varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=position; vN=normal; vB=alberi;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM,vN; varying float vB;
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float cr(vec2 p){ float s=0.,a=.5; for(int k=0;k<4;k++){ s+=a*(1.-abs(nn(p)*2.-1.)); p=p*2.17+11.3; a*=.55; } return s; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 n0=normalize(vN);
          float wx=n0.x*n0.x/(n0.x*n0.x+n0.z*n0.z+1e-5);
          float canali=mix(cr(vM.xz/vec2(38.,190.)), cr(vM.zx/vec2(38.,190.)), wx), grana=nn(vM.xz*.05)*.6+nn(vM.xz*.17)*.4;
          float ripido=1.-n0.y;
          float roccia=smoothstep(.20,.30, ripido+.30*(canali-.62)+.10*(cr(vM.xz/75.)-.6));    // le pareti, con la neve nei canali
          vec3 pietra=mix(vec3(.055,.05,.05),vec3(.20,.17,.15), cr(vM.xz/70.+vec2(vM.y/90.)));
          vec3 neve=vec3(.80,.85,.94)*(.95+.1*grana);
          diffuseColor.rgb=mix(neve,pietra,roccia);
          float chioma=smoothstep(.44,.62, nn(vM.xz/9.)*.55+nn(vM.xz/23.)*.45 + (vB-.5)*.9);
          chioma=mix(chioma, vB*.85, smoothstep(2500.,6000.,length(vViewPosition)));              // lontano si fondono in macchia
          diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(.018,.033,.028),vec3(.07,.095,.095),grana), chioma*step(.02,vB));`)
        .replace('#include <normal_fragment_maps>', `
          { vec2 p=vM.xz/120.; float e=.09; float g0=cr(p); vec2 gr=vec2(cr(p+vec2(e,0.))-g0,cr(p+vec2(0.,e))-g0)/e;
            float c1=mix(cr((vM.xz+vec2(3.,0.))/vec2(38.,190.)), cr((vM.zx+vec2(3.,0.))/vec2(38.,190.)), wx)-canali;
            vec2 sc=mix(vec2(1.,0.),vec2(0.,1.),wx)*c1*(38./3.);
            normal=normalize(normal-(viewMatrix*vec4(gr.x*(.16+.5*roccia)+sc.x*roccia*.3,0.,gr.y*(.16+.5*roccia)+sc.y*roccia*.3,0.)).xyz); }`)
    }
    const M = this.M, H0 = M.h0
    const dentro = (x, z, m) => x > this.min[0] + m && x < this.max[0] - m && z > this.min[1] + m && z < this.max[1] - m
    this.anelli.forEach((A, giro) => {
      const n = A.w, q = A.q, pos = new Float32Array(n * n * 3), alb = new Float32Array(n * n), idx = [], interno = giro ? this.anelli[0] : null
      const nel = (x, z, m) => interno && Math.abs(x) < -interno.x0 - m && Math.abs(z) < -interno.z0 - m
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = A.x0 + i * A.passo, z = A.z0 + j * A.passo, k = j * n + i, h = q[k], quota = h + H0
        pos.set([x, h - (dentro(x, z, -30) ? 45 : nel(x, z, -1) ? 60 : 0), z], k * 3)
        const macchia = rumore(x / 300 + 5, z / 300) * 0.6 + rumore(x / 90, z / 90 + 2) * 0.4
        const vero = this.coperto(x, z) // lontano dalla zona scaricata si va ancora a quota
        alb[k] = vero >= 0 ? vero : smooth(2150, 1900, quota + 200 * (rumore(x / 420, z / 420) - 0.5)) * smooth(0.3, 0.55, macchia) * smooth(1180, 1350, quota)
      }
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = A.x0 + i * A.passo, z = A.z0 + j * A.passo
        if ((dentro(x, z, 40) && dentro(x + A.passo, z + A.passo, 40)) || (nel(x, z, 0) && nel(x + A.passo, z + A.passo, 0))) continue
        const k = j * n + i; idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1)
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('alberi', new THREE.BufferAttribute(alb, 1)); g.setIndex(idx)
      // le normali dal rilievo intero, così i buchi non lasciano orli
      const nor = new Float32Array(n * n * 3), h = (i, j) => q[Math.min(n - 1, Math.max(0, j)) * n + Math.min(n - 1, Math.max(0, i))]
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = h(i - 1, j) - h(i + 1, j), b = h(i, j - 1) - h(i, j + 1), c = 2 * A.passo, l = Math.hypot(a, b, c); nor.set([a / l, c / l, b / l], (j * n + i) * 3) }
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
      const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.scena.add(o)
    })
  }

  // ───────── Bosco: rami veri vicino, abeti leggeri a media distanza, sagome lontano
  alberi() {
    const mat = materialeAbete()
    const ist = (g, m, n, ombra) => { const o = new THREE.InstancedMesh(g, m, n); o.castShadow = ombra; o.frustumCulled = false; o.count = 0; const c = new THREE.Color(); for (let k = 0; k < n; k++) { const q = 0.7 + 0.45 * caso(k, 3); o.setColorAt(k, c.setRGB(q * (0.9 + 0.2 * caso(k, 5)), q, q * (0.93 + 0.14 * caso(k, 9)))) } this.scena.add(o); return o }
    const quadro = new THREE.BufferGeometry(), P = [], U = [], N = [], I = []
    for (let k = 0; k < 2; k++) { const c = Math.cos(k * Math.PI / 2 + 0.4) * 0.29, s = Math.sin(k * Math.PI / 2 + 0.4) * 0.29, b = k * 4; P.push(-c, -0.07, -s, c, -0.07, s, -c, 1.07, -s, c, 1.07, s); U.push(0, 0, 1, 0, 0, 1, 1, 1); for (let q = 0; q < 4; q++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3) }
    quadro.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); quadro.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); quadro.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); quadro.setIndex(I)
    const medio = abete(14, 6, 9, 1.15)
    this.sagoma = new THREE.WebGLRenderTarget(128, 256, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.sagoma.texture.colorSpace = THREE.SRGBColorSpace
    // la sagoma è fotografata già illuminata come gli alberi veri, quindi poi non riceve altra luce
    const ms = new THREE.MeshBasicMaterial({ map: this.sagoma.texture, color: 0xe4ebf0, alphaTest: 0.34, side: THREE.DoubleSide, alphaToCoverage: true })
    this.tronchi = [ist(abete(26, 8, 1, 0.85), mat, 110, true), ist(abete(9, 5, 9, 1.5), mat, 1400, false), ist(quadro, ms, 26000, false)]
    this.codaBosco = []; this.nati = 0; this.foreste = new Map()
    this.pronto = (async () => { // la sagoma si fotografa quando gli aghi sono arrivati
      for (let t = 0; t < 200 && !mat.map.image?.complete; t++) await new Promise((r) => setTimeout(r, 50))
      const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-0.29, 0.29, 1.07, -0.07, 0, 4); c.position.set(0, 0, 2); const sole = new THREE.DirectionalLight(new THREE.Color(1, 0.86, 0.66), 2.6); sole.position.set(-0.7, 0.55, 0.45); s.add(new THREE.Mesh(medio, mat), sole, new THREE.HemisphereLight(new THREE.Color(0.36, 0.56, 1), new THREE.Color(0.5, 0.54, 0.66), 1.5))
      const prima = this.r.getClearAlpha(), col = this.r.getClearColor(new THREE.Color()); this.r.setRenderTarget(this.sagoma); this.r.setClearColor(0x3a5448, 0); this.r.clear(); this.r.render(s, c); this.r.setRenderTarget(null); this.r.setClearColor(col, prima)
    })()
  }

  foresta(i, j) {
    const k = j * 100 + i; let f = this.foreste.get(k); if (f) return f
    const out = [], x0 = this.min[0] + i * TASS, z0 = this.min[1] + j * TASS, P = 6.4, p = {}
    for (let cz = Math.floor(z0 / P); cz * P < z0 + TASS; cz++) for (let cx = Math.floor(x0 / P); cx * P < x0 + TASS; cx++) {
      const x = (cx + caso(cx, cz)) * P, z = (cz + caso(cz + 17, cx)) * P
      if (x < x0 || z < z0 || x >= x0 + TASS || z >= z0 + TASS || x >= this.max[0] || z >= this.max[1]) continue
      this.piste.vicina(x, z, p); const h = this.grezza(x, z), den = this.bosco(x, z, h, p.margine)
      if (caso(cx + 91, cz + 3) >= den) continue
      if (Math.hypot(this.grezza(x + 3, z) - h, this.grezza(x, z + 3) - h) > 3.6) continue // sulle pareti non cresce
      const limite = 2070, giovane = 1 - 0.45 * smooth(limite - 200, limite, h + this.M.h0), alto = (5.5 + 11 * caso(cx, cz + 41) ** 1.3) * giovane
      out.push(x, h + this.cunette(x, z, p.margine) - 0.3, z, alto, caso(cx + 5, cz + 5) * 6.283)
    }
    f = new Float32Array(out); this.foreste.set(k, f); return f
  }

  /** Prepara un tassello di bosco per volta, quelli più vicini per primi: così mentre scii non si ferma niente. */
  boscoInCoda() {
    const q = this.codaBosco; if (!q.length) return
    const [, i, j] = q.pop(); this.foresta(i, j)
    if (!q.length || (++this.nati % 6) === 0) this.boscoDaRifare = true
  }

  aggiornaBosco(x, z, tutto) {
    this.codaBosco.length = 0
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), n = [0, 0, 0]
    const R = 920
    for (let j = Math.max(0, Math.floor((z - R - this.min[1]) / TASS)); j <= Math.min(this.nz - 1, Math.floor((z + R - this.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - R - this.min[0]) / TASS)); i <= Math.min(this.nx - 1, Math.floor((x + R - this.min[0]) / TASS)); i++) {
      const lontano = Math.hypot(this.min[0] + (i + 0.5) * TASS - x, this.min[1] + (j + 0.5) * TASS - z)
      if (lontano > R + 110) continue
      if (!tutto && !this.foreste.has(j * 100 + i)) { this.codaBosco.push([lontano, i, j]); continue }
      const f = this.foresta(i, j)
      for (let k = 0; k < f.length; k += 5) {
        const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R) continue
        const t = d < 34 ? 0 : d < 110 ? 1 : 2, o = this.tronchi[t]; if (n[t] >= o.instanceMatrix.count) continue
        const h = f[k + 3]; M.compose(V.set(f[k], f[k + 1], f[k + 2]), Q.setFromAxisAngle(Y, f[k + 4]), S.set(h, h, h)); o.setMatrixAt(n[t]++, M)
      }
    }
    this.tronchi.forEach((o, t) => { o.count = n[t]; o.instanceMatrix.needsUpdate = true })
    this.codaBosco.sort((a, b) => b[0] - a[0]); this.boscoDaRifare = false
  }

  /** C'è un tronco, un muro o un pilone entro un metro e mezzo? Restituisce il punto da cui allontanarsi. */
  urto(x, z) {
    const i = Math.floor((x - this.min[0]) / TASS), j = Math.floor((z - this.min[1]) / TASS), f = this.foreste.get(j * 100 + i)
    if (f) for (let k = 0; k < f.length; k += 5) if (Math.abs(f[k] - x) < 1.2 && Math.abs(f[k + 2] - z) < 1.2) return [f[k], f[k + 2]]
    for (const imp of this.impianti) for (const p of imp.piloni) if (Math.abs(p.x - x) < 1.1 && Math.abs(p.z - z) < 1.1) return [p.x, p.z]
    for (const c of this.cannoni) for (const p of c.lista) if (Math.abs(p.x - x) < 0.9 && Math.abs(p.z - z) < 0.9) return [p.x, p.z]
    for (const r of this.M.rifugi) if (Math.hypot(r.p[0] - x, r.p[1] - z) < (INGOMBRO[r.n] ?? 7.5)) return r.p
    for (const i of this.impianti) for (const a of i.annessi) if (Math.hypot(a.x - x, a.z - z) < Math.min(a.D.w, a.D.d) / 2 + 1) return [a.x, a.z]
    return this.paese?.urto(x, z) ?? null
  }

  // ───────── Impianti di risalita
  puntoFune(imp, s) { return [imp.valle[0] + imp.ux * s, imp.valle[1] + imp.uz * s] }
  quotaFune(imp, s) {
    const P = imp.sostegni; let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++
    const a = P[i], b = P[i + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])))
    let y = a[1] + (b[1] - a[1]) * t - pancia(b[0] - a[0]) * 4 * t * (1 - t)
    for (const c of [imp.curve[i], imp.curve[i + 1]]) if (c) { const d = c.w - Math.abs(s - c.s); if (d > 0) y += c.delta * d * d / (4 * c.w) } // sulle rulliere la fune gira tonda, senza spigolo
    return y
  }
  risalite() {
    const I = this.funi, G = I.G, M = I.m, V = M.veicoli, Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), uno = new THREE.Vector3(1, 1, 1)
    const cabinaMia = M.cabina.clone(); cabinaMia.opacity = 0.2
    for (const imp of this.impianti) {
      const suolo = (s) => this.altezza(...this.puntoFune(imp, s))
      // la fune esce piatta da sotto la stazione, sale a un primo pilone basso e poi prende la sua altezza
      const P = [[0, suolo(0) + 3.55], [9, suolo(9) + 3.7], [24, suolo(24) + BASSO]]
      for (let s = 68; s < imp.L - 58; s += 68) P.push([s, suolo(s) + ALTO])
      P.push([imp.L - 24, suolo(imp.L - 24) + BASSO], [imp.L - 9, suolo(imp.L - 9) + 3.7], [imp.L, suolo(imp.L) + 3.55])
      imp.sostegni = P; imp.curve = []
      for (let giro = 0; giro < 30; giro++) { // dove il terreno si avvicina troppo alla fune, un pilone in più
        let peggio = 0, dove = null
        for (let s = 26; s < imp.L - 26; s += 4) { const v = suolo(s) + 6.5 - this.quotaFune(imp, s); if (v > peggio) { peggio = v; dove = s } }
        if (dove === null) break
        let k = 0; while (P[k + 1][0] < dove) k++
        P.splice(k + 1, 0, [dove, suolo(dove) + ALTO])
      }
      // pendenza della fune prima e dopo ogni appoggio: da qui la curva sulle rulliere e l'inclinazione delle teste
      const pend = P.map((p, i) => {
        if (!i || i === P.length - 1) return null
        const a = P[i - 1], b = P[i + 1], l1 = p[0] - a[0], l2 = b[0] - p[0]
        return [(p[1] - a[1]) / l1 + 4 * pancia(l1) / l1, (b[1] - p[1]) / l2 - 4 * pancia(l2) / l2, Math.min(3.2, l1 / 2, l2 / 2)]
      })
      imp.curve = P.map((p, i) => pend[i] && { s: p[0], delta: pend[i][1] - pend[i][0], w: pend[i][2] })
      const yaw = Math.atan2(imp.ux, imp.uz), rot = new THREE.Quaternion().setFromAxisAngle(Y, yaw), lx = imp.uz, lz = -imp.ux
      imp.piloni = P.map((p, i) => [p, i]).slice(2, -2).map(([[s, y], i]) => {
        const [x, z] = this.puntoFune(imp, s), su = new THREE.Quaternion().setFromAxisAngle(X, -Math.atan((pend[i][0] + pend[i][1]) / 2))
        const k = Math.min(1, (y - suolo(s) + 0.15) / (ALTO + 0.15)) // i piloni più bassi hanno il fusto più corto
        return { s, x, y, z, m: new THREE.Matrix4().compose(new THREE.Vector3(x, y - (ALTO + 0.15) * k, z), rot, new THREE.Vector3(1, k, 1)), testa: new THREE.Matrix4().compose(new THREE.Vector3(x, this.quotaFune(imp, s), z), rot.clone().multiply(su), uno) }
      })
      const n = imp.piloni.length
      const ist = (geo, mat, ombra) => { const o = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); o.count = 0; o.castShadow = ombra; o.frustumCulled = false; this.scena.add(o); return o }
      imp.vicini = [ist(G.fusto, inverno(M.pilone), true), ist(G.materasso, inverno(/Saxner|Rinneralm|Enzian/.test(imp.nome) ? M.arancio : M.materasso), true)]
      imp.teste = ist(G.testa, inverno(M.pilone), false)
      imp.lontani = ist(G.lontano, M.acciaio, false)
      const cartelli = cartelliPiloni(imp.piloni.map((p, i) => ({ m: p.m, n: i + 1 }))); if (cartelli) this.scena.add(cartelli)

      // la fune: un anello solo, su da una parte e giù dall'altra, attorno alle due pulegge
      const da = 3.4, a = imp.L - 3.4, passi = [da, a]
      for (let s = da; s < a; s += 6) passi.push(s)
      for (const c of imp.curve) if (c) for (let k = -3; k <= 3; k++) { const s = c.s + c.w * k / 3; if (s > da && s < a) passi.push(s) }
      passi.sort((p, q) => p - q)
      const fitti = passi.filter((s, i) => !i || s - passi[i - 1] > 0.3)
      const punto = (s, lato, q = s) => { const [x, z] = this.puntoFune(imp, s); return new THREE.Vector3(x + lx * lato, this.quotaFune(imp, q), z + lz * lato) }
      const anello = fitti.map((s) => punto(s, DIST))
      for (let k = 1; k < 12; k++) { const g = Math.PI * k / 12; anello.push(punto(a + DIST * Math.sin(g), DIST * Math.cos(g), a)) }
      for (let i = fitti.length - 1; i >= 0; i--) anello.push(punto(fitti[i], -DIST))
      for (let k = 1; k <= 12; k++) { const g = Math.PI * k / 12; anello.push(punto(da - DIST * Math.sin(g), -DIST * Math.cos(g), da)) }
      for (const f of fune(anello, M.funeSottile)) this.scena.add(f)

      // stazioni: l'asse z locale guarda fuori dalla linea
      for (const { capo, D, x, z } of imp.annessi) {
        const v = capo === 'valle' ? -1 : 1, g = annesso({ ...D, x: 0, z: 0 })
        g.position.set(x, this.altezza(x, z) - 0.2, z); g.rotation.y = Math.atan2(imp.ux * v, imp.uz * v); this.scena.add(g)
      }
      imp.quote = [imp.valle, imp.monte].map((p) => Math.round(this.altezza(p[0], p[1]) + this.M.h0))
      for (const [p, verso, capo] of [[imp.valle, -1, 'valle'], [imp.monte, 1, 'monte']]) {
        const S = stazione(imp, capo); S.position.set(p[0], this.altezza(p[0], p[1]) - 0.15, p[1]); S.rotation.y = Math.atan2(imp.ux * verso, imp.uz * verso); this.scena.add(S)
      }

      // veicoli: interi da vicino, sagome leggere più in là
      // due posti in più: la tua seggiola e le due ferme dietro le pulegge
      const nv = 27, lontani = 62, v = (geo, mat, ombra = false, quanti = nv) => { const o = new THREE.InstancedMesh(geo, mat, quanti); o.frustumCulled = false; o.castShadow = ombra; o.count = 0; this.scena.add(o); return o }
      imp.fermi = [[da - DIST, da, -1], [a + DIST, a, 1]].map(([s, q, g]) => new THREE.Matrix4().compose(punto(s, 0, q), new THREE.Quaternion().setFromAxisAngle(Y, yaw + g * Math.PI / 2), uno))
      imp.gente = []; imp.cupole = []
      if (imp.tipo === 'cabinovia') {
        const F = I.forme('cabina', cabina), T = I.forme('targa', targaCabina)
        const pezzi = [[F.ferro, V.ferro, false], [F.guscio, V.scocca, true], [F.vetro, M.cabina, false], [F.nero, V.sedile, false], [T.g, T.m, false]]
        imp.veicoli = pezzi.map((p) => v(...p)); imp.leggeri = [v(F.lontano, V.scocca, false, lontani), null]
        imp.vetroMio = v(F.vetro, cabinaMia, false, 1) // il vetro della tua cabina è più chiaro: ti si deve vedere
        folla().then((F) => imp.gente.push(v(I.forme('gc', () => ({ g: genteCabina(F) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      } else {
        const F = I.forme('s' + imp.posti + imp.nome, () => seggiola(imp.posti, imp.nome))
        imp.veicoli = [v(F.telaio, V.ferro, true), v(F.sedili, V.sedile)]
        imp.leggeri = [v(F.lontanoSu, V.ferro, false, lontani), v(F.lontanoGiu, V.ferro, false, lontani)]
        if (F.vetro) imp.cupole = [v(F.vetro, V.cupola(F.stile)), v(F.bordo, V.ferro)]
        imp.gente = [v(I.forme('sci' + imp.posti, () => ({ g: sciSeduti(imp.posti) })).g, V.ferro)]
        folla().then((F) => imp.gente.push(v(I.forme('g' + imp.posti, () => ({ g: genteSeduta(F, imp.posti) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      }
    }
    this.innevamento()
  }

  /** Lance e cannoni lungo gli impianti, sul bordo delle piste e mai in mezzo. */
  innevamento() {
    const G = cannoni(), posti = [[], []], p = {}
    let k = 0
    for (const imp of this.impianti) {
      const lx = imp.uz, lz = -imp.ux
      for (let s = 45, fatti = 0; s < imp.L - 40 && fatti < 7; s += 70) {
        let scelto = null
        for (const lat of [10, -10, 15, -15, 22, -22, 30, -30]) {
          const [bx, bz] = this.puntoFune(imp, s), x = bx + lx * lat, z = bz + lz * lat, m = this.piste.vicina(x, z, p).margine
          if (m < -1.6 && m > -7) { scelto = [x, z]; break }
        }
        if (!scelto) continue
        const [x, z] = scelto, m = (dx, dz) => this.piste.vicina(x + dx, z + dz, p).margine
        const verso = Math.atan2(m(3, 0) - m(-3, 0), m(0, 3) - m(0, -3)) // guardano la pista
        posti[k++ % 2].push({ x, z, m: new THREE.Matrix4().compose(new THREE.Vector3(x, this.altezza(x, z) + 0.05, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), verso), new THREE.Vector3(1, 1, 1)) }); fatti++
      }
    }
    this.cannoni = posti.map((lista, i) => { const o = new THREE.InstancedMesh(i ? G.ventola : G.lancia, inverno(G.m), Math.max(1, lista.length)); o.count = 0; o.frustumCulled = false; o.castShadow = true; this.scena.add(o); return { o, lista } })
  }

  muoviImpianti(x, z, t, y = 0) {
    const M = new THREE.Matrix4(), C = new THREE.Matrix4(), A = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1)
    for (const { o, lista } of this.cannoni) { let n = 0; for (const c of lista) if (Math.hypot(c.x - x, c.z - z) < 420) o.setMatrixAt(n++, c.m); o.count = n; o.instanceMatrix.needsUpdate = true }
    for (const imp of this.impianti) {
      let a = 0, f = 0
      for (const p of imp.piloni) { const d = Math.hypot(p.x - x, p.z - z); if (d < 140) { for (const o of imp.vicini) o.setMatrixAt(a, p.m); imp.teste.setMatrixAt(a, p.testa); a++ } else if (d < 1100) imp.lontani.setMatrixAt(f++, p.m) }
      for (const o of [...imp.vicini, imp.teste]) { o.count = a; o.instanceMatrix.needsUpdate = true }
      imp.lontani.count = f; imp.lontani.instanceMatrix.needsUpdate = true

      const sc = Math.min(imp.L, Math.max(0, (x - imp.valle[0]) * imp.ux + (z - imp.valle[1]) * imp.uz)), lx = imp.uz, lz = -imp.ux, yaw = Math.atan2(imp.ux, imp.uz)
      const lato0 = (x - imp.valle[0]) * lx + (z - imp.valle[1]) * lz
      const vicino = Math.hypot(imp.valle[0] + imp.ux * sc - x, imp.valle[1] + imp.uz * sc - z) < 700 // anche quelli degli altri impianti, da lontano
      // sei in seggiovia su questo impianto? Allora sotto di te c'è la tua seggiola (o la tua cabina)
      const sopra = Math.abs(lato0 - DIST - 0.28) < 0.02 && Math.abs(y - (this.quotaFune(imp, sc) - 3.42)) < 0.02
      let n = 0, g = 0; const l = [0, 0]
      if (vicino) for (const lato of [1, -1]) {
        const fase = ((t * 2.3 * lato) % TRA + TRA) % TRA
        for (let s = Math.floor((sc - 450) / TRA) * TRA + fase; s < sc + 450; s += TRA) {
          if (s < 3.5 || s > imp.L - 3.5 || (sopra && lato > 0 && Math.abs(s - sc) < 9)) continue
          const [px, pz] = this.puntoFune(imp, s)
          M.compose(V.set(px + lx * DIST * lato, this.quotaFune(imp, s), pz + lz * DIST * lato), Q.setFromAxisAngle(Y, lato > 0 ? yaw : yaw + Math.PI), S)
          // chi sale è seduto in seggiola; chi scende è quasi sempre vuoto
          const pieno = lato > 0 && Math.abs(Math.floor((s - fase) / TRA)) % 3 !== 0
          if (Math.hypot(V.x - x, V.z - z) < (imp.tipo === 'cabinovia' ? 90 : 62) && n < 24) {
            for (const o of imp.veicoli) o.setMatrixAt(n, M)
            if (imp.cupole.length) { cupolaMondo(C, M, A, pieno); for (const o of imp.cupole) o.setMatrixAt(n, C) }
            n++
            if (pieno) { for (const o of imp.gente) o.setMatrixAt(g, M); g++ }
          } else { const k = imp.leggeri[1] && !pieno ? 1 : 0; if (l[k] < 60) imp.leggeri[k].setMatrixAt(l[k]++, M) }
        }
      }
      // una seggiola o cabina in più, fuori dal giro: vicina è intera (cupola chiusa o alzata), lontana è la sagoma
      const posa = (Mx, alzata, vetro = true) => {
        for (const o of imp.veicoli) if (vetro || !imp.vetroMio || o !== imp.veicoli[2]) o.setMatrixAt(n, Mx)
        if (imp.cupole.length) { cupolaMondo(C, Mx, A, alzata); for (const o of imp.cupole) o.setMatrixAt(n, C) }
        n++
      }
      if (vicino) for (const F of imp.fermi) {
        const k = imp.leggeri[1] ? 1 : 0
        if (Math.hypot(F.elements[12] - x, F.elements[14] - z) < 90) posa(F, false); else imp.leggeri[k].setMatrixAt(l[k]++, F)
      }
      let tua = 0
      if (sopra) { // per ultima, così il vetro comune si ferma prima e la tua cabina ha il suo
        const q = sc + (imp.tipo === 'cabinovia' ? 0.2 : 0), [px, pz] = this.puntoFune(imp, q)
        M.compose(V.set(px + lx * DIST, this.quotaFune(imp, q), pz + lz * DIST), Q.setFromAxisAngle(Y, yaw), S)
        posa(M, true, false); tua = 1
        if (imp.vetroMio) imp.vetroMio.setMatrixAt(0, M)
      }
      for (const o of [...imp.veicoli, ...imp.cupole]) { o.count = imp.vetroMio && o === imp.veicoli[2] ? n - tua : n; o.instanceMatrix.needsUpdate = true }
      if (imp.vetroMio) { imp.vetroMio.count = tua; imp.vetroMio.instanceMatrix.needsUpdate = true }
      imp.leggeri.forEach((o, k) => { if (o) { o.count = l[k]; o.instanceMatrix.needsUpdate = true } })
      for (const o of imp.gente) { o.count = g; o.instanceMatrix.needsUpdate = true }
    }
  }

  // ───────── Rifugi: si costruiscono quando ci arrivi vicino
  rifugi() {
    this.case = this.M.rifugi.map((r) => {
      let best = null, d2 = 1e9
      for (const p of this.M.piste) for (const [x, z] of p.p) { const d = Math.hypot(x - r.p[0], z - r.p[1]); if (d < d2 && d > 12) { d2 = d; best = [x, z] } }
      const rot = r.rot ?? (best && d2 < 160 ? Math.atan2(best[0] - r.p[0], best[1] - r.p[1]) : Math.atan2(this.grezza(r.p[0] - 6, r.p[1]) - this.grezza(r.p[0] + 6, r.p[1]), this.grezza(r.p[0], r.p[1] - 6) - this.grezza(r.p[0], r.p[1] + 6)))
      return { ...r, rot, o: null }
    })
    this.neveCase = new THREE.MeshStandardMaterial({ color: 0xeef3fa, roughness: 0.93 })
  }
  aggiornaRifugi(x, z, tutto) {
    let fatti = 0
    for (const c of this.case) {
      const d = Math.hypot(c.p[0] - x, c.p[1] - z)
      if (!c.o && (tutto || (d < 900 && !fatti))) {
        fatti++
        const R = creaRifugio(c.n); R.position.set(c.p[0], this.altezza(c.p[0], c.p[1]) - 0.15, c.p[1]); R.rotation.y = c.rot
        const piazzale = scarpata((a, b) => this.altezza(a, b), R, ...(c.piazzale ?? [10.5, -5, 11]), this.neveCase); piazzale.position.copy(R.position); piazzale.rotation.y = c.rot
        const t = this.scritta(c.n); t.position.set(0, c.alta ?? 9.5, 0); t.scale.set(10, 1.9, 1); R.add(t)
        c.o = new THREE.Group(); c.o.add(R, piazzale); this.scena.add(c.o)
      }
      if (c.o) c.o.visible = d < 1500
    }
  }
  scritta(testo, tinta = null) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d')
    x.fillStyle = 'rgba(11,42,82,.88)'; x.beginPath(); x.roundRect(4, 6, 504, 84, 18); x.fill()
    if (tinta != null) { x.fillStyle = '#' + tinta.toString(16).padStart(6, '0'); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(52, 48, 28, 0, 7); x.fill(); x.stroke() }
    x.fillStyle = '#fff'; x.font = '700 52px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, tinta != null ? 288 : 256, 50, tinta != null ? 400 : 480)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }))
  }

  // ───────── Paline ai bordi e cartelli all'inizio delle piste
  segnaletica() {
    this.paline = []
    for (const p of this.M.piste) {
      let resto = 0
      for (let k = 0; k + 1 < p.p.length; k++) {
        const [ax, az] = p.p[k], [bx, bz] = p.p[k + 1], L = Math.hypot(bx - ax, bz - az); let t = resto
        for (; t < L; t += 34) for (const l of [-1, 1]) {
          const x = ax + (bx - ax) * t / L + (bz - az) / L * l * (p.w / 2 + 0.6), z = az + (bz - az) * t / L - (bx - ax) / L * l * (p.w / 2 + 0.6)
          if (this.piste.vicina(x, z).margine > 0.3) continue // agli incroci niente pali in mezzo
          this.paline.push([x, z, TINTA[p.c], l])
        }
        resto = t - L
      }
    }
    const ist = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = true; this.scena.add(o); return o }
    this.pali = ist(new THREE.CylinderGeometry(0.035, 0.035, 1.9, 8).translate(0, 0.95, 0), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 260)
    this.punte = ist(new THREE.CylinderGeometry(0.042, 0.042, 0.42, 8).translate(0, 2.1, 0), new THREE.MeshStandardMaterial({ color: 0xf2601d, roughness: 0.5 }), 260)
    for (let k = 0; k < 260; k++) this.pali.setColorAt(k, new THREE.Color(1, 1, 1))
    this.cartelli = []
    const fatti = []
    for (const p of this.M.piste) {
      if (!p.n || p.w < 26) continue
      const [x, z] = p.p[0]; if (fatti.some(([n, a, b]) => n === p.n && Math.hypot(a - x, b - z) < 250)) continue
      fatti.push([p.n, x, z])
      const t = this.scritta(p.r ? `${p.r}  ${p.n}` : p.n, TINTA[p.c]); t.position.set(x, this.altezza(x, z) + 6, z); t.scale.set(9, 1.7, 1); this.scena.add(t); this.cartelli.push(t)
    }
  }
  aggiornaSegnali(x, z) {
    const M = new THREE.Matrix4(), c = new THREE.Color(); let n = 0
    for (const [px, pz, col] of this.paline) {
      if (n >= 260 || Math.abs(px - x) > 190 || Math.abs(pz - z) > 190 || Math.hypot(px - x, pz - z) > 190) continue
      M.makeTranslation(px, this.altezza(px, pz), pz); this.pali.setMatrixAt(n, M); this.punte.setMatrixAt(n, M); this.pali.setColorAt(n, c.set(col)); n++
    }
    this.pali.count = this.punte.count = n; this.pali.instanceMatrix.needsUpdate = this.punte.instanceMatrix.needsUpdate = true; this.pali.instanceColor.needsUpdate = true
    for (const t of this.cartelli) { const d = Math.hypot(t.position.x - x, t.position.z - z); t.visible = d < 300 && d > 9 }
  }

  /** Costruisce tutto quello che si vede da (x, z) prima di mostrare la scena. */
  prepara(x, z) { this.aggiornaNeve(x, z, true); this.aggiornaBosco(x, z, true); this.aggiornaRifugi(x, z, true); this.aggiornaSegnali(x, z); this.ultimo.set(x, 0, z) }

  aggiorna(camera, sciatore, t) {
    const { x, y, z } = sciatore
    this.volta.position.copy(camera.position); this.volta.material.uniforms.uTempo.value = t
    this.aggiornaNeve(x, z)
    const passo = Math.hypot(x - this.ultimo.x, z - this.ultimo.z)
    if (passo > 14) { this.ultimo.set(x, 0, z); this.aggiornaBosco(x, z); this.aggiornaSegnali(x, z) }
    else if (this.boscoDaRifare) this.aggiornaBosco(x, z)
    else this.boscoInCoda()
    this.aggiornaRifugi(x, z); this.muoviImpianti(x, z, t, y)
    const k = 96 / 2048 * 4; this.sole.target.position.set(Math.round(x / k) * k, Math.round(y / k) * k, Math.round(z / k) * k); this.sole.position.copy(this.sole.target.position).addScaledVector(SOLE, 130)
  }
}
