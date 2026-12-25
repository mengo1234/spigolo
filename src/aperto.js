// Racines mondo aperto: il rilievo vero, le piste, gli impianti e i rifugi alle loro coordinate (x = est, z = sud).
import * as THREE from 'three'
import { Bosco } from './alberi.js'
import { Impianti, stazione, scarpata, annesso, ANNESSI, cupolaMondo } from './impianti.js'
import { seggiola, cabina, targaCabina, genteSeduta, genteCabina, sciSeduti } from './veicoli.js'
import { fune } from './funi.js'
import { cartelliPiloni, cannoni } from './arredo.js'
import { folla, materialeGente } from './folla.js'
import { inverno } from './ombre.js'
import { creaRifugio } from './rifugio.js'
import { INGOMBRO } from './rifugi-veri.js'
import { Paese, posaRifugi, livella } from './paese.js'
import { grana, GLSL_GRANA } from './grana.js'
import { qualita } from './qualita.js'
import { OmbreLontane, stendi } from './sole.js'
import { Paesaggio, scaricaPaesaggio, GLSL_ROCCIA } from './paesaggio.js'

/** Lascia che il browser disegni e ascolti prima di continuare. */
export const respiro = () => new Promise((si) => { const c = new MessageChannel(); c.port1.onmessage = () => setTimeout(si, 0); c.port2.postMessage(0) })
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
  const [M, b, alberi, paesaggio] = await Promise.all([fetch(base + 'mappa.json').then((r) => r.json()), scarica('rilievo.dat'), scarica('bosco.dat'), scaricaPaesaggio(base)])
  const d = new Uint16Array(b)
  const leggi = (da, w, h) => { const q = new Float32Array(w * h); for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { s = (s + d[da + j * w + i]) & 0xffff; q[j * w + i] = s / 10 + 500 - M.h0 } } return q }
  return { M, vicino: leggi(0, M.w, M.h), bosco: new Uint8Array(alberi), paesaggio } // le montagne lontane stanno in paesaggio.dat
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
    this.r = renderer; this.M = dati.M; this.q = dati.vicino; this.selva = dati.bosco
    const M = this.M; this.min = [M.x0, M.z0]; this.max = [M.x0 + (M.w - 1) * M.passo, M.z0 + (M.h - 1) * M.passo]
    this.scena = new THREE.Scene(); this.scena.fog = new THREE.FogExp2(new THREE.Color(0.36, 0.53, 0.83), 0.000085)
    this.piste = new Piste(M.piste); this._p = {}
    this.sole0 = SOLE; this.ultimo = new THREE.Vector3(1e9, 0, 0); this.pronto = this.costruisci(dati)
  }

  /** Un pezzo per volta, lasciando respirare la pagina: mentre la montagna si prepara la fotocamera e i tasti rispondono. */
  async costruisci(dati) {
    const M = this.M, passi = [
      () => { this.paesaggio = new Paesaggio(this, dati.paesaggio) }, // rocce, montagne lontane, lago e torrenti
      () => {
        this.funi = new Impianti(new THREE.Group(), () => 0) // ne uso materiali e forme
        this.impianti = M.impianti.map((d) => { const ux = d.monte[0] - d.valle[0], uz = d.monte[1] - d.valle[1], L = Math.hypot(ux, uz); return { ...d, L, ux: ux / L, uz: uz / L } })
      },
      () => this.piazzaAnnessi(), () => posaRifugi(M.rifugi), () => this.spiana(),
      () => this.paesaggio.scava(), () => this.paesaggio.carta(),
      () => this.luci(), () => this.cielo(), () => this.terreno(), () => this.piantaBosco(), () => this.risalite(), () => this.rifugi(), () => this.segnaletica(),
      () => { this.paese = new Paese(this) }, () => this.paesaggio.costruisci(),
    ]
    for (const f of passi) { const t = import.meta.env.DEV && performance.now(); const g = f(); if (g?.next) while (!g.next().done) await respiro(); if (t) (this.tempi ??= []).push([String(f).slice(6, 46), Math.round(performance.now() - t)]); await respiro() }
    await this.boschi.pronto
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
  cunette(x, z, margine) { const fuori = 1 - smooth(-3, 1, margine), orlo = margine > -5 && margine < 3 ? Math.exp(-(((margine + 1.2) / 1.1) ** 2)) : 0; return fuori * 0.66 * (rumore(x / 11, z / 11) - 0.5) + 0.09 * (rumore(x / 14, z / 14) - 0.5) + orlo * (0.16 + 0.22 * rumore(x / 6, z / 6)) + (this.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) ? 0 : this.paesaggio.scabro(x, z, margine)) }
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
      const h = this.grezza(x, z); this.paesaggio.piana(x, z, r, sfuma)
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
    if (margine > -4 || this.paese?.occupato(x, z) || (Math.abs(x - this.paesaggio.centro[0]) < 110 && this.paesaggio.riva(x, z) < 8)) return 0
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
    this.ombre = new OmbreLontane(this.scena, this.sole, SOLE, { boschi: () => this.boschi.lontani.values() }) // dopo il sole: per lo shader la prima luce è lui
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
      s.uniforms.uSole = { value: SOLE }; s.uniforms.uGrana = grana(this.r); s.uniforms.uDettaglio = this.dettaglio ??= { value: qualita.ora.dettaglio }
      for (const n of ['uRoccia', 'uRumore', 'uMappa', 'uMappaDa', 'uMappaDim', 'uLago']) s.uniforms[n] = this.paesaggio.U[n]
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dati; varying vec3 vM,vD,vN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=position; vD=dati; vN=normal;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vM,vD,vN; uniform vec3 uSole;
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        uniform float uDettaglio; ${GLSL_GRANA}
        uniform sampler2D uMappa; uniform vec2 uMappaDa, uMappaDim, uLago;
        ${GLSL_ROCCIA}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec4 carta=texture2D(uMappa,(vM.xz-uMappaDa)/uMappaDim);        // roccia, dentro la pista, dal mezzo, pietrisco
          float marg=carta.g*10.-6., dstm=carta.b*48.-24.;
          float lat=vD.x, bt=smoothstep(-.4,.7,marg), dst=length(vViewPosition);
          float fr=1.-smoothstep(-2.8,-.6,marg), ciglio=exp(-pow((marg+.9)/.8,2.)), qui=1.-smoothstep(25.,110.,dst);   // neve fresca, e la neve spinta sul ciglio
          vec3 nm=normalize(vN); float ripido=1.-nm.y;
          vec4 ru=texture2D(uRumore,vM.xz/53.);
          float aspro=max(max(0.,carta.r*1.067-.067)*(.9+smoothstep(.1,.24,ripido)*.9), smoothstep(.215,.32,ripido+(ru.r-.5)*.15)*smoothstep(0.,.063,carta.r));
          aspro+=(ru.g-.5)*.8*smoothstep(0.,.2,aspro)+(texture2D(uRumore,vM.xz/13.).b-.5)*.45*smoothstep(0.,.2,aspro);      // contorni frastagliati
          float roccia=smoothstep(.3,.52,aspro)*(1.-bt)*smoothstep(85.,125.,length(vM.xz-uLago));   // sugli argini del lago niente rocce
          vec3 rilievoSasso=vec3(0.), colSasso=vec3(0.);
          if(roccia>.004){
            vec3 d1,d2; vec2 a=sasso(vM,nm,1./15.,d1), b=sasso(vM,nm,1./61.,d2);
            float nv=cengiaNeve(a.y*.5+b.y*.5-(aspro-.7)*.12, nm.y);
            colSasso=pietra(a.x*.65+b.x*.35, marmo(vM.xz), ru.b);
            roccia*=1.-nv; rilievoSasso=(d1+d2*.6)*roccia;
          }
          diffuseColor.rgb*=.95+.085*gb(vM.xz*vec2(.11,.08));
          diffuseColor.rgb*=1.-bt*.05*smoothstep(.45,.75,gb(vM.xz*.17+9.));               // neve piu' battuta e neve smossa
          diffuseColor.rgb*=mix(vec3(.955,.968,.99),vec3(1.025,1.015,1.),fr);             // la fresca e' piu' bianca del battuto
          if(fr*qui>.002){
            float cuscini=gb(vM.xz*vec2(.55,.38)+3.);
            diffuseColor.rgb*=1.-fr*qui*.11*smoothstep(.52,.2,cuscini)*vec3(1.,.72,.35);      // le conche fra un accumulo e l'altro, azzurrine
            diffuseColor.rgb*=1.+fr*(1.-smoothstep(8.,30.,dst))*.16*(gb(vM.xz*5.2)-.5);         // la grana a fiocchi
          }
          // la pista battuta si deve capire da lontano: passate del gatto, bordo morbido, e il fuori pista più freddo e mosso
          float via=smoothstep(-.35,.5,marg), lontano=smoothstep(12.,80.,dst), fc=dstm/4.6;
          float passata=clamp(sin(fc*3.14159)*4.,-1.,1.)*(1.-smoothstep(.2,.6,fwidth(fc)));
          diffuseColor.rgb*=1.+via*.035*passata*(.35+.65*lontano);
          diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,1.018,.995),via*lontano);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.845,.885,.955),(1.-via)*lontano*(1.-.5*vD.z));
          diffuseColor.rgb*=1.-(1.-via)*lontano*.065*smoothstep(.42,.75,texture2D(uRumore,vM.xz/190.).b)*vec3(1.,.75,.45);
          diffuseColor.rgb*=1.-(1.-smoothstep(0.,max(.9,fwidth(marg)*1.7),abs(marg+.45)))*.14*lontano*vec3(1.,.8,.45);
          // il pietrisco sotto le rocce: punte scure che bucano la neve
          if(carta.a>.02 && dst<220.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.066,.056),smoothstep(.70,.80,texture2D(uRumore,vM.xz/23.).a)*smoothstep(.02,.3,carta.a)*smoothstep(.42,.62,ru.a)*(1.-bt)*.85*(1.-smoothstep(130.,220.,dst)));
          diffuseColor.rgb=mix(diffuseColor.rgb,colSasso,roccia);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.5,.56),vD.z*smoothstep(90.,420.,dst));  // da lontano il suolo del bosco e' scuro
          diffuseColor.rgb*=1.-.14*vD.z;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,roccia);')
        .replace('#include <normal_fragment_maps>', `
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smoothstep(.12,.34,fw))*(1.-smoothstep(7.,19.,dst));
            float riga=cos(lat/per*6.28318)*.15*k*(.65+.5*nn1(vM.xz*vec2(1.1,.9)));
            vec2 gr=gd(vM.xz*1.5)*mix(mix(.24,.13,fr),.06,bt)*(1.-smoothstep(14.,60.,dst));
            gr+=gd(vM.xz*.27)*mix(mix(.15,.085,fr),.06,bt)*(1.-.85*smoothstep(50.,220.,dst));   // da lontano le gobbette farebbero un mimetico
            if(uDettaglio>.5){
              gr+=gd(vM.xz*vec2(.55,.38)+3.)*.2*fr*qui;                                          // accumuli morbidi
              gr+=gd(vM.xz*3.4)*(.2*fr+.3*ciglio)*(1.-smoothstep(6.,26.,dst));                   // zolle
              gr+=gd(vM.xz*.045)*.11*(1.-bt)*smoothstep(60.,200.,dst);
            }
            vec3 lato=normalize(vec3(vN.z,0.,-vN.x)+vec3(1e-4));
            normal=normalize(normal-(viewMatrix*vec4(gr.x,0.,gr.y,0.)).xyz-riga*normalize((viewMatrix*vec4(lato,0.)).xyz)+(viewMatrix*vec4(rilievoSasso,0.)).xyz*1.3); }`)
        .replace('#include <opaque_fragment>', `
          { vec3 V=normalize(vViewPosition), S=(viewMatrix*vec4(uSole,0.)).xyz, H=normalize(V+S);
            float diretta=dot(reflectedLight.directDiffuse,vec3(.33)), accesa=smoothstep(.12,.5,diretta)*(1.-roccia);
            // i cristalli: ognuno con la sua faccetta; di più nella fresca. Nei livelli alti la faccetta cresce con la distanza, così luccica anche lontano
            float passo=log2(max(1.,max(length(dFdx(vM.xz)),length(dFdy(vM.xz)))*110.)), l0=floor(passo), br=0., quanti=.8-.18*(1.-smoothstep(-2.8,-.6,vD.y));
            for(int k=0;k<2;k++){
              float l=l0+float(k), peso=k==0?1.-fract(passo):fract(passo); if(uDettaglio<1.5){ l=0.; peso=.5*(1.-smoothstep(5.,18.,dst)); }
              vec2 cel=floor(vM.xz*140./exp2(l))+l*17.; float r1=hh(cel), r2=hh(cel+91.7);
              vec3 gm=normalize(vec3(r1-.5,.62,r2-.5));
              br+=pow(max(dot((viewMatrix*vec4(gm,0.)).xyz,H),0.),uDettaglio>1.5?120.:260.)*step(quanti+.012*min(l,6.),hh(cel+13.1))*peso; }
            if(uDettaglio>1.5) br*=1.-smoothstep(35.,120.,dst);
            outgoingLight+=vec3(1.,.95,.86)*br*(uDettaglio>1.5?22.:9.)*accesa;
            outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(.0,.45,diretta))*(1.-roccia);
            if(uDettaglio>1.5){ // la luce che entra nella neve: ombre che sfumano nell'azzurro, creste accese controsole
              float nl=dot(normal,S), contro=pow(max(-dot(V,S),0.),4.);
              outgoingLight+=vec3(.010,.050,.105)*exp(-nl*nl*22.)*(1.-roccia)*(1.-.6*smoothstep(150.,900.,dst));
              outgoingLight+=vec3(.30,.27,.22)*contro*accesa*(.35+.65*fr);
              outgoingLight*=1.+.05*accesa*smoothstep(.45,.85,nl);
            } }
          #include <opaque_fragment>`)
    }
    return m
  }

  terreno() {
    this.matNeve = this.materialeNeve(); this.tasselli = new Map(); this.gruppoNeve = new THREE.Group(); this.scena.add(this.gruppoNeve)
    this.nx = Math.ceil((this.max[0] - this.min[0]) / TASS); this.nz = Math.ceil((this.max[1] - this.min[1]) / TASS)
    this.coda = []
  }

  /** k: quanti tasselli di lato copre (i lontani stanno a blocchi di 4×4 in un disegno solo). */
  tassello(i, j, n, k4 = 1) {
    const passo = TASS * k4 / n, x0 = this.min[0] + i * TASS, z0 = this.min[1] + j * TASS, W = n + 1, E = n + 3
    const alt = new Float32Array(E * E), mar = new Float32Array(E * E), lat = new Float32Array(E * E), p = {}
    for (let b = 0; b < E; b++) for (let a = 0; a < E; a++) {
      const x = Math.min(this.max[0], x0 + (a - 1) * passo), z = Math.min(this.max[1], z0 + (b - 1) * passo), k = b * E + a
      this.piste.vicina(x, z, p); mar[k] = p.margine; lat[k] = p.lat; alt[k] = this.grezza(x, z) + this.cunette(x, z, p.margine)
    }
    const nV = W * W + 4 * W, pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), dati = new Float32Array(nV * 3), idx = []
    const rado = n / k4 < 32 // il bosco al suolo serve solo a distanza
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
    const o = new THREE.Mesh(g, this.matNeve); o.receiveShadow = true; o.userData.n = n; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; return o
  }

  /** Sceglie la finezza di ogni tassello; ne rifà pochi per volta, così non si vedono scatti. */
  aggiornaNeve(x, z, tutto) {
    const Q = qualita.ora.neve, B = 4
    if (tutto || !this.coda.length) {
      this.coda.length = 0
      for (let J = 0; J < this.nz; J += B) for (let I = 0; I < this.nx; I += B) {
        const D = Math.hypot(this.min[0] + (I + B / 2) * TASS - x, this.min[1] + (J + B / 2) * TASS - z), K = 'b' + (J * 100 + I), blocco = this.tasselli.has(K)
        if (D > (blocco ? 1420 : 1500) * Q) { if (!blocco) this.coda.push([D, I, J, 0]); continue }
        if (blocco) { this.coda.push([D, I, J, -1]); continue } // si riapre: i suoi tasselli tutti insieme
        for (let j = J; j < Math.min(this.nz, J + B); j++) for (let i = I; i < Math.min(this.nx, I + B); i++) {
          const d = Math.hypot(this.min[0] + (i + 0.5) * TASS - x, this.min[1] + (j + 0.5) * TASS - z) / Q, o = this.tasselli.get(j * 100 + i)
          let n = d < 185 ? 64 : d < 420 ? 32 : d < 900 ? 16 : 8
          if (o && n < o.userData.n && d < (o.userData.n === 64 ? 215 : o.userData.n === 32 ? 470 : 980)) n = o.userData.n // un margine, per non fare avanti e indietro
          if (!o || o.userData.n !== n) this.coda.push([d, i, j, n])
        }
      }
      this.coda.sort((a, b) => b[0] - a[0])
    }
    const via = (k) => { const o = this.tasselli.get(k); if (o) { this.gruppoNeve.remove(o); o.geometry.dispose(); this.tasselli.delete(k) } }
    const metti = (k, o) => { via(k); this.gruppoNeve.add(o); this.tasselli.set(k, o) }
    let spesa = 0
    while (this.coda.length && (tutto || spesa < 4200)) {
      const [, i, j, n] = this.coda.pop()
      if (n > 0) { metti(j * 100 + i, this.tassello(i, j, n)); spesa += n * n + 200; continue }
      const suoi = []; for (let b = j; b < Math.min(this.nz, j + B); b++) for (let a = i; a < Math.min(this.nx, i + B); a++) suoi.push([a, b])
      if (n < 0) { for (const [a, b] of suoi) metti(b * 100 + a, this.tassello(a, b, 8)); via('b' + (j * 100 + i)) } else { metti('b' + (j * 100 + i), this.tassello(i, j, 8 * B, B)); for (const [a, b] of suoi) via(b * 100 + a) }
      spesa += 2400
    }
  }

  // ───────── Bosco (src/alberi.js)
  piantaBosco() { this.boschi = new Bosco(this); this.foreste = this.boschi.foreste }

  /** C'è un tronco, un muro o un pilone entro un metro e mezzo? Restituisce il punto da cui allontanarsi. */
  urto(x, z) {
    const i = Math.floor((x - this.min[0]) / TASS), j = Math.floor((z - this.min[1]) / TASS), f = this.foreste.get(j * 100 + i)
    if (f) for (let k = 0; k < f.length; k += 5) if (Math.abs(f[k] - x) < 1.2 && Math.abs(f[k + 2] - z) < 1.2) return [f[k], f[k + 2]]
    for (const imp of this.impianti) for (const p of imp.piloni) if (Math.abs(p.x - x) < 1.1 && Math.abs(p.z - z) < 1.1) return [p.x, p.z]
    for (const c of this.cannoni) for (const p of c.lista) if (Math.abs(p.x - x) < 0.9 && Math.abs(p.z - z) < 0.9) return [p.x, p.z]
    for (const r of this.M.rifugi) if (Math.hypot(r.p[0] - x, r.p[1] - z) < (INGOMBRO[r.n] ?? 7.5)) return r.p
    for (const i of this.impianti) for (const a of i.annessi) if (Math.hypot(a.x - x, a.z - z) < Math.min(a.D.w, a.D.d) / 2 + 1) return [a.x, a.z]
    return this.paese?.urto(x, z) ?? this.paesaggio.urto(x, z)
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
  *risalite() { // una risalita per volta (vedi costruisci)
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
        g.position.set(x, this.altezza(x, z) - 0.2, z); g.rotation.y = Math.atan2(imp.ux * v, imp.uz * v); this.scena.add(g); (this.stazioni ??= []).push(g)
      }
      imp.quote = [imp.valle, imp.monte].map((p) => Math.round(this.altezza(p[0], p[1]) + this.M.h0))
      for (const [p, verso, capo] of [[imp.valle, -1, 'valle'], [imp.monte, 1, 'monte']]) {
        const S = stazione(imp, capo); S.position.set(p[0], this.altezza(p[0], p[1]) - 0.15, p[1]); S.rotation.y = Math.atan2(imp.ux * verso, imp.uz * verso); this.scena.add(S); (this.stazioni ??= []).push(S)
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
      yield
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
    const D = qualita.ora.impianti, M = new THREE.Matrix4(), C = new THREE.Matrix4(), A = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1)
    for (const { o, lista } of this.cannoni) { let n = 0; for (const c of lista) if (Math.hypot(c.x - x, c.z - z) < 420 * D) o.setMatrixAt(n++, c.m); o.count = n; o.instanceMatrix.needsUpdate = true }
    for (const imp of this.impianti) {
      let a = 0, f = 0
      for (const p of imp.piloni) { const d = Math.hypot(p.x - x, p.z - z); if (d < 140 * D) { for (const o of imp.vicini) o.setMatrixAt(a, p.m); imp.teste.setMatrixAt(a, p.testa); a++ } else if (d < 1100 * D) imp.lontani.setMatrixAt(f++, p.m) }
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
          if (Math.hypot(V.x - x, V.z - z) < (imp.tipo === 'cabinovia' ? 90 : 62) * Math.min(1.25, D) && n < 24) {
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
      if (c.o) c.o.visible = d < 1500 * qualita.ora.impianti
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
  prepara(x, z) { this.aggiornaNeve(x, z, true); this.boschi.prepara(x, z); this.aggiornaRifugi(x, z, true); this.aggiornaSegnali(x, z); this.paesaggio.aggiorna(x, z, null, true); this.lontaniVia(x, z); this.ultimo.set(x, 0, z) }

  /** Stazioni e capannoni a due chilometri sono pochi punti sullo schermo e decine di migliaia di triangoli: non si disegnano. */
  lontaniVia(x, z) { const R = 1500 * qualita.ora.impianti; for (const o of this.stazioni ?? []) o.visible = Math.hypot(o.position.x - x, o.position.z - z) < R }

  aggiorna(camera, sciatore, t) {
    const { x, y, z } = sciatore
    this.volta.position.copy(camera.position); this.volta.material.uniforms.uTempo.value = t
    this.aggiornaNeve(x, z)
    const passo = Math.hypot(x - this.ultimo.x, z - this.ultimo.z)
    if (passo > 14) { this.ultimo.set(x, 0, z); this.aggiornaSegnali(x, z); this.lontaniVia(x, z) }
    this.boschi.aggiorna(camera)
    this.aggiornaRifugi(x, z); this.muoviImpianti(x, z, t, y); this.paesaggio.aggiorna(x, z, t)
    stendi(this.sole, SOLE, 130, x, y, z); this.ombre.passo(x, y, z, camera)
  }
}
