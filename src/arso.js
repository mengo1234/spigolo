// Il bruciato: dove il fuoco è passato, assi, muri, tetti e piloni restano neri, il legno si crepa a scaglie e ha le braci nelle fessure.
// Una lista sola di macchie nel mondo, uguale per tutte le materie (ombre.js, materia.js): chi disegna un muro guarda se è dentro una macchia.
// Finché lì vicino il fuoco è vivo, la stessa macchia fa anche luce sul muro.
import * as THREE from 'three'

export const MACCHIE = 12
/** uArsi: dove e quanto è larga. uArsiK: quanto è bruciato (0..1), quanto fuoco c'è adesso (0..1). */
export const ARSI = { uArsi: { value: Array.from({ length: MACCHIE }, () => new THREE.Vector4()) }, uArsiK: { value: Array.from({ length: MACCHIE }, () => new THREE.Vector2()) }, uArsiN: { value: 0 } }
const posti = []
/** Una macchia nuova (o quella che c'è già lì). Torna il posto: { x, y, z, r, k, fuoco, di }. */
export function segna(x, y, z, r, k = 0, di = null) {
  let q = posti.find((p) => p.di === di && Math.hypot(p.x - x, p.y - y, p.z - z) < Math.min(p.r, r) * 0.35)
  if (q) { q.r = Math.max(q.r, r); q.k = Math.max(q.k, k); q.t = 0; scrivi(); return q }
  if (posti.length >= MACCHIE) { posti.sort((a, b) => a.fuoco - b.fuoco || b.t - a.t); posti.shift().via = true } // via la più vecchia fra quelle spente
  posti.push((q = { x, y, z, r, k, fuoco: 0, di, t: 0 })); scrivi(); return q
}
export function scrivi() { posti.forEach((q, i) => { ARSI.uArsi.value[i].set(q.x, q.y, q.z, q.r); ARSI.uArsiK.value[i].set(q.k, q.fuoco) }); ARSI.uArsiN.value = posti.length }
/** Riparato o ricominciato: spariscono le macchie di `di`, o tutte. */
export function pulisci(di = null) { for (let i = posti.length - 1; i >= 0; i--) if (di === null || posti[i].di === di) posti.splice(i, 1)[0].via = true; scrivi() }
export function invecchia(dt) { if (!posti.length) return; for (const q of posti) q.t += dt; scrivi() }

/** In testa al programma: vuole vPm (il punto nel mondo) e in3 (il rumore). DI_LEGNO lo può definire prima chi sa di che cosa è fatto il punto. */
export const GLSL_ARSO = /* glsl */`
  #ifndef DI_LEGNO
  #define DI_LEGNO false
  #endif
  uniform vec4 uArsi[${MACCHIE}]; uniform vec2 uArsiK[${MACCHIE}]; uniform int uArsiN; vec3 arsoLuce=vec3(0.);`
/** Dopo il colore: fuliggine su tutto, carbone a scaglie e braci sul legno. */
export const GLSL_ARSO_COLORE = /* glsl */`
  if(uArsiN>0){ float sm=0., vivo=0., scalda=0.;
    for(int i=0;i<${MACCHIE};i++){ if(i>=uArsiN) break; vec3 dd=vPm-uArsi[i].xyz; float lr=uArsi[i].w, l2=1.-length(dd)/(lr*2.4); if(l2<=0.) continue; scalda+=l2*l2*uArsiK[i].y; dd.y*=dd.y>0.?.6:1.3; float d=1.-length(dd)/lr; if(d<=0.) continue; sm=max(sm,d*uArsiK[i].x); vivo=max(vivo,d*uArsiK[i].y); } // il fumo lecca verso l'alto
    vec3 pulito=diffuseColor.rgb;
    if(sm>0.){ float a1=in3(vPm*1.9+3.), a2=in3(vPm*7.3), a3=in3(vPm*34.), q=sm*2.1+(a1-.5)*.85+(a2-.5)*.4+(in3(vec3(vPm.x*5.,vPm.y*.8,vPm.z*5.))-.5)*.35, velo=smoothstep(.1,1.,q);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.,.93,.86),velo*.6)*mix(1.,.13+.12*a3,velo);
      if(DI_LEGNO){ float nero=smoothstep(.62,1.02,q), rada=smoothstep(.42,.66,in3(vPm*2.7+21.)), crepa; { bool fianco=abs(vNm.x)>abs(vNm.z), piano=abs(vNm.y)>.7; vec2 sq=vec2(fianco?vPm.z:vPm.x, piano?vPm.z*.6:vPm.y); vec2 g_=sq*vec2(27.,10.)+(vec2(a2,in3(vPm*7.3+9.))-.5)*1.5; g_.y+=fract(sin(floor(g_.x)*12.99)*43758.5); vec2 l_=abs(fract(g_)-.5), m_=abs(fract(g_*vec2(2.,3.)+.3)-.5); crepa=max(smoothstep(.37,.49,max(l_.x,l_.y)),.45*smoothstep(.42,.49,max(m_.x,m_.y))); } float cenere=smoothstep(.62,.86,in3(vPm*5.1+9.))*smoothstep(.9,1.5,q);
        vec3 carbone=mix(vec3(.026,.023,.021),vec3(.075,.07,.066),a3*(1.-crepa)); carbone=mix(carbone,vec3(.36,.35,.33)*(.7+.6*a3),cenere*.55)*(1.-.75*crepa); diffuseColor.rgb=mix(diffuseColor.rgb,carbone,nero);
        float orlo=smoothstep(.56,.70,q)*(1.-smoothstep(.72,.86,q)), brace=vivo*rada*(.35+.65*a2); arsoLuce+=brace*(vec3(1.,.16,.012)*(crepa*nero*(1.-cenere)*.75+orlo*.34)+vec3(1.,.42,.08)*crepa*orlo*.9); } // braci a chiazze, non una rete
    }
    arsoLuce+=pulito*vec3(1.,.36,.08)*min(scalda,1.6)*1.15*(1.-.7*smoothstep(.1,1.,sm*2.)); // il fuoco vicino fa luce sul muro
  }`
export const GLSL_ARSO_LUCE = /* glsl */`totalEmissiveRadiance+=arsoLuce;`
/** Aggancia le uniformi e le tre parti a un programma che ha già vPm e in3. */
export function brucia(s) {
  Object.assign(s.uniforms, ARSI); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', () => `#include <emissivemap_fragment>\n${GLSL_ARSO_LUCE}`)
}
