// La vernice addosso alla gente: resta dove ha battuto (giacca, casco, maschera, viso), alta e lucida, cola piano e si sporca di più se si insiste.
// Ogni persona ha una riga in una trama piccola tutta sua; nella riga delle ossa c'è solo un segno (casella 224): chi cambia riga
// si riporta dietro le sue macchie con `tieni`, chi prende una riga usata la trova pulita. Chi è pulito non paga niente. Bambini, scuola sci e maestri non arrivano mai qui.
import * as THREE from 'three'
import { GANCI, PESO, RIGA, datiOssa } from './persone-corpo.js'
import { NOMI, PELLE_GLSL, TINTE } from './vernice.js'

export const QUANTE = 6, SEGNO = 224 * 4 // macchie per persona
const LARGA = QUANTE * 2, RIGHE = PESO.posti, dati = new Float32Array(LARGA * RIGHE * 4), trama = { value: Object.assign(new THREE.DataTexture(dati, LARGA, RIGHE, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true }) }, ora = { value: 0 }
const fra = (a, b) => a + (b - a) * Math.random(), O = new THREE.Vector3(), D = new THREE.Vector3()

const GLSL = `uniform sampler2D vernT; uniform float vernOra; uniform vec3 vernTinte[${NOMI.length}];
float vaH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vaN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(vaH(i),vaH(i+vec3(1,0,0)),f.x),mix(vaH(i+vec3(0,1,0)),vaH(i+vec3(1,1,0)),f.x),f.y),mix(mix(vaH(i+vec3(0,0,1)),vaH(i+vec3(1,0,1)),f.x),mix(vaH(i+vec3(0,1,1)),vaH(i+vec3(1,1,1)),f.x),f.y),f.z); }
${PELLE_GLSL}
float vernAltezza; vec4 vernColora; float vernVecchia;
// macchia per macchia, la più nuova sopra: dita attorno al colpo, gocce staccate, colature grosse
void vernAddosso(vec3 P,int riga){ vernAltezza=0.; vernColora=vec4(0.); vernVecchia=0.;
  for(int i=0;i<${QUANTE};i++){ vec4 a=texelFetch(vernT,ivec2(i*2,riga),0); if(a.w<=0.) continue; vec4 b=texelFetch(vernT,ivec2(i*2+1,riga),0); float R=a.w, eta=max(0.,vernOra-b.y), cola=b.z*(1.-exp(-max(0.,eta-.3)/7.)), s=b.w; vec3 q=P-a.xyz; float d=length(q); if(d>R*2.5+cola) continue;
    float cresce=1.-exp(-eta/.05); vec3 v=q/max(d,.0004); float dita=vaN(v*3.1+s), fine=vaN(v*7.3+s*2.), l=R*(.52+1.15*pow(dita,2.6)+.30*(fine-.5))*cresce; float f=1.-d/max(.001,l), k=smoothstep(-.02,.05,f+(vaN(P*160.)-.5)*.06), h=smoothstep(0.,.55,f)*(.8+.4*vaN(P*70.+s));
    vec3 u=P*48.+s, c=floor(u); float g=vaH(c+3.7), rg=.14+.34*vaH(c+9.1), sp=step(g,.42*(1.-d/(R*2.4)))*(1.-length(fract(u)-.5-.3*(vec3(vaH(c+1.),vaH(c+2.),vaH(c+5.))-.5))/rg); k=max(k,smoothstep(0.,.14,sp)*cresce); h=max(h,sp*.6);
    float giu=-q.y, lato=length(q.xz); if(cola>.004&&giu>0.&&lato<R*.85){ float o=(vaN(vec3(P.y*13.,s,1.))-.5)*.010, r=vaN(vec3((q.x+o)*38.,(q.z+o)*38.,s)), lungo=cola*smoothstep(.45,.9,r)+R*.45, t=giu/lungo, rivo=(r-.52-.05*t)*7.*(1.-smoothstep(R*.6,R*.85,lato)); rivo=max(rivo*step(t,1.),0.); k=max(k,smoothstep(0.,.35,rivo)); h=max(h,min(1.,rivo)*(.55+.4*smoothstep(.6,1.,t))); }
    if(k>.01){ vernColora=vec4(mix(vernColora.rgb,vernTinte[int(b.x+.5)],k),max(vernColora.a,k)); vernAltezza=mix(vernAltezza,max(vernAltezza*.6,h),k); vernVecchia=mix(vernVecchia,eta,k); } } }
`
export function vernicia(s) {
  s.uniforms.vernT = trama; s.uniforms.vernOra = ora; s.uniforms.vernTinte = { value: NOMI.map((n) => new THREE.Vector3(...TINTE[n])) }
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nflat varying float vVern;').replace('vRest = position;', 'vRest = position; vVern = texelFetch(ossaT, ivec2(224, int(chi.y + .5)), 0).x;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vVern;\n#ifdef CON_FERITE\n' + GLSL + '\n#endif\n')
    .replace('col *= mix(1., gOcc, .35); diffuseColor.rgb = col;', `col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
#ifdef CON_FERITE
  if (vVern > .5) { vernAddosso(vRest, int(vChi.y + .5)); float k = vernColora.a; if (k > .003) { diffuseColor.rgb = mix(diffuseColor.rgb, vernColore(vernColora.rgb, vernAltezza, vernVecchia), k); gRuvido = mix(gRuvido, vernRuvida(vernVecchia, vernAltezza), k); gMetallo *= 1. - k; gStoffa *= 1. - k; gVello *= 1. - k; gOcc = mix(gOcc, 1., k * .8); gNorm.xy = mix(gNorm.xy, vec2(.5), k * .75); gAlt = mix(gAlt * .35, vernAltezza * .0042, k); } }
#endif
`)
}
GANCI.push(vernicia)

export class Addosso {
  /** gente(x, z, r): chi c'è attorno, ognuno { x, y, z, r, alto, carne (ferite-ossa.js), protetto, rif } · colpito(chi, dove, q): la reazione. */
  constructor({ gente, colpito = () => {} }) { Object.assign(this, { gente, colpito, t: 0, stato: new WeakMap(), righe: new Map() }) }
  passo(dt) { this.t += dt; ora.value = this.t; if (this.sporca) { trama.value.needsUpdate = true; this.sporca = false } }
  /** Per Vernice.addosso: vero se la palla si ferma su qualcuno. */
  prova(q) {
    for (const p of this.gente(q.x, q.z, 1.2)) { if (p.protetto || q.da === p.rif && q.t < 0.25) continue; if (q.y < p.y - 0.05 || q.y > p.y + p.alto + 0.06) continue; const mx = q.x - q.px, mz = q.z - q.pz, L = mx * mx + mz * mz || 1e-9, u = Math.max(0, Math.min(1, ((p.x - q.px) * mx + (p.z - q.pz) * mz) / L)); if (Math.hypot(q.px + mx * u - p.x, q.pz + mz * u - p.z) > p.r + q.r) continue
      const e = this.segna(p, q); if (e === null) continue; if (q.r > 0.013) this.colpito(p, e, q); return true } return false
  }
  segna(p, q) {
    if (p.protetto) return null; if (!p.carne?.maglia()) return 'busto' // è lontano, ha solo la figura leggera: la palla si ferma ma non si vede la macchia
    const riga = p.carne.riga; let S = this.stato.get(p.rif); if (!S) this.stato.set(p.rif, (S = { k: 0, posti: [], quando: -9, riga: -1 })); this.tieni(p.rif, p.carne)
    let T = null; if (this.t - S.quando > 0.10 || !S.posti.length) { S.quando = this.t; D.set(q.vx, q.vy, q.vz).normalize(); O.set(q.x, q.y, q.z).addScaledVector(D, -0.7); T = p.carne.tocca(O, D); if (!T) return null } else { const u = S.posti[(S.k - 1 + QUANTE) % QUANTE]; this.cresci(riga, u, q.r * 0.25); return u.parte } // lo stesso fiotto: si allarga la macchia di prima
    const R = Math.min(0.17, q.r * 1.9 * (q.sola ? 1.25 : 1)), vicina = S.posti.find((u) => u.c === q.c && u.p.distanceTo(T.entra.p) < u.R * 0.55); if (vicina) { this.cresci(riga, vicina, R * 0.22); return vicina.parte }
    const u = { i: S.k, p: T.entra.p, R, c: q.c, nata: this.t, cola: fra(0.05, 0.12) + R * 1.1, seme: fra(0, 40), parte: T.parte }; S.posti[S.k] = u; S.k = (S.k + 1) % QUANTE; this.scrivi(riga, u); return T.parte
  }
  cresci(riga, u, d) { u.R = Math.min(0.20, u.R + d); u.cola = Math.min(0.42, u.cola + d * 1.6); this.scrivi(riga, u) }
  scrivi(riga, u) { const o = (riga * LARGA + u.i * 2) * 4; dati.set([u.p.x, u.p.y, u.p.z, u.R, u.c, u.nata, u.cola, u.seme], o); this.sporca = true }
  /** La persona `rif` ha adesso il corpo `carne`: se era sporca le macchie vanno nella sua riga. Da chiamare quando cambia corpo; se non è cambiato niente non costa. */
  tieni(rif, carne) {
    const S = this.stato.get(rif), riga = carne.riga; if (!S || this.righe.get(riga) === S && S.riga === riga && datiOssa[riga * RIGA + SEGNO] > 0.5) return
    if (S.riga >= 0 && S.riga !== riga && this.righe.get(S.riga) === S) this.svuota(S.riga); this.righe.set(riga, S); S.riga = riga; dati.fill(0, riga * LARGA * 4, (riga + 1) * LARGA * 4); datiOssa[riga * RIGA + SEGNO] = 1; for (const u of S.posti) this.scrivi(riga, u); this.sporca = true
  }
  svuota(riga) { this.righe.delete(riga); dati.fill(0, riga * LARGA * 4, (riga + 1) * LARGA * 4); datiOssa[riga * RIGA + SEGNO] = 0; this.sporca = true }
  /** Si passa la mano sulla maschera: lì la vernice si assottiglia ma non va via tutta. */
  strofina(rif, parte = 'testa', resta = 0.55) { const S = this.stato.get(rif); if (S) for (const u of S.posti) if (u.parte === parte) { u.R *= resta; u.cola *= 0.4; if (S.riga >= 0) this.scrivi(S.riga, u) } }
  lava(rif) { const S = this.stato.get(rif); if (S?.riga >= 0 && this.righe.get(S.riga) === S) this.svuota(S.riga); this.stato.delete(rif) }
  quanta(rif) { return this.stato.get(rif)?.posti.reduce((s, u) => s + u.R, 0) ?? 0 }
}
