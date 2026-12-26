// Le scarpe della gente: scarpone da sci ('scarponi') e pedula di cuoio coi lacci ('pedule'). Nascono dal codice, per tutti e quattro i livelli,
// nello stesso formato dei pezzi di persone-corpo.js. Una forma sola: anelli inclinati dalla suola al gambale, poi fasce, ganci e lacci appoggiati sopra.
// Misure in metri nel piede sinistro: u verso l'esterno, y dalla neve in su, w verso la punta; lo zero è sotto la caviglia. La suola sta a y = 0.
// Tinte dentro il posto degli scarponi: 0 scafo o tomaia, 1 gambale o collo, 2 accento (fasce, lacci), 3 nero (suola, bordo), 4 metallo.
import { SCALA, PASSO } from './capelli.js'
import { leveGente, ombraLeve } from './leve-gente.js'
import { TAGLIA_CORTA } from './attacco-morbido-pista.js'
import { morbidiGente, DISCO } from './morbidi-gente.js'
const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mix = (a, b, t) => a + (b - a) * t
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
/** Dove sta il piede a riposo: caviglia e quanto la punta guarda in fuori. L'articolazione delle dita serve a persone-corpo.js. */
export const PIEDE = { x: .11697, z: -.01453, gira: .25 }, DITA = { u: 0, y: .018, w: .112 }
export const nelMondo = ([u, y, w], s = 1) => { const c = Math.cos(PIEDE.gira), q = Math.sin(PIEDE.gira); return [s * (PIEDE.x + u * c + w * q), y, PIEDE.z - u * q + w * c] }

// Un anello: dietro [w, y], davanti [w, y], mezza larghezza al tallone e alla pianta, quanto è squadrato (1 ovale, .5 scatola), tinta, fin da che livello serve (3 = sempre).
// taglio: spigolo vivo; cuci: qui passa la cucitura; intacca: suola a tasselli; ponte: il fiosso alzato davanti al tacco
const A = (dw, dy, fw, fy, t, p, e, tinta, liv, x) => ({ d: [dw, dy], f: [fw, fy], t, p, e, tinta, liv, ...x })
const MODELLI = {
  pedule: { flette: true, anelli: [
    A(-.092, .000, .180, .004, .034, .047, .72, 3, 3, { intacca: .0065, tasselli: 1, ponte: .010, taglio: 1 }), A(-.097, .010, .188, .013, .038, .051, .72, 3, 1, { tasselli: 1, ponte: .004 }),
    A(-.098, .026, .190, .026, .039, .052, .72, 3, 3, { taglio: 1 }), A(-.094, .029, .185, .029, .0365, .0495, .74, 3, 0), A(-.097, .036, .187, .038, .038, .0505, .76, 3, 1), A(-.098, .048, .185, .056, .0385, .050, .78, 3, 3, { taglio: 1 }),
    A(-.0975, .050, .1835, .058, .0378, .0490, .78, 0, 0, { cuci: 1 }), A(-.096, .064, .176, .075, .037, .0465, .82, 0, 2), A(-.092, .080, .158, .089, .036, .0435, .86, 0, 1), A(-.087, .097, .131, .101, .036, .0405, .90, 0, 3), A(-.083, .113, .106, .115, .0370, .0395, .94, 0, 1, { cuci: 1 }),
    A(-.080, .130, .084, .134, .0385, .0395, .97, 0, 2), A(-.080, .148, .070, .154, .0400, .0400, 1, 0, 0), A(-.082, .166, .062, .173, .0415, .0410, 1, 0, 3, { cuci: 1, taglio: 1 }), A(-.081, .171, .063, .178, .0440, .0435, 1, 1, 1), A(-.082, .184, .064, .190, .0455, .0445, 1, 1, 0), A(-.080, .197, .061, .202, .0440, .0430, 1, 1, 3), A(-.078, .203, .054, .207, .0385, .0375, 1, 1, 1), A(-.071, .196, .046, .200, .0330, .0320, 1, 3, 2), A(-.068, .165, .042, .168, .031, .030, 1, 3, 3)] },
  scarponi: { anelli: [
    A(-.128, .000, .188, .000, .034, .036, .42, 3, 3, { ponte: .009, taglio: 1 }), A(-.131, .008, .191, .010, .036, .038, .42, 3, 0, { ponte: .003 }), A(-.130, .021, .190, .021, .0365, .038, .45, 3, 3, { taglio: 1 }),
    A(-.112, .023, .172, .023, .039, .047, .62, 3, 1, { taglio: 1 }), A(-.113, .026, .173, .026, .041, .050, .66, 0, 2), A(-.115, .040, .176, .042, .044, .0545, .70, 0, 1), A(-.114, .058, .174, .062, .046, .0560, .74, 0, 3), A(-.110, .076, .163, .080, .046, .0545, .78, 0, 1), A(-.100, .092, .143, .094, .0455, .0520, .82, 0, 2, { collo: .138 }), A(-.088, .106, .120, .108, .0460, .0500, .86, 0, 1, { collo: .106, tallone: -.084 }), A(-.080, .119, .098, .124, .0465, .0490, .90, 0, 3, { taglio: 1, collo: .094, tallone: -.077 }),
    A(-.080, .112, .096, .126, .0480, .0500, .90, 1, 1, { collo: .093, tallone: -.077 }), A(-.079, .124, .091, .138, .0490, .0505, .90, 1, 2), A(-.076, .156, .083, .166, .0490, .0495, .92, 1, 1), A(-.072, .196, .083, .202, .0490, .0490, .94, 1, 2), A(-.068, .238, .086, .236, .0490, .0490, .95, 1, 3), A(-.065, .250, .086, .246, .0480, .0480, .95, 1, 0, { taglio: 1 }), A(-.060, .246, .080, .242, .0440, .0440, .97, 3, 1), A(-.060, .262, .082, .254, .0450, .0450, 1, 3, 2), A(-.054, .268, .076, .260, .0400, .0400, 1, 3, 0), A(-.044, .240, .064, .232, .0330, .0330, 1, 3, 3)] },
}
const FATTE = new Map()
/** Il paio di scarpe a un livello, per cuci(). */
export function scarpe(nome, liv) { const k = nome + liv; let z = FATTE.get(k); if (!z) FATTE.set(k, z = fai(nome, liv)); return z }
export const SCARPE = [...Object.keys(MODELLI), 'morbidi']

// Il disco non cambia taglia con la persona. Raccordo tra le misure
// dell’attacco alla base e quelle della gamba sotto la ghetta.
export function calzataMorbida(forma,scala,bimbo,deforma) {
  const taglia=(bimbo ? TAGLIA_CORTA : 1)/scala
  const base=deforma([PIEDE.x,.09,PIEDE.z],forma)
  const si=Math.sin(PIEDE.gira), co=Math.cos(PIEDE.gira)
  const dx=si*DISCO, dz=co*DISCO
  return p=>{
    const l=p[0]<0 ? -1 : 1, x=l*p[0]-PIEDE.x-dx, z=p[2]-PIEDE.z-dz
    const punta=S(-.05,.08,x*si+z*co)
    const t=1-S(.080,.100,p[1])
    const v=1-S(.068,.102+.008*punta,p[1])
    deforma(p,forma)
    p[1]*=1+(taglia-1)*v
    p[0]=mix(p[0],l*(base[0]+x*taglia+dx),t)
    p[2]=mix(p[2],base[2]+z*taglia+dz,t)
  }
}

function fai(nome, liv) {
  if (nome==='morbidi') {
    const {V,T}=morbidiGente(liv)
    return paio(V,T)
  }
  const M = MODELLI[nome], medio = !M.flette && liv===1, vicino = !M.flette && liv===0, giro = vicino ? 30 : [36, 18, 10, 7][liv], V = [], T = [], anelli = M.anelli.filter((a) => a.liv >= liv)
  // Dove il bordo del gambetto rientra si separano le normali del
  // risvolto da quelle della parete. Restano identici i tagli lontani.
  if (!M.flette && liv<2) for (let i=1;i<anelli.length;i++) {
    // Collo del piede ribassato sotto l'orlo dei pantaloni.
    const a=anelli[i], [w,h]=a.f
    if (a.collo) anelli[i]={...a,f:[a.collo,h],d:[a.tallone??a.d[0],a.d[1]]}
    // In posizione a uovo il pantalone si tende davanti alla tibia.
    // Arretrano insieme il guscio, i ganci e il rivestimento interno.
    else if (h>.126) {
      // Sul retro la piega in curva richiede 2,5 mm al tendine.
      const k=S(.126,.162,h)
      anelli[i]={...a,f:[w-.0085*k,h],d:[a.d[0]+.0025*k*(1-S(.17,.205,h)),a.d[1]]}
    }
    if (a.d[1]<anelli[i-1].d[1]) {
      anelli[i-1]={...anelli[i-1],taglio:1}
      if (i<anelli.length-1) anelli[i]={...a,taglio:1}
    }
  }
  if (vicino) {
    // Bordo alto del battistrada in due mescole. La parte piatta per il
    // puntale dell’attacco resta a 21 mm, col medesimo sbalzo.
    anelli.splice(1,1,
      A(-.130,.006,.190,.007,.036,.038,.43,3,0,{ponte:.005,taglio:1}),
      A(-.128,.009,.188,.010,.034,.036,.43,1,0,{ponte:.003}),
      A(-.131,.013,.191,.014,.036,.038,.44,1,0,{taglio:1}))
  }
  if (medio) {
    // Conserva l’intera impronta e tutti gli anelli del collo del piede.
    // Si fondono il labbro di 3 mm, il tratto diritto del gambale e
    // il bordo sotto il calzino.
    for(let i=anelli.length-1;i>0;i--) {
      const h=anelli[i].f[1]
      if(h===.026 || h===.202 || h===.242) anelli.splice(i,1)
    }
  }
  const pesi = (y, w) => { const g = M.flette ? S(.095, .185, y) : S(.112, .150, y), d = M.flette ? S(DITA.w - .022, DITA.w + .026, w) * (1 - S(.07, .10, y)) : 0; return [1 - g - d, d, g] }
  const metti = (p, tinta, u = 0, v = 0) => { V.push({ p, n: [0, 0, 0], tinta, u, v, w: pesi(p[1], p[2]) }); return V.length - 1 }
  // un punto della scarpa: anello (anche a metà fra due) e angolo (0 = punta, PI = tallone, positivo = fuori)
  const uno = (a, f, i = 0) => { const c = Math.cos(f), s = Math.sin(f), t = (1 + c) / 2, basso = 1 - S(.05, .11, (a.d[1] + a.f[1]) / 2), dentro = s < 0 ? 1 : 0
    let w = mix(a.d[0], a.f[0], t), y = mix(a.d[1], a.f[1], t), l = mix(a.t, a.p, S(.12, .72, t)) - basso * dentro * .007 * Math.exp(-(((t - .40) / .16) ** 2)), u = Math.sign(s) * Math.pow(Math.abs(s), a.e) * l
    u -= basso * .009 * S(.55, 1, t); if (a.ponte) y += a.ponte * S(.26, .31, t) * (1 - S(.44, .56, t)); if (a.intacca && liv === 0 && (i >> 1) % 2) { const k = 1 - a.intacca / .05; u *= k; w = mix((a.d[0] + a.f[0]) / 2, w, k); y += a.intacca * 1.1 }
    if ((vicino || medio) && y>.022 && y<.11) {
      // Pianta ampia al metatarso, incavo dell’arco e calotta del
      // tallone. Il medesimo profilo funge da dima per le parti applicate.
      const k=S(.022,.044,y)*(1-S(.078,.11,y))
      const invaso=S(.13,.33,t)*(1-S(.36,.60,t))
      const punta=S(.71,.97,t)
      u *= 1 + k*(.125*S(.53,.72,t) - (.16+.04*dentro)*invaso - .15*punta)
      w -= (.009+.003*s)*punta*S(.040,.075,y)*(1-S(.091,.11,y))
      y -= (.010+.002*s)*punta*k
    }
    if ((vicino || medio) && y>.119) {
      // Caviglia stretta all’Achille e profilo svasato sul polpaccio.
      // L’incavo posteriore lascia posto alla traversa dello spoiler.
      const k=S(.119,.155,y)*(1-S(.172,.242,y))
      const retro=1-S(.08,.47,t)
      u *= 1 - k*(.082+.032*retro)
      w += .006*retro*S(.122,.151,y)*(1-S(.225,.247,y))
      y += (.010*retro - .007*S(.6,.95,t))*S(.216,.255,y)
    }
    if (!M.flette && y>.022) {
      // Sotto il labbro resta l'impronta di 320 mm della piastra. Sopra,
      // una cupola bassa e arrotondata si raccorda alla lingua concava.
      // Usiamo la stessa dima anche per le nervature e le quattro leve.
      const quota=y, punta=S(.56,.96,t), retro=1-S(.05,.46,t)
      const collo=S(.047,.108,quota)*(1-S(.155,.236,quota))
      const inclinazione=S(.154,.265,quota)
      const guscio=S(.023,.042,quota)*(1-S(.063,.116,quota))
      const arco=S(.063,.124,w)
      y-=(.013+.003*s)*S(.027,.066,quota)*arco
      w+=punta*(.004*guscio-.025*collo+.005*inclinazione)
      w+=retro*(.007*S(.026,.08,quota)-.009*S(.092,.141,quota)+.021*inclinazione)
      // Le alette del gambetto stringono alla caviglia e si aprono sul
      // polpaccio. Lo spoiler centrale è più alto e la lingua sale davanti.
      u*=1-.065*collo+.027*inclinazione
      y+=(.012*retro*retro+.018*punta*punta-.004)*S(.211,.258,quota)
    }
    return [u, y, w] }
  const fra = (r) => { r = lim(r, 0, anelli.length - 1); const i = Math.min(anelli.length - 2, Math.floor(r)), t = r - i, a = anelli[i], b = anelli[i + 1], o = anelli[i - 1] && !a.taglio ? anelli[i - 1] : a, q = anelli[i + 2] && !b.taglio ? anelli[i + 2] : b, cat = (f) => { const [w, x, y, z] = [f(o), f(a), f(b), f(q)]; return x + .5 * t * (y - w + t * (2 * w - 5 * x + 4 * y - z + t * (3 * (x - y) + z - w))) }
    return { d: [cat((n) => n.d[0]), cat((n) => n.d[1])], f: [cat((n) => n.f[0]), cat((n) => n.f[1])], t: cat((n) => n.t), p: cat((n) => n.p), e: cat((n) => n.e) } }
  const su = (r, f) => uno(fra(r), f), fuori = (r, f) => { const a = su(r, f), b = piu(su(r, f + .02), su(r, f - .02), -1), c = piu(su(r + .04, f), su(r - .04, f), -1); let n = uni(cro(c, b)); const m = su(r, 0), k = su(r, PI), q = [a[0], 0, a[2] - (m[2] + k[2]) / 2]; if (n[0] * q[0] + n[1] * .02 + n[2] * q[2] < 0) n = n.map((x) => -x); return [a, n] }
  const facce = (a, b, c) => { const f = cro(piu(V[b].p, V[a].p, -1), piu(V[c].p, V[a].p, -1)); for (const k of [a, b, c]) V[k].n = piu(V[k].n, f); T.push(a, b, c) }

  // il guscio: gli anelli uno sull'altro; dove cambia tinta o c'è uno spigolo l'anello è doppio
  const cucite = anelli.map((a, i) => (a.cuci ? i : -1)).filter((i) => i >= 0), alto = (i) => { let l = 0; for (let k = 1; k <= i; k++) l += Math.hypot(anelli[k].f[0] - anelli[k - 1].f[0], anelli[k].f[1] - anelli[k - 1].f[1]) * .5 + Math.hypot(anelli[k].d[0] - anelli[k - 1].d[0], anelli[k].d[1] - anelli[k - 1].d[1]) * .5; return l }, cuc = cucite.map(alto)
  // Sul polpaccio coperto dalla ghetta bastano dieci sezioni. Mantieni
  // i due assi di simmetria di punta e tallone e cuci il cambio di passo.
  const polpaccio=medio ? [0,2,4,6,8,9,10,12,14,16,18] : null
  const angoli = [0, .4].map((s) => Array.from({ length: giro + 1 }, (_, k) => PI + 2 * PI * (k % 2 ? k + s : k - (k && k < giro ? s : 0)) / giro)), fila = (r, a, tinta) => { let l = 0, p0 = null; const h = alto(Math.floor(r)) + (r % 1 ? (alto(Math.ceil(r)) - alto(Math.floor(r))) * (r % 1) : 0); let d = 9; for (const c of cuc) if (Math.abs(h - c) < Math.abs(d)) d = h - c
    const sezione=medio && a.f[1]>.138 ? polpaccio.map(i=>angoli[0][i]) : angoli[a.tasselli && !liv ? 1 : 0]
    return sezione.map((f, i) => { const p = uno(a, f, i); if (p0) l += Math.hypot(...piu(p, p0, -1)); p0 = p; return metti(p, tinta, l, !M.flette && liv<2 && tinta<2 ? ombraLeve(a.f[1]*1000,f-2*PI) : lim(.5 + d / .04, 0, 1)) }) }
  const lega = (a, b) => {
    const cambia=a.length!==b.length
    for(let i=0;i<b.length-1;i++){
      const k=cambia?polpaccio[i]:i
      facce(a[k],b[i],a[k+1])
      facce(a[k+1],b[i],b[i+1])
      if(cambia && polpaccio[i+1]===k+2) facce(a[k+1],b[i+1],a[k+2])
    }
  }, bordi = []
  let sotto = null; for (let i = 0; i < anelli.length; i++) { const a = anelli[i], dopo = anelli[i + 1]; let f = fila(i, a, sotto === null ? a.tinta : anelli[i].tinta); bordi.push(f)
    if (sotto) { if (liv === 0 && a.f[1] > (vicino ? .067 : .06) && a.f[1] < (vicino ? .103 : .125) && a.d[1] > anelli[i - 1].d[1]) { const m = fila(i - .5, fra(i - .5), a.tinta); lega(sotto, m); lega(m, f); bordi.push(m) } else lega(sotto, f) } else { // la pianta: dal tallone alla punta, una striscia sola
      const b = fila(i, a, 3); for (let k = 0; k < giro / 2 - .5; k++) { const x = b[k], y = b[giro - k], x1 = b[k + 1], y1 = b[giro - k - 1]; if (x1 === y1) facce(x, x1, y); else { if (k) facce(x, x1, y); facce(x1, y1, y) } } }
    if (dopo && (a.taglio || dopo.tinta !== a.tinta)) { f = fila(i, a, dopo.tinta); bordi.push(f) } sotto = f }
  for (const f of bordi) { const ultimo=V[f[f.length-1]], n = piu(V[f[0]].n, ultimo.n); V[f[0]].n = n; ultimo.n = n.slice() }

  // le cose appoggiate sopra
  // Campionare una volta il profilo anteriore e riusare i punti tra le
  // sezioni contigue. La stessa discretizzazione si applica ai lacci.
  const altezze=[]
  if (liv<2) for (let r=0;r<anelli.length-1;r+=.05) {
    const h=fra(r).f[1]
    if (h>.03 || vicino) altezze.push([r,h])
  }
  const quale = tw=>{
    let m=0,dm=9
    for (let j=0;j<altezze.length;j++) {
      const d=Math.abs(altezze[j][1]-tw)
      if (d<dm) {dm=d;m=altezze[j][0]}
    }
    return m
  }
  const tubo = (pt, r, lati, tinta) => { let prima = null; pt.forEach((p, i) => { const t = uni(piu(pt[Math.min(pt.length - 1, i + 1)], pt[Math.max(0, i - 1)], -1)), a = uni(cro(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), b = cro(t, a), q = Array.from({ length: lati }, (_, k) => { const f = 2 * PI * k / lati, rr = i && i < pt.length - 1 ? r : r * .7; return metti(piu(piu(p, a, Math.cos(f) * rr), b, Math.sin(f) * rr), tinta) }); if (prima) for (let k = 0; k < lati; k++) { const j = (k + 1) % lati; facce(prima[k], prima[j], q[k]); facce(prima[j], q[j], q[k]) } prima = q }) }
  const blocco = (h, f, [x, y, z], alza, tinta, storto = 0) => { const r = quale(h), [p, n] = fuori(r, f); let d = uni(piu(su(r, f + .03), su(r, f - .03), -1)), q = uni(cro(n, d)); if (storto) { const c = Math.cos(storto), s = Math.sin(storto), a = piu(d.map((v) => v * c), q, s); q = piu(q.map((v) => v * c), d, -s); d = a } const o = piu(p, n, alza), an = (i, j, k, m = 1) => piu(piu(piu(o, d, i * x / 2 * m), q, j * y / 2 * m), n, k * z), g = [[-1, -1], [1, -1], [1, 1], [-1, 1]], a = g.map(([i, j]) => an(i, j, 0)), b = g.map(([i, j]) => an(i, j, .75)), c = g.map(([i, j]) => an(i, j, 1, .78)), fa = (e) => { const k = e.map((v) => metti(v, tinta)); facce(k[0], k[1], k[2]); facce(k[0], k[2], k[3]) }; for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; fa([a[k], a[j], b[j], b[k]]); fa([b[k], b[j], c[j], c[k]]) } fa(c) }
  if (nome === 'pedule' && liv < 2) {
    const passi = liv ? 3 : 6, h = (k) => mix(.092, .186, Math.pow(k / passi, .86)), ap = (k) => mix(.34, .50, k / passi), sopra = (hh, f, a) => { const [p, n] = fuori(quale(hh), f); return piu(p, n, a) }
    for (let k = 0; k < passi; k++) for (const s of [-1, 1]) tubo([sopra(h(k), s * ap(k), .0008), sopra(mix(h(k), h(k + 1), .32), s * ap(k) * .38, s > 0 ? .0048 : .0030), sopra(mix(h(k), h(k + 1), .68), -s * ap(k) * .38, s > 0 ? .0030 : .0048), sopra(h(k + 1), -s * ap(k + 1), .0008)], .0021, liv ? 3 : 5, 2)
    if (!liv) { for (let k = 0; k <= passi; k++) for (const s of [-1, 1]) blocco(h(k), s * (ap(k) + .05), k > 3 ? [.0085, .0060, .0050] : [.0075, .0075, .0020], 0, 4)
      const c = sopra(h(passi), 0, .006); blocco(h(passi), 0, [.010, .008, .006], .002, 2); for (const s of [-1, 1]) { tubo(Array.from({ length: 8 }, (_, i) => { const t = i / 7, a = Math.sin(PI * t); return [c[0] + s * (.026 * a + .004), c[1] - .012 * Math.sin(PI * t) - .014 * (t - .5) * a, c[2] + .004 + .008 * a - .012 * t * a] }), .0020, 5, 2); tubo([c, [c[0] + s * .012, c[1] - .014, c[2] + .010], [c[0] + s * .017, c[1] - .032, c[2] + .014], [c[0] + s * .020, c[1] - .046, c[2] + .019]], .0020, 5, 2) } }
  }
  if (nome === 'scarponi' && liv < 2) {
    // Telaio locale in millimetri, solidale alla superficie dello scafo.
    const appoggio=(h,f)=>{
      const r=quale(h*.001), [p,n]=fuori(r,f)
      const d=uni(piu(su(r,f+.02),su(r,f-.02),-1)), q=cro(n,d)
      return (x,y,z)=>[0,1,2].map(k=>p[k]+.001*(x*d[k]+y*q[k]+z*n[k]))
    }
    // Gli anelli del guscio vengono ribaltati insieme alla suola in uscita.
    // Le leve hanno già le facce verso l'esterno nel telaio locale.
    leveGente(liv,appoggio,(p,t)=>metti(p,t,.98,.98),(a,b,c)=>facce(a,c,b))
  }
  return paio(V,T)
}

// Nel formato di persone.bin, tutti e due i piedi.
function paio(V,T) {
  const n = V.length * 2, b = new ArrayBuffer(n * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b), I = n > 65535 ? new Uint32Array(T.length * 2) : new Uint16Array(T.length * 2), c = Math.cos(PIEDE.gira), q = Math.sin(PIEDE.gira), quota = 1 / SCALA
  // da che parte guardano le facce: la suola deve guardare in giù
  let verso = 0; for (const v of V) if (v.p[1] < .012) verso += v.n[1]; verso = verso > 0 ? -1 : 1
  for (let l = 0; l < 2; l++) { const s = l ? -1 : 1; V.forEach((v, k) => { const o = (l * V.length + k) * PASSO, h = o >> 1, p = nelMondo(v.p, s), m = uni(v.n).map((x) => x * verso), nn = [s * (m[0] * c + m[2] * q), m[1], -m[0] * q + m[2] * c]; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(p[a] * quota); i8[o + 6 + a] = Math.round(nn[a] * 127) }
    u8[o + 9] = v.tinta; u16[h + 5] = Math.min(1, v.u) * 65535; u16[h + 6] = v.v * 65535; const w = v.w.map((x) => Math.round(x * 255)); w[0] += 255 - w[0] - w[1] - w[2]; const os = l ? [8, 9, 7] : [4, 5, 3]; for (let a = 0; a < 3; a++) { u8[o + 14 + a] = os[a]; u8[o + 18 + a] = w[a] } u8[o + 17] = os[0] })
    for (let k = 0; k < T.length; k += 3) { const [x, y, z] = [T[k], T[k + 1], T[k + 2]].map((i) => i + l * V.length), giusto = (verso > 0) === (s > 0); I[l * T.length + k] = x; I[l * T.length + k + 1] = giusto ? y : z; I[l * T.length + k + 2] = giusto ? z : y } }
  return { i16, i8, u8, i: I, v0: 0, n, i0: 0, m: I.length, strato: 255 }
}
