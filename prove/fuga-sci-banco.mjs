// Il banco delle fughe sugli sci, senza grafica: la gente vera sulle piste vere (gente-scende.mjs), panico.js sopra, uno sparo a valle o a monte di chi scia.
// Lo usa prove/fuga.mjs. SRC = cartella src di un'altra versione, per il confronto.
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme, usa } = banco, { Panico } = await usa('panico.js'), { protetto } = await usa('armi.js')
const verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), med = (L) => { const s = [...L].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0 }
/** lato: +1 lo sparo viene da valle, −1 da monte. */
export async function sugliSci({ seme = 5, lato = 1, quanti = 26, dura = 9 } = {}) {
  let s0 = seme * 7919 % 2147483647; Math.random = () => { s0 = s0 * 16807 % 2147483647; return s0 / 2147483647 }; const niente = () => {}
  const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0
  for (let k = 0; k < 40 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A)
  const forma = A.lista[0].maglie[0].geometry, suoni = new Proxy({}, { get: () => niente }), az = { veri: { saltaCasco: niente, viso: niente, eredita: niente, sciatore: niente, lascia: niente }, carabinieri: { caccia: { stelle: 0 }, chiamata: niente } }
  const P = new Panico({ azione: az, gente: A, mondo: { altezza, scena: new THREE.Scene() }, sangue: { pulisci: niente, acceso: false }, suoni }); P.prepara = niente; P.telefono = niente; P.haForma = () => true; P.forme = { get: () => forma, has: () => true, size: 1 }
  const via = A.percorsi.reduce((a, b) => (b.lunga > a.lunga ? b : a)), s = via.lunga * .4, [x, z] = via.p(s), [x1, z1] = via.p(s + 6), d = { x, z, y: altezza(x, z), v: 0, a: false, caduta: false, rotta: Math.atan2(x1 - x, -(z1 - z)) }, dt = 1 / 60
  // un gruppo sparso sulla pista, metà fermo e metà che scende; chi spara sta 24 metri sopra o sotto
  const L = A.lista.filter((n) => !protetto(n)).slice(0, quanti), qi = A.percorsi.indexOf(via); for (let i = 0; i < 200; i++) { A.passo(dt, d); P.passo({ d }, dt, 1) }
  L.forEach((n, i) => { const q = s + (i * 7.3 % 34) - 17, l = (i * 3.7 % 11) - 5.5; A.semina(n, d, d.rotta, false, { q: qi, s: q, lat: l, vc: i % 2 ? 0 : 5, stretto: true }); if (n.vivo && i % 2) { A.postoQui(n); A.fermati(n, n.x, n.z, n.yaw + (i % 5) - 2, 'chiacchiera') } })
  const V = L.filter((n) => n.vivo && n.q === via && Math.hypot(n.x - x, n.z - z) < 30), [sx, sz] = via.p(s + 40 * lato); Object.assign(d, { x: sx, z: sz, y: altezza(sx, sz) }); P.sparo({ x: sx, z: sz, da: 'tu', tipo: 'colpo', innocuo: true })
  const st = new Map(V.map((n) => [n, { d0: Math.hypot(n.x - sx, n.z - sz), reag: null, min: 1e9, fa: null, yaw: n.yaw, gesti: [] }])), o = { gente: V.length, versoChiSpara: 0, addosso: 0, giraMax: 0, passoMax: 0, chi: '' }; let ms = 0, msMax = 0, N = 0
  for (let t = 0; t < dura; t += dt) {
    const a = performance.now(); A.passo(dt, d); P.passo({ d }, dt, 1); const k = performance.now() - a; ms += k; msMax = Math.max(msMax, k); N++
    for (const n of V) { const e = st.get(n); if (!n.vivo) { e.morto = true; continue } if (e.morto) continue; const D = Math.hypot(n.x - sx, n.z - sz); e.fine = D; e.min = Math.min(e.min, D); if (n.azione && e.reag === null) { e.reag = t; e.fa = n.azione.fa; e.dr = D } if (n.azione && e.gesti.at(-1) !== n.azione.fa) e.gesti.push(n.azione.fa)
      if (n.azione && !n.azione.terra && !e.giu) { const g = Math.abs(verso(e.yaw, n.yaw)) * 180 / Math.PI; if (g > o.giraMax) { o.giraMax = g; o.chi = n.azione.fa + ' t=' + t.toFixed(2) } if (e.x !== undefined) o.passoMax = Math.max(o.passoMax, Math.hypot(n.x - e.x, n.z - e.z)) } e.giu = !!n.azione?.terra; e.yaw = n.yaw; e.x = n.x; e.z = n.z }
  }
  const E = [...st.values()], R = E.filter((e) => e.reag !== null), c = {}; for (const e of R) c[e.fa] = (c[e.fa] ?? 0) + 1
  // incontro: quanto si è avvicinato a chi spara oltre i metri che gli servivano per frenare
  o.versoChiSpara = R.filter((e) => e.dr - e.min > 9).length; o.calaMax = Math.max(...R.map((e) => e.dr - e.min)); o.vicinissimi = R.filter((e) => e.min < 8 && e.dr > 14).length
  return { ...o, reagiti: R.length, dist0: med(E.map((e) => e.d0)), distFine: med(E.map((e) => e.morto ? 80 : e.fine)), reazione: [Math.min(...R.map((e) => e.reag)), med(R.map((e) => e.reag)), Math.max(...R.map((e) => e.reag))], gesti: c, ms: ms / N, msMax }
}
if (process.argv[1].endsWith('fuga-sci-banco.mjs')) for (const lato of [1, -1]) for (const seme of [5, 8]) console.log(lato > 0 ? 'da valle' : 'da monte', JSON.stringify(await sugliSci({ lato, seme }), (k, v) => typeof v === 'number' ? +v.toFixed(2) : v))
