// Una botta che arriva addosso, secondo dove: osso secco, naso che scrocchia, casco che risuona, pancia cupa e molle, giacca imbottita, braccia in guardia.
// Tutto calcolato qui, campione per campione, come src/palla-suoni.js: nessuna registrazione. Si cuoce nei momenti liberi quando comincia una lite.
export const FS = 24000
const VERSIONI = 4, TAU = 2 * Math.PI
function dado(seme) { let s = seme >>> 0; return () => { s = (s + 0x9e3779b9) >>> 0; let x = Math.imul(s ^ (s >>> 16), 0x21f0aaad); x = Math.imul(x ^ (x >>> 15), 0x735a2d97); return ((x ^ (x >>> 15)) >>> 0) / 4294967296 } }
/** Rumore fra due frequenze: sale in `su`, cala con `tau` secondi. */
function soffio(y, r, da, basso, alto, tau, forza, su = 0.001) {
  const a = 1 - Math.exp(-TAU * alto / FS), b = 1 - Math.exp(-TAU * basso / FS), n0 = da * FS | 0; let l1 = 0, l2 = 0, h = 0
  for (let i = n0; i < y.length; i++) { const t = (i - n0) / FS, e = Math.exp(-t / tau); if (e < 1e-3) break; l1 += a * (r() * 2 - 1 - l1); l2 += a * (l1 - l2); h += b * (l2 - h); y[i] += (l2 - h) * e * Math.min(1, t / su) * forza }
}
/** Il peso: una nota che scende da f0 a f1. */
function tono(y, da, f0, f1, tau, forza) { let w = 0; const n0 = da * FS | 0; for (let i = n0; i < y.length; i++) { const t = (i - n0) / FS, e = Math.exp(-t / tau); if (e < 1e-3) break; w += TAU * (f1 + (f0 - f1) * Math.exp(-t / 0.025)) / FS; y[i] += Math.sin(w) * e * Math.min(1, t / 0.0012) * forza } }

const FARE = {
  // guanto su osso: schiocco cortissimo, l'osso che risponde, poco peso sotto
  osso(y, r) { const k = 0.9 + 0.2 * r(); soffio(y, r, 0, 700, 3600 * k, 0.007, 2.6, 0.0004); for (const [f, tau, a] of [[310, 0.02, 0.5], [720, 0.011, 0.34], [1340, 0.006, 0.2]]) tono(y, 0, f * k * 1.15, f * k, tau, a); tono(y, 0.001, 150 * k, 78, 0.035, 0.5); soffio(y, r, 0.004, 250, 1500, 0.028, 0.8, 0.003) },
  // la cartilagine: lo stesso schiaffo, più molle, e due o tre scrocchi subito dopo
  naso(y, r) { const k = 0.92 + 0.16 * r(); soffio(y, r, 0, 400, 2600 * k, 0.011, 2.3, 0.0006); tono(y, 0, 230 * k, 105, 0.024, 0.45); let t = 0.007 + 0.004 * r(); for (let i = 0; i < 3; i++) { soffio(y, r, t, 1300, 4200 * k, 0.0025 + 0.002 * r(), 1.9 - 0.45 * i, 0.0003); t += 0.006 + 0.009 * r() } soffio(y, r, 0.012, 300, 1700, 0.035, 0.6, 0.005) },
  // il guscio è plastica dura con la schiuma sotto: due note corte, e il colpo si ferma lì
  casco(y, r) { const k = 0.93 + 0.14 * r(); soffio(y, r, 0, 800, 5000, 0.006, 1.7, 0.0004); for (const [f, tau, a] of [[405, 0.036, 0.42], [865, 0.026, 0.3], [1560, 0.015, 0.18], [2700, 0.008, 0.1]]) tono(y, 0, f * k * 1.02, f * k, tau, a); tono(y, 0, 170, 95, 0.032, 0.4) },
  // niente osso: tutto peso, attacco morbido, e un poco d'aria che si schiaccia
  pancia(y, r) { const k = 0.9 + 0.2 * r(); tono(y, 0, 118 * k, 48 * k, 0.075, 1); soffio(y, r, 0, 60, 420 * k, 0.045, 2.4, 0.003); soffio(y, r, 0.02, 180, 900, 0.05, 0.4, 0.015) },
  // imbottitura sopra le costole: tonfo pieno e il tessuto che frusta
  giacca(y, r) { const k = 0.9 + 0.2 * r(); tono(y, 0, 160 * k, 68 * k, 0.05, 0.75); soffio(y, r, 0, 130, 950 * k, 0.026, 2.2, 0.0012); soffio(y, r, 0.004, 900, 4200, 0.03, 0.42, 0.006) },
  // manica su manica: si ferma sull'avambraccio, senza peso
  braccia(y, r) { const k = 0.9 + 0.2 * r(); soffio(y, r, 0, 300, 2100 * k, 0.014, 2.2, 0.0008); tono(y, 0, 215 * k, 125 * k, 0.02, 0.5); soffio(y, r, 0.006 + 0.004 * r(), 1100, 5200, 0.045, 0.6, 0.008) },
}
/** Che cosa suona sotto ogni punto del corpo (src/punti-corpo.js) e sotto i nomi larghi che usa la lotta. */
export const SUONA = { mandibola: 'osso', tempia: 'osso', nuca: 'osso', testa: 'osso', ginocchio: 'osso', stinco: 'osso', naso: 'naso', gola: 'pancia', plesso: 'pancia', fegato: 'pancia', pancia: 'pancia', petto: 'giacca', spalla: 'giacca', schiena: 'giacca', fianco: 'giacca', coscia: 'giacca', gamba: 'giacca', braccio: 'braccia', mano: 'braccia', guardia: 'braccia' }
/** Il casco copre tempie e nuca, mai mandibola e naso. */
export const voce = (punto, casco = false) => (casco && (punto === 'tempia' || punto === 'nuca') ? 'casco' : SUONA[punto] ?? null)

/** I campioni di un colpo. `versione` cambia ogni grano, non il carattere. */
export function botta(che, versione = 0) {
  const y = new Float32Array(FS * 0.36 | 0); FARE[che](y, dado(1 + versione * 7919 + che.length * 104729 + che.charCodeAt(0)))
  let e = 0; for (const v of y) e = Math.max(e, Math.abs(v)); const g = 0.86 / e, coda = FS * 0.03 | 0; for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, (y.length - 1 - i) / coda); return y
}

const PRONTE = new WeakMap(), scaffale = (c) => { let P = PRONTE.get(c); if (!P) PRONTE.set(c, (P = { buf: {}, ultima: {} })); return P }
const prendi = (c, P, che, v) => (P.buf[che + v] ??= (() => { const y = botta(che, v), q = c.createBuffer(1, y.length, FS); q.getChannelData(0).set(y); return q })())
/** Comincia una lite: si cuociono uno alla volta, nei momenti liberi. */
export function preparaBotte(suono) {
  const c = suono?.c; if (!c) return; const P = scaffale(c); if (P.via) return; P.via = true; const L = Object.keys(FARE).flatMap((k) => Array.from({ length: VERSIONI }, (_, v) => [k, v])), poi = globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 30)), uno = () => { const q = L.shift(); if (!q) return; prendi(c, P, ...q); poi(uno) }; poi(uno)
}
/** suono: { c, g }. punto: dove hanno toccato le nocche. forza 0…1. dist: metri da te. Torna false se quel punto non ha una voce sua. */
export function suonaBotta(suono, punto, forza = 1, dist = 0, casco = false) {
  const che = voce(punto, casco); if (!che) return false; const { c, g } = suono; if (!c) return true
  const P = scaffale(c), f = Math.min(1.2, Math.max(0.15, forza)), k = 1 / (1 + dist / 7); let v = Math.random() * VERSIONI | 0; if (v === P.ultima[che]) v = (v + 1) % VERSIONI; P.ultima[che] = v
  const s = c.createBufferSource(), h = c.createBiquadFilter(), G = c.createGain(); s.buffer = prendi(c, P, che, v); s.playbackRate.value = (1.07 - 0.12 * f) * (0.96 + 0.08 * Math.random()); h.type = 'lowpass'; h.Q.value = 0.5; h.frequency.value = (500 + 9500 * k ** 1.5) * (0.45 + 0.55 * f) // più è forte più è chiaro e più è basso; da lontano resta il tonfo
  G.gain.value = 0.74 * f ** 0.9 * k; s.connect(h).connect(G).connect(g); s.onended = () => { s.disconnect(); h.disconnect(); G.disconnect() }; s.start(c.currentTime); return true
}
