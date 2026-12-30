// Sotto 8 GB liberi sul disco non si apre il gioco sul PC di Fabio.
import { statfsSync } from 'node:fs'
export const SERVONO = 8
export const liberi = (dove = process.cwd()) => { const s = statfsSync(dove); return s.bavail * s.bsize / 2 ** 30 }
/** Da chiamare prima di aprire il gioco: solo su Windows, i Mac e i Linux dei giri hanno dischi loro. */
export function serveDisco() { if (process.platform !== 'win32') return; const g = liberi(); if (g < SERVONO) { console.log(`GUASTO: disco a ${g.toFixed(1)} GB liberi, ne servono ${SERVONO}: non apro il gioco`); process.exit(4) } }
