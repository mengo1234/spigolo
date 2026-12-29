// Quanto sono fini gli edifici: la stessa casa per tutti, dal telefono debole al PC, cambia solo fin dove arrivano i pezzi veri e quanto
// sono grandi i fogli delle trame. Tutti i numeri stanno in questa tabella.
//   grossi   fin dove si vedono pietre, assi, tronchi, travi, intagli, telai (metri dalla cella)     minuti   chiodi, cavicchi e cerniere
//   chiedi   da quanto lontano si chiedono al lavoratore     butta   oltre quanto si libera la memoria     tetto   triangoli fini, per edificio
//   trame    lato dei fogli dei muri (2048: solo PC, sono altri file)     specchio   lato delle sei fotografie riflesse nei vetri (0: solo cielo)
//   sporco, crosta   metri entro cui lo shader aggiunge colature e grana della neve     filtro   anisotropia
import { qualita } from './qualita.js'
export const LIVELLI = {
  leggera: { grossi: 0, minuti: 0, chiedi: 0, butta: 0, tetto: 0, trame: 512, specchio: 0, sporco: 14, crosta: 10, filtro: 2 }, // telefoni deboli: la base, senza pezzi
  media: { grossi: 24, minuti: 8, chiedi: 48, butta: 130, tetto: 115e3, trame: 1024, specchio: 128, sporco: 26, crosta: 20, filtro: 8 }, // telefoni forti
  alta: { grossi: 45, minuti: 20, chiedi: 90, butta: 190, tetto: 700e3, trame: 2048, specchio: 256, sporco: 45, crosta: 35, filtro: 16 }, // PC
  ultra: { grossi: 60, minuti: 30, chiedi: 110, butta: 230, tetto: 1.6e6, trame: 2048, specchio: 512, sporco: 70, crosta: 60, filtro: 16 }, // PC forti
}
const ORDINE = Object.keys(LIVELLI), N = globalThis.navigator ?? {}, puntatore = (q) => !!globalThis.matchMedia?.(q).matches
/** Un telefono non carica mai la roba da PC, qualunque livello gli si chieda. */
export const TELEFONO = /Android|iPhone|iPad|Mobile/i.test(N.userAgent ?? '') || (puntatore('(pointer: coarse)') && !puntatore('(any-pointer: fine)'))
const chiesto = () => globalThis.location && new URLSearchParams(globalThis.location.search).get('edifici') // ?edifici=ultra: per le prove
/** Il livello lo decide src/qualita.js (`qualita.nome`), anche mentre si gioca. */
const scegli = () => { const n = chiesto() ?? qualita.nome, k = LIVELLI[n] ? n : 'media'; return TELEFONO && !chiesto() && ORDINE.indexOf(k) > 1 ? 'media' : k }
/** I numeri in uso adesso. Le distanze cambiano subito; il lato dei fogli resta quello che valeva quando si sono chiesti. */
export const ADESSO = { nome: scegli(), ...LIVELLI[scegli()] }
let fermo = false
export const fissa = () => { fermo = true; return ADESSO.trame }
qualita.suCambio(() => { const nome = scegli(), { trame, filtro } = ADESSO; Object.assign(ADESSO, LIVELLI[nome], { nome }, fermo && { trame, filtro }) })
/** Al caricamento il livello non si sa ancora: lo dice la scena, appena misurata la macchina. Se tarda, si parte lo stesso. */
export function quandoSiSa(f) { let fatto = false; const via = () => { if (fatto) return; fatto = true; togli(); setTimeout(f, 0) }, togli = qualita.suCambio(via); setTimeout(via, 6000) }
