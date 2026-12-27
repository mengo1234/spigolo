// «Prova la scheda»: dalle impostazioni, col gioco fermo, disegna la stessa vista a ogni livello e misura quanto ci mette la scheda grafica. Poi dice qual è il più alto
// che regge e che cosa pesa di più. Non manda niente a nessuno: il resoconto si copia a mano, se uno vuole.
import { personali } from './qualita.js'

const NOMI = { leggera: 'Leggera', media: 'Media', alta: 'Alta', ultra: 'Ultra', estrema: 'Estrema' }
/** Quanto può costare questa vista perché in tutto il resto della montagna restino i 60: un quarto del fotogramma si lascia libero, i posti pieni di gente e di alberi costano di più. */
export const BUDGET = 1000 / 60 * 0.75
/** I passi della prova: [livello, upscaling], dal più leggero. Dopo «Ultra» prima si prova Estrema ingrandita: si vede quasi uguale e costa molto meno. */
export const passi = (telefono) => (telefono ? [['leggera'], ['media'], ['alta'], ['ultra']] : [['media'], ['alta'], ['ultra'], ['estrema', 'qualita'], ['estrema']]).map(([livello, upscaling = 'spento']) => ({ livello, upscaling, nome: NOMI[livello] + (upscaling === 'spento' ? '' : ' con upscaling') }))
/** Il più alto che sta nel tempo; se non ci sta nessuno, il più leggero. esiti: [{ ms, … }] nell'ordine dei passi. */
export const consiglia = (esiti, budget = BUDGET) => esiti.filter((e) => e.ms > 0 && e.ms <= budget).at(-1) ?? esiti[0]
/** Oltre questi millisecondi i livelli più alti non si provano nemmeno: una scheda debole ci starebbe dei minuti, per niente. */
export const TROPPO = 40
export const mediana = (v) => { const q = [...v].sort((a, b) => a - b); return q.length ? q[q.length >> 1] : 0 }

/** I millisecondi della scheda per un disegno solo. Dove il browser non li dice (Firefox, Safari) si aspetta che abbia finito e si conta da fuori: un po' di più del vero. */
class Misura {
  constructor(gl) { this.gl = gl; this.e = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.punto = new Uint8Array(4) }
  async una(disegna) {
    const g = this.gl, t0 = performance.now(); if (!this.e) { disegna(); const cpu = performance.now() - t0; g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.punto); return { ms: performance.now() - t0, cpu } }
    const q = g.createQuery(); g.beginQuery(this.e.TIME_ELAPSED_EXT, q); disegna(); g.endQuery(this.e.TIME_ELAPSED_EXT); g.flush(); const cpu = performance.now() - t0
    for (let i = 0; i < 400 && !g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE); i++) await new Promise((si) => setTimeout(si, 2))
    const ok = g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE) && !g.getParameter(this.e.GPU_DISJOINT_EXT), ms = ok ? g.getQueryParameter(q, g.QUERY_RESULT) / 1e6 : 0; g.deleteQuery(q); return { ms, cpu }
  }
}

const giro = () => new Promise((si) => requestAnimationFrame(si))
/**
 * scena: src/scena.js. opz: le scelte di adesso (si usano e non si toccano). avanti(nome, k): per la scritta. vivo(): falso = chi gioca se n'è andato, si smette.
 * quanti: disegni misurati per passo. Torna { esiti, pesi, migliore, macchina } o null se interrotta.
 */
export async function provaScheda(scena, opz, { avanti = () => {}, vivo = () => true, quanti = 24, tetto = TROPPO, lista = passi(scena.macchina.telefono) } = {}) {
  const s = scena, r = s.r, M = new Misura(r.getContext()), prima = { blocca: s.bloccaQualita, scelta: s.scelta, su: s.ingrandisce, ris: s.risoluzione }, esiti = [], disegna = s.disegna; s.bloccaQualita = true
  const uno = async (p, scelte, ris) => {
    personali(scelte); s.risoluzione = ris; s.scegli(p.livello); if (s.ingrandisce !== p.upscaling) s.ingrandimento(p.upscaling); if (p.upscaling !== 'spento') { await s.nitida.prepara(); s.applica(true) } await s.finitura.programmi
    for (let i = 0, t = performance.now(), da = 0; ((i < 12 && (i < 3 || da < 1500)) || !s.guardia.libera) && da < 6000 && vivo(); i++, da = performance.now() - t) { if (s.modo === 'libero') s.ap.aggiorna(s.c, s.tu.gruppo.position, s.t); await M.una(() => disegna.call(s, 0.016)); await giro() } // alberi piantati, programmi e immagini pronti
    const ms = [], cpu = []; let chiamate = 0, triangoli = 0
    for (let i = 0; i < quanti && vivo(); i++) { if (mediana(ms) < 8) disegna.call(s, 0.016) // una scheda che si riposa abbassa la velocità e sembra più lenta: la si tiene occupata
      const q = await M.una(() => disegna.call(s, 0.016)); chiamate = r.info.render.calls; triangoli = r.info.render.triangles; if (q.ms > 0 && i > 2) ms.push(q.ms); if (i > 2) cpu.push(q.cpu); await giro() }
    const t = r.domElement; return { ...p, ms: mediana(ms), cpu: mediana(cpu), chiamate, triangoli, punti: s.nitida.foto ? s.nitida.w * s.nitida.h : t.width * t.height }
  }
  let pesi = null
  s.disegna = () => {} // mentre si misura disegna solo la prova
  try {
    for (const [i, p] of lista.entries()) { if (!vivo()) return null; avanti(p.nome, i / (lista.length + 4)); esiti.push(await uno(p, opz, prima.ris)); if (esiti.at(-1).ms > tetto) break }
    const top = lista[esiti.length - 1], piena = esiti.at(-1); pesi = {}
    for (const [i, [nome, cambia, ris]] of [['Ombre', { ombre: 'leggera' }], ['Luci e riflessi', { luci: 'leggera' }], ['Bosco e rocce', { bosco: 'leggera' }], ['Risoluzione', {}, 0.7]].entries()) {
      if (!vivo()) return null; avanti(nome, (lista.length + i) / (lista.length + 4)); const q = await uno(top, { ...opz, ...cambia }, ris ? Math.max(0.35, s.misuraPiena?.() ?? 1) * ris : prima.ris); pesi[nome] = Math.max(0, piena.ms - q.ms) }
    return vivo() ? { esiti, pesi, migliore: consiglia(esiti), macchina: s.macchina, esatta: !!M.e } : null
  } finally { delete s.disegna; personali(opz); s.risoluzione = prima.ris; s.scegli(prima.scelta); s.ingrandimento(prima.su); s.bloccaQualita = prima.blocca }
}

const num = (v, n = 1) => v.toFixed(n).replace('.', ',')
/** Il resoconto da copiare: solo la macchina e i numeri. */
export function scritto(q, { w = innerWidth, h = innerHeight, dpr = devicePixelRatio, hz = 0 } = {}) {
  return ['Spigolo, prova della scheda', q.macchina.gpu, `${w}×${h} ×${num(dpr, 2)}${hz ? ` · ${hz} Hz` : ''} · ${q.macchina.nuclei} nuclei${q.esatta ? '' : ' · tempi presi da fuori'}`,
    ...q.esiti.map((e) => `${e.nome}: scheda ${num(e.ms)} ms · processore ${num(e.cpu)} ms · ${num(e.punti / 1e6)} M punti · ${e.chiamate} chiamate · ${num(e.triangoli / 1e6)} M triangoli`),
    `Che cosa pesa (${q.esiti.at(-1).nome}): ${Object.entries(q.pesi).map(([k, v]) => `${k} ${num(v)} ms`).join(' · ')}`, `Consigliato: ${q.migliore.nome}`].join('\n')
}
