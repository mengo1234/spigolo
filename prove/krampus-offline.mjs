// Senza build: scrive sw.js per una cartella finta e controlla che i Krampus non si scarichino all'apertura ma restino dopo il primo uso.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { Copie, lavoratore, BASE } from './finto-sw.js'
import config from '../vite.config.js'
const qui = process.cwd(), T = mkdtempSync(join(tmpdir(), 'spigolo-krampus-'))
try {
  mkdirSync(join(T, 'dist/krampus'), { recursive: true }); for (const f of ['index.html', 'altro.bin', 'krampus/maschera.bin']) writeFileSync(join(T, 'dist', f), f)
  process.chdir(T); await config.plugins[0].closeBundle(); const sorgente = readFileSync('dist/sw.js', 'utf8'), copie = new Copie(), L = lavoratore(sorgente, copie, { audio: 'ogg' })
  await L.installa(); const [salvati] = copie.tutte.values(); assert(salvati.has(BASE + 'altro.bin')); assert(!salvati.has(BASE + 'krampus/maschera.bin'), 'scaricato all\'apertura')
  const prima = L.conto.rete; await L.chiedi('krampus/maschera.bin'); await L.chiedi('krampus/maschera.bin'); assert.equal(L.conto.rete, prima + 1)
  console.log('ok I Krampus si scaricano solo quando servono e poi restano')
} finally { process.chdir(qui); rmSync(T, { recursive: true, force: true }) }
