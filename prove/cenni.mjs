// node prove/cenni.mjs  → parla (saluto con la mano), sì e no (piegarsi a destra o a sinistra), su letture vere registrate: niente fotocamera
// né scheda grafica, pochi secondi. Anche con letture rade; e in tutte le altre registrazioni il saluto non deve scattare mai.
import { readdirSync } from 'node:fs'
import { leggiNastro } from './nastri.mjs'
import { INIZIO } from './copioni.mjs'
import * as K from './conti.mjs'
import * as M from './tubo.mjs'
import { Cenni } from '../src/gesti.js'
import { CorpoTavola, guardiaDi } from '../src/tavola-corpo.js'
const dir = 'prove/registrazioni', RADE = [1, 2, 3, 5]; let no = 0
const dico = (ok, t, nota = '') => { if (!ok) no++; console.log(ok ? 'ok ' : 'NO ', t, nota) }
/** Tutti i comandi sentiti in una registrazione: [secondi, che]. scelta(t): se in quel momento c'è una domanda aperta. */
function senti(file, ogni, scelta) {
  const T = leggiNastro(file), righe = T.righe.filter((q, i) => q.t < INIZIO || i % ogni === 0), C = new Cenni(), out = []
  for (const [t, m] of K.replica({ ...T, righe }, M, {}).misure) if (m && t > INIZIO) for (const e of C.leggi(m, { scelta: scelta((t - INIZIO) / 1000), vicino: true })) if (e.giu) out.push([+((t - INIZIO) / 1000).toFixed(1), e.che])
  return out
}
const ATTESI = ['parla', 'parla', 'si', 'no', 'si', 'no'], NOMI = ['saluto destro', 'saluto sinistro', 'piegato a destra', 'piegato a sinistra', 'solo il busto a destra', 'solo il busto a sinistra'], FALSI = ['ondeggia appena', 'dondola in fretta', 'una mano ferma in alto', 'mani al cielo', 'si gratta il casco', 'spinte coi bastoni']
for (const ogni of RADE) {
  const fr = Math.round(30 / ogni), nel = (L, i) => L.filter(([t]) => t >= i * 3 && t < i * 3 + 3) // ogni domanda resta aperta fino a mezzo secondo dopo essere tornati dritti
  const A = senti(`${dir}/cenni.gz`, ogni, (t) => t >= 6 && t % 3 < 2.95); ATTESI.forEach((che, i) => { const q = nel(A, i); dico(q.length === 1 && q[0][1] === che, `${NOMI[i]} = ${che}, a ${fr} letture al secondo`, q.map((e) => e.join(' ')).join(', ')) })
  for (const aperta of [false, true]) { const B = senti(`${dir}/non_cenni.gz`, ogni, () => aperta); FALSI.forEach((n, i) => { const q = nel(B, i); if (q.length) dico(false, `${n} ≠ niente${aperta ? ', con una scelta aperta' : ''}, a ${fr}`, q.map((e) => e.join(' ')).join(', ')) }); dico(!B.length, `quello che non conta${aperta ? ', con una scelta aperta' : ''}, a ${fr} letture al secondo`) }
  const C = senti(`${dir}/cenni.gz`, ogni, () => false).filter((e) => e[1] !== 'parla'); dico(!C.length, `piegarsi senza una domanda non sceglie, a ${fr}`)
}
// di fianco, come sulla tavola: la stessa taratura di tavola-corpo.js, poi gli stessi cenni
for (const ogni of RADE) {
  const T = leggiNastro(`${dir}/cenni_di_fianco.gz`), corpo = new M.Corpo(), W = new CorpoTavola(corpo), dritto = [], posa = [], C = new Cenni(), out = []; let prima = 0
  T.righe.forEach((r, i) => { if (r.t >= INIZIO && i % ogni) return; const l = corpo.leggi(r.punti, r.mondo, T.aspetto, r.t); if (!l) return
    if (r.t > 500 && r.t < 1450) dritto.push(l); if (r.t >= 1450 && !W.dritto) { W.calibraDritto(dritto.map((c) => W.grezze(c))); W.guardia = guardiaDi(dritto.at(-1)).guardia } if (r.t > 3000 && r.t < 3950) posa.push(W.grezze(l)); if (r.t >= 3950 && !W.posa) W.calibraPosa(posa)
    if (r.t < INIZIO) return; const m = W.misura(l, null, (r.t - prima) / 1000 || 0.033), t = (r.t - INIZIO) / 1000; prima = r.t; if (process.env.VEDI && m && ogni === 1 && i % 6 === 0) console.log(t.toFixed(1), m.gambe.toFixed(1), ...['S', 'D'].flatMap((k) => [m['mano' + k].alta, m['mano' + k].vista, m['mano' + k].v].map((v) => v.toFixed(2)))); if (m) for (const e of C.leggi(m, { scelta: t >= 6 && t % 3 < 2.95, vicino: true })) if (e.giu) out.push([+t.toFixed(1), e.che]) })
  const giusti = ['parla', 'parla', 'si', 'no'], nomi = ['saluto, mano davanti', 'saluto, mano dietro', 'punte', 'talloni']; dico(W.guardia === 'regular', `di fianco: guardia, a ${Math.round(30 / ogni)}`)
  giusti.forEach((che, i) => { const q = out.filter(([t]) => t >= i * 3 && t < i * 3 + 3); dico(q.length === 1 && q[0][1] === che, `di fianco: ${nomi[i]} = ${che}, a ${Math.round(30 / ogni)} letture al secondo`, q.map((e) => e.join(' ')).join(', ')) }); const q = out.filter(([t]) => t >= 12); dico(!q.length, `di fianco: ondeggiare appena non sceglie, a ${Math.round(30 / ogni)}`, q.map((e) => e.join(' ')).join(', '))
}
const altre = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.gz') && !/cenni/.test(f)); let falsi = []
for (const f of altre) for (const ogni of [1, 3]) for (const [t, che] of senti(`${dir}/${f}`, ogni, () => false)) falsi.push(`${f} ${t} s ${che}`)
dico(!falsi.length, `nessun saluto per sbaglio in ${altre.length} registrazioni`, falsi.slice(0, 6).join(' · '))
falsi = []; for (const f of ['fermo', 'testa', 'braccia', 'piega_22', 'busto_avanti', 'lanci', 'inclina_3']) for (const [t, che] of senti(`${dir}/${f}.gz`, 1, () => true)) if (che !== 'parla' || f !== 'braccia') falsi.push(`${f} ${t} s ${che}`)
dico(!falsi.length, 'con una scelta aperta, chi si muove senza piegarsi non sceglie', falsi.slice(0, 6).join(' · '))
console.log(no ? `DA SISTEMARE: ${no}` : 'TUTTO BENE'); process.exit(no ? 1 : 0)
