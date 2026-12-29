// La nevicata, dai fiocchi alla sciata. Uno stato solo, che tutti leggono e che cresce piano mentre nevica:
//   cade     0..1  quanta ne viene giù adesso (lo decide il tempo che fa, src/cielo.js: TEMPI, `neve`)
//   posata   0..1  quanta sta su tetti, staccionate, macchine, sassi, rami (la disegna src/luce.js su ogni materiale, più fitta sulle facce in su)
//   addosso  0..1  quanta sta su spalle, cappelli e veicoli di chi è fuori; chi corre se la scrolla (src/sciatore.js)
//   pista    0..1  la fresca sul battuto: copre le righe del gatto e il ghiaccio, 1 = PIENA centimetri
//   fuori    0..1  la fresca in più fuori pista, sui prati e sui monti
// `sotto(x, z, margine)` dice a src/neve.js quanti metri di neve nuova ci sono in un punto: ci si affonda, frena, fa polvere e solchi.
// Quando smette, in pista ripassano i gatti e la gente; sul resto il sole ci mette di più.
import * as THREE from 'three'
import { LUCE, GLSL_ARIA } from './luce.js'
import { VENTO } from './vento.js'
import { Scrollata } from './scrollata.js'
import { OrmeLegno } from './orme-legno.js'
import { Terrazze } from './terrazze-piedi.js'
import { Bufera } from './bufera.js'

export const PIENA = 0.17, FONDA = 0.26 // metri di fresca in pista e in più fuori, dopo una bella nevicata
const PASSO = 0.8 // metri: il quadretto di neve che si ricorda chi ci è passato
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// secondi per riempirsi con la neve che cade forte · secondi per dimezzarsi quando è finita
const TEMPI = { posata: [150, 420], addosso: [70, 60], pista: [260, 240], fuori: [320, 1500] }

export class Nevicata {
  constructor(ap) { this.ap = ap; this.cade = 0; this.posata = 0; this.addosso = 0; this.pista = 0; this.fuori = 0; this.umida = 0; this.soffiata = 0; this.scesa = 0; this.orme = new Map(); this.scrollata = new Scrollata(this); this.legno = new OrmeLegno(this); ap.terrazze = new Terrazze(ap); this.bufera = new Bufera(this); this.manda() }

  /** T: i numeri del tempo che fa adesso (cielo.T); sole 0..1: quanto scalda. */
  passo(dt, T, sole = 0) {
    this.cade = T.neve; const forte = liscio(0.15, 1, T.neve) * 1.15, scalda = 0.5 + 1.1 * sole
    for (const n in TEMPI) { const [su, giu] = TEMPI[n]; this[n] = forte > 0.02 ? Math.min(1, this[n] + dt * forte / su) : Math.max(0, this[n] * 0.5 ** (dt * scalda / giu) - dt * 0.0002) }
    // appena caduta è farina; poi il sole la bagna e diventa pesante, finché non ne cade altra
    this.umida = limita(this.umida + dt * (sole * 0.9 / 240 - (forte > 0.02 ? forte / 45 : 0) - (sole < 0.05 ? 1 / 500 : 0)), 0, this.pista + this.fuori > 0.02 ? 1 : 0)
    if (forte > 0.02) this.scesa += dt * forte / TEMPI.pista[0]
    this.soffiata = limita(this.soffiata + dt * (T.vento > 1.5 ? (T.vento - 1.5) / 70 : -1 / 700), 0, this.pista + this.fuori > 0.02 ? 1 : 0) // il vento la sposta: src/fronte.js, `accumulo`
    this.manda(); this.scrollata.passo(dt); this.legno.passo(dt); this.bufera.passo(dt, T)
  }
  /** Un colpo su una cosa: la neve che ha sopra cade (src/scrollata.js). */
  scuoti(x, z, o) { return this.scrollata.scuoti(x, z, o) }
  /** Chi passa pesta la neve in quel metro: sulla propria traccia si scorre meglio che di fianco. */
  pesta(x, z, quanto = 0.55) {
    const k = Math.floor(x / PASSO) * 65536 + Math.floor(z / PASSO), p = Math.min(0.85, this.pestata(x, z) + quanto); this.orme.delete(k); this.orme.set(k, [p, this.scesa])
    if (this.orme.size > 9000) for (const q of this.orme.keys()) { this.orme.delete(q); if (this.orme.size <= 8000) break } // le più vecchie
  }
  /** Quanto è già pestata lì, 0..1; se intanto è nevicato, la traccia si è riempita. */
  pestata(x, z) { const o = this.orme.get(Math.floor(x / PASSO) * 65536 + Math.floor(z / PASSO)); return o ? o[0] * Math.max(0, 1 - (this.scesa - o[1]) / 0.5) : 0 }
  /** Subito, senza aspettare: { posata, addosso, pista, fuori } 0..1 (prove, storie). */
  imposta(o) { for (const n in TEMPI) if (o[n] !== undefined) this[n] = limita(o[n], 0, 1); this.manda(); return this }
  manda() { LUCE.uFresca.value.set(this.posata, this.pista, this.cade, this.fuori); LUCE.uAddosso.value = this.addosso }

  /** Metri di neve nuova in un punto: a chiazze, il vento non la posa mai uguale. */
  sotto(x, z, margine) {
    if (this.pista + this.fuori < 0.004) return 0
    const dentro = liscio(-1.5, 1, margine), chiazze = 1 + 0.22 * Math.sin(x * 0.071 + 1.7 * Math.sin(z * 0.043)) + 0.12 * Math.sin(z * 0.19 + x * 0.11)
    return (PIENA * this.pista * dentro + FONDA * this.fuori * (1 - dentro)) * chiazze * this.portata(x, z)
  }
  /** Quanta ne ha portata o tolta il vento in quel punto: una gobba spoglia da una parte e piena dall'altra. */
  portata(x, z) {
    const M = this.ap, F = M.cielo?.fronte; if (this.soffiata < 0.03 || !F || !M.altezza) return 1
    return F.accumulo((M.altezza(x + 7, z) - M.altezza(x - 7, z)) / 14, (M.altezza(x, z + 7) - M.altezza(x, z - 7)) / 14, this.soffiata)
  }
}

/** I fiocchi: tre scatole una dentro l'altra attorno agli occhi (8, 20 e 52 metri), così vicino sono pochi e grossi e lontano una tenda fitta.
 *  Tutto nella scheda grafica, una chiamata sola. Sotto un tetto non cadono: leggono la stessa carta di src/suolo.js. */
export class Fiocchi {
  constructor(scena, n) {
    const g = this.g = new THREE.InstancedBufferGeometry(); this.n = this.usa = n
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
    const semi = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) semi[i] = Math.random()
    g.setAttribute('seme', new THREE.InstancedBufferAttribute(semi, 4)); g.instanceCount = 0
    this.u = { uTempo: { value: 0 }, uCorsa: { value: new THREE.Vector3() }, uVia: { value: new THREE.Vector3() }, uAria: { value: new THREE.Vector3() }, uPunto: { value: 0.001 }, uSuolo: LUCE.uSuolo, uSuoloDove: LUCE.uSuoloDove, uGiorno: LUCE.uGiorno }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: /* glsl */`
      attribute vec4 seme; uniform float uTempo, uPunto; uniform vec3 uCorsa, uVia, uAria; uniform vec4 uGiorno; uniform sampler2D uSuolo; uniform vec4 uSuoloDove; varying vec2 v; varying vec4 q;
      void main(){
        float quale=fract(seme.w*7.31), L=quale<.26 ? 8. : quale<.68 ? 20. : 52., grosso=fract(seme.w*131.7), f=seme.w*6.283*17., t=uTempo;
        float raggio=mix(.0026,.0070,grosso*grosso)*(L<9. ? 1.1 : L<21. ? 2.1 : 4.2), cade=.75+.75*grosso;   // i grossi scendono più svelti; lontano ogni punto è un ciuffo di fiocchi
        // Il tempo torna a zero dopo 1000 s. Ogni fiocco percorre un numero
        // intero di scatole e chiude le tre oscillazioni nello stesso intervallo.
        cade=floor(.5+cade*1000./L)*L*.001;
        float fase=t*.00628318530718;
        vec3 moto=vec3(0.,-cade,0.)+uAria;
        vec3 p=seme.xyz*L+uVia+vec3(0.,-cade*t,0.)+vec3(sin(175.*fase+f),.25*sin(302.*fase+f*3.),cos(143.*fase+f*2.))*.16*(1.+.8*(1.-grosso));   // ognuno dondola a modo suo
        p=mod(p-cameraPosition+L*.5,L)-L*.5+cameraPosition;
        vec4 mv=viewMatrix*vec4(p,1.); float d=max(.01,-mv.z), vicino=1.-smoothstep(.5,2.2,d);
        raggio*=1.+1.3*vicino; float vero=max(raggio,d*uPunto*.8);                                   // mai meno di un punto e mezzo: più piccolo tremolerebbe, allora è più trasparente
        // Derivata di xy / profondità, riportata in metri sul piano del fiocco.
        // Avanzando, le scie ai lati si aprono rispetto al centro dello sguardo.
        vec3 motoVista=mat3(viewMatrix)*(moto-uCorsa);
        vec2 s=motoVista.xy+mv.xy*(motoVista.z/d); float l=length(s), lungo=vero+min(.36,max(0.,l-1.5)*mix(.0065,.0115,smoothstep(6.,14.,length(uAria)))*min(1.,d*.4)); vec2 asse=l>.01 ? s/l : vec2(0.,1.);
        float a=smoothstep(.25,.8,d)*(1.-smoothstep(L*.40,L*.5,length(p-cameraPosition)))*mix(.92,.42,vicino)*pow(raggio/vero,1.4)*pow(vero/lungo,.55);
        vec2 u=(p.xz-uSuoloDove.xy)/max(1.,abs(uSuoloDove.w)); if(uSuoloDove.w!=0. && max(abs(u.x),abs(u.y))<.49){ vec4 tetto=textureLod(uSuolo,vec2(u.x*.5+.75,u.y+.5),0.); if(tetto.a>.5 && tetto.r+uSuoloDove.z>p.y+.15) a=0.; }
        v=position.xy; q=vec4(a,f,vicino,smoothstep(-.06,.22,normalize(p-cameraPosition).y)*(1.-uGiorno.w)*(.75+.25*fract(seme.w*53.3)));
        gl_Position=a<.01 ? vec4(2.,2.,2.,1.) : projectionMatrix*(mv+vec4(asse*position.x*lungo+vec2(-asse.y,asse.x)*position.y*vero,0.,0.));
      }`,
      fragmentShader: GLSL_ARIA + `varying vec2 v; varying vec4 q;
      float palla(vec2 o,float r){ return max(0.,1.-dot(v-o,v-o)/(r*r)); }
      void main(){ // un ciuffo di cristalli: quattro batuffoli di misura diversa, mai due uguali; contro il cielo chiaro i fiocchi si vedono scuri
        vec2 a=vec2(cos(q.y),sin(q.y)), b=vec2(cos(q.y*2.3+1.9),sin(q.y*2.3+1.9)), c=vec2(cos(q.y*3.7+4.1),sin(q.y*3.7+4.1));
        float s=palla(vec2(0.),.62)+palla(a*.40,.50)*.9+palla(b*.46,.42)*.8+palla(c*.36,.56)*.7, k=smoothstep(mix(.10,.0,q.z),mix(.75,1.7,q.z),s)*q.x; if(k<.012) discard;
        gl_FragColor=vec4(ariaNeve(mix(vec3(.945,.96,.985),vec3(.70,.735,.785),q.w)),k); }`,
    })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scena.add(this.m)
  }
  /** Quanti al massimo, secondo il livello di qualità. */
  quanti(n) { this.usa = Math.min(this.n, n) }
  /** cade 0..1, corsa: velocità della macchina da presa (m/s), forza del vento (cielo.T.vento). */
  aggiorna(dt, camera, t, cade, corsa, vento) {
    const n = Math.round(this.usa * liscio(0.03, 0.95, cade)); this.g.instanceCount = n; this.m.visible = n > 0; if (!n) return
    const tira = 0.7 * vento + 7 * VENTO.qui * Math.min(1.4, vento) + 4.4 * Math.max(0, vento - 1), a = this.u.uAria.value.set(VENTO.x * tira, 0, VENTO.z * tira)
    this.u.uTempo.value = t % 1000; this.u.uCorsa.value.copy(corsa)
    const via = this.u.uVia.value.addScaledVector(a, dt)
    // Periodo comune di 8, 20 e 52 m. Evita di perdere precisione dopo
    // una lunga bufera senza spostare i fiocchi dentro le tre scatole.
    if (Math.abs(via.x) > 260) via.x -= 520 * Math.round(via.x / 520)
    if (Math.abs(via.z) > 260) via.z -= 520 * Math.round(via.z / 520)
    this.u.uPunto.value = 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(1, LUCE.uSchermo.value.y > 1 ? LUCE.uSchermo.value.y : innerHeight)
  }
}
