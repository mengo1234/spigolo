// Il sangue addosso a chi ha il corpo con le ossa (persone-corpo.js): la gente dei rifugi, i carabinieri e gli sciatori visti da vicino.
// Le ferite viaggiano nella riga delle ossa di ognuno, in caselle che nessuno usa: niente materiali in più, e restano attaccate alla pelle.
import * as THREE from 'three'
import { FERITE_GLSL, QUANTE_FERITE, nuoveFerite } from './ferite.js'
import { tieni } from './feriti-svelti.js'
import { GANCI, INDICE, OSSA, RIGA, RIPOSO, datiOssa } from './persone-corpo.js'

const CASA = 198 * 4, SEGNO = 206 * 4 // caselle 198-201 posti, 202-205 tempi, 206 quante sono, 220 lo squarcio (centro e raggio)
const DOVE = (n) => (/Head|Neck|Mandib|Occhio|Palpebra|Labbro|Sopra|Angolo/.test(n) ? 'testa' : /Arm|Forearm|Hand|Finger/.test(n) ? 'braccio' : /Thigh|Calf|Foot|Toe/.test(n) ? 'gamba' : 'busto')
let parti = null
const I = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Vector3(), altra = new THREE.Vector3()

/** Una persona da ferire: `maglia()` dà la maglia più adatta in quel momento (può contenere anche altri: conta la riga). */
export class Carne {
  constructor(riga, maglia, sue = null) { this.riga = riga; this.maglia = maglia; this.sue = sue /* () => i corpi che sono solo suoi */; this.ferite = { ...nuoveFerite(), scrivi: () => this.scrivi() } }
  /** La riga è stata azzerata (la persona non c'è più)? */
  get viva() { return !this.scritta || datiOssa[this.riga * RIGA + SEGNO] > 0.5 }
  /** Ha addosso qualche segno adesso? */
  get ferita() { return !!this.scritta && this.viva }
  scrivi() {
    if (!this.viva) { for (const v of this.ferite.posti) v.w = 0; return } const k = this.riga * RIGA, F = this.ferite; this.scritta = true; tieni(this, this.sue)
    for (let i = 0; i < QUANTE_FERITE; i++) { F.posti[i].toArray(datiOssa, k + CASA + i * 4); F.tempi[i].toArray(datiOssa, k + CASA + 16 + i * 4) } datiOssa[k + SEGNO] = 1
  }
  lava() { for (const v of this.ferite.posti) v.w = 0; datiOssa.fill(0, this.riga * RIGA + CASA, this.riga * RIGA + SEGNO + 4); datiOssa[this.riga * RIGA + 220 * 4 + 3] = 0; this.scritta = false }
  vertice(g, i, o) {
    const p = g.attributes.position.array, b = g.attributes.ossa4.array, w = g.attributes.pesi4.array, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], R = this.riga * RIGA; let X = 0, Y = 0, Z = 0
    for (let j = 0; j < 4; j++) { const u = w[i * 4 + j] / 255; if (u < 0.004) continue; const k = R + b[i * 4 + j] * 12; X += u * (datiOssa[k] * x + datiOssa[k + 1] * y + datiOssa[k + 2] * z + datiOssa[k + 3]); Y += u * (datiOssa[k + 4] * x + datiOssa[k + 5] * y + datiOssa[k + 6] * z + datiOssa[k + 7]); Z += u * (datiOssa[k + 8] * x + datiOssa[k + 9] * y + datiOssa[k + 10] * z + datiOssa[k + 11]) } return o.set(X, Y, Z)
  }
  parte(g, i) { parti ??= OSSA.map((o) => DOVE(typeof o === 'string' ? o : o[0])); const b = g.attributes.ossa4.array, w = g.attributes.pesi4.array; let m = 0; for (let j = 1; j < 4; j++) if (w[i * 4 + j] > w[i * 4 + m]) m = j; return parti[b[i * 4 + m]] ?? 'busto' }
  /** Come tocca() di ferite.js, sulla pelle vera. */
  tocca(o, dir) {
    const m = this.maglia(); if (!m) return null; m.updateWorldMatrix(true, false); I.copy(m.matrixWorld).invert(); O.copy(o).applyMatrix4(I); D.copy(dir).transformDirection(I)
    const g = m.geometry, chi = g.attributes.chi.array, n = g.attributes.position.count; let a = -1, ta = 1e9, b = -1, tb = -1e9, c = -1, tc = 1e9
    for (let i = 0; i < n; i++) { if (chi[i * 4 + 1] !== this.riga) continue; this.vertice(g, i, Q).sub(O); const t = Q.dot(D), l = Math.sqrt(Math.max(0, Q.lengthSq() - t * t)); if (l < 0.05) { if (t < ta) { ta = t; a = i } if (t > tb) { tb = t; b = i } } if (l < tc) { tc = l; c = i } }
    if (a < 0) { a = c; b = -1 } if (a < 0) return null; const p = (i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i)
    return { m: this, g, entra: { i: a, p: p(a) }, esce: b >= 0 && b !== a && tb - ta > 0.05 ? { i: b, p: p(b) } : null, parte: this.parte(g, a) }
  }
  /** Il punto della pelle più vicino a un posto del mondo (per chi era già ferito col corpo da lontano). */
  vicino(q) {
    const m = this.maglia(); if (!m) return null; m.updateWorldMatrix(true, false); O.copy(q).applyMatrix4(I.copy(m.matrixWorld).invert()); const g = m.geometry, chi = g.attributes.chi.array; let a = -1, d = 1e9
    for (let i = 0; i < g.attributes.position.count; i++) if (chi[i * 4 + 1] === this.riga) { const l = this.vertice(g, i, Q).distanceToSquared(O); if (l < d) { d = l; a = i } } return a < 0 ? null : { i: a, g, p: new THREE.Vector3().fromBufferAttribute(g.attributes.position, a), parte: this.parte(g, a) }
  }
  /** Dov'è adesso la ferita, la più bassa fra entrata e uscita. */
  doveOra(f, o) { const m = this.maglia(); if (!m) return o; m.updateWorldMatrix(true, false); this.vertice(f.g, f.i, o).applyMatrix4(m.matrixWorld); if (f.j >= 0 && this.vertice(f.g, f.j, altra).applyMatrix4(m.matrixWorld).y < o.y) o.copy(altra); return o }
}

/** Dove passa un taglio (mozzato.js), dai segni della riga: 1 braccio sinistro, 2 destro, 3 gamba sinistra, 4 destra, con la frazione dell'osso. Torna la distanza oltre il taglio. */
const TAGLIO = () => { const O = [['L_Forearm', 'L_Hand', .17], ['R_Forearm', 'R_Hand', .17], ['L_Calf', 'L_Foot', .3], ['R_Calf', 'R_Foot', .3]], v = (n) => `vec3(${RIPOSO[INDICE[n]].map((x) => x.toFixed(4)).join()})`, uno = (k, i) => O.map((q, j) => `${j < 3 ? `k==${j}?` : ''}${i < 2 ? v(q[i]) : q[2].toFixed(2)}`).join(':')
  return `float tH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float tN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(tH(i),tH(i+vec3(1,0,0)),f.x),mix(tH(i+vec3(0,1,0)),tH(i+vec3(1,1,0)),f.x),f.y),mix(mix(tH(i+vec3(0,0,1)),tH(i+vec3(1,0,1)),f.x),mix(tH(i+vec3(0,1,1)),tH(i+vec3(1,1,1)),f.x),f.y),f.z); }
float taglio(vec3 P,float q){ if(q<.5) return -9.; int k=int(q)-1; vec3 a=${uno('k', 0)},b=${uno('k', 1)},n=normalize(b-a),d=P-mix(a,b,fract(q)); float s=dot(d,n); if(P.x*a.x<0.||s>.8||length(d-n*s)>(${uno('k', 2)})) return -9.; return s+(tN(P*42.)-.5)*.030+(tN(P*130.)-.5)*.022; }
bool mozzo(vec3 P,vec4 q,out float su){ float s=max(taglio(P,q.y),taglio(P,q.z)); bool suo=q.w>.5; su=s<-8.?0.:1.-smoothstep(.0,.15,abs(s)+(tN(P*26.)-.5)*.09); return suo?s<0.:s>0.; }
` }

/** Quello che pesa nella preparazione è il rumore. Finché il programma intero (CON_FERITE) non è pronto, e su Windows ci vogliono minuti, restano i rumori grandi, che danno posto, misura e rivoli, e mancano quelli minuti del bordo:
 *  quando arriva l'intero la macchia non salta (centro entro 4 mm, area entro il 7%: prove/sangue-svelto.mjs). Prima chi era colpito da vicino restava pulito. Il rumore grande è lo stesso di fN, con gli otto angoli in due conti. */
const SVELTO = /* glsl */`float fN(vec3 x){ vec3 i=floor(x),f=fract(x),a=fract(i*.3183099+.1)*17.,b=fract((i+1.)*.3183099+.1)*17.; f=f*f*(3.-2.*f); vec4 X=vec4(a.x,b.x,a.x,b.x),Y=vec4(a.y,a.y,b.y,b.y),p=X*Y,q=X+Y,h=mix(fract(p*a.z*(q+a.z)),fract(p*b.z*(q+b.z)),f.z); vec2 k=mix(h.xz,h.yw,f.x); return mix(k.x,k.y,f.y); }`
const MINUTO = 'fN(P*74.+s)*.32+fN(P*190.)*.18'
const GIRI = `i<${QUANTE_FERITE}`, dueVersioni = (t) => { if (!t.includes(MINUTO) || !t.includes(GIRI)) throw new Error('ferite svelte: non trovo il rumore minuto o i giri'); return 'int quante = 0; // quante ferite guardare: se il numero fosse scritto qui, il compilatore di Windows ricopierebbe tutti i conti quattro volte\n#ifdef CON_FERITE\n#define MINUTO (' + MINUTO + ')\n#else\n#define MINUTO .25\n#endif\n' + t.replace(GIRI, 'i<quante').replace(MINUTO, 'MINUTO').replace(/^float (fN|tN)\(vec3 x\)\{.*$/gm, (riga, n) => `#ifdef CON_FERITE\n${riga}\n#else\n${n === 'fN' ? SVELTO : 'float tN(vec3 x){ return .5; }'}\n#endif`) }
/** Il sangue sta nel programma delle ferite e in quello svelto; quello vero in mezzo non lo ha, e chi è ferito non lo usa (feriti-svelti.js). */
const COL_SANGUE = '#if defined(CON_FERITE) || defined(RIPIEGO)'
/** Una riga nel materiale delle persone: chi non è ferito non paga niente. */
export function insanguinaOssa(s) {
  s.vertexShader = s.vertexShader.replace('vRest = position;', `vRest = position;\n${COL_SANGUE}\nvFer = texelFetch(ossaT, ivec2(206, int(chi.y + .5)), 0);\n#endif\n`).replace('#include <common>', `#include <common>\n${COL_SANGUE}\nflat varying vec4 vFer;\n#endif`)
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COL_SANGUE}\nflat varying vec4 vFer;\n` + dueVersioni(FERITE_GLSL.replace('uniform vec4 uFer', 'vec4 uFer') + TAGLIO()) + '\n#endif\n')
    .replaceAll('col *= mix(1., gOcc, .35); diffuseColor.rgb = col;', /* due volte: nel colore intero e in quello svelto */ `col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
${COL_SANGUE}
  if (vFer.x + vFer.y > .5) { int y = int(vChi.y + .5); float orlo = 0.; { vec4 bu = texelFetch(ossaT, ivec2(220, y), 0); if (bu.w > .001 && vFer.w < .5) { vec3 dv = vRest - bu.xyz; float l = length(dv) / bu.w + (fN(vRest * 34.) - .5) * .34 + (tN(vRest * 120.) - .5) * .16; if (l < 1.) discard; orlo = 1. - smoothstep(.0, .75, l - 1. + (tN(vRest * 60.) - .5) * .5); } }
    for (int i = 0; i < ${QUANTE_FERITE}; i++) { uFer[i] = texelFetch(ossaT, ivec2(198 + i, y), 0); uFerT[i] = texelFetch(ossaT, ivec2(202 + i, y), 0); } quante = int(min(vFer.x + step(.5, vFer.y), 1.) * ${QUANTE_FERITE}. + .5); // un pezzo staccato ha solo il secondo segno, ma le sue macchie le tiene
     vec3 fer = ferite(vRest); if (vFer.y > .5) { float zuppo; if (mozzo(vRest, vFer, zuppo)) discard; fer.x = max(fer.x, smoothstep(.05, .45, zuppo)); fer.y = max(fer.y, zuppo); } fer.x = max(fer.x, smoothstep(.05, .45, orlo)); fer.y = max(fer.y, orlo); diffuseColor.rgb = insanguina(diffuseColor.rgb, fer); gRuvido = mix(gRuvido, mix(.42, .17, fer.y), fer.x * .9); gVello *= 1. - fer.x; }
#endif
`)
}
/** L'ombra perde lo stesso pezzo. */
insanguinaOssa.ombra = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nflat varying vec4 vFer; varying vec3 vPR;').replace('vec4 pR = vec4(position, 1.);', 'vPR = position; vFer = texelFetch(ossaT, ivec2(206, int(chi.y + .5)), 0); vec4 pR = vec4(position, 1.);')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying vec4 vFer; varying vec3 vPR;\n' + TAGLIO()).replace('#include <map_fragment>', '#include <map_fragment>\nif (vFer.y > .5) { float zuppo; if (mozzo(vPR, vFer, zuppo)) discard; }')
}
GANCI.push(insanguinaOssa) // il materiale della gente la chiama quando si compila
