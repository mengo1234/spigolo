// La gente in pista senza grafica, sul rilievo vero: chi gioca scende per le piste e intorno si conta tutto.
// node prove/gente-scende.mjs [minuti per tratto] → scontri fra loro, blocchi, fermate in mezzo, fila della scuola, chi compare o sparisce in vista, vuoti, muri, millesimi a passo.
// SRC=cartella di un'altra versione (per il confronto) · LIVELLO=leggera|media|alta|ultra · FPS=60 (12: un telefono in affanno) · SEME · DATI=1 stampa i numeri nudi
import fs from 'node:fs'
import zlib from 'node:zlib'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import * as THREE from 'three'

// ───────── Il minimo che serve al posto del browser: una tela finta e figure senza forma
const tela = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 100 }) : k === 'getImageData' ? (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : () => {}), set: (o, k, v) => ((o[k] = v), true) }) })
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) } }
registerHooks({ load(url, contesto, poi) { const f = poi(url, contesto); return /\/gente-pista\.js$/.test(url) ? { ...f, source: f.source.toString().replace(/\bfolla\(\)\.then/, 'globalThis.FOLLA().then') } : f } })
const forma = (n) => { const g = new THREE.BufferGeometry(), p = new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3); g.setAttribute('position', p); g.morphAttributes.position = Array.from({ length: n }, () => p); return g }, SCIA = forma(30), FERMA = forma(14), M0 = new THREE.MeshBasicMaterial()
const CORPO = [0, 2, 1, 8, 5, 6, 4, 0, 2, 9, 1, 6, 5, 0]
globalThis.FOLLA = () => Promise.resolve({ muoviti: async () => {}, fermati: async () => {}, corpoPista: (i) => CORPO[i % 14], corporatura: (i, c = CORPO[i % 14]) => ({ tavola: c > 7, bimbo: c === 6 }), figura: (i, lod, c, ferma) => [ferma ? FERMA : SCIA, M0.clone()] })

const SRC = process.env.SRC ? pathToFileURL(process.env.SRC + '/') : new URL('../src/', import.meta.url), usa = (n) => import(new URL(n, SRC))
const { AltriSciatori } = await usa('gente-pista.js'), { discese, percorso } = await usa('gare-aperte.js'), Q0 = await usa('qualita.js')
if (process.env.LIVELLO) { Q0.metti(process.env.LIVELLO); for (const f of Q0.qualita.avvisi()) f() }

// ───────── Il monte
const D = new URL('../public/racines/', import.meta.url), M = JSON.parse(fs.readFileSync(new URL('mappa.json', D))), apri = (n) => { const b = fs.readFileSync(new URL(n, D)); return b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b }
const r = apri('rilievo.dat'), d16 = new Uint16Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)), Q = new Float32Array(M.w * M.h)
for (let j = 0; j < M.h; j++) { let s = 0; for (let i = 0; i < M.w; i++) { s = (s + d16[j * M.w + i]) & 0xffff; Q[j * M.w + i] = s / 10 } }
const altezza = (x, z) => { const u = Math.min(M.w - 2, Math.max(0, (x - M.x0) / M.passo)), v = Math.min(M.h - 2, Math.max(0, (z - M.z0) / M.passo)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * M.w + i; return (Q[k] * (1 - a) + Q[k + 1] * a) * (1 - b) + (Q[k + M.w] * (1 - a) + Q[k + M.w + 1] * a) * b }
const seg = M.piste.flatMap((p) => p.p.slice(1).map((b, k) => ({ a: p.p[k], b, w: p.l?.[k] ?? p.w, w2: p.l?.[k + 1] ?? p.w })))
const vicina = (x, z) => { let m = -99; for (const { a, b, w, w2 } of seg) { if (Math.min(a[0], b[0]) - 60 > x || Math.max(a[0], b[0]) + 60 < x || Math.min(a[1], b[1]) - 60 > z || Math.max(a[1], b[1]) + 60 < z) continue; const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); m = Math.max(m, (w + (w2 - w) * t) / 2 - Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)) } return { margine: m } }
const lontano = (x, z, [a, b], R) => Math.hypot(x - a, z - b) > R, libero = (x, z) => M.impianti.every((i) => lontano(x, z, i.valle, 24) && lontano(x, z, i.monte, 24)) && M.rifugi.every((q) => lontano(x, z, q.p, 16))
const percorsi = discese(M.piste, altezza).filter((q) => q.lunga > 150).map((q) => Object.assign(percorso(q.punti, q.w), { c: q.c, nome: q.nome, punti: q.punti, larghi: q.larghi }))
const giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), VEDE = 260

/** Si vede da dove guarda chi gioca? Dentro lo schermo largo, entro la distanza a cui la gente si disegna, e senza un dosso in mezzo. */
export function inVista(d, x, z, largo = 0.85) {
  const cx = d.x - Math.sin(d.rotta) * 5, cz = d.z + Math.cos(d.rotta) * 5, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz); if (l > VEDE * Q0.qualita.ora.gente - 2 || Math.abs(giro(d.rotta, Math.atan2(dx, -dz))) > largo) return false
  const y0 = altezza(cx, cz) + 2.4, y1 = altezza(x, z) + 1.6; for (let k = 1; k < 24; k++) { const t = k / 24; if (altezza(cx + dx * t, cz + dz * t) > y0 + (y1 - y0) * t) return false } return true
}

/** Le figure di chi è senza sci qui sono finte come le altre: conta quello che la gente fa. */
const senzaForme = async (A) => { const T = A.soccorsi; if (!T) return; await T.cuce?.(); T.preparo = T.pronti = true; for (const c of CORPO) for (let k = 0; k < 3; k++) T.mappa.set(c + ':' + k, FERMA) }

/** Per le altre prove senza grafica (gente-umana.mjs). */
export const banco = { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme, usa }

/** Lastre di ghiaccio finte ma sempre le stesse: una chiazza ogni tanto, larga una decina di metri. */
export const gelo = (x, z) => Math.max(0, Math.min(1, (Math.sin(x * 0.11 + 2 * Math.sin(z * 0.05)) * Math.sin(z * 0.13 + 1.7 * Math.sin(x * 0.04)) - 0.55) * 5))
export async function prova(minuti = 1.5, seme = 11) {
  let s0 = seme; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
  const imp = M.impianti.map((i) => ({ ...i })), A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: imp, rifugi: M.rifugi, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0
  for (let k = 0; k < 40 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5))
  await senzaForme(A)
  const o = { classeDaChiCade: 99, neve: { ghiaccio: { t: 0, v: 0, cadute: 0 }, neve: { t: 0, v: 0, cadute: 0 }, fermiSuLastra: 0 }, minuti: 0, gente: 0, massimo: 0, scontri: 0, vicini: 0, blocchi: 0, inMezzo: 0, compare: 0, sparisce: 0, vuoto: 0, muro: 0, passaggio: 1e9, urti: 0, ms: 0, msMax: 0, fuori: 0, rotti: 0, fila: [], traccia: [], classi: 0, bande: 0, soste: 0, cadute: 0, terra: { scene: 0, insieme: 0, aiutati: 0, toboga: 0, bimbi: 0, durata: 0 }, ronda: { minuti: 0, soste: 0 }, quali: {} }, dt = 1 / +(process.env.FPS ?? 60)
  const vie = ['Saxner II', 'Kalcher Alm III', 'Enzian I', 'Blosegg', 'Rinneralm II', 'Rinneralm Profi', 'Collegamento Jaufen-Ratschings'].map((n) => A.percorsi.find((q, i) => percorsi[i].nome === n)).filter(Boolean)
  const ATTESE = {}
  let N = 0, T = 0, campioni = 0
  for (const via of vie) {
    let s = 20; const d = { v: 7.5, a: false, caduta: false }, prima = new Map(), dentro = new Map(), lento = new Map(); let visti = 0
    for (let t = 0; t < minuti * 60; t += dt, N++) {
      const passo = t % 40 < 30 ? 8 : 3; d.v = passo; s += passo * dt; const L = via.lunga - 30; if (s > L) break
      const [x, z] = via.p(s), [x1, z1] = via.p(s + 6), tx = (x1 - x) / 6, tz = (z1 - z) / 6, l = Math.sin(s / 11) * 3.5; Object.assign(d, { x: x + tz * l, z: z - tx * l }); d.y = altezza(d.x, d.z); d.rotta = Math.atan2(x1 - x, -(z1 - z)) + 0.3 * Math.cos(s / 11)
      const p0 = performance.now(), c = A.passo(dt, d), ms = performance.now() - p0; T += ms; if (t > 3) o.msMax = Math.max(o.msMax, ms); if (c) { o.urti++; (o.quali.urti ??= []).push([c.ruolo, c.stato]); A.butta(c, 1, d.x, d.z) }
      if (A.soccorsi) { // chi è a terra, chi aiuta, chi è di ronda
        const L = A.soccorsi.lista; for (const q of L) for (const n of A.lista) if (n.vivo && n.classe && n.stato === 'scia' && !n.giu && n.vc > 1) { const D = Math.hypot(n.x - q.x, n.z - q.z); if ((q.t ?? 0) > 6 && D < o.classeDaChiCade) o.classeDaChiCade = +D.toFixed(1) } o.terra.insieme = Math.max(o.terra.insieme, L.length); for (const S of L) { if (!S.contata) { S.contata = true; o.terra.scene++; if (S.t < 5) o.terra.cadutiOra = (o.terra.cadutiOra ?? 0) + 1; if (S.ferito.bimbo) o.terra.bimbi++ } if (S.aiuto && !S.contato) { S.contato = true; o.terra.aiutati++ } if (S.squadra && S.squadra.stato === 'giu' && !S.sceso) { S.sceso = true; o.terra.toboga++ } o.terra.durata = Math.max(o.terra.durata, S.t | 0) }
        const P = A.pattuglia.due.filter((n) => n.vivo); if (P.length) o.ronda.minuti += dt / 60; if (P[0]?.stato === 'fermo' && !P[0].contata) { P[0].contata = true; o.ronda.soste++ } if (P[0]?.stato === 'scia') P[0].contata = false
      }
      if (N % 30 === 0) for (const g of A.compagnie?.lista ?? []) if (g.stato === 'sosta' && g.posto && !g.segnata) { g.segnata = true; ATTESE[g.posto.perche] = (ATTESE[g.posto.perche] ?? 0) + 1 } else if (g.stato !== 'sosta') g.segnata = false
      const V = A.lista.filter((n) => n.vivo); o.gente += V.length; o.massimo = Math.max(o.massimo, V.length)
      if (t > 1.5) for (const n of A.lista) { const q = prima.get(n); if (!q) continue // apparizioni e sparizioni
        const g = n.g.position, salto = Math.hypot(g.x - q.gx, g.z - q.gz) > 3; if (n.vivo && (!q.vivo || salto) && inVista(d, n.x, n.z)) { o.compare++; (o.quali.compare ??= []).push([n.ruolo, n.stato, Math.hypot(n.x - d.x, n.z - d.z) | 0]) } if (q.vivo && (!n.vivo || salto) && inVista(d, q.x, q.z)) { o.sparisce++; (o.quali.sparisce ??= []).push([n.ruolo, q.st, Math.hypot(q.x - d.x, q.z - d.z) | 0]) } }
      for (const n of V) {
        if (!Number.isFinite(n.x + n.z + n.yaw)) { o.rotti++; continue } const q = prima.get(n), dist = Math.hypot(n.x - d.x, n.z - d.z)
        if (n.stato === 'scia' && !n.giu && dist < 80) { const k = gelo(n.x, n.z) > 0.4 ? 'ghiaccio' : 'neve'; o.neve[k].t += dt; o.neve[k].v += n.vc * dt }
        if (n.giu && !q?.giu) { o.cadute++; if (q && dist < 80) o.neve[gelo(n.x, n.z) > 0.4 ? 'ghiaccio' : 'neve'].cadute++ } if (n.stato === 'fermo' && q?.st !== 'fermo' && q?.vivo && !n.recita && n.fai !== 'allaccia' && gelo(n.x, n.z) > 0.55) o.neve.fermiSuLastra++; if (n.stato === 'fermo' && q?.st !== 'fermo' && q?.vivo) { o.soste++; if ((n.q.mezza?.(n.s) ?? n.q.w / 2) - Math.abs(A.lat(n, n.s)) > 4.5 && !n.capo && !n.rimessa && !n.recita && n.serve !== 'soccorso' && n.fai !== 'allaccia') { o.inMezzo++; (o.quali.inMezzo ??= []).push([n.ruolo, n.s | 0, n.fai]) } }
        const f = n.stato === 'scia' && !n.giu && !n.aiuta && !n.classe && !n.recita && n.vc < 0.4 ? (lento.get(n) ?? 0) + dt : 0; if (f > 8 && f - dt <= 8) { o.blocchi++; (o.quali.blocchi ??= []).push([n.ruolo, n.tipo, n.s | 0, n.q.lunga | 0, dist | 0]) } lento.set(n, f)
        if (N % 30 === 0 && n.stato === 'scia' && !n.giu && vicina(n.x, n.z).margine < -1.5) { o.fuori++; (o.quali.fuori ??= []).push([n.ruolo, n.s | 0, n.q.lunga | 0, +vicina(n.x, n.z).margine.toFixed(1)]) }
        prima.set(n, { vivo: true, x: n.x, z: n.z, gx: n.g.position.x, gz: n.g.position.z, st: n.stato, giu: n.giu })
      }
      for (const n of A.lista) if (!n.vivo) prima.set(n, { vivo: false, x: n.x, z: n.z, gx: n.x, gz: n.z })
      if (N % 6 === 0) for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j]; if (Math.abs(a.x - b.x) > 1 || (a.stato === 'fermo' && b.stato === 'fermo') || a.giu || b.giu) continue; const h = Math.hypot(a.x - b.x, a.z - b.z) < 0.7, key = a.i * 999 + b.i; if (h && !dentro.get(key)) { if (Math.hypot(a.x - d.x, a.z - d.z) < 90) o.vicini++; o.scontri++; (o.quali.scontri ??= []).push([a.ruolo, a.stato, b.ruolo, b.stato, Math.hypot(a.x - d.x, a.z - d.z) | 0]) } dentro.set(key, h) }
      if (N % 30 === 0) { // fila della scuola, vuoti, muri
        campioni++; const vicini = V.filter((n) => Math.hypot(n.x - d.x, n.z - d.z) < 130).length; if (t > 5 && vicini < 3) o.vuoto++; if (t > 5) { const Y = V.filter((n) => Math.hypot(n.x - d.x, n.z - d.z) < 150 && inVista(d, n.x, n.z)).length; o.davanti = (o.davanti ?? 0) + Y; o.aPortata = (o.aPortata ?? 0) + V.filter((n) => Math.hypot(n.x - d.x, n.z - d.z) < 70 && inVista(d, n.x, n.z)).length; o.nDavanti = (o.nDavanti ?? 0) + 1; const z = ((o.quali.davanti ??= {})[via.nome] ??= [0, 0]); z[0] += Y; z[1]++ }
        const C = new Map(); for (const n of V) if (n.capo?.vivo && n.stato === 'scia') (C.get(n.capo) ?? C.set(n.capo, []).get(n.capo)).push(n)
        o.classi += C.size; o.bande += A.bande?.length ?? A.gruppi.length
        for (const [m, F] of C) { F.sort((a, b) => a.dietro - b.dietro); let p = m; for (const n of F) { if (m.stato === 'scia' && m.vc > 1.5 && (m.classe?.stato ?? 'scende') === 'scende' && !(m.classe?.t < 6)) o.fila.push(Math.hypot(p.x - n.x, p.z - n.z)); p = n } }
        for (const m of C.keys()) { if (m.orme && m.ormeDi !== m.classe) m.orme = null; m.ormeDi = m.classe; const U = (m.orme ??= []); if (!U.length || Math.hypot(U.at(-1)[0] - m.x, U.at(-1)[1] - m.z) > 0.6) U.push([m.x, m.z]); if (U.length > 80) U.shift(); if (U.length > 60) for (const n of C.get(m)) { let D = 1e9; for (let k = 1; k < U.length; k++) { const [ax, az] = U[k - 1], [bx, bz] = U[k], ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz; if (L2 > 60 || L2 < 1e-4) continue; const w = Math.min(1, Math.max(0, ((n.x - ax) * ux + (n.z - az) * uz) / L2)); D = Math.min(D, Math.hypot(n.x - ax - ux * w, n.z - az - uz * w)) } if (D < 1e8 && (m.classe?.stato ?? 'scende') === 'scende') o.traccia.push(D) } }
        const w = via.w / 2; for (const av of [15, 30, 45]) { const S = s + av, [px, pz] = via.p(S), [qx, qz] = via.p(S + 3), l = Math.hypot(qx - px, qz - pz) || 1, ux = (qx - px) / l, uz = (qz - pz) / l, L = [-w, w]; for (const n of V) { const dx = n.x - px, dz = n.z - pz; if (Math.abs(dx * ux + dz * uz) < 3) L.push(dx * uz - dz * ux) } L.sort((a, b) => a - b); let largo = 0; for (let k = 1; k < L.length; k++) largo = Math.max(largo, L[k] - L[k - 1]); o.passaggio = Math.min(o.passaggio, largo); if (largo < 3.2) o.muro++ }
      }
    }
    o.minuti += Math.min(minuti, s / 7 / 60); void visti
    Object.assign(d, { x: 0, z: 0 }); await new Promise((ok) => setTimeout(ok, 0))
  }
  // fermi a guardare, in cima e a metà: davanti deve passare qualcuno
  let soli = 0, quadri = 0
  for (const via of vie) for (const s of [44, via.lunga * 0.5]) {
    const [x, z] = via.p(s), [x1, z1] = via.p(s + 6), d = { v: 0, a: false, caduta: false, x, z, y: altezza(x, z), rotta: Math.atan2(x1 - x, -(z1 - z)) }, prima = new Map()
    for (let k = 0; k < 60 * 50; k++) {
      A.passo(dt, d); if (k > 90) for (const n of A.lista) { const q = prima.get(n); if (!q) continue; const g = n.g.position, salto = Math.hypot(g.x - q.x, g.z - q.z) > 3; const chi = () => [n.ruolo, n.stato, n.fai, salto ? 'salta' : '', Math.hypot(n.x - x, n.z - z) | 0, (k / 60) | 0, via.nome, s | 0, q.vivo, n.vivo]; if (n.vivo && (!q.vivo || salto) && inVista(d, n.x, n.z)) { o.compare++; (o.quali.compare ??= []).push(chi()) } if (q.vivo && (!n.vivo || salto) && inVista(d, q.x, q.z)) { o.sparisce++; (o.quali.sparisce ??= []).push(chi()) } }
      for (const n of A.lista) prima.set(n, { vivo: n.vivo, x: n.g.position.x, z: n.g.position.z }); if (k > 600 && k % 30 === 0) { quadri++; if (!A.lista.some((n) => n.vivo && Math.hypot(n.x - x, n.z - z) < 140 && inVista(d, n.x, n.z))) { soli++; ((o.quali.daSolo ??= {})[via.nome + ' ' + (s | 0)] ??= [0])[0]++ } }
    }
  }
  o.daSolo = Math.round(100 * soli / quadri)
  const q = (L, k) => { const S = [...L].sort((a, b) => a - b); return S.length ? +S[Math.floor((S.length - 1) * k)].toFixed(2) : null }
  o.davanti = +(o.davanti / o.nDavanti).toFixed(1); o.aPortata = +(o.aPortata / o.nDavanti).toFixed(1); delete o.nDavanti; for (const k in o.quali.davanti) { const z = o.quali.davanti[k]; o.quali.davanti[k] = +(z[0] / z[1]).toFixed(1) }
  o.minuti = +(N / 3600).toFixed(1); o.gente = Math.round(o.gente / N); o.ms = +(T / N).toFixed(3); o.msMax = +o.msMax.toFixed(1); o.classi = +(o.classi / campioni).toFixed(1); o.bande = +(o.bande / campioni).toFixed(1); o.vuoto = Math.round(100 * o.vuoto / campioni); o.passaggio = +o.passaggio.toFixed(1)
  o.posti = A.posti.reduce((c, p) => ((c[p.perche] = (c[p.perche] ?? 0) + 1), c), {}); o.attese = ATTESE; // dove ci si può fermare, e dove si fermano davvero i gruppi
  o.fila = { min: q(o.fila, 0), mezzo: q(o.fila, 0.5), max95: q(o.fila, 0.95), max: q(o.fila, 1) }; o.traccia = { mezzo: q(o.traccia, 0.5), max95: q(o.traccia, 0.95) }
  return o
}
/** Dieci minuti di parole: chi gioca scia, sfiora, cade, si ferma, a un certo punto si spara e viene giù una valanga. Ogni riga: ora, chi, frase, motivo. */
export async function registro(minuti = 10, seme = 5) {
  const { parlata } = await usa('parlata.js'), { vivo } = await usa('vivo.js'); let s0 = seme; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
  const clima = { ora: 10, meteo: 'sereno' }, A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, clima: () => clima, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0
  for (let k = 0; k < 40 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5))
  await senzaForme(A)
  const vie = ['Kalcher Alm III', 'Saxner II', 'Enzian I', 'Rinneralm II', 'Blosegg', 'Rinneralm Profi', 'Saxner I'].map((n) => A.percorsi.find((q, i) => percorsi[i].nome === n)).filter(Boolean), dt = 1 / 60, fatti = [], d = { v: 7, a: false, caduta: null }
  let T = 0, i = 0, s = 30, lat = 0, via = vie[0], mira = null, volta = 0, insieme = 0; parlata.registro.length = 0; parlata.t = 0
  const segna = (che) => fatti.push({ t: +T.toFixed(1), fatto: che })
  for (; T < minuti * 60; T += dt) {
    clima.ora = 10 + 7 * T / (minuti * 60); clima.meteo = T > minuti * 36 && T < minuti * 48 ? 'nevicata' : 'sereno'
    if (s > via.lunga - 60) { via = vie[++i % vie.length]; s = 30; lat = 0; mira = null; segna('passa a un’altra pista') }
    const k = T % 50, vicini = A.lista.filter((n) => n.vivo && !n.bimbo && n.q.qui && n.qi === A.percorsi.indexOf(via)); let v = 7, vuole = Math.sin(s / 11) * 3
    if (k > 14 && k < 24) { // va addosso a qualcuno (sempre lo stesso finché c’è): lo sfiora
      if (!mira?.vivo || mira.s < s - 4) { mira = vicini.filter((n) => n.s > s + 6 && n.s < s + 60 && n.stato === 'scia' && !n.classe).sort((a, b) => a.s - b.s)[0] ?? null; if (mira) segna(`punta dritto su ${mira.ruolo} ${mira.i}`) }
      if (mira) { v = 13; vuole = A.lat(mira, mira.s) + 1.4 }
    } else if (k > 30 && k < 38) { if (!d.caduta) { d.caduta = { t: 0 }; segna('cade') } v = 0 } else if (k > 41 && k < 49) { const f = vicini.filter((n) => n.stato === 'fermo' && n.s > s - 3 && n.s < s + 45).sort((a, b) => a.s - b.s)[0]; if (f) { vuole = A.lat(f, f.s) + (A.lat(f, f.s) > 0 ? -3 : 3); v = f.s - s > 4 ? 6 : 0; if (!v && volta !== f.i) { volta = f.i; segna(`si ferma vicino a ${f.ruolo} ${f.i}`) } } }
    if (d.caduta && !(k > 30 && k < 38)) { d.caduta = null; segna('si rialza') }
    if (Math.abs(T - minuti * 42) < dt / 2) { segna('spara un colpo'); vivo.manda('paura', { x: d.x, z: d.z, r: 150, perche: 'sparo', da: 'tu' }) } if (Math.abs(T - minuti * 56) < dt / 2) { segna('viene giù una valanga'); vivo.manda('paura', { x: d.x, z: d.z, r: 200, perche: 'valanga' }) }
    d.v += (v - d.v) * Math.min(1, dt * 2.5); s += d.v * dt; lat += Math.max(-3 * dt, Math.min(3 * dt, vuole - lat)); const [x, z] = via.p(s), [x1, z1] = via.p(s + 4), tx = (x1 - x) / 4, tz = (z1 - z) / 4; d.x = x - tz * lat; d.z = z + tx * lat; d.y = altezza(d.x, d.z); d.rotta = Math.atan2(x1 - x, -(z1 - z))
    const c = A.passo(dt, d); if (c) { segna(`urta ${c.ruolo} ${c.i}`); A.butta(c, 1, d.x, d.z) } insieme = Math.max(insieme, parlata.attivi.length)
  }
  return { righe: parlata.registro.filter((q) => q.t <= T + 1), fatti, insieme }
}
/** Uno a terra davanti a te, dall'inizio alla fine: ci si ferma accanto (tu) o si resta a guardare da sopra. → la fila dei passi con l'ora. */
export async function soccorso({ male = false, tu = false, seme = 3 } = {}) {
  const { Scena } = await usa('soccorsi-pista.js'), { parlata } = await usa('parlata.js'), { vivo } = await usa('vivo.js'); let s0 = seme; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
  const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0
  for (let k = 0; k < 40 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A); parlata.registro.length = 0; parlata.t = 0
  const q = percorsi.findIndex((p) => p.nome === 'Saxner II'), V = A.percorsi[q], [x, z] = V.p(400), [x1, z1] = V.p(406), d = { v: 0, a: false, caduta: false, x, z, y: altezza(x, z), rotta: Math.atan2(x1 - x, -(z1 - z)) }, L = [], dt = 1 / 60; let premio = 0; const via = vivo.su('soccorso', (e) => (premio += e.premio))
  for (let k = 0; k < 600; k++) A.passo(dt, d); for (const S of A.soccorsi.lista.splice(0)) S.chiude()
  const n = A.lista.find((o) => o.ruolo === 'soccorsi' && !o.vivo && !o.tavola), s = 428, lat = V.w / 2 - 3; A.semina(n, d, d.rotta, false, { q, s, lat, stretto: true }); n.vivo = true; const S = new Scena(A.soccorsi, n, { q, s, lat, male }); A.soccorsi.lista.push(S); A.soccorsi.attesa = 1e9
  let ultimo = ''; for (let t = 0; t < 150; t += dt) { if (tu && t > 4 && t < 14) Object.assign(d, { x: S.x + 1.5 - V.TX[214] * 2, z: S.z - V.TZ[214] * 2 }); else if (tu && t > 20 && t < 21) Object.assign(d, { x, z }); A.passo(dt, d); const ora = [S.stato, ...S.attori.map((a) => (a.n === S.ferito ? 'F' : a.n.ruolo === 'soccorritori' ? 'R' : 'A') + ':' + a.fa), 'toboga ' + A.soccorsi.squadra.stato].join(' '); if (ora !== ultimo) { ultimo = ora; L.push(`${t.toFixed(1).padStart(6)}  ${ora}`) } if (S.finita || (S.stato === 'via' && !S.attori.length)) break }
  via(); return { L, premio, righe: parlata.registro.filter((q) => /altro|chiede|grazie|occorso|cadut|passaPiano/.test(q.motivo)).map((q) => `${q.chi} «${q.testo}» [${q.motivo}]`), finita: S.finita || S.stato === 'via' }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] === 'soccorso') {
  for (const [male, tu] of [[false, false], [false, true], [true, false], [true, true]]) { const o = await soccorso({ male, tu, seme: +(process.env.SEME ?? 3) }); console.log(`── ${male ? 'non si regge' : 'solo una botta'}, ${tu ? 'ti fermi' : 'guardi e basta'} · premio ${o.premio}\n${o.L.join('\n')}\n   ${o.righe.join('\n   ')}`); if (!o.finita || (tu && !o.premio)) { console.log('✗ non è finita bene'); process.exitCode = 1 } }
} else if (import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] === 'parole') {
  const { righe, fatti, insieme } = await registro(+(process.argv[3] ?? 10), +(process.env.SEME ?? 5)), ora = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
  for (const q of [...righe, ...fatti].sort((a, b) => a.t - b.t)) console.log(q.fatto ? `${ora(q.t).padStart(5)}        ── chi gioca ${q.fatto}` : `${ora(q.t).padStart(5)}  ${q.chi.padEnd(16)} «${q.testo}»  [${q.motivo}, a ${q.dist} m]`); console.log(righe.length, 'frasi · insieme al massimo', insieme)
} else if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const o = await prova(+(process.argv[2] ?? 1.5), +(process.env.SEME ?? 11)); const { quali, ...n } = o; n.ronda.minuti = +n.ronda.minuti.toFixed(1); console.log(JSON.stringify(n, null, 1)); if (process.env.DATI) for (const k in quali) console.log(k, JSON.stringify(quali[k].slice?.(0, 30) ?? quali[k]))
  if (!process.env.SRC) { // quello che non deve più succedere
    const male = [['troppi a terra insieme', o.terra.insieme > 2], ['un bambino resta a terra', o.terra.bimbi > 0], ['nessuno a terra', o.terra.scene < 1], ['nessuna ronda', o.ronda.minuti <= 0], ['scontri vicino a te', o.vicini > 12], ['una classe addosso a chi è a terra', o.classeDaChiCade < 3], ['ci si ferma sul ghiaccio', o.neve.fermiSuLastra > 6], ['blocchi', o.blocchi > 2], ['fermi in mezzo alla pista', o.inMezzo > 0], ['compare in vista', o.compare > 3], ['sparisce in vista', o.sparisce > 3], ['piste vuote', o.vuoto > 3], ['fermo e nessuno davanti', o.daSolo > 20], ['muro', o.muro > 0], ['varco stretto', o.passaggio < 3], ['fuori pista', o.fuori > 2], ['numeri rotti', o.rotti > 0], ['fila della scuola sgranata', o.fila.mezzo > 5 || o.fila.max95 > 9], ['fila fuori traccia', o.traccia.max95 > 1], ['nessuna classe', o.classi < 0.6]].filter((q) => q[1]).map((q) => q[0])
    if (male.length) { console.log('✗ ' + male.join(' · ')); process.exitCode = 1 } else console.log('✓ la gente scende bene')
  }
}
