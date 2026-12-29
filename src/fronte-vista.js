// Quello che si vede del tempo che si muove (i conti stanno in fronte.js), senza passate a schermo intero: due oggetti nella scena, spenti quando non servono.
//   il muro: tre cortine di nube larghe novanta chilometri che avanzano col fronte e si mangiano le cime una dopo l'altra; passata la bufera è la stessa schiena che se ne va, col sole addosso
//   il mare: il pelo della nebbia, col rilievo vero che ne esce, le onde lente, l'ombra lunga dei monti sopra e l'orlo che si sfila contro i pendii
// Si disegnano fra le cose opache, dopo il cielo: così neve in aria, vetri e lago gli stanno al posto giusto.
import * as THREE from 'three'
import { LUCE, GLSL_CIELO } from './luce.js'
import { VERSO, LUNGA, TETTO, onde } from './fronte.js'
import { perLivello } from './qualita.js'

/** Quante cortine ha il muro. */
export const VISTA = { cortine: 3 }
perLivello(VISTA, { leggera: { cortine: 1 }, media: { cortine: 2 }, alta: { cortine: 3 }, ultra: { cortine: 3 } })
const LARGO = 45000, liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const FUSIONE = { depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }
const FINE = 'gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a);'
const ARIA = /* glsl */`vec3 lontano(vec3 c, vec3 v, float d){ vec3 r=v/max(d,1.), T=exp(-d*(uRay+uAria.x)); return c*T+cieloVerso(vec3(r.x,max(r.y,.03),r.z))*(1.-T); }`
const ONDE = /* glsl */`float onde(vec2 p){ return 9.*sin(p.x*.0061+p.y*.0023+uT*.045)+6.*sin(p.x*-.0047+p.y*.0089-uT*.06)+3.5*sin(p.x*.017+p.y*.013+uT*.09); }` // gli stessi conti di fronte.js

/** Il rilievo a 25 metri, in una carta che legge lo shader: dice quanto è spessa la nebbia in ogni punto. */
function carta(P) {
  const w = P.LW, d = new Uint16Array(w * w), H = THREE.DataUtils.toHalfFloat; for (let j = 0, k = 0; j < w; j++) for (let i = 0; i < w; i++, k++) d[k] = H(P.quotaLontana(P.L0 + i * P.LP, P.L0 + j * P.LP))
  const t = new THREE.DataTexture(d, w, w, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t
}
/** Anelli sempre più larghi attorno a chi guarda, fino a 45 km. */
function raggiera(giri = 72, spicchi = 96) {
  const p = [0, 0, 0], ix = [], r = (g) => 12 * (LARGO / 12) ** (g / (giri - 1)); for (let g = 0; g < giri; g++) for (let s = 0; s < spicchi; s++) { const a = s / spicchi * Math.PI * 2; p.push(Math.sin(a) * r(g), 0, Math.cos(a) * r(g)) }
  const v = (g, s) => 1 + g * spicchi + s % spicchi; for (let s = 0; s < spicchi; s++) { ix.push(0, v(0, s), v(0, s + 1)); for (let g = 0; g < giri - 1; g++) ix.push(v(g, s), v(g + 1, s), v(g + 1, s + 1), v(g, s), v(g + 1, s + 1), v(g, s + 1)) }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setIndex(ix)
}
/** Una cortina: di lato −1..1, in alto 0..1, quale 0..2 (prima la più lontana). */
function cortine(n = 3, lati = 48) {
  const p = [], ix = []; for (let k = 0; k < n; k++) { const b = p.length / 3; for (let i = 0; i <= lati; i++) for (const y of [0, 1]) p.push(i / lati * 2 - 1, y, k); for (let i = 0; i < lati; i++) { const q = b + i * 2; ix.push(q, q + 2, q + 3, q, q + 3, q + 1) } }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setIndex(ix)
}

export class FronteVista {
  constructor(ap, volta) {
    const comuni = Object.fromEntries(['uCieloT', 'uSoleV', 'uSoleA', 'uNubi', 'uCubo', 'uRay', 'uAria', 'uRimbalzo', 'uMonti', 'uMontiDove'].map((n) => [n, LUCE[n]])), P = ap.paesaggio
    const u = this.u = { ...comuni, uSoleC: volta.uniforms.uSoleC, uT: { value: 0 }, uTetto: { value: TETTO }, uMare: { value: 0 }, uC: { value: 0 }, uQuanto: { value: 1 }, uDentro: { value: 0 }, uTerra: { value: null }, uTerraDove: { value: new THREE.Vector4(P.L0, 1 / (P.LP * P.LW), P.LP * 0.5, 0) } }
    const testa = /* glsl */`uniform sampler2D uNubi, uTerra, uMonti; uniform vec4 uAria, uTerraDove, uMontiDove; uniform vec3 uSoleC, uCubo[6], uRay, uRimbalzo; uniform float uT, uTetto, uMare, uC, uQuanto, uDentro;\n${GLSL_CIELO}\n${ARIA}\n`
    const mare = new THREE.ShaderMaterial({ ...FUSIONE, depthWrite: true, uniforms: u, // scrive la profondità: il lago e i vetri che stanno sotto non le finiscono sopra
      vertexShader: /* glsl */`uniform float uT, uTetto; varying vec3 vP; varying float vL; ${ONDE}
      void main(){ vec3 p=vec3(position.x+cameraPosition.x,0.,position.z+cameraPosition.z); float l=length(position.xz); p.y=uTetto+onde(p.xz)*(1.-smoothstep(4000.,11000.,l))-l*l/12.7e6; vP=p; vL=l; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: testa + /* glsl */`varying vec3 vP; varying float vL;
      float gonfio(vec2 p){ return texture2D(uNubi,p/3900.+uT*vec2(.00042,-.0003)).r*150.+texture2D(uNubi,p*mat2(.8,.6,-.6,.8)/1150.+uT*vec2(.0011,-.0007)).r*46.; } // i dorsi larghi e le bolle sopra
      void main(){
        vec2 q=(vP.xz-uTerraDove.x+uTerraDove.z)*uTerraDove.y; float g=texture2D(uNubi,vP.xz/310.+uT*vec2(.003,-.002)).a-.5;
        float dentro=step(max(abs(q.x-.5),abs(q.y-.5)),.495), h=gonfio(vP.xz), spesso=mix(400.,vP.y+(h-98.)*.16-texture2D(uTerra,q).r,dentro)+g*16.; // l'orlo si sfila contro i pendii, mai una riga
        float a=(1.-exp(-max(0.,spesso)/15.))*smoothstep(18.,110.,vL)*uDentro*uMare; if(a<.012) discard;
        vec3 v=vP-cameraPosition; float d=length(v), e=max(14.,d*.012);
        vec3 n=normalize(vec3(h-gonfio(vP.xz+vec2(e,0.)),e*1.5,h-gonfio(vP.xz+vec2(0.,e))));
        vec2 m=(vP.xz-uMontiDove.x)/uMontiDove.y; float s=1.; if(uMontiDove.z>0.&&max(abs(m.x-.5),abs(m.y-.5))<.498) s-=uMontiDove.z*smoothstep(uMontiDove.w,uMontiDove.w*4.2,textureLod(uMonti,m,0.).r-vP.y);
        float conca=smoothstep(40.,150.,h), luce=dot(n,uSoleV), avanti=pow(max(0.,dot(v/d,uSoleV)),6.); // il vapore si accende verso il sole e resta azzurro nelle conche
        vec3 c=.29*(uSoleC*s*(max(0.,luce*.82+.18)*mix(.72,1.,conca)+.34*avanti)+uCubo[2]*mix(.62,1.,conca)*(.7+.3*n.y));
        c=lontano(c,v,d); ${FINE} }` })
    const muro = new THREE.ShaderMaterial({ ...FUSIONE, uniforms: u,
      vertexShader: /* glsl */`uniform float uC, uQuanto; varying vec3 vP; varying vec2 vM; varying float vK, vVia;
      void main(){ const vec2 w=vec2(${VERSO[0].toFixed(1)},${VERSO[1].toFixed(1)}); vec2 t=vec2(-w.y,w.x); float l=dot(cameraPosition.xz,t)+position.x*${LARGO}.; // w: dove va · t: di lato
        float c=uC-uQuanto*((2.-position.z)*1250.+position.x*position.x*11000.); vec2 q=w*c+t*l; vM=vec2(l,mix(-900.,6200.,position.y)); vP=vec3(q.x,vM.y,q.y); vK=position.z;
        vVia=abs(c-dot(cameraPosition.xz,w)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: testa + /* glsl */`varying vec3 vP; varying vec2 vM; varying float vK, vVia;
      float bolle(vec2 p){ return texture2D(uNubi,p/vec2(17000.,12500.)+vK*.31+uT*vec2(.0004,0.)).r*.58+texture2D(uNubi,p/vec2(5200.,4300.)+vK*.57-uT*vec2(0.,.0011)).r*.29+texture2D(uNubi,p/1500.+vK*.13-uT*vec2(0.,.003)).a*.13; }
      void main(){
        float b=bolle(vM), cima=1700.+3900.*b-420.*(2.-vK), corpo=smoothstep(-120.,620.,cima-vM.y); // la cresta del muro ribolle
        float fili=texture2D(uNubi,vec2(vM.x/1900.+vM.y/9000.+vK*.4,vM.y/21000.)+uT*vec2(.002,.004)).b, neve=1.-smoothstep(250.,1500.,vM.y); // sotto la base la neve cade a tende storte
        float bordo=abs(vM.x-dot(cameraPosition.xz,vec2(${(-VERSO[1]).toFixed(1)},${VERSO[0].toFixed(1)})))/${LARGO}., a=corpo*mix(.96,.66+.34*fili,neve)*(1.-smoothstep(.62,.97,bordo))*smoothstep(150.,1500.,vVia); if(a<.012) discard;
        const float e=260.; float dx=bolle(vM+vec2(e,0.))-b, dy=bolle(vM+vec2(0.,e))-b;
        vec3 v=vP-cameraPosition, giu=vec3(${(-VERSO[0]).toFixed(1)},0.,${(-VERSO[1]).toFixed(1)}), lato=vec3(${(-VERSO[1]).toFixed(1)},0.,${VERSO[0].toFixed(1)}); float d=length(v); giu*=dot(giu,v)>0.?-1.:1.; // la faccia che guarda noi
        vec3 n=normalize(giu-(lato*dx+vec3(0.,1.,0.)*dy)*8.5); float alto=smoothstep(-200.,3600.,vM.y), s=max(0.,dot(n,uSoleV)*.8+.2);
        vec3 c=.27*(uSoleC*s*mix(.42,1.,alto)+uCubo[2]*mix(.30,.95,alto)*(.75+.25*n.y))*mix(vec3(.80,.90,1.05),vec3(1.),alto); // livido alla base, bianco in cima
        c=lontano(c,v,d); ${FINE} }` })
    this.mare = new THREE.Mesh(raggiera(), mare); this.muro = new THREE.Mesh(cortine(), muro); this.per = this.muro.geometry.index.count / 3
    for (const [o, k] of [[this.muro, 1000.4], [this.mare, 1000.6]]) { o.frustumCulled = false; o.renderOrder = k; o.matrixAutoUpdate = false; o.visible = false; o.userData.senzaPiede = true; ap.scena.add(o) } // dopo la volta (1000), prima dei cumuli (1001)
    this.P = P
  }
  /** T: il tempo dove sta chi guarda (fronte.js, `tempo`). */
  aggiorna(camera, F, T) {
    const u = this.u, c = camera.position, w = c.x * VERSO[0] + c.z * VERSO[1]
    if ((this.mare.visible = T.mare > 0.01)) { u.uTerra.value ??= carta(this.P); u.uDentro.value = liscio(-24, -3, c.y - T.tetto - onde(c.x, c.z, F.t)); this.mare.visible = u.uDentro.value > 0; u.uT.value = F.t % 7200; u.uTetto.value = T.tetto; u.uMare.value = liscio(0, 0.7, T.mare) }
    // davanti: il muro che arriva; dietro: la schiena che se ne va. In mezzo non c'è niente da disegnare, si è dentro
    const D = F.attivo ? w - F.c : 1e9, R = F.attivo ? -LUNGA - D : -1e9, viene = D > 150 && D < 40000, va = R > 150
    if ((this.muro.visible = viene || va)) { u.uT.value = F.t % 7200; u.uC.value = viene ? F.c : F.c - LUNGA; u.uQuanto.value = viene ? 1 : -1; this.muro.geometry.setDrawRange((3 - VISTA.cortine) * this.per, VISTA.cortine * this.per) }
  }
}
