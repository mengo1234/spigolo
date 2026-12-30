// I cappelli di feltro e di pelo: tirolese col pennacchio, colbacco coi paraorecchi, testa di mucca con le corna.
// Si chiamano da cappello(tipo, colori, dettaglio) di src/berretti.js come tutti gli altri: stessa origine, stesso orlo, stesse tre finezze.
import * as THREE from 'three'
import { sottopelo } from './sottopelo.js'
import { caso } from './banco.js'
import { Pelle, fibra, pelo, peloPiano, pezzo } from './copricapi.js'
import { davanti, orlo, suTesta, versoY } from './berretti.js'

const PI = Math.PI, PI2 = PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, per = (c, k) => c.map((x) => Math.min(1, x * k))
/** Il feltro: fibre pressate a caso, un velo di peluria che prende la luce di taglio. */
let feltro_ = null
const feltro = () => feltro_ ??= (() => {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N
  const x = c.getContext('2d')
  x.fillStyle = '#e2e2e2'
  x.fillRect(0,0,N,N)
  // Sul feltro i mazzetti più lunghi sono compressi fra fibre corte.
  // Al bordo riprendiamo solo i fili che oltrepassano il tassello.
  for(let i=0;i<6200;i++){
    const a=caso(i,1)*N,b=caso(i,2)*N,g=caso(i,3)*PI2
    const l=4+12*caso(i,4), u=Math.cos(g)*l, v=Math.sin(g)*l
    x.strokeStyle=caso(i,5)>.49?'rgba(255,255,255,.55)':'rgba(82,77,74,.26)'
    x.lineWidth=i%9===0?2.75:.95
    const dx=a<18?N:a>N-18?-N:0, dy=b<18?N:b>N-18?-N:0
    x.beginPath()
    for(let j=0;j<=(dx?1:0);j++)for(let k=0;k<=(dy?1:0);k++){
      const m=a+j*dx,n=b+k*dy
      x.moveTo(m,n)
      x.quadraticCurveTo(m+u*.5+2,n+v*.5-2,m+u,n+v)
    }
    x.stroke()
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, map: t, bumpMap: t, bumpScale: 2.45, roughness: .97, specularIntensity: .17, sheen: .32, sheenRoughness: .82, sheenColor: new THREE.Color('#e2d9c6') })
})()
// Il riflesso bianco della lana su ogni pelo faceva leggere il pelo
// bruno come fili metallici. Il velluto conserva una luce di bordo più calda.
let vello_
const vello = () => vello_ ??= Object.assign(fibra().clone(), {
  sheen: .23, sheenRoughness: .78, sheenColor: new THREE.Color('#d7c6ae'), specularIntensity: .28,
})
let argento_ = null; const argento = () => argento_ ??= new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .34, metalness: .95 })
/** Pelo su una superficie p(u, v, e): a ciocche che si aprono, un po' giù per il peso. */
function* manto(peli, n, p, l, w, tinta, giu = .3, sdraia = .9, fase = 0) {
  for (let i = 0; i < n; i++) {
    if (i && i % 800 === 0) yield
    // Nella forma intermedia i ciuffi sono più larghi e meno numerosi.
    // Distribuirli uno per uno evita i buchi fra gruppi di tre.
    const fascio = w > .002 ? 1 : 3
    const m = Math.floor(i / fascio), u = lim((m * .618033989 + .5) % 1 + (caso(i, 42) - .5) * .012, 0, 1)
    const v = lim((m + .5) / Math.ceil(n / fascio) + (caso(i, 44) - .5) * .026, 0, 1)
    const a = p(u, v, 0), b = p(u, v, .01), g = p(u, v < .97 ? v + .03 : v - .03, 0), s = (v < .97 ? 1 : -1) * sdraia / (Math.hypot(g[0] - a[0], g[1] - a[1], g[2] - a[2]) || 1), d = [0, 1, 2].map((k) => (b[k] - a[k]) * 100 + (g[k] - a[k]) * (g[1] > a[1] ? -Math.abs(s) : Math.abs(s)) + (caso(m, 45 + k) - .5) * .9 + (caso(i, 48 + k) - .5) * .35), q = l * (.54 + .56 * caso(m, 51))
    // Un pelo di guardia più lungo e due fibre di sottopelo.
    // La piega laterale è comune alla ciocca, la punta si apre.
    const guardia = fascio === 3 && i % 3 === 0
    const onda = Math.sin(31*u + 7*v + 1.4*Math.sin(v*11) + fase)
    const piega = q * (.21*onda + .12*(caso(i,55)-.5))
    const angolo = (u-.5)*PI2
    const luce = .86 + .26*caso(m,52) + .13*onda + (guardia ? .12 : 0)
    peli.push({ p: a, d, l: q*(guardia ? 1.17 : .91)*(fase ? .94 + .14*onda : 1),
      w: w*(guardia ? .48 : .76)*(.77 + .46*caso(i,53)), c: per(tinta(u,v,m), luce),
      giu: [piega*Math.cos(angolo), -giu*q, piega*Math.sin(angolo)] })
  }
}

export function tirolese(G, C, d, seme = 1) {
  const F = new Pelle(), giri = [128, 64, 28][d], base = lin(C.base), sec = lin(C.secondo), ter = lin(C.terzo), dove = (u) => (u - .5) * PI2, bocca = (a) => .040 - .010 * Math.max(0, -Math.cos(a)), H = .102, ORLI = new Map()
  const piede = (a, e = 0) => { const k = Math.round(a * 1e4) + ':' + e; let r = ORLI.get(k); if (!r) ORLI.set(k, r = suTesta(a, versoY(a, bocca(a)), .0075 + e)); return r }
  // la cupola: sale stringendosi, davanti due pizzichi, in cima la piega per il lungo
  const cupola = (u, v, e = 0) => {
    const a = dove(u), [x, y, z] = piede(a, e), su = lim(v / .62, 0, 1), dentro = lim((v - .62) / .38, 0, 1), curva = Math.sin(Math.min(1, dentro * 3.2) * PI / 2), pizzico = .15 * su ** 2.2 * Math.exp(-(((davanti(a) - .52) / .30) ** 2)), k = (1 - .13 * su ** 1.4 - pizzico) * (dentro ? Math.max(0, 1 - (dentro < .16 ? dentro * .55 : .088 + (dentro - .16) * 1.0857)) : 1)
    const onda = .007*Math.sin(a*7+seme+v*5)*sfuma(.08,.38,v)*sfuma(.74,.50,v)
    const X = x * (k+onda), Z = z * (k+onda) * (1 + .02 * su), piega = .030 * Math.exp(-((X / .024) ** 2)) * sfuma(.10, .045, Math.abs(Z + .004)) * sfuma(0, .5, dentro)
    return [X, y + H * su * (1 - .06 * Math.cos(a)) + .0065 * curva + .010 * dentro ** 2 - piega + .0012 * Math.sin(a * 3 + seme) * su, Z]
  }
  F.stendi(giri, [40, 22, 10][d], cupola, (u, v) => [u * 9, v * 3], (u, v) => per(base, (.68 + .47 * sfuma(.02, .16, v)) * (1 + .058*Math.sin(u*PI2*7 + v*12 + seme))), { giro: true })
  // la tesa: due strati e il bordo ripiegato, su dietro e ai lati, giù davanti
  const LARGA = .050, tesa = (u, v, e) => { const a = dove(u), [x, y, z] = piede(a), l = Math.hypot(x, z), w = LARGA * (1 + .10 * Math.cos(a)) * v, c = Math.cos(a), s = Math.abs(Math.sin(a)); return [x + x / l * w, y + e + v * v * (.026 * s ** 2 + .022 * Math.max(0, -c) - .010 * Math.max(0, c)) - .003 * v + .0014 * Math.sin(a * 5 + seme * 2) * v, z + z / l * w] }
  for (const [e, k] of [[.0016, 1], [-.0016, .6]]) F.stendi(giri, [14, 7, 3][d], (u, v) => tesa(u, v, e), (u, v) => [u * 11, v * 1.1], (u, v) => per(base, k * (.5 + .5 * sfuma(0, .3, v)) * (d === 0 && Math.abs(v - .88) < .035 ? .72 : 1)), { giro: true })
  if (d < 2) F.tubo(Array.from({ length: giri + 1 }, (_, i) => tesa(i / giri, 1, 0)), .0024, 8, (u, v) => [v * 14, u], () => per(base, .92))
  pezzo(G, F.forma(), feltro())
  // il cordone ritorto e la nappina
  const L = new Pelle(), giriC = [38, 30, 0][d], capi = [sec, sec, ter]
  if (d < 2) capi.forEach((c, k) => L.tubo(Array.from({ length: [260, 130][d] + 1 }, (_, i, n = [260, 130][d]) => { const t = i / n, q = cupola(t, .075, .0035), g = t * PI2 * giriC + k * PI2 / 3; return [q[0] * (1 + .030 * Math.cos(g)), q[1] + .0034 * Math.sin(g), q[2] * (1 + .030 * Math.cos(g))] }), .0032, 6, undefined, (u) => per(c, .7 + .3 * Math.abs(Math.sin(u * PI2)))))
  else L.stendi(giri, 2, (u, v) => cupola(u, .03 + v * .09, .005), undefined, () => sec, { giro: true })

  // il pennacchio di camoscio e la penna, infilati nel cordone dietro a sinistra
  const lato = seme % 2 ? 1 : -1, u0 = .5 + lato * .36, p0 = cupola(u0, .09, .0085), fuori = [p0[0] * 2.2, 1, p0[2] * 2.2 + .12], q = Math.hypot(...fuori), D = fuori.map((x) => x / q), peli = [], cima = [0, 1, 2].map((k) => p0[k] + D[k] * .026)
  const A = new Pelle(); A.tubo([p0, [0, 1, 2].map((k) => mis(p0[k], cima[k], .5)), cima], (v) => .0042 + .0022 * v, 10); if (d < 2) {
    // Bordo arrotolato del portapennacchio, due ghiere e un collarino.
    for (const t of [.11, .26, .91, .98]) {
      const anello = Array.from({length: 3}, (_, j) => p0.map((x, i) => mis(x, cima[i], t + .025 * (j - 1))))
      A.tubo(anello, v => .0045 + t * .0022 + .00045 * Math.sin(v * PI), d ? 8 : 16)
    }
    pezzo(G, A.forma(), argento())
  }
  const scuro = lin('#3a2c20'), chiaro = lin('#d9cdb2'), nb = [1100, 240, 60][d]
  for (let i = 0; i < nb; i++) { const g = caso(i, 61) * PI2, r = Math.sqrt(caso(i, 62)) * .62, o = [D[0] + Math.cos(g) * r, D[1] + .15 * r * Math.sin(g * 2), D[2] + Math.sin(g) * r], l = .070 * (1 - .22 * r) * (.86 + .28 * caso(i, 63)), m = Math.hypot(...o), giu = [0, -.012 * r, 0], w = [.0007, .0017, .004][d]; peli.push({ p: cima, d: o, l, w, c: per(scuro, .8 + .8 * caso(i, 64)), giu }); if (d < 2) peli.push({ p: cima.map((x, k) => x + o[k] / m * l * .8 + giu[k] * .64), d: o, l: l * .17, w: w * .9, c: per(chiaro, 1.1), giu: [0, -.006 * r, 0] }) }
  const pd = cupola(u0 - lato * .05, .09, .008), nP = [340, 110, 40][d], strisce = [lin('#e9e2d0'), lin('#4a3a2c')], asse = (t) => [pd[0] + lato * .012 * t, pd[1] + .118 * t, pd[2] + .055 * t * t]
  for (let i = 0; i < nP; i++) { const t = .16 + .84 * (i >> 1) / (nP >> 1), s = i & 1 ? 1 : -1, l = .0165 * Math.sin(Math.min(1, t * 1.02) * PI) ** .5 + .002; peli.push({ p: asse(t), d: [lato * .35 * s, .95, s * .9], l, w: [.0011, .0032, .008][d], c: strisce[Math.floor(t * 8.5) & 1], giu: [0, 0, 0] }) }
  // Il rachide collega alla corda le barbe, prima sospese sopra la tesa.
  if (d < 2) {
    const n = d ? 10 : 20
    L.tubo(Array.from({ length: n + 1 }, (_, i) => asse(i / n)), v => .00165 - .0014 * v, d ? 5 : 8, undefined, () => strisce[0])
    L.stendi(4, n, (u, v) => {
      const t = .19 + .81 * v, s = 2 * u - 1, p = asse(t)
      const l = .0105 * Math.sqrt(Math.max(0, Math.sin(v * PI)))
      return [p[0] + lato * l * .35 * s, p[1] + Math.abs(s) * l * .65, p[2] + s * l * .9]
    }, undefined, (u, v) => per(strisce[Math.floor((.19 + .81 * v) * 8.5) & 1], .75))
  }
  pezzo(G, L.forma(), fibra())
  pezzo(G, pelo(peli), vello(), d < 2)
}

// Ogni punto rientra nella stoffa alle due estremità. I fili fanno
// parte della stessa geometria e non richiedono un materiale aggiuntivo.
function cucitura(P, n, traccia, colore, r=.00042) {
  for(let i=0;i<n;i++){
    const punti=[0,.36,.72].map(t=>traccia((i+t)/n,t===.36?.0007:-.00025))
    P.tubo(punti,v=>r*(.58+.42*Math.sin(PI*v)),4,undefined,()=>colore)
  }
}

/** Colbacco e corna si fanno a passi (…Piano): col pelo intero costano due decimi di secondo, e la gente si veste mentre si gioca. */
export function colbacco(...a) { for (const _ of colbaccoPiano(...a)); }
export function corna(...a) { for (const _ of cornaPiano(...a)); }
export function* colbaccoPiano(G, C, d, seme = 1) {
  const P = new Pelle(), giri = [128, 64, 28][d], pel = lin(C.base), sopra = lin(C.secondo), scuro = per(pel, .5), dove = (u) => (u - .5) * PI2, peli = [], n = [1.15, .175, 0][d], l = .019, w = [.0011, .0029, 0][d], base = d === 2 ? pel : per(pel, d ? 1.04 : .85)
  // Una stessa inclinazione per il rilievo della falda e le fibre.
  // Le punte chiare si raccolgono in zone, con variazioni fini fra ciocche.
  const fase = seme * 2.4
  const cotto = (u,v,m) => per(pel, .94 + .12*Math.sin(6*PI*u + 4*v + fase) + .18*(caso(m,71)-.5))
  const bordo = (u,v) => per(base, 1 - .22*sfuma(.64,1,v) - .12*(2*u-1)**4)
  // la calotta trapuntata a spicchi
  const cal = (u, v, e = 0) => { const a = dove(u), s = Math.max(.004, v * versoY(a, .045)), sp = Math.abs(((a / PI2 * 6) % 1 + 1) % 1 - .5) * 2; const nervo = (.0026*Math.exp(-((sp/.10)**2)) - .0013*Math.exp(-(((sp-.17)/.09)**2)))*sfuma(0,.2,v)
    return suTesta(a,s,.013 + .014*sfuma(1,.3,v) - nervo + .0013*Math.sin(a*11+seme)*v*v + e) }
  P.stendi(giri, [24, 14, 7][d], cal, (u,v)=>[u*12,v*4], (u,v) => per(sopra, (.82 + .28*sfuma(1,.7,v))*(1-.38*Math.max(0,-Math.cos(6*PI2*u))**8)), { giro: true })
  yield
  if (!d) for(let j=0;j<6;j++){
    const u=(j+.5)/6
    // Cuciture doppie lungo le coste, interrotte sotto la fascia.
    for(const lato of [-1,1]) cucitura(P,10,(t,e)=>cal(u+lato*.011,.17+t*.62,e+.00045),per(sopra,2.1))
  }
  const fascia = (u, v, e = 0) => { const a = dove(u), g = v * PI, y = mis(orlo(a) + .002, .066 - .012 * Math.max(0, -Math.cos(a)), (1 - Math.cos(g)) / 2); return suTesta(a, versoY(a, y), .0045 + .014 * Math.sin(g) ** .5 + e) }
  P.stendi(giri, [12, 8, 5][d], fascia, (u,v)=>[u*8,v*1.6], () => base, { giro: true })
  yield
  // la falda alzata davanti
  const falda = (u, v, e = 0) => {
    const x = (u-.5)*2, a = x*.92, r = Math.sqrt(Math.max(0,1-x**6))
    // La piega si annulla alle due estremità e all'attacco sulla fascia.
    const piega = .0035*Math.sin(3*x+fase) + .0015*Math.sin(8*x-fase)
    const y = mis(.028+.006*x*x, .040+(.062+piega)*r, v)
    return suTesta(a, versoY(a,y), .0195+.011*Math.sqrt(Math.sin(lim(v,.02,.98)*PI))*r+.006*v+piega*r*v*.55+e)
  }
  P.stendi([36, 20, 10][d], [12, 8, 4][d], falda, (u,v)=>[u*2.7,v*1.2], bordo)
  // i paraorecchi, fuori di pelo e dentro foderati, un po' aperti
  const orecchio = (s) => (u, v, e = 0) => { const x = (u - .5) * 2, k = Math.sqrt(Math.max(0, 1 - Math.max(0, (v - .35) / .65) ** 2.6)), a = s * 1.66 + x * .50 * k, y = orlo(a) + .012 - v * .108, r = suTesta(a, versoY(a, Math.max(-.062, y)), .010 + .012 * v + .010 * k * Math.sqrt(Math.max(0, 1 - x * x)) + e); return [r[0], y, r[2]] }
  for (const s of [1, -1]) {
    yield
    const o = orecchio(s), nu = [18, 10, 6][d], nv = [18, 10, 5][d]
    const imbottitura = (u, v) => Math.sqrt(Math.max(0, (1 - (2 * u - 1) ** 2) * (1 - v ** 9)))
    P.stendi(nu, nv, (u, v) => o(u, v), (u,v)=>[u*1.65,v*1.72], () => base)
    const trapunta=(u,v)=>Math.pow(Math.abs(Math.cos((u+v)*PI*3)*Math.cos((u-v)*PI*3)),.6)
    const fodera=(u,v,e=0)=>o(u,v,-(.012+(d===2?0:.0023*trapunta(u,v)))*imbottitura(u,v)-e)
    P.stendi(nu,nv,fodera,(u,v)=>[u*1.6,v*2],(u,v)=>per(sopra,.53+.4*trapunta(u,v)),{rovescia:true})
    if(!d) for(const u of [.09,.91]) cucitura(P,17,(t,e)=>fodera(u,.06+t*.8,e),per(sopra,2.4))
    if (n) yield* manto(peli, 1900 * n, o, l, w, cotto, .55, .9, fase+s)
    if (d < 2) {
      // Un solo orlo fra fodera e faccia esterna, poi un laccio di
      // cuoio a sezione piatta con una piega all’uscita dal passante.
      const orli = Array.from({ length: 2 * nv + 1 }, (_, i) => o(i < nv ? 0 : 1, 1 - Math.abs(i / nv - 1)))
      P.tubo(orli, .0025, d ? 4 : 7, undefined, () => per(sopra, .85))
      const g = o(.5, 1), chiaro = per(sopra, 1.65)
      const nastro = (u, v) => {
        const a = u * PI2, t = v * .72 + .52 * s
        const x = .00165 * Math.cos(a), z = .0052 * Math.sin(a)
        return [g[0] + s * .004 * Math.sin(v * 5.5) + x * Math.cos(t) + z * Math.sin(t),
          g[1] - v * .091 + .002, g[2] - .006 * Math.sin(v * 3.3) + z * Math.cos(t) - x * Math.sin(t)]
      }
      P.stendi(8, d ? 6 : 12, nastro, undefined, (u, v) => u % .5 === .25 ? chiaro : sopra, { giro: true })
      P.stendi(8, 1, (u, v) => nastro(u, 1).map((x, i) => mis(x, (nastro(.5, 1)[i] + nastro(0, 1)[i]) / 2, v)), undefined, () => scuro, { giro: true })
      if (!d) for(const u of [.12,.88]) cucitura(P,13,(t,e)=>{
        const q=nastro(u,.2+.6*t)
        q[0]+=e
        return q
      },per(sopra,2.55),.00032)
      for (const t of [.11, .84]) P.tubo([nastro(0,t), nastro(0,t + .03), nastro(0,t + .06)], v => .005 + .0006 * Math.sin(v * PI), 8, undefined, () => chiaro)
    }
  }
  if (n) { yield* manto(peli, 5200 * n, fascia, l, w, cotto, .5, .9, fase); yield* manto(peli, 2100 * n, falda, l, w, cotto, .35, .9, fase) }
  yield; pezzo(G, P.forma(), d===2 ? fibra() : sottopelo()); yield; if (peli.length) pezzo(G, yield* peloPiano(peli), vello(), d === 0)
}

export function* cornaPiano(G, C, d, seme = 1) {
  const P = new Pelle(), giri = [128, 64, 28][d], bianco = lin(C.base), nero = lin(C.secondo), rosa = lin(C.terzo), dove = (u) => (u - .5) * PI2, peli = [], n = [1, .18, 0][d]
  const macchia = (a, v) => Math.sin(a * 2.3 + seme) + Math.sin(v * 7 + a * 1.3 + 2) + .5 * Math.sin(a * 5 + v * 3) > .75 ? nero : bianco
  const sacco = (u, v, e = 0) => { const a = dove(u); return suTesta(a, Math.max(.004, v * versoY(a, orlo(a))), .006 + .007 * sfuma(1, .55, v) + .003 * Math.sin(a * 3 + v * 4) * sfuma(1, .7, v) + e) }
  P.stendi(giri, [26, 15, 8][d], sacco, (u,v)=>[u*8,v*3], (u, v) => per(macchia(dove(u), v), d === 2 ? 1 : .94), { giro: true })
  P.stendi(giri, [8, 5, 3][d], (u, v) => { const a = dove(u), g = v * PI2; return suTesta(a, versoY(a, orlo(a) + .005 + .006 * Math.cos(g)), .006 + .0042 * Math.sin(g)) }, undefined, () => per(rosa, .8), { giro: true })
  for (const s of [1, -1]) {
    const o = suTesta(s * 1.15, versoY(s * 1.15, .080), .006), pt = Array.from({ length: [39, 14, 7][d] }, (_, i, k = [39, 14, 7][d] - 1) => { const t = i / k; return [o[0] + s * (.075 * Math.sin(t * 1.75)), o[1] - .004 + .085 * t * t + .010 * t, o[2] - .020 * t] }), avorio = lin('#e3d3ac'), punta = lin('#4a3a2a')
    P.tubo(pt, (v) => .0195 * (1 - v) ** .72 + .0008 + (d ? 0 : .00058 * Math.sin(v * 61 + 5*v*v) * (1 - v)), [18, 12, 7][d], undefined, (u, v) => { const k = sfuma(.62, .95, v), r = .88 + .08 * Math.sin(v * 61 + 5*v*v) + .04 * Math.cos(PI2*7*u+v*5); return avorio.map((x, i) => mis(x, punta[i], k) * r) })
    const e0 = suTesta(s * 1.45, versoY(s * 1.45, .048), .008), foglia = (u, v, e = 0) => { const x = (u - .5) * 2, b = .023 * Math.sin(Math.min(1, v * .92 + .08) * PI) ** .6, r = e + .006 * (1 - x * x) * (1 - v ** 6); return [e0[0] + s * .072 * v, e0[1] - .020 * v * v + x * b * .9 + r * .3, e0[2] - r - .006 * v] }
    // La tela maculata e il feltro rosa si riuniscono lungo tutta
    // la cimosa. Il vecchio spazio fra i lembi era di 16 mm.
    const retro = (u, v) => {
      const spessore = .012 * Math.sqrt(Math.max(0, 4 * u * (1 - u) * (1 - v ** 6)))
      const q = foglia(u, v)
      q[2] += spessore
      return q
    }
    const nu = [12, 8, 4][d], nv = [14, 8, 4][d], dorso = s > 0 ? nero : bianco
    P.stendi(nu, nv, (u, v) => foglia(u, v), undefined, (u, v) => per(rosa, .52 + .42 * Math.abs(2 * u - 1)))
    P.stendi(nu, nv, retro, undefined, () => per(dorso, .82), { rovescia: true })
    if (d < 2) {
      const orli = Array.from({ length: 2 * nv + 1 }, (_, i) => foglia(i < nv ? 0 : 1, 1 - Math.abs(i / nv - 1)))
      P.tubo(orli, v => .0017 + .0013 * Math.abs(2 * v - 1), d ? 4 : 7, undefined, () => dorso)
      P.tubo(pt.slice(0, d ? 3 : 5), v => .020 + .0027 * Math.sin(v * PI), d ? 8 : 16, undefined, () => per(dorso, .74))
    }
    if (!d) for(const u of [.095,.905]) cucitura(P,11,(t,e)=>foglia(u,.1+.78*t,e),per(rosa,1.35))
    if (n) yield* manto(peli, 900 * n, (u, v, e) => { const q = retro(u, v); q[2] += e; q[1] += e * (u - .5); return q }, .009, [.0007, .0024][d], () => dorso)
  }
  if (n) { yield* manto(peli, (d ? 11000 : 10500) * n, sacco, .012, [.0009, .003][d], (u, v) => macchia(dove(u), v), .3, 1.3); const c = sacco(.5, .28); for (let i = 0; i < 500 * n; i++) peli.push({ p: [c[0] + (caso(i, 81) - .5) * .05, c[1] + .002, c[2] + (caso(i, 82) - .5) * .03], d: [(caso(i, 83) - .5) * 1.4, 1, -.5 + (caso(i, 84) - .5)], l: .030 * (.7 + .5 * caso(i, 85)), w: [.0011, .0032][d], c: per(bianco, .8 + .25 * caso(i, 86)), giu: [0, -.018, -.012] }) }
  yield; pezzo(G, P.forma(), d===2 ? fibra() : sottopelo()); yield; if (peli.length) pezzo(G, yield* peloPiano(peli), vello(), d === 0)
}
