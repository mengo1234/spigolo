// Sciare su una lastra di ghiaccio, sci e tavola: si va più forte, gli sci scappano di lato e tremano, il freno quasi non prende.
// Chi frena piano barcolla e resta in piedi; chi pianta le lamine di botto cade. Il rimedio è quello vero: frenare prima, sul ghiaccio sci piatti e gambe morbide.
// La School non passa di qui: d.gelo lo scrive solo neve.js, nel mondo aperto.
import { limita } from './corpo.js'
import { cadi } from './caduta.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** spinge: m/s² in più mentre scivoli · freno: quanto resta della frenata · piano: fin dove si barcolla frenando con garbo · cade: secondi dal colpo di freno alla caduta */
export const LASTRA = { spinge: 1.7, freno: 0.3, piano: 0.84, cade: 0.42, daV: 5.5, fuga: 2.6 }
/** Dove la lastra è nuda (0..1): lo stesso bordo che disegna lastra-disegno.js. */
export const nuda = (gelo = 0) => liscio(0.16, 0.42, gelo)
/** Quanto frena ancora chi frena qui (1 = neve). */
export const frenoSu = (d) => 1 - (1 - LASTRA.freno) * nuda(d.gelo)

/** Quanto si sta frenando, 0..1: sci di traverso, spazzaneve, tavola di traverso. */
const frenata = (d) => Math.max(Math.abs(d.derapata ?? 0), 0.62 * (d.spazza ?? 0), d.trav ?? 0)

/**
 * Un passo. pendio: { gx, gz, giu, piano }. Aggiorna d.lastra (0..1, quanto ci sei sopra), d.barcolla (0..1), d.fuga (m/s di lato, lungo il pendio).
 * Torna vero se si è caduti. Lo spostamento di lato lo dà `scarroccia`.
 */
export function sullaLastra(d, piega, dt, { gx = 0, gz = 0, giu = 0, piano = 1 } = {}) {
  const L0 = d.aria ? 0 : nuda(d.gelo), era = d.lastra ?? 0, L = d.lastra = era + (L0 - era) * (1 - Math.exp(-dt * (L0 > era ? 16 : 7))), F = frenata(d)
  const lento = d.frenaLento ?? 0; d.frenaLento = lento + (F - lento) * (1 - Math.exp(-dt * (F > lento ? 1.5 : 7))) // chi entra già frenando da un pezzo ha il freno «vecchio»: non è un colpo
  if (era < 0.4 && L >= 0.4 && d.v > 5) d.eventi?.push({ tipo: 'ghiaccio' })
  if (L < 0.01 && !(d.barcolla > 0)) { d.barcolla = 0; d.fuga = 0; return false }
  const V = liscio(LASTRA.daV * 0.6, 12, d.v), curva = liscio(14, 44, Math.abs(d.spigolo ?? 0)), molle = liscio(20, 60, piega), frena = liscio(0.06, 0.5, F)
  if (!d.aria && L > 0.01) {
    if (giu > 0.02 && d.v > 2.5 && F < 0.1) d.v = Math.min(27, d.v + LASTRA.spinge * L * liscio(0.02, 0.14, giu) * liscio(26, 17, d.v) * dt) // niente che trattiene: parte
    // di lato: senza lamina che morde si scivola giù per il pendio
    const nx = Math.cos(d.corsa ?? d.rotta), nz = Math.sin(d.corsa ?? d.rotta), tira = -(gx * nx + gz * nz) * 9.81 * piano
    d.fuga = limita((d.fuga ?? 0) + (tira * L * (0.75 - 0.35 * curva * (1 - frena)) - (d.fuga ?? 0) * (0.9 + 5 * (1 - L))) * dt, -LASTRA.fuga, LASTRA.fuga)
    // gli sci cercano strade loro
    const t = d.tremoL = (d.tremoL ?? Math.abs(d.x * 0.7 + d.z * 0.3) % 40) + dt * (4 + d.v * 0.22); d.rotta += (Math.sin(t * 1.3) + 0.6 * Math.sin(t * 2.7 + 1) + 0.35 * Math.sin(t * 6.1)) * L * V * (d.attrezzo === 'tavola' ? 0.5 : 1) * (0.13 + 0.55 * (d.barcolla ?? 0)) * dt
  } else d.fuga = (d.fuga ?? 0) * Math.exp(-dt * 6)
  // quanto si barcolla: un po' sempre, di più in curva stretta e a gambe dritte, tanto frenando
  const botto = d.v > LASTRA.daV && F > 0.55 && F - lento > 0.3, giuPesante = d.v > LASTRA.daV + 2 && F > 0.8 // di colpo · tenuto a fondo in velocità
  const mira = L * V * limita(0.14 + 0.3 * curva * (1.2 - 0.5 * molle) + 0.12 * (1 - molle) + 0.62 * frena, 0, 1), B = d.barcolla ?? 0, calmo = 1 + 0.9 * (d.aiuto ?? 0)
  if (botto) d.colpoFreno = 0.5; else d.colpoFreno = Math.max(0, (d.colpoFreno ?? 0) - dt)
  const cade = L > 0.5 && !d.aria && F > 0.5 && d.v > LASTRA.daV * 0.8 && (d.colpoFreno > 0 || giuPesante)
  d.barcolla = cade ? Math.min(1, B + dt / ((d.colpoFreno > 0 ? LASTRA.cade : 1.3) * calmo)) : B + (Math.min(LASTRA.piano, mira) - B) * (1 - Math.exp(-dt * (mira > B ? 4.5 : 2.2)))
  if (d.barcolla < 0.005) d.barcolla = 0
  if (d.immune > 0) d.barcolla = Math.min(d.barcolla, 0.5)
  if (d.cade) d.rischio = Math.max(d.rischio ?? 0, d.barcolla * 0.94)
  if (d.barcolla >= 1) { d.barcolla = 0.2; d.colpoFreno = 0; return cadi(d, 'ghiaccio') }
  return false
}

/** Lo spostamento di lato di questo passo, in metri: [x, z]. */
export const scarroccia = (d, dt) => { const f = d.fuga ?? 0; if (Math.abs(f) < 0.01 || d.aria) return null; const r = d.corsa ?? d.rotta; return [Math.cos(r) * f * dt, Math.sin(r) * f * dt] }
