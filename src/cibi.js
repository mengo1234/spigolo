// Bicchieri, tazze, piatti e merende: i modelli veri che lo sciatore tiene in mano, e le loro fotografie per il menu.
// Misure vere, forme tornite e scolpite (scultura.js), una maglia sola più il vetro quando c'è. Nessuna etichetta, nessun marchio.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { boccaleAlBanco, borracciaDaZaino } from './bevute.js'
import { caso, rumore, nuvole, velo, tornio, pallina, pezzo, filo, materia as materiaPiena, fondiMaterie, poni, ricco, cristallo } from './scultura.js'
/** Un colore scritto come tre numeri vale per tutto il pezzo: scultura.js accetta solo nomi e funzioni, e senza questo il pezzo resta bianco. */
const materia = (g, colore, o) => materiaPiena(g, Array.isArray(colore) ? () => colore : colore, o)

let _pieno = null, _vetro = null
const pieno = () => (_pieno ??= ricco()), vetro = () => (_vetro ??= cristallo())
const PI = Math.PI, TAU = PI * 2, lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, mescola = (a, b, k) => { k = Math.min(1, Math.max(0, k)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
const liscia = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const CERAMICA = { ruvido: 0.16 }, panno = lin('#fff6e6')

// ───────── Salumi, formaggio, pane e legno: la trama si calcola pixel per pixel su coordinate piane del pezzo (`grana`.xy, in metri), così non ci sono scacchi né strisciate.
const VERO = { speck: 10, formaggio: 20, burro: 30, segale: 40, schuettel: 50, legno: 60 }
/** Dà a una forma una di queste nature. dove(x, y, z) → coordinate piane; seme 0..9 cambia il disegno. */
function vero(g, tipo, dove, seme = 0, doppio = false, tinta = '#ffffff') {
  g = materia(g, tinta, { ruvido: 0.5, doppio }); const p = g.attributes.position, G = g.attributes.grana
  for (let i = 0; i < p.count; i++) { const [a, b] = dove(p.getX(i), p.getY(i), p.getZ(i)); G.setXYZW(i, a, b, VERO[tipo] + (seme % 9), 0.5) } return g
}
function trameVere(s) {
  const metti = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('[cibi]', a); s.fragmentShader = s.fragmentShader.replace(a, b) }
  metti('float gLegno, gPasta, gVetro;', `float gLegno, gPasta, gVetro; float alV=0., ruV=-1.; vec2 caV(vec2 k){ return fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5453); }`)
  metti('#include <alphamap_fragment>', `#include <alphamap_fragment>
    if(vGr.z>9.){ gVetro=0.; int tV=int(vGr.z*.1+.01); float se=vGr.z-10.*float(tV); vec2 q=vGr.xy; vec3 c=vec3(.5);
      if(tV==1){ // speck: il magro, la vena e la cotenna di grasso, il bordo nero di fumo e spezie
        vec4 a=texture2D(tGrana,vec2(q.x*2.6+se*.37,q.y*8.+se*.61)), b=texture2D(tGrana,vec2(q.x*11.+se*.21,q.y*27.+se*.43)); float y=q.y+(a.b-.5)*.013;
        float grasso=smoothstep(.0088,.0102,y); grasso=max(grasso,(1.-smoothstep(.0007,.0019,abs(y+.0012+.004*sin(q.x*48.+se))))*smoothstep(.40,.52,a.a*.5+b.b*.5)); grasso=max(grasso,(1.-smoothstep(.0,.045,abs(b.b-.5)))*.6*smoothstep(.42,.6,a.b));
        float fumo=1.-smoothstep(-.0154,-.0132,q.y+(b.a-.5)*.0016); c=mix(vec3(.24,.022,.022),vec3(.44,.072,.055),b.a*.6+a.b*.5); c=mix(c,vec3(.17,.02,.016),smoothstep(-.006,-.014,q.y)*.7);
        c=mix(c,mix(vec3(.80,.50,.38),vec3(.90,.70,.56),b.a),grasso); c=mix(c,vec3(.055,.026,.014)*(.6+b.g),fumo); ruV=mix(mix(.36,.22,grasso),.8,fumo); alV=grasso*.7+b.a*.55*(1.-grasso)+fumo*b.b; }
      else if(tV==2){ // formaggio di malga: pasta con pochi occhi, la crosta grigia e ruvida
        vec4 a=texture2D(tGrana,q*7.+se*.17), b=texture2D(tGrana,q*24.+se*.31); vec2 g=q*95.+se*3.7, k=floor(g), h=caV(k); float d=length(g-k-.5-(h-.5)*.45), R=.10+.24*h.x*h.y, e=step(.70,fract(h.x*7.7+h.y*3.3))*(1.-smoothstep(R*.72,R,d))*step(abs(q.x),.0195)*step(abs(q.y),.0135);
        c=mix(vec3(.74,.47,.16),vec3(.86,.64,.29),a.b*.7+b.a*.4); c*=1.-.5*e; float cr=1.-smoothstep(-.0222,-.0204,q.x+(b.a-.5)*.0012); c=mix(c,vec3(.76,.44,.15),(1.-smoothstep(-.0204,-.016,q.x))*.7); c=mix(c,mix(vec3(.20,.105,.045),vec3(.42,.29,.17),b.b),cr); ruV=mix(.40,.85,cr); alV=b.a*.35-e*1.6+cr*b.a*1.4; }
      else if(tV==3){ vec4 a=texture2D(tGrana,vec2(q.x*3.,q.y*34.)); c=mix(vec3(.84,.62,.24),vec3(.92,.76,.42),a.g); ruV=.27; alV=a.g*.8; }
      else if(tV==4){ // pane di segale: mollica scura e umida, pori, semi, crosta infarinata
        vec4 a=texture2D(tGrana,q*9.+se*.23), b=texture2D(tGrana,q*23.+se*.37); float po=smoothstep(.52,.62,b.a*.65+a.a*.35); c=mix(vec3(.17,.088,.040),vec3(.36,.215,.112),a.b*.55+b.b*.5); c*=1.-.6*po; alV=-1.5*po+b.b*.5; ruV=.86;
        vec2 g=q*205.+se*5.3, k=floor(g), h=caV(k), d=g-k-.5-(h-.5)*.4; float an=h.x*6.28; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; float sm=step(.74,fract(h.x*5.3+h.y*9.1))*(1.-smoothstep(.26,.33,length(d*vec2(1.,2.3)))); c=mix(c,mix(vec3(.52,.36,.17),vec3(.23,.12,.05),step(.5,h.y)),sm); alV+=sm*1.2; ruV=mix(ruV,.5,sm);
        float cr=smoothstep(.0268,.0286,length(q)+(a.b-.5)*.004); c=mix(c,mix(vec3(.13,.055,.02),vec3(.30,.15,.065),b.a),cr); c=mix(c,vec3(.62,.52,.40),cr*smoothstep(.50,.66,a.b*.5+b.b*.5)*.6); alV=mix(alV,b.a*1.2,cr); }
      else if(tV==5){ // Schüttelbrot: sottile, bolle bruciacchiate, cumino e farina
        vec4 a=texture2D(tGrana,q*6.+se*.29), b=texture2D(tGrana,q*21.+se*.41); float bo=smoothstep(.50,.66,a.b*.7+b.b*.3); c=mix(vec3(.46,.235,.085),vec3(.70,.45,.21),b.b*.6+a.a*.4); c=mix(c,vec3(.24,.095,.03),bo*.75); c=mix(c,vec3(.80,.70,.56),smoothstep(.54,.68,b.a*.5+a.a*.5)*.45*(1.-bo));
        vec2 g=q*170.+se*4.1, k=floor(g), h=caV(k), d=g-k-.5-(h-.5)*.4; float an=h.y*6.28; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; float sm=step(.84,h.x)*(1.-smoothstep(.24,.32,length(d*vec2(1.,3.)))); c=mix(c,vec3(.17,.085,.035),sm); ruV=.78; alV=a.b*2.2+b.a*.7+sm; }
      else { // il legno del tagliere: venatura, tagli di coltello, l'unto dove stava lo speck
        float l=vQui.x, t=vQui.z+vQui.y; vec4 a=texture2D(tGrana,vec2(t*2.3+.13,l*.5+.2)), b=texture2D(tGrana,vQui.xz*9.); c=mix(vec3(.27,.125,.048),vec3(.60,.36,.17),a.r*.9+b.b*.15); float su=step(.8,vNq.y);
        float r1=abs(fract((l*.31+t)*61.+b.b*.5)-.5), r2=abs(fract((l*-.52+t)*37.+b.b*.4)-.5), gr=su*max((1.-smoothstep(.0,.035,r1))*step(.60,b.b),(1.-smoothstep(.0,.025,r2))*step(.58,a.b)); c=mix(c,c*.55,gr*.8); float un=su*smoothstep(.062,.034,length((vQui.xz-vec2(-.066,.0))*vec2(1.,.72))+(b.b-.5)*.03); c*=mix(vec3(1.),vec3(.66,.58,.50),un); ruV=mix(.60+.15*a.g,.30,un); alV=a.g*1.1-gr*1.3; }
      diffuseColor.rgb=vColor.rgb*c; }`)
  metti('float metalnessFactor=step(1.,vGr.w);', 'float metalnessFactor=step(1.,vGr.w); if(ruV>0.) roughnessFactor=ruV;')
  metti('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if(ruV>0.){ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1)*faceDirection; normal=normalize(abs(det)*normal-sign(det)*.00020*(clamp(dFdx(alV),-.2,.2)*r1+clamp(dFdy(alV),-.2,.2)*r2)); }`)
  // Il cibo è umido e lascia passare la luce: all'ombra tiene il suo colore invece di diventare grigio-azzurro.
  metti('#include <aomap_fragment>', `#include <aomap_fragment>
    if(ruV>0.&&vGr.z<59.){ float lT=dot(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02)),vec3(.30,.55,.15)); reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*lT*vec3(1.18,1.,.80)*1.15,.65); }`)
}
let _tavola = null
const tavola = () => { if (_tavola) return _tavola; const m = (_tavola = ricco()), prima = m.onBeforeCompile; m.onBeforeCompile = (s) => { prima(s); trameVere(s) }; m.customProgramCacheKey = () => 'tavola'; return m }

/** La panna dal sac à poche: un ricciolo a stella che si avvita e finisce a punta. */
function panna(r, y, alto = 1.25) {
  return materia(velo((u, v) => { const a = -u * TAU, giri = v * 2.5, gonfio = Math.abs(Math.sin(giri * PI)) ** 0.5, R = r * (1 - v) ** 0.62 * (0.8 + 0.2 * gonfio) * (1 + 0.1 * Math.cos(a * 7 + v * 13)) * (v < 0.04 ? 0.86 + v * 3.5 : 1), s = 0.05 * r * Math.sin(v * 9); return [Math.cos(a) * R + s, y + r * alto * v * (1 + 0.05 * Math.cos(a - v * 15)), Math.sin(a) * R + s * 0.6] }, 72, 60), (x, h, z, nx, ny) => mescola(lin('#efd9b4'), panno, 0.55 + 0.5 * ny), { ruvido: 0.42 })
}
/** Polvere di cacao o zucchero: granelli veri appoggiati alla forma. sopra(x, z) → altezza. */
const polvere = (n, r, sopra, colore, dim = 0.0011, seme = 0) => Array.from({ length: n }, (_, i) => { const a = caso(i + seme) * TAU, q = Math.sqrt(caso(i * 3 + seme)) * r, x = Math.cos(a) * q, z = Math.sin(a) * q, s = dim * (0.6 + 0.9 * caso(i * 7)); return poni(materia(new THREE.IcosahedronGeometry(s, 0), colore, { ruvido: 0.9 }), [x, sopra(x, z), z], [i, i * 2, 0], [1.2, 0.7, 1]) })
/** Il manico: un nastro che si stringe al centro. */
const manico = (x0, y0, y1, sporge, g, colore, o) => { const c = new THREE.CatmullRomCurve3([[x0 - 0.004, y0], [x0 + sporge * 0.7, y0 + (y1 - y0) * 0.02], [x0 + sporge, y0 + (y1 - y0) * 0.36], [x0 + sporge * 0.86, y0 + (y1 - y0) * 0.74], [x0 - 0.004, y1]].map(([x, y]) => new THREE.Vector3(x, y, 0))), p = new THREE.Vector3(), t = new THREE.Vector3(); const f = velo((u, v) => { c.getPoint(v, p); c.getTangent(v, t); const a = u * TAU, w = 1 + 0.45 * Math.abs(v * 2 - 1) ** 3, n = Math.cos(a) * g * 0.72 * w; return [p.x + t.y * n, p.y - t.x * n, Math.sin(a) * g * 1.15 * w] }, 18, 36); return colore ? materia(f, colore, o) : f }
/** Una fetta d'agrume: la buccia, l'albedo, gli spicchi. */
const agrume = (R, buccia, polpa, dove, gira) => poni(materia(velo((u, v) => { const a = -u * TAU, q = v < 0.12 ? [1, -0.5 + v / 0.12] : v < 0.8 ? [1 - (v - 0.12) / 0.68, 0.5] : [(v - 0.8) / 0.2 * 0.98, -0.5]; return [Math.cos(a) * R * q[0], q[1] * R * 0.16, Math.sin(a) * R * q[0]] }, 72, 40), (x, y, z) => { const r = Math.hypot(x, z) / R, a = Math.atan2(z, x), s = Math.abs(((a / TAU * 9) % 1 + 1) % 1 - 0.5) * 2; return r > 0.93 ? lin(buccia) : r > 0.84 || r < 0.09 || s > 0.93 - 0.02 / r ? lin('#fff2c9') : mescola(lin(polpa), lin('#fff0b0'), 0.35 * rumore(x * 900, z * 900, 1) + 0.12) }, { ruvido: 0.28 }), dove, gira)
const PIATTO = [[0.001, 0.0035], [0.045, 0.0035], [0.05, 0.0012], [0.054, 0.004], [0.078, 0.0085], [0.108, 0.0188], [0.1115, 0.0205], [0.1125, 0.0225], [0.109, 0.0228], [0.08, 0.0135], [0.06, 0.0092], [0.001, 0.0086]]
const piatto = (k = 1, filetto = '#24598f') => materia(tornio(PIATTO.map(([r, y]) => [r * k, y]), { lati: 72, giri: 54 }), (x, y, z) => { const r = Math.hypot(x, z) / k; return r > 0.1045 && r < 0.1085 && y > 0.017 ? lin(filetto) : r > 0.099 && r < 0.1005 && y > 0.015 ? lin(filetto) : lin('#fbf8f0') }, CERAMICA)
const ciotola = (unto = false) => materia(tornio([[0.001, 0.006], [0.03, 0.006], [0.0325, 0], [0.036, 0.003], [0.037, 0.009], [0.055, 0.019], [0.071, 0.038], [0.0795, 0.06], [0.0805, 0.064], [0.0775, 0.0635], [0.069, 0.041], [0.052, 0.022], [0.001, 0.0125]], { lati: 60, giri: 44 }), (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, z), a = Math.atan2(z, x); if (y > 0.0595) return lin('#24598f'); if (!unto && r > 0.066 && y > 0.044 && y < 0.054 && Math.abs(Math.sin(a * 12)) > 0.55 || unto && y > 0.0522 && y < 0.0556) return lin(unto ? '#b5332a' : '#c33126') /* due fili puliti: i quadretti qui uscivano sfocati */
  const orlo = 0.0462 + 0.0016 * (nuvole(x * 60, 3, z * 60, 3) - 0.5); return unto && ny > 0.05 && y > 0.0124 && nx * x + nz * z < 0 && y < orlo ? mescola(lin('#fbf6ea'), lin('#e2b45c'), 0.16 + 0.2 * liscia(orlo - 0.003, orlo, y) + 0.3 * nuvole(x * 90, y * 90, z * 90, 3) * liscia(0.03, 0.016, y)) : lin('#fbf6ea') }, CERAMICA) // unto: il velo che il brodo lascia dentro quando cala
const foglia = (l, w, colore, dove, gira) => poni(materia(velo((u, v) => { const t = v, q = (u - 0.5) * 2, larga = w * Math.sin(PI * Math.min(1, t * 0.96 + 0.04)) ** 0.8; return [q * larga, 0.004 * Math.sin(t * 5) + Math.abs(q) * larga * 0.35 - l * 0.25 * t * t, t * l] }, 12, 18, false), (x, y, z) => (Math.abs(x) < 0.0009 ? lin('#a9cf7c') : mescola(lin(colore), lin('#8fc052'), 0.4 * rumore(x * 400, z * 300, 2))), { ruvido: 0.5, doppio: true }), dove, gira)
const tagliereLegno = (r = 0.006) => [pezzo(0.25, 0.018, 0.15, r), poni(pezzo(0.07, 0.0175, 0.042, r), [0.152, 0, 0])].map((g) => vero(g, 'legno', () => [0, 0]).translate(0, 0.009, 0))

/** Un dadino smussato: pane, speck o crosta nell'impasto. */
const dadino = (l, colore, dove, gira, k = [1, 1, 1], o = {}) => poni(materia(pallina((x, y, z) => l * 0.5 / (Math.abs(x) ** 7 + Math.abs(y) ** 7 + Math.abs(z) ** 7) ** (1 / 7) * (1 + 0.16 * (rumore(x * 2.3 + l * 9e3, y * 2.3, z * 2.3) - 0.5)), 9, 6), colore, { ruvido: 0.3, ...o }), dove, gira, k)
/** Il canederlo: una palla fatta a mano, umida. Pane, speck ed erbe stanno nella materia (`impasto`, in consumabile), così fuori e nel taglio sono gli stessi; qui solo la forma, il bagnato e quello che sporge. */
const canederlo = (R, dove, seme) => {
  const gobbe = (x, y, z) => R * (0.985 + 0.13 * (nuvole(x * 1.5 + seme, y * 1.5, z * 1.5, 2) - 0.5) + 0.055 * (rumore(x * 5 + seme * 3, y * 5, z * 5) - 0.5) + 0.03 * (rumore(x * 11 + seme, y * 11, z * 11) - 0.5)), L = []
  L.push(materia(pallina(gobbe, 56, 38), (x, y, z) => { const n = 1 / Math.hypot(x, y, z), cavo = gobbe(x * n, y * n, z * n) / R, u = 1 - 0.32 * liscia(1.0, 0.93, cavo), b = liscia(0.001, -0.0085, y); return [u * (1 - 0.28 * b), u * (1 - 0.42 * b), u * (1 - 0.6 * b)] }, { tipo: 'pasta', ruvido: 0.3, seme, scala: 1.3 }))
  for (let i = 0; i < 7; i++) { const v = 0.9 - 1.3 * (i + 0.5) / 7, g = i * 2.39996 + seme * 2, h = Math.sqrt(1 - v * v), d = [Math.cos(g) * h, v, Math.sin(g) * h], f = caso(i * 5 + seme * 11), l = 0.0044 + 0.002 * f; L.push(dadino(l, (x, y, z) => { const t = z / l + 0.25 * (nuvole(x * 300 + i, y * 300, 1, 2) - 0.5); return t > 0.12 && t < 0.3 ? lin('#e2bda4') : mescola(lin('#7d3128'), lin('#a8574a'), nuvole(x * 420 + i, y * 420, z * 420, 2)) }, d.map((e) => e * (gobbe(...d) - l * 0.17)), [Math.asin(v) + f - 0.5, -g, f * 6], [0.6, 0.6, 1.2], { ruvido: 0.24 })) }
  return poni(fondiMaterie(L), dove)
}
/** Un anellino d'erba cipollina. */
const erba = (dove, gira, k = 1) => poni(materia(tornio([[0.0009, -0.0018], [0.0013, -0.0018], [0.0013, 0.0018], [0.0009, 0.0018]], { lati: 9, duro: true }), (x, y) => (Math.abs(y) > 0.0016 ? lin('#7f9f4c') : lin('#2f6424')), { ruvido: 0.32 }), dove, gira, [k, k, k])
/** Dove stanno i tre canederli nella ciotola: centro e raggio (locanda.js usa gli stessi centri). */
const TRE = [[0.027, [0.028, 0.0545, 0.013], 4], [0.0275, [-0.026, 0.0545, 0.01], 1], [0.0265, [0.0015, 0.055, -0.0325], 7]]
/** Una fetta di speck sottile, appoggiata morbida: si adagia, ondeggia e solleva appena un lembo. */
const speck = (dove, gira, seme) => { const U = []; const g = velo((u, v) => { const x = (u - 0.5) * 0.088, k = Math.abs(2 * u - 1), z = (v - 0.5) * 0.034 * (1 - 0.3 * k ** 7) * (1 + 0.05 * Math.sin(u * 9 + seme)); U.push(x, (v - 0.5) * 0.034); return [x * (0.93 + 0.03 * Math.sin(v * 5 + seme)), 0.0042 + 0.0026 * Math.sin(u * 8.5 + seme + v * 0.9) + 0.0013 * Math.sin(u * 19 + v * 2.4 + seme * 2) * (0.4 + 0.8 * v) + 0.004 * k ** 5 * Math.sin(seme * 3 + u * 2), z + 0.0032 * Math.sin(u * 5.2 + seme)] }, 44, 14, false)
  let i = -1; const n = U.length / 2; return poni(vero(g, 'speck', () => { i = (i + 1) % n; return [U[i * 2], U[i * 2 + 1]] }, Math.abs(Math.round(seme * 2.3)), true), dove, gira) }
/** Briciole irregolari sparse sul legno: centro [x, z], quanto si spargono. */
const briciole = (n, [cx, cz], [lx, lz], seme = 0) => Array.from({ length: n }, (_, i) => { const l = 0.0012 + 0.0022 * caso(i * 3 + seme) ** 2; return dadino(l, i % 3 ? '#8a5a2e' : '#4f2c14', [cx + (caso(i + seme) * 2 - 1) * lx, 0.018 + l * 0.3, cz + (caso(i * 5 + seme) * 2 - 1) * lz], [i, i * 2, i * 3], [1.2, 0.65, 0.9], { ruvido: 0.88 }) })
/** Pane di segale tagliato: ogni fetta un po' diversa. */
const paneNero = (dove, gira, seme, k = [1, 1, 1]) => poni(vero(tornio([[0.0005, -0.0042], [0.027, -0.0042], [0.0302, -0.0016], [0.0302, 0.0016], [0.027, 0.0042], [0.0005, 0.0042]], { lati: 52, giri: 20, storto: (a, v, r) => r * (1 + 0.05 * Math.sin(a * 2 + seme) + 0.025 * Math.sin(a * 5 + seme * 2) + 0.012 * Math.sin(a * 11 + seme)) }), 'segale', (x, y, z) => [x, z], seme), dove, gira, k)
/** Un coccio di Schüttelbrot: orlo rotto da un lato, tondo dall'altro. */
const coccio = (R, apre, dove, gira, seme) => poni(vero(velo((u, v) => { const a = u * TAU, giro = [Math.cos(a), Math.sin(a)], q = v < 0.42 ? v / 0.42 : v < 0.58 ? 1 : (1 - v) / 0.42, su = v < 0.5 ? -1 : 1, l = R * (Math.abs(((a + PI) % TAU) - PI) < apre ? 1 + 0.02 * Math.sin(a * 9) : 0.52 + 0.12 * Math.abs(Math.sin(a * 2.5 + seme)) + 0.05 * caso(Math.floor(a * 6) + seme)), x = giro[0] * l * q, z = giro[1] * l * q; return [x, su * 0.0013 * (v > 0.42 && v < 0.58 ? (v - 0.42) / 0.08 * su - su : 1) + 0.003 * (nuvole(x * 70 + seme, z * 70, 1, 2) - 0.5), z] }, 56, 22), 'schuettel', (x, y, z) => [x, z], seme), dove, gira)

/** La frolla sul piattino, con la marmellata. */
const FROLLA = () => poni(materia(tornio([[0.0005, 0], [0.0125, 0], [0.0145, 0.0035], [0.0125, 0.0072], [0.007, 0.0078], [0.0062, 0.0062], [0.0005, 0.0062]], { lati: 60, giri: 34, storto: (a, v, r) => r * (1 + 0.07 * Math.cos(a * 9)) }), (x, y, z) => (Math.hypot(x, z) < 0.0066 && y > 0.004 ? lin('#a80f1c') : mescola(lin('#d99a48'), lin('#f0c77d'), rumore(x * 500, y * 500, z * 500))), { tipo: 'pasta', ruvido: 0.62 }), [-0.054, 0.0125, 0.022], [0.1, 0, 0.14])

const FATTI = {
  bombardino: () => ({
    l: [materia(tornio([[0.001, 0.0135], [0.0265, 0.0135], [0.0285, 0.017], [0.0302, 0.055], [0.0315, 0.1], [0.0317, 0.108], [0.001, 0.108]], { lati: 56, giri: 44 }), (x, y) => mescola(lin('#e06c00'), lin('#ffac0a'), liscia(0.015, 0.1, y)), { ruvido: 0.3 })], liquido: { y0: 0.0135, y1: 0.103, r: 0.0315, sopra: '#ffcf52', scende: 0.07 },
    g: [panna(0.031, 0.1), ...polvere(150, 0.024, (x, z) => 0.1 + 0.031 * 1.25 * (1 - (Math.hypot(x, z) / 0.0315) ** 1.6) + 0.0008, '#6b330e'), poni(materia(tornio([[0.0025, 0], [0.0042, 0.002], [0.0042, 0.123], [0.0025, 0.125]], { lati: 18, duro: true }), (x, y) => (Math.sin(y * 300 + Math.atan2(x, 1) * 40) > 0 ? lin('#c97b2d') : lin('#a75c1c')), { tipo: 'pasta', ruvido: 0.7 }), [0.001, 0.039, 0.014], [-0.6, 0, -0.12])] /* la cannuccia pende dalla parte opposta alle labbra: bevendo toccava la maschera */,
    v: [tornio([[0.001, 0.002], [0.027, 0.002], [0.031, 0.004], [0.0318, 0.012], [0.0335, 0.06], [0.0352, 0.12], [0.0358, 0.1235], [0.035, 0.1235], [0.0322, 0.06], [0.0302, 0.0135], [0.001, 0.012]], { lati: 56, giri: 50 }), manico(0.033, 0.022, 0.1, 0.037, 0.0054)],
  }),
  grappa: () => ({
    // il calice da grappa, e accanto un fiore di genziana
    l: [materia(tornio([[0.0005, 0.0555], [0.01, 0.058], [0.0157, 0.0655], [0.0205, 0.079], [0.0202, 0.09], [0.0005, 0.09]], { lati: 48, giri: 30 }), (x, y) => mescola(lin('#c98f12'), lin('#f2cd52'), liscia(0.055, 0.084, y)), { tipo: 'vetro', ruvido: 0.05 })], liquido: { y0: 0.0555, y1: 0.0835, r: 0.02, sopra: '#f0cf62' },
    a: [poni(materia(velo((u, v) => { const a = -u * TAU, petalo = Math.abs(Math.cos(a * 2.5)) ** 0.7, apre = liscia(0.42, 1, v), r = 0.0045 + 0.005 * v + apre * (0.008 + 0.0125 * petalo); return [Math.cos(a) * r, 0.03 * v - apre * apre * 0.007 * (1 - 0.4 * petalo), Math.sin(a) * r] }, 90, 40), (x, y, z) => { const r = Math.hypot(x, z); return mescola(lin('#dfe6ff'), mescola(lin('#1c2fc4'), lin('#4f6bff'), rumore(x * 500, y * 200, z * 500)), liscia(0.004, 0.0105, r + y * 0.12)) }, { ruvido: 0.5, doppio: true }), [0.043, 0.004, 0.024], [0.55, 0, -0.5]),
      foglia(0.045, 0.0085, '#3f7d2c', [0.036, 0.009, 0.026], [0, 1.9, 0]), foglia(0.04, 0.008, '#4c8c34', [0.04, 0.008, 0.026], [0, -0.35, 0])],
    v: [tornio([[0.0005, 0.0025], [0.021, 0.0008], [0.0225, 0.002], [0.019, 0.004], [0.006, 0.0075], [0.0032, 0.014], [0.0028, 0.03], [0.0034, 0.044], [0.0085, 0.0525], [0.017, 0.062], [0.0222, 0.079], [0.0212, 0.098], [0.0196, 0.115], [0.0199, 0.1165], [0.0204, 0.098], [0.0212, 0.079], [0.016, 0.063], [0.0005, 0.0545]], { lati: 56, giri: 84 })],
  }),
  brule: () => ({
    p: [materia(tornio([[0.001, 0.002], [0.029, 0.002], [0.0335, 0.004], [0.0355, 0.011], [0.0372, 0.045], [0.0392, 0.0885], [0.0386, 0.0915], [0.0368, 0.0895], [0.0352, 0.045], [0.033, 0.013], [0.001, 0.011]], { lati: 72, giri: 90 }), (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, z); if (y > 0.0875 || (r < 0.0372 && y > 0.02 && nx * x + nz * z < 0)) return lin('#fbf3e4'); return (y > 0.0085 && y < 0.011) || (y > 0.079 && y < 0.0815) ? lin('#fff6ec') : lin('#b5121b') }, { ruvido: 0.13 }),
      ...Array.from({ length: 36 }, (_, i) => { const riga = Math.floor(i / 12), a = ((i % 12) + (riga % 2) * 0.5) / 12 * TAU, y = 0.025 + riga * 0.0205, r = 0.0361 + 0.0353 * (y - 0.011) / 0.9; return poni(materia(pallina(1, 22, 12), '#fff6ec', { ruvido: 0.13 }), [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0], [0.0007, 0.0046, 0.0046]) }),
      manico(0.037, 0.013, 0.082, 0.037, 0.0062, '#b5121b', { ruvido: 0.13 })],
    l: [materia(tornio([[0.0005, 0.0112], [0.0325, 0.0132], [0.0347, 0.045], [0.0365, 0.087], [0.0005, 0.087]], { lati: 56, giri: 30 }), '#3d0510', { ruvido: 0.06 })], liquido: { y0: 0.0112, y1: 0.0798, r: 0.0357, sopra: '#560a18', scende: 0.05 },
    g: [agrume(0.0215, '#ee7d12', '#ff9f2a', [0.01, 0.0835, 0.012], [0.16, 0.4, 0.1]),
      poni(materia(velo((u, v) => { const a = u * TAU * 1.45, r = 0.0052 - 0.0016 * a / 9; return [Math.cos(a) * r, (v - 0.5) * 0.09, Math.sin(a) * r] }, 44, 14, false), (x, y, z) => mescola(lin('#5e2c12'), lin('#a3602f'), nuvole(x * 260, y * 60, z * 260, 3)), { tipo: 'legno', ruvido: 0.75, scala: 5, doppio: true }), [-0.013, 0.105, -0.007], [0.2, 0, 0.38]),
      ...[0, 1, 2].map((i) => { const a = i * 2.2 + 1; return poni(materia(velo((u, v) => { const w = -u * TAU, r = 0.0068 * (0.42 + 0.58 * Math.abs(Math.cos(w * 4)) ** 1.4), b = (v - 0.5) * PI; return [Math.cos(w) * r * Math.cos(b), Math.sin(b) * 0.0017, Math.sin(w) * r * Math.cos(b)] }, 64, 10), '#5b2a10', { ruvido: 0.6 }), [Math.cos(a) * 0.021 - 0.004, 0.081, Math.sin(a) * 0.019 - 0.008], [0, i, 0]) })],
  }),
  cioccolata: () => ({
    a: [materia(tornio([[0.001, 0.004], [0.028, 0.0035], [0.031, 0], [0.034, 0.003], [0.058, 0.0082], [0.073, 0.0145], [0.0755, 0.0162], [0.0735, 0.0172], [0.056, 0.0115], [0.032, 0.0082], [0.029, 0.0088], [0.001, 0.0082]], { lati: 72, giri: 60 }), (x, y, z) => { const r = Math.hypot(x, z); return r > 0.0705 && r < 0.0735 && y > 0.013 ? lin('#b3241d') : lin('#fbf7ee') }, CERAMICA), FROLLA()],
    p: [materia(tornio([[0.001, 0.0085], [0.02, 0.0085], [0.0225, 0.0095], [0.024, 0.014], [0.034, 0.025], [0.0425, 0.044], [0.0462, 0.0685], [0.047, 0.0712], [0.0452, 0.0712], [0.0408, 0.046], [0.032, 0.028], [0.001, 0.0165]], { lati: 72, giri: 72 }), (x, y) => (y > 0.0655 && y < 0.0695 ? lin('#b3241d') : lin('#fbf7ee')), CERAMICA), manico(0.041, 0.022, 0.063, 0.028, 0.0042, '#fbf7ee', CERAMICA)],
    l: [materia(tornio([[0.0005, 0.0168], [0.031, 0.0285], [0.0402, 0.046], [0.0446, 0.069], [0.0005, 0.069]], { lati: 56, giri: 30 }), '#35160a', { ruvido: 0.14 })], liquido: { y0: 0.0168, y1: 0.0637, r: 0.043, sopra: '#47200f', scende: 0.03 },
    g: [panna(0.0295, 0.0615, 1.2), ...polvere(170, 0.023, (x, z) => 0.0615 + 0.0295 * 1.2 * (1 - (Math.hypot(x, z) / 0.03) ** 1.6) + 0.0008, '#4d210c', 0.001, 5)],
  }),
  te: () => ({
    l: [materia(tornio([[0.001, 0.0095], [0.026, 0.0095], [0.028, 0.0125], [0.0295, 0.045], [0.031, 0.0795], [0.0318, 0.09], [0.001, 0.09]], { lati: 56, giri: 44 }), (x, y) => mescola(lin('#9a3502'), lin('#ef8412'), liscia(0.01, 0.08, y)), { tipo: 'vetro', ruvido: 0.08 })], liquido: { y0: 0.0095, y1: 0.0808, r: 0.0308, sopra: '#d97a1a', scende: 0.06 },
    g: [agrume(0.0195, '#f5c81e', '#ffe36a', [0.006, 0.0845, 0.004], [0.14, 0, 0.1])],
    p: [
      materia(filo([[0.012, 0.07, 0.02], [0.026, 0.093, 0.021], [0.0315, 0.0985, 0.0215], [0.0345, 0.085, 0.022], [0.0352, 0.058, 0.0225]], 0.0005, 6, 40), '#f5f1e6', { ruvido: 0.9 }), poni(materia(pezzo(0.017, 0.021, 0.0011, 0.0005), (x, y) => (Math.hypot(x, (y + 0.001) * 0.8) < 0.0045 ? lin('#fff8e6') : lin('#25874a')), { ruvido: 0.85 }), [0.0362, 0.048, 0.0226], [0, PI / 2 - 0.55, 0.03])],
    v: [tornio([[0.001, 0.001], [0.026, 0.001], [0.0295, 0.003], [0.0305, 0.01], [0.032, 0.05], [0.034, 0.099], [0.0346, 0.102], [0.0336, 0.1022], [0.0312, 0.05], [0.0292, 0.01], [0.001, 0.0085]], { lati: 56, giri: 50 }), manico(0.0315, 0.018, 0.088, 0.036, 0.0046)],
  }),
  strudel: () => {
    // la fetta: sfoglie una sull'altra, tostate dove il forno ha preso, aperte ai lati sul ripieno
    const forma = (u, v, k = 1) => { const a = u * TAU, z = (v - 0.5) * 0.094, X = 0.034 * k, Y = 0.0235 * k, e = 2 / 2.7, c = Math.cos(a), s = Math.sin(a), piega = 1 + 0.018 * Math.sin(z * 150 + a * 2) + 0.03 * (nuvole(c * 2 + 5, z * 30, s * 2, 3) - 0.5); return [Math.sign(c) * Math.abs(c) ** e * X * piega, Math.max(-0.0205, Math.sign(s) * Math.abs(s) ** e * Y * piega + 0.0022 * Math.sin(z * 70)), z] }
    const pasta = (k, lungo) => materia(velo((u, v) => { const q = forma(u, v, k); q[2] *= lungo; return q }, 88, 60), (x, y, z) => { const m = nuvole(x * 60, y * 60, z * 60, 3), t = liscia(-0.012, 0.022, y); let q = mescola(lin('#e2b069'), lin('#a9591a'), t * 0.5 + m * 0.7 - 0.12); return mescola(q, lin('#fffdf8'), liscia(0.017, 0.0225, y) * liscia(0.3, 0.52, nuvole(x * 190 + 3, z * 190, 2, 3)) * 0.96) }, { tipo: 'pasta', ruvido: 0.5, scala: 0.7 })
    const testa = (l) => materia(velo((u, v) => { const q = forma(u, 0.5, 0.985 * v), g = (nuvole(q[0] * 130 + 9 * l, q[1] * 130, l, 3) - 0.5) * 0.009; return [q[0], q[1], l * (0.0452 + g)] }, 72, 26), (x, y) => { const giro = Math.sin(Math.hypot(x, y * 1.4) * 900 + Math.atan2(y, x)), m = nuvole(x * 150 + 4 * l, y * 150, 3, 3); return m > 0.63 ? lin('#3d1a0e') : mescola(giro > 0.86 ? lin('#c68439') : lin('#e9b851'), lin('#f9e4a4'), m * 1.1) }, { tipo: 'pasta', ruvido: 0.28, doppio: true })
    const mela = Array.from({ length: 16 }, (_, i) => { const l = i % 2 ? 1 : -1, a = caso(i) * TAU, r = Math.sqrt(caso(i * 3)) * 0.0165; return i % 5 === 0 ? materia(pallina((x, y, z) => 0.0042 * (1 + 0.25 * (nuvole(x * 4 + i, y * 4, z * 4, 2) - 0.5)), 20, 14), '#2c1109', { ruvido: 0.35 }).translate(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.75, l * 0.0475) : poni(materia(pezzo(0.013, 0.0085, 0.008, 0.0028), (x, y) => mescola(lin('#dfa53c'), lin('#fff0ba'), 0.5 + 60 * y), { tipo: 'pasta', ruvido: 0.24 }), [Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.75, l * 0.0465], [caso(i) * 3, i, caso(i * 5)]) })
    const fetta = fondiMaterie([pasta(1, 1), testa(1), testa(-1), mela]); poni(fetta, [-0.006, 0.0322, -0.008], [0, 1.15, 0])
    return { t: [{ g: fetta, asse: [Math.sin(1.15), 0, Math.cos(1.15)], da: 0.036, a: -0.06, che: 2, dentro: '#e9b851' }], p: [piatto(), panna(0.0195, 0.0115, 1.15).translate(0.052, 0, 0.044), ...Array.from({ length: 6 }, (_, i) => materia(pallina((x, y) => 0.0058 * (1 - 0.12 * liscia(0.75, 1, y)), 26, 18), (x, y) => mescola(lin('#8f0a1f'), lin('#d92338'), 0.5 + y * 70), { ruvido: 0.12 }).translate(-0.036 + (i % 3) * 0.0128 + 0.004 * caso(i), 0.0152 + (i === 4 ? 0.008 : 0), 0.05 + Math.floor(i / 3) * 0.0115)), foglia(0.02, 0.0065, '#3f8d3a', [-0.02, 0.021, 0.062], [0.2, 2.2, 0]), foglia(0.018, 0.006, '#4f9c42', [-0.018, 0.021, 0.061], [0.2, 0.9, 0]), ...polvere(240, 0.092, (x, z) => 0.0092 + Math.max(0, Math.hypot(x, z) - 0.06) * 0.2 + 0.0006, '#ffffff', 0.0008, 9)] }
  },
  canederli: (v = 0) => ({
    t: TRE.map(([R, c, s]) => ({ g: canederlo(R * (1 + 0.05 * (caso(s + v * 13) - 0.5)), c, s + v * 10), asse: [0.86, 0.34, 0.38], da: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 + 0.033, a: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 - 0.034, che: 5, dentro: '#ecca8c' })),
    // in fondo, sotto il brodo: le briciole che si vedono solo alla fine
    p: [ciotola(true), ...Array.from({ length: 26 }, (_, i) => { const a = caso(i * 3 + v) * TAU, r = 0.012 + 0.034 * Math.sqrt(caso(i * 7 + v)), l = 0.0016 + 0.0026 * caso(i * 5), y = 0.0125 + 0.0095 * (r / 0.052) ** 1.6; return dadino(l, i % 5 === 0 ? '#a83a34' : i % 5 === 1 ? '#4f8f33' : i % 2 ? '#dcae68' : '#b98343', [Math.cos(a) * r, y + l * 0.3, Math.sin(a) * r], [i, i * 2, i * 3], [1.2, 0.7, 1], { ruvido: 0.22 }) })],
    l: [materia(tornio([[0.0005, 0.0128], [0.0515, 0.0224], [0.0684, 0.0412], [0.0762, 0.06], [0.0005, 0.06]], { lati: 48, giri: 8 }), '#b4701c', { ruvido: 0.05 })], liquido: { y0: 0.0135, y1: 0.0458, r: 0.0708, sopra: '#dfae62', che: 7, scende: 0.034, seme: v * 3.7 }, cala: 0.8,
    g: Array.from({ length: 30 }, (_, i) => { const a = caso(i + v * 31) * TAU, r = 0.066 * Math.sqrt(caso(i * 5 + v * 17)), x = Math.cos(a) * r, z = Math.sin(a) * r; return TRE.some(([R, c]) => Math.hypot(x - c[0], z - c[2]) < R + 0.0012) ? null : erba([x, 0.0462, z], [1.45, i, 0.2]) }).filter(Boolean),
    prese: TRE.flatMap(([R, c], i) => [0, 1].map((q) => ({ modo: 'cucchiaio', punto: [c[0] + R * (0.45 - 0.9 * q), c[1] + R * 0.35, c[2] + R * 0.2], verso: [0.55, 0.78, 0.3], da: (i + q / 2) / 3, a: (i + (q + 1) / 2) / 3, pezzo: 'boccone' }))),
  }),
  tagliere: (v = 0) => { const c = (n) => caso(n + v * 17), cacio = (i) => { const q = pezzo(0.0085 + 0.002 * c(i), 0.032, 0.046, 0.0014); return poni(vero(q, 'formaggio', (x, y, z) => [z, y], i + v * 3), [0.004 + i * 0.0125, 0.0346 - 0.0014 * i, -0.042 + 0.003 * c(i + 4)], [0, 0.10 * (c(i + 8) - 0.3), -0.18 - 0.08 * i]) }
    const pane = [[0.030, 0.0242, 0.036, 0.10, 0.2, 0.05, [1.16, 1, 0.94]], [0.056, 0.0278, 0.031, 0.05, 1.1, 0.22, [1.1, 1, 0.9]], [0.082, 0.0305, 0.036, 0.12, 2.3, 0.25, [1.13, 1, 0.92]]].map(([x, y, z, a, b, d, k], i) => paneNero([x, y, z], [a, b, d], i + v * 3, k))
    return { m: tavola,
      f: Array.from({ length: 7 }, (_, i) => speck([-0.069 + (i % 2) * 0.009 + 0.004 * c(i), 0.0182 + 0.0014 * i, -0.048 + i * 0.0152], [0.10 + 0.03 * c(i + 2), 0.16 * Math.sin(i * 2 + v), 0], i * 1.7 + v)),
      p: [tagliereLegno(),
        coccio(0.036, 1.1, [-0.004, 0.0212, 0.047], [0.05, 2.5 + v, 0.03], 2 + v), coccio(0.031, 0.9, [0.012, 0.0247, 0.052], [0.14, 0.7, 0.10], 5 + v),
        // cetriolini sott'aceto: bitorzoli, punta chiara, lucidi d'aceto
        ...[0, 1, 2].map((i) => poni(materia(velo((a, b) => { const w = -a * TAU, r = (0.0056 + 0.0009 * c(i)) * Math.sin(PI * (0.05 + 0.9 * b)) ** 0.5 * (1 + 0.16 * (rumore(Math.cos(w) * 4 + i, b * 16, Math.sin(w) * 4) - 0.4)); return [Math.cos(w) * r + 0.005 * Math.sin(b * 3 + i), Math.sin(w) * r, (b - 0.5) * (0.036 + 0.006 * c(i + 3))] }, 26, 34), (x, y, z) => mescola(mescola(lin('#33480f'), lin('#7d8f2c'), nuvole(x * 260 + i, y * 260, z * 120, 3)), lin('#b9b862'), liscia(0.012, 0.02, Math.abs(z)) * 0.6), { ruvido: 0.16 }), [0.093 + i * 0.0112, 0.0238 + (i === 1 ? 0.0012 : 0), -0.040 + i * 0.004], [0, 0.22 * i - 0.25, 0])),
        // burro col segno del coltello e rafano grattugiato
        poni(vero(pezzo(0.024, 0.013, 0.019, 0.0026), 'burro', (x, y, z) => [x, z + y]), [0.076, 0.0243, -0.021], [0, 0.35, 0.03]),
        ...Array.from({ length: 30 }, (_, i) => { const a = c(i) * TAU, r = 0.0105 * Math.sqrt(c(i * 3 + 1)), l = 0.006 + 0.006 * c(i * 5); return poni(materia(velo((u, t) => { const w = u * TAU; return [Math.cos(w) * 0.0006, Math.sin(w) * 0.00035 + 0.0022 * Math.sin(t * PI), (t - 0.5) * l] }, 5, 5), i % 4 ? '#f2ead2' : '#e2d3a8', { ruvido: 0.42 }), [0.108 + Math.cos(a) * r, 0.0184 + 0.0055 * (1 - r / 0.0105) * c(i * 7) + 0.0004, 0.006 + Math.sin(a) * r], [0.4 * (c(i * 9) - 0.5), i * 2.4, 0.5 * (c(i * 11) - 0.5)]) }),
        ...briciole(16, [0.045, 0.045], [0.07, 0.022], v)],
      // quello che sparisce mangiando: a metà e verso la fine
      r: [{ fino: 0.45, g: [cacio(3), cacio(2), pane[2]] }, { fino: 0.8, g: [cacio(1), pane[1]] }, { fino: 0.97, g: [cacio(0), pane[0]] }],
      prese: Array.from({ length: 7 }, (_, i) => ({ modo: 'dita', punto: [-0.028 + (i % 2) * 0.009, 0.0245 + 0.0014 * i, -0.048 + i * 0.0152], verso: [0, 1, 0], pezzo: 'fetta', n: i })).reverse().map((q, i) => ({ ...q, da: i / 7, a: (i + 1) / 7 })) }
  },
  // quello che resta dopo
  piatto: () => ({ p: [piatto()] }),
  ciotola: () => ({ p: [ciotola(), materia(tornio([[0.0485, 0.0232], [0.047, 0.0226], [0.0005, 0.0222]], { lati: 48, duro: true }), '#b56a12', { ruvido: 0.05 }), poni(cucchiaio(), [0.028, 0.056, 0.012], [0.62, -1.9, 0])] }),
  asse: () => ({ m: tavola, p: [tagliereLegno(), ...briciole(30, [0.03, 0.02], [0.09, 0.045], 3), ...briciole(9, [-0.06, 0], [0.04, 0.05], 8), ...Array.from({ length: 5 }, (_, i) => poni(materia(velo((u, t) => { const w = u * TAU; return [Math.cos(w) * 0.0009, Math.sin(w) * 0.0004 + 0.0006 * Math.sin(t * 5), (t - 0.5) * 0.014] }, 6, 8), i % 2 ? '#3b160e' : '#e6c3a6', { ruvido: 0.3 }), [-0.09 + 0.018 * i, 0.0186, 0.03 * Math.sin(i * 2.3)], [0, i * 1.9, 0]))] }),
  boccone: () => ({ p: [cucchiaio()], b: [materia(pallina((x, y, z) => 0.0145 * (1 + 0.2 * (nuvole(x * 3, y * 3, z * 3, 3) - 0.5)), 36, 24), (x, y, z) => mescola(lin('#b87a34'), lin('#f1d08f'), nuvole(x * 160, y * 160, z * 160, 3) * 1.2), { tipo: 'pasta', ruvido: 0.45 }).translate(0, 0.009, 0.062)] }),
  forchetta: () => ({ p: [forchetta()], b: [materia(pallina((x, y, z) => 0.0125 * (1 + 0.3 * (nuvole(x * 3 + 4, y * 3, z * 3, 3) - 0.5)) * (Math.abs(y) > 0.6 ? 0.82 : 1), 32, 22), (x, y, z) => (nuvole(x * 200, y * 200, z * 200, 3) > 0.64 ? lin('#4a2412') : mescola(lin('#c98a3c'), lin('#f6dd9c'), nuvole(x * 130, y * 130, z * 130, 3) * 1.25)), { tipo: 'pasta', ruvido: 0.34 }).translate(0, 0.0065, 0.071)] }),
  /** Una fetta di speck da sola, con l'origine nel mezzo: quella che si prende con le dita. */
  fetta: () => ({ t: [{ g: speck([0, 0, 0], [0, 0, 0], 3.4), asse: [1, 0, 0], da: 0.05, a: -0.03, morso: 0.003, che: 6, dentro: '#a8323a' }] }),
  stecca: () => {
    // la carta strappata sulla stagnola, e i quadretti
    const carta = (x, y, z) => (z < 0.0035 + 0.003 * Math.sin(x * 400) ? lin('#efe5d2') : z > 0.02 && z < 0.043 ? (z < 0.0215 || z > 0.0415 ? lin('#e6b84e') : lin('#5a1118')) : lin('#8f1822'))
    const q = Array.from({ length: 12 }, (_, i) => { const x = (i % 3 - 1) * 0.0186, z = -0.012 - Math.floor(i / 3) * 0.0186; return i === 11 ? null : poni(materia(velo((u, v) => { const X = (u - 0.5) * 2, Z = (v - 0.5) * 2, b = Math.max(Math.abs(X), Math.abs(Z)), h = 0.0062 * (1 - liscia(0.74, 1, b)) + 0.0007 * (1 - liscia(0.45, 0.6, b)) * -1; return [X * 0.0091, 0.0052 + h, -Z * 0.0091] }, 26, 26, false), (a, y) => mescola(lin('#32130a'), lin('#5d2c17'), liscia(0.005, 0.011, y)), { ruvido: 0.26 }), [x, 0, z]) }).filter(Boolean)
    return { t: [{ asse: [0, 0, -1], da: 0.09, a: -0.004, morso: 0.004, che: 3, dentro: '#4a2213' }], p: [materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.16, r = nuvole(c * 2, v * 9, s * 2, 3) - 0.5; return [Math.sign(c) * Math.abs(c) ** e * (0.031 + 0.0012 * r), 0.0065 + Math.sign(s) * Math.abs(s) ** e * (0.0062 + 0.0014 * r), 0.002 + v * 0.072 + (v < 0.01 ? 0.003 * Math.sin(u * 60) : 0)] }, 80, 40), carta, { ruvido: 0.42 }), poni(materia(pezzo(0.0615, 0.0125, 0.003, 0.0014), '#8f1822', { ruvido: 0.42 }), [0, 0.0065, 0.074]),
      materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), r = nuvole(c * 6 + 3, v * 7, s * 6, 3) - 0.5, ap = 1 + 0.16 * v; return [Math.sign(c) * Math.abs(c) ** 0.18 * (0.0295 + 0.0035 * r) * ap, 0.0062 + Math.sign(s) * Math.abs(s) ** 0.18 * (0.0052 + 0.0045 * r * v) * ap, 0.004 - v * (0.012 + 0.006 * nuvole(c * 5, s * 5, 7, 2))] }, 110, 14), '#d9dee6', { ruvido: 0.28, metallo: 1 }), materia(pezzo(0.0565, 0.0085, 0.076, 0.0015), '#3a180c', { ruvido: 0.32 }).translate(0, 0.0045, -0.034 + 0.0015), ...q.filter((_, i) => i < 11)] }
  },
  barretta: () => {
    const involto = (colore, z0, z1, apre) => materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), b = Math.min(1, v * 6) * (apre ? 1 : Math.min(1, (1 - v) * 6)), r = nuvole(c * 4 + 2, v * 16, s * 4, 3) - 0.5; return [Math.sign(c) * Math.abs(c) ** 0.42 * (0.0205 + 0.003 * r), 0.0098 + Math.sign(s) * Math.abs(s) ** 0.55 * (0.0015 + 0.0085 * (apre ? Math.min(1, (1 - v) * 7) : b)) * (1 + 0.24 * r), z0 + (z1 - z0) * v + (v < 0.01 ? 0.0025 * Math.sin(u * 70) : 0)] }, 84, 60), colore, { ruvido: 0.24, metallo: 0 })
    return { t: [{ asse: [0, 0, -1], da: 0.062, a: -0.004, morso: 0.004, che: 1, dentro: '#d9a45c' }], p: [involto((x, y, z) => { const t = z + 0.25 * x; return t > 0.02 && t < 0.036 ? lin('#ffc926') : t > 0.0385 && t < 0.0415 ? lin('#ffffff') : z < -0.0005 ? lin('#d9e6dc') : lin('#0f8f45') }, -0.003, 0.07, true), materia(velo((u, v) => [(u - 0.5) * 0.043, 0.0098 + 0.0008 * Math.sin(u * 90), 0.069 + v * 0.011 + (v > 0.9 ? 0.0012 * (Math.floor(u * 24) % 2) : 0)], 48, 8, false), '#0c7a3a', { ruvido: 0.24 }),
      materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.sin(PI * Math.min(1, Math.max(0.0, 0.06 + v * 1.1))) ** 0.25, r = 1 + 0.16 * (nuvole(c * 5, v * 14, s * 5, 3) - 0.5); return [Math.sign(c) * Math.abs(c) ** 0.45 * 0.0165 * k * r, 0.0095 + Math.sign(s) * Math.abs(s) ** 0.5 * 0.0078 * k * r, 0.006 - v * 0.058] }, 70, 60), (x, y, z) => mescola(lin('#a8652a'), lin('#e7bb74'), nuvole(x * 260, y * 260, z * 260, 3) * 1.2), { tipo: 'pasta', ruvido: 0.42 }),
      ...Array.from({ length: 54 }, (_, i) => { const x = (caso(i) - 0.5) * 0.026, z = -0.003 - caso(i * 3) * 0.045, t = i % 5; return poni(materia(pallina((a, b, c) => 0.0036 * (1 + 0.2 * (rumore(a * 3 + i, b * 3, c * 3) - 0.5)), 16, 10), ['#f3dfae', '#8b4d1c', '#a3141f', '#ecc985', '#3f1c0d'][t], { ruvido: t === 2 ? 0.15 : 0.5 }), [x, 0.0165 - Math.abs(x) * 0.12, z], [caso(i) * 3, i, 0.3], t === 0 || t === 3 ? [1.5, 0.42, 0.85] : [1, 0.75, 0.85]) })] }
  },
  panino: () => ({
    t: [{ asse: [-1, 0, 0], da: 0.068, a: -0.05, morso: 0.006, che: 4, dentro: '#f3dfb2' }],
    p: [materia(velo((u, v) => { const a = -u * TAU, b = v * PI / 2, r = Math.cos(b) ** 0.62, x = Math.cos(a) * r, z = Math.sin(a) * r, taglio = Math.max(0, 1 - Math.abs(((x * 2.1 + z * 0.8) % 0.62 + 0.62) % 0.62 - 0.31) * 13) * (1 - r ** 6); return [x * 0.064, 0.036 + Math.sin(b) * 0.036 * (1 - 0.12 * taglio) + 0.0012 * (nuvole(x * 4, z * 4, 1, 3) - 0.5), z * 0.0435] }, 96, 44), (x, y, z) => { const u = x / 0.064, w = z / 0.0435, r = Math.hypot(u, w), t = Math.max(0, 1 - Math.abs(((u * 2.1 + w * 0.8) % 0.62 + 0.62) % 0.62 - 0.31) * 11) * (1 - r ** 6); let q = mescola(lin('#8a4512'), lin('#d9944a'), 0.28 + 0.6 * nuvole(x * 60, y * 60, z * 60, 3) - 0.25 * liscia(0.05, 0.072, y)); return mescola(q, lin('#f6dcab'), t) }, { tipo: 'pasta', ruvido: 0.46, scala: 0.6 }),
      materia(tornio([[0.0005, 0.0005], [0.041, 0.0005], [0.0465, 0.004], [0.049, 0.012], [0.049, 0.017], [0.047, 0.018], [0.0005, 0.018]], { lati: 72, giri: 40 }), (x, y) => (y > 0.0165 ? lin('#f3dfb2') : lin('#c07c36')), { tipo: 'pasta', ruvido: 0.55 }).scale(1.3, 1, 0.885),
      // dentro: insalata, speck, formaggio che sporge
      ...[['#6fa832', '#9acb52', 0.0205, 0.0655, 0.0032, 17], ['#f0c348', '#ffe28a', 0.0265, 0.0628, 0.0009, 4], ['#8e1a22', '#e58a7c', 0.0305, 0.066, 0.0024, 11]].map(([a, b, y, r, onda, n], i) => materia(tornio([[0.0005, -0.001], [0.7, -0.0012], [1, 0], [0.7, 0.0012], [0.0005, 0.001]].map(([q, h]) => [q * r, h]), { lati: 120, giri: 22, storto: (w, v, q) => q * (1 + 0.035 * Math.sin(w * n) + 0.03 * Math.sin(w * n * 0.37 + i)) }), (x, h, z) => mescola(lin(a), lin(b), nuvole(x * 110 + i * 5, 1, z * 110, 3) * 1.2 - 0.1 + (i === 2 ? 0.5 * liscia(0.6, 0.66, nuvole(x * 60, 3, z * 200, 2)) : 0)), { ruvido: 0.32 })).map((g, i) => { const p = g.attributes.position, A = [[0.0028, 17, 0.0215], [0.0006, 4, 0.0272], [0.0022, 11, 0.0318]][i]; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), r = Math.hypot(x, z) / 0.066; p.setY(k, A[2] + p.getY(k) + A[0] * r ** 4 * Math.sin(Math.atan2(z, x) * A[1] + i) - 0.002 * r ** 8); p.setZ(k, z * 0.69) } g.computeVertexNormals(); return g })],
  }),
}
function forchetta() { // manico piatto, collo stretto, quattro rebbi che curvano
  const nastro = (x0, z0, z1, w0, w1, giu) => materia(velo((u, v) => { const a = u * TAU, z = z0 + (z1 - z0) * v, w = w0 + (w1 - w0) * v, c = Math.cos(a), s = Math.sin(a), e = v > 0.93 ? 1 - ((v - 0.93) / 0.07) ** 2 * 0.8 : 1; return [x0 + c * w * e, s * 0.0011 * e + giu(z), z] }, 18, 26), '#ffdcb0', { ruvido: 0.3, metallo: 1 }), curva = (z) => 0.004 * (z / 0.085) ** 2 - 0.0052 * Math.sin(PI * liscia(0.036, 0.1, z))
  return [nastro(0, -0.088, 0.036, 0.0058, 0.0026, curva), nastro(0, 0.034, 0.055, 0.0028, 0.0108, curva), ...[-1.5, -0.5, 0.5, 1.5].map((k) => nastro(k * 0.0058, 0.052, 0.09, 0.0017, 0.0011, curva))]
}
function cucchiaio() { return materia(velo((u, v) => { const a = u * TAU, z = -0.085 + v * 0.17, k = liscia(0.044, 0.056, z), w = (0.0042 + 0.0016 * liscia(-0.03, -0.085, z)) * (1 - k) + k * 0.0165 * Math.sqrt(Math.max(0, 1 - ((z - 0.063) / 0.0235) ** 2)) + 0.0004, c = Math.cos(a), s = Math.sin(a); return [c * w, s * 0.0011 - k * 0.005 * (1 - c * c) + 0.004 * (z / 0.085) ** 2, z] }, 32, 70), '#ffdcb0', { ruvido: 0.3, metallo: 1 }) }

const forme = new Map(), INTERI = { birra: boccaleAlBanco, thermos: borracciaDaZaino } // fatti in bevute.js, gli stessi dei personaggi
const soloForma = (g) => { for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); return g }
/** Un modello pronto da mettere in scena; la geometria è condivisa. Base a y = 0, misure vere in metri. */
export function modello(id, v = 0) {
  if (INTERI[id]) { const G = INTERI[id](); G.userData.id = id; return G }
  const nome = v ? `${id}/${v}` : id; let f = forme.get(nome); if (!f) { const q = FATTI[id](v), una = (L) => (L?.length ? fondiMaterie(L) : null), tutto = q.t && !q.t[0].g; forme.set(nome, (f = { m: q.m, r: q.r?.map((k) => ({ fino: k.fino, g: una(k.g) })), cala: q.cala, prese: q.prese, tenuta: q.tenuta, p: tutto ? null : una(q.p), v: q.v ? fondiMaterie(q.v.map(soloForma)) : null, l: una(q.l), g: una(q.g), a: una(q.a), b: una(q.b), f: q.f, liquido: q.liquido, t: q.t?.map((k) => ({ ...k, g: k.g ? fondiMaterie([k.g]) : una(q.p) })) })) }
  const G = new THREE.Group(), U = G.userData, metti = (g, m = (f.m ?? pieno)(), dove = G) => { if (!g) return null; const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (m.userData.occhio) o.onBeforeRender = occhio; dove.add(o); return o }
  U.id = id; U.variante = v; U.cala = f.cala; if (f.prese) U.prese = f.prese; if (f.tenuta) U.tenuta = f.tenuta; U.corpo = metti(f.p); U.boccone = metti(f.b); U.accanto = metti(f.a); U.fette = f.f?.map((g) => metti(g)); U.resti = f.r?.map((k) => { const o = metti(k.g); o.userData.fino = k.fino; return o }); U.tagli = f.t?.map((k) => { const due = k.che === 5, o = metti(k.g, consumabile(due ? { ...k, faccia: 'fuori' } : k)); o.userData.taglio = k; if (due) { const d = metti(k.g, consumabile({ ...k, faccia: 'dentro', piano: o.material.userData.piano }), o); d.castShadow = false; d.onBeforeRender = soloTagliato; d.onAfterRender = tuttaIntera } return o })
  if (f.l) { U.liquido = metti(f.l, consumabile({ che: f.liquido.che ?? 0, dentro: f.liquido.sopra, r: f.liquido.r, seme: f.liquido.seme })); U.liquido.userData.liquido = { ...f.liquido, h: f.liquido.y1 }; if (f.g) { U.galla = new THREE.Group(); G.add(U.galla); metti(f.g, pieno(), U.galla) } riempi(G, 1) }
  // Prima quello che sta davanti: la scheda non calcola la ciotola dove poi la coprono canederli e brodo.
  if (U.tagli && U.liquido) { for (const o of U.tagli) o.renderOrder = -3; U.liquido.renderOrder = -2; if (f.liquido.che === 7) U.liquido.castShadow = false /* la forma arriva sopra il pelo e gli farebbe ombra; la fa già la scodella */; if (U.corpo) U.corpo.renderOrder = -1 }
  if (f.v) { const g = new THREE.Mesh(f.v, vetro()); g.renderOrder = 3; G.add(g) } return G
}
/** Quanto è pieno un bicchiere, 0..1. Il pelo resta orizzontale da solo, comunque lo si pieghi; quello che galleggia scende con lui. */
export function riempi(G, v) {
  if (G.userData.riempi) return G.userData.riempi(v)
  const o = G.userData.liquido; if (!o) return; const L = o.userData.liquido; L.v = v; L.h = L.y0 + (L.y1 - L.y0) * v; o.visible = v > 0.015; const g = G.userData.galla
  if (g) { g.position.y = Math.max(-(L.scende ?? 0.05), L.h - L.y1); const q = 0.55 + 0.45 * liscia(0, 0.5, v); g.scale.set(q, L.che === 7 ? 1 : q, q); g.visible = v > 0.08 }
}
/** Di quanto bisogna piegare il bicchiere (radianti) perché quello che resta arrivi all'orlo. orlo: [altezza, raggio]. */
export const versaDi = (G, [H, R]) => { const L = G.userData.liquido?.userData.liquido; return L ? Math.min(1.42, Math.atan2(H - L.h, R)) : 0 }
/** Quanto si è mangiato, 0..1: una cosa sola o più pezzi, uno dopo l'altro. */
export function morsicato(G, k) { const T = G.userData.tagli; if (!T) return; T.forEach((o, i) => { const q = Math.min(1, Math.max(0, k * T.length - i)), c = o.userData.taglio; o.material.userData.piano.value.set(...c.asse, q > 0 ? c.da + (c.a - c.da) * q : 9); o.visible = q < 0.999; if (c.che === 5) o.castShadow = q <= 0 /* la metà già mangiata faceva ancora ombra sul taglio */ }); if (G.userData.cala) riempi(G, 1 - G.userData.cala * Math.min(1, k)) }
/** I quattro stati di chi mangia, detti per nome. */
export const STATI = { intero: 0, meta: 0.5, quasi: 0.85, avanzi: 1 }
export function stato(G, nome) { const k = STATI[nome] ?? 0, F = G.userData.fette; morsicato(G, k); if (F) F.forEach((o, i) => { o.visible = i < F.length - Math.round(k * F.length) }); for (const o of G.userData.resti ?? []) o.visible = k < o.userData.fino }

/** Una materia che si consuma: sparisce oltre un piano, e sul taglio si vede il dentro (o il pelo del liquido), con la profondità giusta. Nessun triangolo in più. */
// `faccia`: divisa in due maglie. Il fuori non fa nessun conto del taglio; il dentro scrive la distanza del taglio, sennò il brodo gli passava davanti, e si disegna solo dopo il primo morso.
function consumabile({ che = 0, dentro = '#ffffff', morso = 0, r = 0.03, seme = 0, faccia = '', piano = null }) {
  const liquido = che === 0 || che === 7
  const m = ricco(), prima = m.onBeforeCompile, U = { uPiano: (m.userData.piano = piano ?? { value: new THREE.Vector4(0, 1, 0, 9) }), uOcchio: { value: new THREE.Vector3() }, uMVP: { value: new THREE.Matrix4() }, uMondo: { value: new THREE.Matrix4() }, uVista: { value: new THREE.Matrix4() }, uNv: { value: new THREE.Vector3() }, uDentro: { value: new THREE.Color(dentro) }, uMorso: { value: morso }, uRaggio: { value: r }, uSeme: { value: seme } }; m.userData.occhio = U; m.side = faccia === 'fuori' ? THREE.FrontSide : faccia ? THREE.BackSide : THREE.DoubleSide
  m.onBeforeCompile = (s) => {
    prima(s); Object.assign(s.uniforms, U); const metti = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('[cibi]', a); s.fragmentShader = s.fragmentShader.replace(a, b) }
    metti('#include <common>', `#include <common>
      uniform vec4 uPiano; uniform vec3 uOcchio,uNv,uDentro; uniform mat4 uMVP,uMondo,uVista; uniform float uMorso,uRaggio,uSeme;
      vec4 occhiB(vec2 p,float s){ vec2 q=p*s+uSeme, c=floor(q-.5); vec4 o=vec4(0.); for(int j=0;j<2;j++) for(int i=0;i<2;i++){ vec2 k=c+vec2(float(i),float(j)), h=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5453); float R=.06+.40*h.x*h.y; vec2 d=q-k-.25-.5*h; float l=length(d), t=1.-smoothstep(R*.86,R,l); if(t>o.x) o=vec4(t,d/max(R,.01)*t,smoothstep(R*.6,R*.95,l)*t); } return o; } // gli occhi di grasso: dentro, la pendenza, l'orlo
      float denti(vec3 p){ vec3 l=abs(uPiano.x)>.5?p.zyx:p.xyz; return uMorso*(2.2*abs(sin(l.x*95.+1.))+.8*abs(sin(l.x*310.))+1.2*abs(sin(l.y*120.))-1.6); }`)
    if (che === 5) metti('float gLegno, gPasta, gVetro;', `float gLegno, gPasta, gVetro;
      float alI=0.; vec3 caI(vec3 p){ p=fract((p+61.7)*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
      vec3 impasto(vec3 p,out float ru){ // dadini di pane, crosta e speck legati dall'uovo, con l'erba tritata: gli stessi fuori e nel taglio
        vec4 g=texture2D(tGrana,p.xy*6.+p.zz*4.), e=texture2D(tGrana,p.zy*7.+p.xx*3.+.4); vec3 w=p*142.+(vec3(g.b,e.b,g.a)-.5)*1.1, c=floor(w-.5), id=c; float d1=.75, d2=.75; // otto celle invece di ventisette: le altre stanno sempre oltre .75, e fermandosi lì non resta nessun salto tra un gruppo e l'altro
        for(int k=0;k<2;k++) for(int j=0;j<2;j++) for(int i=0;i<2;i++){ vec3 q=c+vec3(float(i),float(j),float(k)), a=abs(q+.5+.5*(caI(q)-.5)-w); float d=mix(max(a.x,max(a.y,a.z)),length(a),.45); if(d<d1){ d2=d1; d1=d; id=q; } else d2=min(d2,d); }
        vec3 h=caI(id+17.), f=caI(floor(p*520.+e.a*2.)+5.); float lega=1.-smoothstep(.0,.34,d2-d1-.10*(e.a-.5));
        vec3 pane=mix(vec3(.74,.53,.27),vec3(.60,.38,.16),h.y)*(.80+.42*e.a), o=pane; ru=.34; if(h.x>.80&&h.x<.90) o=vec3(.40,.20,.07)*(.7+.6*g.a);
        if(h.x>=.90){ o=mix(vec3(.34,.07,.05),vec3(.55,.19,.14),g.a); o=mix(o,vec3(.78,.58,.44),smoothstep(.52,.62,e.b)); ru=.2; }
        o=mix(o,vec3(.54,.33,.13)*(.85+.3*g.a),lega*.5); if(f.x>.955) o=mix(o,vec3(.07,.16,.03),.85); alI=(1.-lega)*(h.x>=.90?.3:1.)+.35*e.a; return o; }`)
    metti('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if(dot(vQui,uPiano.xyz)+denti(vQui)>uPiano.w) discard;
      bool dentroT=${che === 6 || faccia === 'fuori' ? 'false' : faccia ? 'true' : '!gl_FrontFacing'}; vec3 pT=vQui; if(dentroT){ vec3 dT=vQui-uOcchio; float den=dot(uPiano.xyz,dT); if(abs(den)>1e-6){ float tT=(uPiano.w-dot(uPiano.xyz,uOcchio))/den; pT=uOcchio+dT*tT; tT=(uPiano.w-denti(pT)-dot(uPiano.xyz,uOcchio))/den; pT=uOcchio+dT*(tT>0.&&tT<1.?tT:1.); } }${che === 7 || faccia === 'dentro' ? ' vec4 mondoT=uMondo*vec4(pT+uPiano.xyz*.0006,1.);' : ''}`)
    // La grana si proietta scegliendo l'asse pixel per pixel: scelta ai vertici, dove l'asse cambia la trama si schiacciava in un triangolo e usciva una riga a zigzag.
    if (che === 5) { metti('vec4 G0=texture2D(tGrana,vGr.xy);', `vec3 mG=abs(vNq), qx=dFdx(vQui)*11.7, qy=dFdy(vQui)*11.7; bool aG=mG.x>=mG.y&&mG.x>=mG.z, bG=!aG&&mG.y>=mG.z; vec2 uG=(aG?vQui.zy:bG?vQui.xz:vQui.xy)*11.7, gx=aG?qx.zy:bG?qx.xz:qx.xy, gy=aG?qy.zy:bG?qy.xz:qy.xy; vec4 G0=textureGrad(tGrana,uG,gx,gy);`)
      metti('vec2 gx=dFdx(vGr.xy), gy=dFdy(vGr.xy);', ''); metti('texture2D(tGrana,vGr.xy+gx)', 'textureGrad(tGrana,uG+gx,gx,gy)'); metti('texture2D(tGrana,vGr.xy+gy)', 'textureGrad(tGrana,uG+gy,gx,gy)') }
    metti('gVetro=max(0.,vGr.z-2.);', 'gVetro=dentroT?0.:max(0.,vGr.z-2.); if(dentroT){ gLegno=0.; gPasta=0.; }')
    metti('#include <alphamap_fragment>', `#include <alphamap_fragment>
      float lucT=.5; vec2 pendeT=vec2(0.); if(dentroT){ vec3 a=pT*9.; vec4 g1=texture2D(tGrana,a.xy+a.zz*.7), g2=texture2D(tGrana,a.zy*2.3+.3); vec3 c=uDentro;
        ${[`float rT=length(pT.xz)/uRaggio; c*=1.+.35*smoothstep(.82,.97,rT)-.25*smoothstep(.97,1.05,rT); float bo=smoothstep(.62,.7,g1.a*.6+g2.b*.4+.25*smoothstep(.7,1.,rT)-.12); c=mix(c,c*1.5+.03,bo*.35); lucT=.2+.3*bo;`,
    `c*=.55+.9*g1.b*.6+.5*g2.a; c=mix(c,c*.5,smoothstep(.6,.72,g2.b)); lucT=.6;`,
    `vec2 e=pT.xy+pT.zz; float st=abs(fract(length(vec2(e.x,(pT.y-.032)*1.4))*150.+g1.b*1.5)-.5); c=mix(vec3(.62,.29,.07),vec3(.93,.72,.33),smoothstep(.05,.3,g1.b*.7+g2.b*.5-.2)); c=mix(c,vec3(.98,.86,.55),smoothstep(.55,.75,g2.b)); c=mix(c,vec3(.06,.018,.01),smoothstep(.6,.66,g1.a*.5+g2.b*.55)); c=mix(c,vec3(.80,.52,.2),smoothstep(.42,.5,st)*.6); lucT=.35;`,
    `c*=.8+.5*g1.a; lucT=.42;`,
    `float y=pT.y+.0016*sin(pT.z*160.)+.001*(g1.b-.5); vec3 mol=c*(.72+.42*g1.a+.2*g2.b); mol=mix(mol,mol*.62,smoothstep(.62,.74,g2.a)); c=mol; if(y>.0185&&y<.0235) c=mix(vec3(.12,.3,.03),vec3(.42,.62,.12),g2.b); else if(y>=.0235&&y<.0288) c=vec3(.93,.6,.16); else if(y>=.0288&&y<.036) c=mix(vec3(.36,.03,.04),vec3(.75,.36,.3),smoothstep(.45,.6,g2.a)); lucT=.6;`,
    `c=impasto(pT,lucT)*(.82+.30*g2.a); float buco=smoothstep(.56,.68,g1.a*.5+g2.b*.5); c*=1.-.32*buco; alI-=buco*.9; lucT=mix(lucT+.10,.2,.6*g2.g);`, '',
    `float rT=length(pT.xz)/uRaggio, fondo=clamp(1.-rT*rT,0.,1.); c=mix(vec3(.95,.80,.50),c,smoothstep(0.,.34,fondo)); c=mix(c,c*vec3(.96,.88,.74),smoothstep(.25,.95,fondo)); c*=.90+.24*g1.b; vec4 o1=occhiB(pT.xz,62.), o2=occhiB(pT.zx+.3,155.); float og=max(o1.x,o2.x*.85); c=mix(c,c*1.22+vec3(.10,.065,.012),og*.62); c=mix(c,vec3(.98,.80,.42),max(o1.w,o2.w*.7)*.30); pendeT=(o1.x>.1?o1.yz:o2.zy*.8)*.10; lucT=.035+.05*(1.-og);`][che]}
        diffuseColor.rgb=c; }${che === 5 ? ' else if(gPasta>.5){ float ru; diffuseColor.rgb=vColor.rgb*impasto(vQui,ru); lucT=ru*(.55+.45*vColor.b); }' : ''}`)
    metti('float metalnessFactor=step(1.,vGr.w);', 'float metalnessFactor=step(1.,vGr.w); if(dentroT){ roughnessFactor=lucT; metalnessFactor=0.; }' + (che === 5 ? ' else if(gPasta>.5) roughnessFactor=lucT;' : ''))
    metti('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(dentroT) normal=normalize(uNv+(viewMatrix*vec4(pendeT.x,0.,pendeT.y,0.)).xyz);' + (faccia === 'dentro' ? ' { vec3 vT=(uVista*vec4(pT,1.)).xyz, px=dFdx(vT), py=dFdy(vT), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1); normal=normalize(abs(det)*normal-sign(det)*.00022*(clamp(dFdx(alI),-.16,.16)*r1+clamp(dFdy(alI),-.16,.16)*r2)); }' : che === 5 ? ' { float hx=clamp(dFdx(alI),-.16,.16)*.00022, hy=clamp(dFdy(alI),-.16,.16)*.00022; if(!dentroT&&gPasta>.5){ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1)*faceDirection; normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)); } }' : ''))
    if (che === 6) trameVere(s)
    // L'ombra si legge dove sta davvero il pelo del brodo, o la faccia del morso: letta sul fondo usciva una macchia a quadretti.
    if (che === 7 || faccia === 'dentro') { metti('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/vDirectionalShadowCoord\[ (\w+) \]/g, '( dentroT ? directionalShadowMatrix[ $1 ] * mondoT : vDirectionalShadowCoord[ $1 ] )').replace(/getShadow\(/g, che === 7 ? 'ombraM(' : 'getShadow('))
      metti('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif' + (che === 7 ? `
      // Il brodo è torbido: l'ombra ha il bordo morbido e un po' di luce ci passa sotto.
      #define ombraM(a,b,c,d,e,f) (.28+.18*(getShadow(a,b,c,d,e,(f)+vec4(vec2(.8,2.1)/(b),0.,0.))+getShadow(a,b,c,d,e,(f)+vec4(vec2(-2.1,.8)/(b),0.,0.))+getShadow(a,b,c,d,e,(f)+vec4(vec2(-.8,-2.1)/(b),0.,0.))+getShadow(a,b,c,d,e,(f)+vec4(vec2(2.1,-.8)/(b),0.,0.))))` : '')) }
    // La mollica umida lascia passare la luce: all'ombra resta color pane, non prende solo l'azzurro del cielo.
    if (che === 5) metti('#include <aomap_fragment>', '#include <aomap_fragment>\n if(dentroT||gPasta>.5){ float lT=dot(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02)),vec3(.30,.55,.15)); reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*lT*vec3(1.22,1.,.74)*1.25,.85); }')
    if (che === 7) metti('#include <aomap_fragment>', '#include <aomap_fragment>\n if(dentroT){ float lT=dot(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02)),vec3(.30,.55,.15)); reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*lT*vec3(1.18,1.,.78)*1.15,.7); }')
    // Solo i liquidi spostano la profondità. Scriverla anche per gli altri toglieva alla scheda lo scarto di quello che è coperto.
    if (liquido || faccia === 'dentro') metti('#include <opaque_fragment>', `#include <opaque_fragment>
 gl_FragDepth=gl_FragCoord.z; if(dentroT${liquido ? `&&length(pT.xz)<uRaggio*${che ? '1.002' : '.995'}` : ''}){ vec4 cT=uMVP*vec4(pT,1.); gl_FragDepth=clamp(cT.z/cT.w*.5+.5,0.,1.); }`)
  }
  m.customProgramCacheKey = () => `consumabile${che}${faccia}`; return m
}
/** Il dentro di un boccone intero non si vede: un triangolo solo, che tiene pronto il programma. */
function soloTagliato(r, s, c, g) { occhio.call(this, r, s, c); g.setDrawRange(0, this.material.userData.piano.value.w < 9 ? Infinity : 3) }
function tuttaIntera(r, s, c, g) { g.setDrawRange(0, Infinity) }
const N1 = new THREE.Vector3(), I1 = new THREE.Matrix4(), M3 = new THREE.Matrix3()
const profili = new WeakMap()
/** Quanto è largo il recipiente a quell'altezza, dalla forma stessa del liquido. Più largo di così il pelo usciva dal fianco della scodella. */
function largo(g, h) {
  let P = profili.get(g); if (!P) { const p = g.attributes.position, R = new Map(); for (let i = 0; i < p.count; i++) { const y = +p.getY(i).toFixed(4), q = Math.hypot(p.getX(i), p.getZ(i)); if (q > (R.get(y) ?? 0)) R.set(y, q) } profili.set(g, (P = [...R].sort((a, b) => a[0] - b[0]))) }
  let i = P.findIndex(([y]) => y >= h); if (i < 0) i = P.length - 1; if (!i) return P[0][1]; const [a, A] = P[i - 1], [b, B] = P[i]; return A + (B - A) * Math.min(1, (h - a) / (b - a))
}
/** Prima di disegnare: dov'è l'occhio visto dalla cosa, e per i liquidi dov'è il pelo. */
function occhio(r, s, c) {
  const U = this.material.userData.occhio, L = this.userData.liquido; if (!U) return; I1.copy(this.matrixWorld).invert(); U.uOcchio.value.setFromMatrixPosition(c.matrixWorld).applyMatrix4(I1)
  U.uMondo.value.copy(this.matrixWorld); if (L?.che === 7) U.uRaggio.value = largo(this.geometry, L.h)
  if (L) { N1.set(0, 1, 0).transformDirection(I1); if (N1.y < 0.05) N1.y = 0.05; N1.normalize(); U.uPiano.value.set(N1.x, N1.y, N1.z, N1.y * L.h) }
  I1.multiplyMatrices(c.matrixWorldInverse, this.matrixWorld); U.uNv.value.copy(U.uPiano.value).applyMatrix3(M3.getNormalMatrix(I1)).normalize(); U.uVista.value.copy(I1); U.uMVP.value.multiplyMatrices(c.projectionMatrix, I1)
}

// ───────── Le fotografie: la scheda grafica del gioco ritrae ogni piatto una volta sola, su fondo trasparente
const foto = new Map()
let studio = null
function monta(r) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.02, 5), L = 400, g = new THREE.PMREMGenerator(r), stanza = new RoomEnvironment(); s.environment = g.fromScene(stanza, 0.03).texture; s.environmentIntensity = 0.62; g.dispose()
  const sole = new THREE.DirectionalLight(0xffe9c8, 2.7); sole.position.set(-1.4, 2.2, 1.5); const di = new THREE.DirectionalLight(0xbcd6ff, 1.3); di.position.set(2, 0.8, -1.6)
  s.add(sole, di); return { s, c, L, t: new THREE.WebGLRenderTarget(L, L, { type: THREE.HalfFloatType, samples: 4 }) }
}
/** I riflessi dello studio, per chi mette in scena i modelli dal vivo (sacca.js). */
export const riflessi = (r) => (studio ??= monta(r)).s.environment
/** L'immagine di `id` (una tela). r: il disegnatore del gioco. */
export function fotografa(r, id) {
  let k = foto.get(id); if (k) return k
  const { s, c, L, t } = (studio ??= monta(r)), o = modello(id), B = new THREE.Box3().setFromObject(o), m = B.getCenter(new THREE.Vector3()), q = B.getSize(new THREE.Vector3()), basso = q.y < q.x * 0.6, R = basso ? Math.hypot(q.x, q.z) * 0.44 : Math.max(q.y * 0.6, Math.hypot(q.x, q.z) * 0.5)
  const D = R / Math.sin(12 * PI / 180) * 0.98; c.position.set(m.x + D * 0.34, m.y + D * (basso ? 0.62 : 0.3), m.z + D * (basso ? 0.7 : 0.88)); c.lookAt(m); s.add(o); c.updateMatrixWorld()
  const prima = r.getRenderTarget(), colore = r.getClearColor(new THREE.Color()), alfa = r.getClearAlpha(), ombre = r.shadowMap.autoUpdate
  r.shadowMap.autoUpdate = false; r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); r.render(s, c)
  const d = new Uint16Array(L * L * 4); r.readRenderTargetPixels(t, 0, 0, L, L, d)
  r.setRenderTarget(prima); r.setClearColor(colore, alfa); r.shadowMap.autoUpdate = ombre; s.remove(o)
  k = document.createElement('canvas'); k.width = k.height = L; const x = k.getContext('2d'), img = x.createImageData(L, L), da = THREE.DataUtils.fromHalfFloat
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const n = ((L - 1 - j) * L + i) * 4, u = (j * L + i) * 4, a = Math.min(1, da(d[n + 3])); if (a <= 0) continue
    for (let e = 0; e < 3; e++) { const v = Math.max(0, da(d[n + e])) / a, w = v * (1 + v * 0.12) / (1 + v * 0.62) * 1.12; img.data[u + e] = 255 * Math.min(1, w <= 0.0031308 ? w * 12.92 : 1.055 * w ** (1 / 2.4) - 0.055) }
    img.data[u + 3] = 255 * a
  }
  x.putImageData(img, 0, 0); foto.set(id, k); return k
}
