// Il furto e la guida agganciati ai Mezzi veri, senza browser: auto, persone e fisica vere, mondo piano. node prove/guida-auto.mjs [30|60|120|resto]: senza niente fa tutto, i quattro pezzi insieme
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { cose, forme } from '../src/abitacolo.js'
import { SEGGIOLINO, aBordo } from '../src/occupanti-auto.js'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { Mezzi } from '../src/guidare.js'
import { busto, misure, scena, specchio, tempi } from '../src/furto-auto.js'
import { fotogrammaAuto, vesti as siede } from '../src/guida-auto.js'
import { vivo } from '../src/vivo.js'
if (!process.argv[2]) { // quattro processi indipendenti: stessi controlli, un quarto del tempo
  const { spawn } = await import('node:child_process'), esiti = await Promise.all(['30', '60', '120', 'resto'].map((n) => new Promise((r) => { const c = spawn(process.execPath, [process.argv[1], n]); let t = ''; c.stdout.on('data', (x) => (t += x)); c.stderr.on('data', (x) => (t += x)); c.on('close', (k) => { console.log(t.trim()); r(k) }) }))); process.exit(esiti.some(Boolean) ? 1 : 0)
}
const SOLO = process.argv[2], resto = SOLO === 'resto'
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
const finto = () => new Proxy(function () {}, { get: (t, n) => (n === Symbol.toPrimitive ? () => 10 : n === 'width' || n === 'height' ? 64 : n === 'dataset' ? {} : finto()), set: () => true, apply: () => finto() })
globalThis.document = { createElement: () => finto(), body: { append() {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} } }, head: { append() {} }, getElementById: () => null }
const rete = globalThis.fetch; globalThis.fetch = async (f) => new Response(readFileSync('public' + String(f).replace(/^.*?(?=\/(corpi|persone|gente|modelli))/, ''))); try { await caricaCorpi() } finally { globalThis.fetch = rete }
const buf = (n) => { const b = readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/' + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }, MM = JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/macchine.json')), D = forme(JSON.parse(readFileSync((process.env.AUTO_DATI ?? 'public/auto') + '/abitacoli.json')), buf('abitacoli.bin')), bin = buf('macchine.bin'); let o = 0
const mat = new THREE.MeshBasicMaterial(), modelli = MM.map((m) => { const q = { ...m, dentro: D.find((d) => d.nome === m.nome), materiali: [mat, mat] }; q.dentro.materiale ??= mat; q.livelli = m.livelli.map(({ v, i, vetri }) => { const p = new Int16Array(bin, o, v * 4); o += v * 8; const n = new Int16Array(bin, o, v * 4); o += v * 8 + v * 4; const I = new Uint16Array(bin, o, i); o += i * 2 + (i % 2) * 2; const P = new Float32Array(v * 3), c = new Float32Array(v * 4); for (let k = 0; k < v; k++) { for (let j = 0; j < 3; j++) P[k * 3 + j] = p[k * 4 + j] / 1e4; c[k * 4] = n[k * 4 + 3] } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('fatto', new THREE.BufferAttribute(c, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.addGroup(0, i - vetri, 0); g.addGroup(i - vetri, vetri, 1); return g }); return q })

/** Un mondo piano con un'auto in strada. */
function mondo({ k = 0, seme, chi = [0, -1], asfalto = true, muro = null, mossa = true }) {
  const scena3 = new THREE.Scene(), m4 = new THREE.Matrix4().makeRotationY(0.4).setPosition(20, 0, 30), s = 0.6, mod = modelli[k], posa = { k, c: new THREE.Color('#446'), neve: 0, s, m: m4, x: 20, z: 30, moto: [0, 0, 1, 0], modello: mod, chi }, c = { posa, x: 20, z: 30, fx: Math.sin(0.4), fz: Math.cos(0.4), v: 0, s: 0, seme, mezza: mod.lungo / 2 }
  const T = { auto: [c], spaventi: 0, spavento() { this.spaventi++ } }, K = { modelli, posti: [], celle: new Map(), da: [0, 0] }, P = { gruppi: [], buttati: [], vicine: () => [], butta(r) { this.buttati.push(r); r.stato = 'giu' }, gruppo(q) { const g = { ...q, pronto: true, eroe: new THREE.Vector3(), gente: q.gente.map((d) => { const v = vesti(d.tipo, d.seme), b = new Corpo(new Posa(v.forma, v.scala), d.seme); Object.assign(b, { x: d.x, z: d.z, y: 0, giro: 0, suolo: () => 0 }); return { d, corpo: b, seme: d.seme, m: { bicchiere: -1 }, t: 0, rif: { stato: 'festa' }, gruppo: null } }), spegni() { this.pronto = false } }; for (const p of g.gente) p.gruppo = g; this.gruppi.push(g); return g } }
  const M = { scena: scena3, persone: P, paese: { macchine: K, traffico: T, asfalto: { has: () => asfalto }, muro: muro ?? (() => null), urto: () => null }, piste: { vicina: (x, z, p = {}) => Object.assign(p, { margine: 5, i: -1 }) }, parcheggio: [], altezza: () => 0, urto: () => null, urti: null, case: [], pedone: { attivo: true, spoglia() {}, esce: () => true, F: null, scena: null } }
  const d = { x: 0, z: 0, y: 0, rotta: 0, v: 0, max: 0, dove: {}, piedi: { via() { d.piedi = null } }, metti(x, z, r) { Object.assign(d, { x, z, rotta: r, v: 0 }) } }, giro = { d, mezzo: null, staccati(n, via) { via?.(); return true } }, S = { d, giro, gente: { lista: [] }, R: { extra: { gare: { tregua: 0 }, giochi: { percorsi: { tregua: 0 } }, azione: { occupato: false } } } }, G = new Mezzi(M); void mossa
  G.segnato = true; const A = { avvisi: [], avviso(t) { this.avvisi.push(t) }, suono: null }; const W = { M, G, S, A, d, c, T, P, K, giro, auto: G.autisti.auto, reati: [], passo(dt) { if (giro.mezzo) { G.letto = true; G.guidaPasso(dt) } G.mondo(dt, S, A); for (const g of P.gruppi) for (const p of g.gente) { p.t += dt; p.d.recita?.(p, dt); g.eroe.set(d.x, d.y, d.z); p.corpo.quadro(dt, -1) } } }
  W.via = vivo.su('reato', (e) => W.reati.push(e)); return W
}
/** Si va accanto alla portiera e si preme; poi la camminata finisce subito. */
function ruba(W, dt, lato = 1) {
  const m = W.c.posa.m, M = misure(W.c.posa.modello, W.c.posa.modello.dentro), p = new THREE.Vector3(lato * (M.X + 0.9), 0, M.z0).applyMatrix4(m); W.d.x = p.x; W.d.z = p.z; for (let i = 0; i < 10 / dt && !W.G.puo; i++) { W.passo(dt); if (i > 200 && !W.auto.cand) break }
  if (!W.G.puo?.auto) return false; W.G.usa(); const P = W.M.pedone.porta; if (!P) return false; W.d.x = P.x; W.d.z = P.z; W.d.rotta = P.rotta; P.fine(); W.M.pedone.porta = null; return W.G.fase === 'furto'
}
const semeDi = (come, k, s = 0.6) => { const c = cose(s * 977 + k, modelli[k].dentro, { ferma: false, accanto: false }); if (c & SEGGIOLINO) return null; for (let n = 5000; n < 9000; n++) { const B = aBordo({ seme: n, chi: [0, -1], cose: c, s, dietro: true, ladro: false }); if (B.guida.come === come) return n } return null }

if (resto) {
// 1. la figura della folla prende la posa giusta: mani e piedi dove li vuole la scena
{ let mani = 0, piedi = 0, bacino = 0, n = 0; const M = misure(modelli[0], modelli[0].dentro), v = vesti('turista', 5), P = new Posa(v.forma, v.scala), q = new THREE.Vector3()
  for (const come of ['strattone', 'aggrappa', 'mani', 'scende', 'reagisce']) { const V = { vuota: false, come, lato: 1, aperta: 0 }, T = tempi(V); for (let t = 0; t < T.spinge; t += 0.1) { const b = scena(t, M, V).lui; siede(P, b); P.punto(q, 'Pelvis'); bacino = Math.max(bacino, Math.hypot(q.x - b.p[0], q.y - b.p[1], q.z - b.p[2])); for (const i of [0, 1]) { P.punto(q, i ? 'R_Hand' : 'L_Hand'); mani = Math.max(mani, Math.hypot(q.x - b.mani[i].p[0], q.y - b.mani[i].p[1], q.z - b.mani[i].p[2]) * (b.mani[i].k > 0.5 ? 1 : 0)); P.punto(q, i ? 'R_Foot' : 'L_Foot'); piedi = Math.max(piedi, Math.hypot(q.x - b.piedi[i].p[0], q.z - b.piedi[i].p[2])) } n++ } }
  ok(bacino < 0.01 && mani < 0.2 && piedi < 0.3, 'la figura segue la scena', `${n} pose, bacino ${(bacino * 1000).toFixed(0)} mm, polso-presa ${(mani * 100).toFixed(0)} cm, piede ${(piedi * 100).toFixed(0)} cm`) }
{ const b = { p: [0.3, 0.6, 0.1], psi: 0, lean: -5, fianco: 0, piedi: [0, 1].map((i) => ({ p: [0.4 - 0.2 * i, 0.25, 0.8], psi: 0, giu: 1, u: 0 })), mani: [0, 1].map((i) => ({ p: [0.45 - 0.3 * i, 0.95, 0.6], k: 1 })) }; b.B = busto(b); const C = fotogrammaAuto(b); ok(C.m[0][0] < C.m[1][0] && C.p[0][0] < C.p[1][0] && C.p[0][2] < C.a[2], 'il protagonista ha la sinistra a sinistra e guarda avanti') }

}
// 2. la scena intera, per ogni carattere, dai due lati, a 30, 60 e 120 Hz
for (const hz of [30, 60, 120]) if (+SOLO === hz) for (const come of ['strattone', 'aggrappa', 'mani', 'scende', 'reagisce']) for (const lato of [1, -1]) {
  const k = [0, 1, 2, 3, 4, 5, 6, 7].find((k) => semeDi(come, k) !== null), W = mondo({ k, seme: semeDi(come, k) }), dt = 1 / hz; let salto = 0, prima = null; if (!ruba(W, dt, lato)) { ok(false, `${come} ${lato} ${hz} Hz`, 'non parte ' + JSON.stringify({ cand: !!W.auto.cand, montata: W.auto.cand?.montata, lavoro: !!W.auto.cand?.lavoro })); continue }
  const g = W.P.gruppi[0], p = g.gente[0], q = new THREE.Vector3(); let t = 0; for (; t < 14 && W.G.fase === 'furto'; t += dt) { W.passo(dt); p.corpo.posa.punto(q, 'Pelvis'); if (prima && t < 5) salto = Math.max(salto, q.distanceTo(prima) / dt); prima = q.clone() }
  const Q = W.G.q; ok(W.G.fase === 'guida' && Q?.vera && salto < 7 && W.reati.length === 1 && !W.T.auto.length && !g.gente.some((x) => x.rif.aBordo && x === p), `${come}, ${lato > 0 ? 'sinistra' : 'destra'}, ${hz} Hz`, `${t.toFixed(1)} s, corpo al massimo ${salto.toFixed(1)} m/s`); W.via()
}
if (resto) {
// 3. ripensarci, il bambino, il muro
{ const W = mondo({ k: 0, seme: semeDi('strattone', 0) ?? 5001 }); if (ruba(W, 1 / 60)) { W.passo(1 / 60); W.G.usa(); for (let i = 0; i < 400 && W.G.q; i++) W.passo(1 / 60); ok(!W.G.q && W.T.auto.length === 1 && !W.reati.length && !W.giro.mezzo, 'ripensarci subito: l’auto torna al suo guidatore, nessun reato') } else ok(false, 'ripensarci'); W.via() }
{ let s = null; for (let i = 0; i < 400 && s === null; i++) if (cose((i / 400) * 977, modelli[0].dentro, { ferma: false, accanto: false }) & SEGGIOLINO) s = i / 400; const W = mondo({ k: 0, seme: 5003 }); W.c.posa.s = s; ok(!ruba(W, 1 / 60) && !W.auto.cand, 'con un bambino a bordo il comando non compare'); W.via() }
{ const W = mondo({ k: 0, seme: semeDi('strattone', 0) ?? 5001, muro: () => [0, 0] }); ok(!ruba(W, 1 / 60), 'portiera contro un muro: niente comando'); W.via() }
// i passeggeri: chi scende scende a macchina ferma, chi resta a bordo viaggia e scende alla prima sosta
for (const fa of ['scappa', 'protesta', 'aiuta', 'telefona', 'resta']) { let trovato = null; for (let k = 0; k < 8 && !trovato; k++) { const c = cose(0.6 * 977 + k, modelli[k].dentro, { ferma: false, accanto: true }); if (c & SEGGIOLINO) continue; for (let n = 5000; n < 5600; n++) { const B = aBordo({ seme: n, chi: [0, 4], cose: c, s: 0.6, dietro: !!misure(modelli[k], modelli[k].dentro).dietro }); if (B.guida.come !== 'riparte' && B.altri.some((a) => a.fa === fa)) { trovato = [k, n]; break } } }
  if (!trovato) { ok(false, `passeggero ${fa}`, 'nessun seme'); continue } const W = mondo({ k: trovato[0], seme: trovato[1], chi: [0, 4] }), dt = 1 / 60; if (!ruba(W, dt)) { ok(false, `passeggero ${fa}`, 'non parte'); continue } for (let i = 0; i < 900 && W.G.fase === 'furto'; i++) W.passo(dt); const g = W.auto.gruppi[0], i = g.chi.findIndex((x) => x.fa === fa), Q = W.G.q; W.G.c.gas = 1; let lontano = 0; for (let j = 0; j < 180; j++) { W.passo(dt); if (g.chi[i].stato === 'siede') { const P = g.gruppo.gente[i].corpo.posa, w = new THREE.Vector3(P.x, P.y, P.z).applyMatrix4(g.palco.matrixWorld); lontano = Math.max(lontano, Math.hypot(w.x - Q.f.x, w.z - Q.f.z)) } } const via = g.chi[i].stato; W.G.c.gas = 0; W.G.c.freno = true; for (let j = 0; j < 900; j++) W.passo(dt)
  ok((fa === 'resta') === (via === 'siede') && lontano < 1.6 && g.chi.every((x) => x.stato === 'fuori') && g.gruppo.gente.every((p) => Number.isFinite(p.corpo.x + p.corpo.posa.q[0])), `passeggero che ${fa}`, `in viaggio ${via}, al massimo a ${lontano.toFixed(2)} m dal centro dell’auto, alla fine ${g.chi.map((x) => x.stato)}`); W.via() }
// 4. si guida, si va sull'asfalto e sulla neve, si scende
for (const asfalto of [true, false]) { const W = mondo({ k: 0, seme: semeDi('mani', 0) ?? 5001, asfalto }), dt = 1 / 60; ruba(W, dt); for (let i = 0; i < 900 && W.G.fase === 'furto'; i++) W.passo(dt); const Q = W.G.q, x0 = Q?.f.x, z0 = Q?.f.z; W.G.c.gas = 1; Q && (Q.motore = true); for (let i = 0; i < 240; i++) W.passo(dt); const v = Q?.f.v * 3.6, l = Math.hypot(Q?.f.x - x0, Q?.f.z - z0); W.G.c.gas = -1; for (let i = 0; i < 1200 && Q?.f.v > 0.3; i++) W.passo(dt); W.G.c.gas = 0; W.G.c.freno = true; for (let i = 0; i < 120; i++) W.passo(dt); W.G.usa(); const scende = W.G.fase; for (let i = 0; i < 600 && W.G.q; i++) W.passo(dt)
  ok(v > (asfalto ? 40 : 10) && l > 8 && scende === 'scende' && !W.G.q && W.d.rotta === W.d.rotta && Math.hypot(W.d.x - Q.f.x, W.d.z - Q.f.z) < 2.5, asfalto ? 'si guida sull’asfalto e si scende' : 'si guida sulla neve e si scende', `${v?.toFixed(0)} km/h in 4 s, ${l?.toFixed(0)} m`); W.d.piedi = { via() { W.d.piedi = null } }; for (let i = 0; i < 60; i++) W.passo(dt); ok(W.G.puo === Q, 'e ci si può risalire'); W.via() }
}
console.log(male ? `${male} cose non vanno` : 'tutto bene'); process.exit(male ? 1 : 0)
