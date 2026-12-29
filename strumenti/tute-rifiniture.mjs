// node strumenti/tute-rifiniture.mjs
// Le rifiniture degli sciatori di pista: pezzi cuciti sopra la stoffa di sartoria.js, divisi in gruppi. Ogni persona ne porta una
// combinazione sua (src/rifiniture-pista.js). Un gruppo sta da solo: non dipende dal numero di vertici del capo, solo dalla sua forma.
// Rigenerare insieme a tute-paramenti.mjs se cambiano atlanti, ossa o taglio della sartoria. I codici FILO sono quelli di src/tute-tessuto.js.
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { persona } from './tute-officina.mjs'
import { carta, pannello, serie, bordo, bordoU, bordoV, lampo, paraspruzzi } from './tute-taglio.mjs'
import { GRUPPI, CORSIA } from '../src/rifiniture-pista.js'

const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const uni = (a) => { const r = Math.hypot(...a) || 1; return a.map((x) => x / r) }, piu = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const TIPO = 2 // la casella delle linguette: dai 200 mm in su, ogni 200 mm una corsia, cioè un materiale
const lungo = (corsia, m) => CORSIA[corsia] * .2 + lim(m, 0, .195)
/** Un pannello con la sua corsia. disegna(u, v) torna [punto sulla stoffa, altezza mm, metri lungo il pezzo]. */
const pezza = (capo, corsia, U, V, disegna) => pannello(capo, TIPO, U, V, (u, v) => { const [q, h, l] = disegna(u, v); return [q, h, lungo(corsia, l)] })
/** Bottone automatico: cappellotto tondo col bordo, 9 mm. su(du, dv) in metri attorno al centro. */
function bottone(capo, su, alto, r = .0052) {
  const giri = [[1, .0], [1.0, .9], [.86, 1.7], [.56, 1.9], [.44, 1.25], [.001, 1.2]]
  pezza(capo, 'metallo', serie(12), serie(giri.length - 1), (u, v) => { const [k, h] = giri[Math.round(v * (giri.length - 1))], a = 2 * PI * u; return [su(Math.cos(a) * r * k, Math.sin(a) * r * k), alto + h, .01 * v] })
}
/** Un tubo libero, legato alle ossa di un punto solo: cordini, fermacorda, anelli. */
function tubo(capo, q, punti, raggi, corsia, lati = 7) {
  let prima, n0 = [0, 0, 1], l = 0
  punti.forEach((p, i) => {
    const t = uni(piu(punti[Math.min(punti.length - 1, i + 1)], punti[Math.max(0, i - 1)], -1)); let n = piu(n0, t, -(n0[0] * t[0] + n0[1] * t[1] + n0[2] * t[2])); n = uni(n); n0 = n; const b = cro(t, n); if (i) l += Math.hypot(...piu(p, punti[i - 1], -1))
    const giro = serie(lati).map((u) => { const a = 2 * PI * u, d = piu(n.map((x) => x * Math.cos(a)), b, Math.sin(a)); return capo.punto(q, piu(p, d, raggi[i]), d, (TIPO + .02 + .96 * u) / 8, lungo(corsia, l) * .5) })
    if (prima) for (let k = 0; k < lati; k++) { capo.gira(prima[k], prima[k + 1], giro[k]); capo.gira(prima[k + 1], giro[k + 1], giro[k]) } prima = giro
  })
}
/** Fermacorda di plastica col suo cordino. su(d) è la stoffa d metri più in basso: il cordino ci si appoggia; dove la stoffa finisce, pende. */
function pendaglio(capo, su, L, dx = 0, fuori = .004) {
  const q = su(0); if (!q) return; let ult = q, manca = 0
  const S0 = [], N = 12; for (let i = 0; i <= N; i++) { const d = L * 1.2 * i / N, r = su(d); if (r) { ult = r; manca = d } S0.push({ p: piu(piu(ult.p, ult.n, fuori), [0, manca - d, 0]), n: ult.n }) }
  // il tubo sta teso sopra le pieghe: ogni punto sporge almeno quanto la media dei vicini
  const C = (t) => { const x = lim(t / 1.2, 0, .9999) * N, i = Math.floor(x), k = x - i, a = S0[i], b = S0[i + 1]; return piu(piu(a.p.map((v, j) => v * (1 - k) + b.p[j] * k), [dx * t, 0, 0]), a.n, .0035 * lim(t * 3)) }
  tubo(capo, q, serie(9).map((t) => C(t * .98)), Array(10).fill(.00135), 'corda', 5)
  const f = [[.60, .001], [.601, .0036], [.66, .0052], [.80, .0054], [.859, .0040], [.86, .001]]; tubo(capo, q, f.map(([t]) => C(t)), f.map((x) => x[1]), 'plastica', 8)
  tubo(capo, q, [0, .3, .7, 1].map((t) => C(1 + t * .16)), [.0012, .0026, .0028, .0008], 'plastica', 6)
}

/** Tasca a soffietto con patta e bottoni. su(x, y) in metri dal centro del bordo basso; w, h misure. */
function tascone(capo, su, w, h, patta, bottoni, alza = 0) {
  pezza(capo, 'tasca', bordoU, [0, .03, .08, ...serie(8).slice(1, -1), .97, 1], (u, v) => { const x = u - .5, giu = (1 - v) ** 4 * .010 * (2 * Math.abs(x)) ** 3
    return [su(x * w, v * h + giu), alza + .4 + (6.2 + 3.4 * Math.sin(v * PI) * (1 - 2.4 * x * x) + .8 * Math.sin(v * 9 + x * 4)) * bordo(u, v, .07), v * .15] })
  pezza(capo, 'patta', bordoU, bordoV, (u, v) => { const x = u - .5, giu = -.010 * (1 - v) * (1 - (2 * x) ** 2)
    return [su(x * (w + .009), h - patta + (patta + .008) * v + giu), alza + .5 + (12.4 - 8.6 * v + 1.4 * Math.sin(v * PI)) * bordo(u, v, .035), v * .045] })
  for (const x of bottoni) bottone(capo, (a, b) => su(x * w + a, h - patta + .010 - .010 * (1 - (2 * x) ** 2) + b), alza + 11.6 + (alza > 2 ? 3.4 : 0))
}

const FATTURA = {
  calzoni: {
    /** L'orlo vero: fascia ribattuta che gira sotto, laccetto dietro e gancio per lo scarpone davanti. */
    orlo(capo, lato) {
      // La stoffa in fondo è a onde e l'interno sporge a denti: la fascia non la copia, le gira attorno con un anello liscio.
      const su = carta(capo.V, capo.T, 'gamba', lato, false), K = 44, asse = (y) => .105 + .036 * (.5 - y), quote = [.119, .127, .1425]
      const R = quote.map((y) => { const Q = serie(K).map((u) => { let t = y, q; while (!(q = su(.09 * 2 * PI * u, t)) && t < .15) t += .001; return { q, r: Math.hypot(lato * q.p[0] - asse(y), q.p[2]) } })
        return Q.map(({ q }, i) => { let m = 0, a = 0; for (let d = -4; d <= 4; d++) { const r = Q[(i + d + K) % K].r; a += r / 9; if (Math.abs(d) < 3) m = Math.max(m, r) } return { q, r: .6 * m + .4 * a } }) })
      const righe = [[.1050, 0, -3.0, 0], [.1036, 0, .4, .003], [.1050, 0, 2.6, .006], [.112, 0, 3.4, .013], [.121, 0, 3.0, .022], [.132, 1, 2.8, .031], [.1395, 2, 2.4, .035], [.1425, 2, -.8, .038]]
      pezza(capo, 'orlo', serie(K), serie(righe.length - 1), (u, v) => { const [y, k, h, l] = righe[Math.round(v * (righe.length - 1))], { q, r } = R[k][Math.round(u * K)], a = 2 * PI * u, n = [lato * Math.sin(a), 0, Math.cos(a)], x = r + .0004 * Math.sin(a * 11) * Math.sin(v * PI)
        return [{ ...q, n, p: [lato * asse(y) + n[0] * x, y, n[2] * x] }, h, l] })
      const d = su(0, .124); if (d) { const p = piu(d.p, d.n, .0045), y = [[-.007, .004], [-.007, -.010], [-.002, -.0165], [.004, -.0135], [.004, -.006]]; tubo(capo, d, y.map(([a, b]) => piu(piu(p, [0, b, 0]), d.n, a * .35)), y.map(() => .0012), 'metallo', 6) }
    },
    /** Lampo lungo di fianco, per aprire la gamba quando fa caldo. */
    sfiato(capo, lato) {
      const su = carta(capo.V, capo.T, 'gamba', lato, false), L = .215, p = (x, v) => su(.217 - .012 * v + x, .545 + L * v)
      lampo(capo, p, L, true, .0072, false); paraspruzzi(capo, p, L, -1)
    },
    /** Tasca davanti tagliata di sbieco, con la sua lampo. */
    tagliata(capo, lato) {
      const su = carta(capo.V, capo.T, 'gamba', lato, false), L = .118, p = (x, v) => su(.026 + .030 * (1 - v) + x * .97, .692 + L * v + x * .25)
      lampo(capo, p, L, true, .0070, false); paraspruzzi(capo, p, L, 1)
    },
    /** Filetto in rilievo lungo la cucitura esterna. */
    filetto(capo, lato) {
      const su = carta(capo.V, capo.T, 'gamba', lato, false)
      pezza(capo, 'filetto', [0, .18, .5, .82, 1], serie(46), (u, v) => { const x = 2 * u - 1; return [su(.196 + .006 * Math.sin(v * 5) + x * .0036, .247 + .555 * v), .3 + 2.6 * Math.sqrt(1 - .94 * x * x) * lim(Math.min(v, 1 - v) * 30), v * .09] })
    },
    /** Sulla ghetta: due automatici e la linguetta per stringerla; sulla patta della tasca gli automatici. */
    automatici(capo, lato) {
      const su = carta(capo.V, capo.T, 'gamba', lato, false)
      pezza(capo, 'nastro', bordoV, serie(12), (u, v) => [su(.092 + .074 * v, .200 + .021 * (u - .5) * (1 - .25 * v ** 6) + .008 * v), 3.6 + 2.6 * bordo(u, v, .09), .074 * v])
      for (const x of [.142, .157]) bottone(capo, (a, b) => su(x + a, .200 + .008 * (x - .092) / .074 + b), 5.6, .0044)
      for (const x of [-.036, .036]) bottone(capo, (a, b) => su(.132 + x + a, .717 + b), 11.8)
    },
  },
  busto: {
    /** L'orlo della giacca: fascia con dentro l'elastico, arricciata. */
    orlo(capo, su) {
      pezza(capo, 'orlo', serie(60).map((t) => .003 + .994 * t), [0, .06, .16, .5, .84, .94, 1], (u, v) => { const zip = lim((Math.abs(u - .25) * 1280 - 13) / 5); return [su(u, .0585 + .0265 * v), (.4 + (2.6 + .8 * Math.sin(v * PI) + .45 * Math.sin(u * 190) * Math.sin(v * PI)) * lim(Math.min(v, 1 - v) * 12)) * zip - .8 * (1 - zip), .038 * v] })
    },
    /** La pattina antivento sopra la lampo, chiusa da automatici. */
    pattina(capo, su, piuma) {
      const w = .046, da = .060, a = .572, p = (x, v) => su(.25 + (x - .006) / 1.28, da + (a - da) * v)
      pezza(capo, 'pattina', bordoU, serie(36), (u, v) => [p((u - .5) * w, v), (piuma ? 7 : .7) + (4.4 + .5 * Math.sin(v * 37 + u * 2)) * bordo(u, v, .045), v * .19])
      for (const v of [.045, .23, .415, .60, .785, .955]) bottone(capo, (x, y) => p(.011 + x, v + y / ((a - da) * 1.28)), (piuma ? 8.6 : .7) + 4.2, .0056)
    },
    /** Taschino applicato sul petto dove non c'è il marchio. */
    petto(capo, su, piuma) {
      const C = carta(capo.V, capo.T, 'petto', 1, false); tascone(capo, (x, y) => C(-.093 + x, 1.188 + y + .02 * x), .098, .112, .036, [0], piuma ? 2.2 : 0)
    },
    /** Tasconi bassi da parka: coprono le lampo tagliate di sbieco. */
    tasconi(capo, su, piuma) {
      for (const s of [-1, 1]) tascone(capo, (x, y) => su(.25 + s * .1315 + x / 1.28, .094 + y / 1.28), .138, .168, .048, [-.33, .33], piuma ? 2.4 : 1.6)
    },
    /** Il taschino dello skipass sull'avambraccio sinistro, con finestra e lampo. */
    skipass(capo, su, piuma) {
      const C = carta(capo.V, capo.T, 'polso', 1, false), k = piuma ? 1.6 : 0
      pezza(capo, 'pass', bordoU, bordoV, (u, v) => [C(.098 + (u - .5) * .068, .344 + .070 * v), k + .4 + 4.2 * bordo(u, v, .08), .070 * v])
      pezza(capo, 'nastro', bordoV, serie(9), (u, v) => [C(.098 + (v - .5) * .062, .4075 + .009 * (u - .5)), k + 4.4 + 1.7 * bordo(u, v, .12), .062 * v])
    },
    /** I due cordini del collo, coi terminali. */
    cordini(capo, su, piuma) { for (const s of [-1, 1]) pendaglio(capo, (y) => su(.25 + s * (.0285 + y * .06), .566 - y / 1.28), .092, 0, piuma ? .0075 : .0042) },
    /** Filetto rifrangente sullo sprone dietro e gancio per appenderla. */
    filetto(capo, su) {
      pezza(capo, 'filetto', [0, .18, .5, .82, 1], serie(44), (u, v) => { const x = 2 * u - 1, a = v * 2 - 1; return [su(.75 + .128 * a, .452 - .030 * a * a + x * .0030), .3 + 2.7 * Math.sqrt(1 - .94 * x * x) * lim(Math.min(v, 1 - v) * 24), v * .09] })
      const q = su(.75, .545); if (q) { const o = piu(q.p, q.n, .001); tubo(capo, q, serie(10).map((t) => { const a = PI * t; return [o[0] + .022 * Math.cos(a), o[1] - .013 * Math.sin(a), o[2] - .006 * Math.sin(a) - .001] }), Array(11).fill(.0021), 'corda', 6) }
    },
    /** Lo skipass di plastica appeso alla lampo della tasca. */
    tessera(capo, su, piuma) {
      const q = su(.390, .232), m = su(.392, .168), f = su(.392, .140); if (!q || !m || !f) return
      // la tessera si appoggia di piatto: l'asse lungo va dal cordino al fondo, la faccia guarda come la stoffa sotto
      const alza = piuma ? .013 : .008, o = piu(q.p, q.n, alza), a = piu(m.p, m.n, alza + .004), y = uni(piu(piu(f.p, f.n, alza + .006), o, -1)), z = uni(piu(m.n, y, -(m.n[0] * y[0] + m.n[1] * y[1] + m.n[2] * y[2]))), x = cro(z, y).map((k) => -k)
      const c = piu(o, z, Math.max(0, (a[0] - o[0]) * z[0] + (a[1] - o[1]) * z[1] + (a[2] - o[2]) * z[2])), w = .027, h = .078, su3 = (i, j, k) => piu(piu(piu(c, x, i * w), y, .030 + h * j), z, k)
      tubo(capo, q, serie(4).map((t) => piu(o, piu(piu(c, y, .031), o, -1), t)), Array(5).fill(.0010), 'corda', 5)
      for (const f of [1, -1]) { const g = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([a, b]) => capo.punto(q, su3(a, b, f * .0009), z.map((k) => k * f), (TIPO + .02 + .96 * (a * f * .5 + .5)) / 8, lungo('tessera', (1 - b) * h) * .5)); capo.gira(g[0], g[1], g[2]); capo.gira(g[0], g[2], g[3]) }
    },
  },
}

const blocchi = []
let tot = 0
for (const nome of ['giacca', 'piumino', 'calzoni']) {
  const tratti = [], q = persona(nome, function* (V, T, n, taglio, su, agg, lati) {
    const facce = [], capo = { V, T, atleta: false, punto: (q, p, n, u, v) => agg(q, p, n, { t: 0, s: 13, u, v }), faccia: lati, gira: lati }
    const gamba = nome === 'calzoni', F = gamba ? FATTURA.calzoni : FATTURA.busto
    for (const [g, fai] of Object.entries(F)) { const da = V.length; if (gamba) for (const s of [-1, 1]) fai(capo, s); else fai(capo, su, nome === 'piumino'); tratti.push([g, da, V.length]); yield }
  })
  for (const [g, da, a] of tratti) {
    const id = GRUPPI.indexOf(`${nome}-${g}`); if (id < 0) throw Error('gruppo senza nome: ' + nome + '-' + g)
    const I = []; for (let k = 0; k < q.i.length; k += 3) if (q.i[k] >= da && q.i[k] < a) I.push(q.i[k] - da, q.i[k + 1] - da, q.i[k + 2] - da)
    if (I.some((x) => !(x >= 0 && x < a - da))) throw Error('triangolo fuori dal gruppo ' + g)
    const dati = Buffer.from(q.u8.subarray(da * 22, a * 22)), i = Uint16Array.from(I); console.log(`${nome}-${g}`.padEnd(20), a - da, 'vertici', I.length / 3, 'triangoli'); tot += I.length / 3
    blocchi.push(Buffer.from(new Uint32Array([id, 0, a - da, I.length]).buffer), dati, Buffer.from(i.buffer)); const r = (dati.length + i.byteLength) % 4; if (r) blocchi.push(Buffer.alloc(4 - r))
  }
}
const f = gzipSync(Buffer.concat([Buffer.from('TUT1'), ...blocchi]), { level: 9 }); writeFileSync('public/gente/rifiniture.bin', f); console.log('gente/rifiniture.bin', f.length, 'byte,', tot, 'triangoli in tutto')
