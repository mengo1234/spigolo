// Dentro la pagina: chi chiede memoria alla scheda, quanto le si manda, e che cosa succede quando si stacca. Va messa dopo orologio.js e libro-memoria.js. Scrive righe «SPIA …» nella console.
export const SPIA = () => {
  const P = WebGL2RenderingContext.prototype, vera = () => Math.round(performance.now.vero?.() ?? performance.now()), n = { MBmandati: 0, disegni: 0, programmi: 0, nonValidi: 0 }; let gl = null, persa = 0, ultima = 0
  const M = (b) => Math.round(b / 1048576), di = (...q) => console.log('SPIA', vera(), ...q)
  const conta = (nome, f) => { const v = P[nome]; P[nome] = function (...a) { gl ??= this; f(a, this); return v.apply(this, a) } }, peso = (x) => (typeof x === 'number' ? 0 : x?.byteLength ?? (x?.width ? x.width * x.height * 4 : 0))
  conta('bufferData', (a) => { n.MBmandati += peso(a[1]) / 1048576 }); conta('bufferSubData', (a) => { n.MBmandati += (a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT ?? 1) : peso(a[2])) / 1048576 }); for (const k of ['texSubImage2D', 'texImage2D', 'texSubImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D']) conta(k, (a) => { n.MBmandati += peso(a.findLast((x) => x && typeof x === 'object')) / 1048576 })
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) conta(k, () => { n.disegni++ }); conta('linkProgram', () => { n.programmi++ })
  const v = P.getProgramParameter; P.getProgramParameter = function (p, q) { const r = v.call(this, p, q); if (q === 0x8B82 && !r && n.nonValidi++ < 12) di('PROGRAMMA NON VALIDO', 'persa', this.isContextLost(), 'errore', this.getError(), 'testo', JSON.stringify(String(this.getProgramInfoLog(p)).slice(0, 300))); return r }
  const campione = window.__campione = (che) => { if (!gl) return null; const L = window.__libro, c = L?.conto(), f = L?.contoFogli(), i = window.__s?.scena?.r?.info; return { che, ms: vera(), persa: gl.isContextLost(), MB: c?.totale, generi: c?.generi, fogli2D: f?.totale, js: M(performance.memory?.usedJSHeapSize ?? 0), mandati: Math.round(n.MBmandati), disegni: n.disegni, programmi: n.programmi, forme: i?.memory.geometries, immagini: i?.memory.textures } }
  window.__primi = (k = 45) => window.__libro?.conto().righe.slice(0, k)
  const corri = window.corri; window.corri = (s, ogni) => corri(s, (d, t, i) => { const o = vera(); if (o - ultima > 2500) { ultima = o; di('mentre corre', t.toFixed(0) + '/' + s + ' s', JSON.stringify(campione(''))) } return ogni?.(d, t, i) })
  addEventListener('webglcontextlost', (e) => { persa++; di('SCHEDA PERSA', persa, JSON.stringify(e.statusMessage), JSON.stringify(campione('persa'))) }, true); addEventListener('webglcontextrestored', () => di('SCHEDA TORNATA'), true)
}
/** Un pezzo del gioco spento per volta, solo per capire chi fa cadere la scheda. */
export const SPEGNI = (caso) => {
  const s = window.__s.scena, M = s.ap, no = () => {}, fatti = [], via = (o, k, n) => { if (typeof o?.[k] !== 'function') return fatti.push('MANCA ' + n); o[k] = no; fatti.push(n) }
  if (caso === 'gente') via(M.persone, 'passo', 'gente'); if (caso === 'festa') { const f = window.__s.S.R.extra.festa; via(f, 'passo', 'festa') }
  if (caso === 'ombre') { s.r.shadowMap.autoUpdate = false; s.r.shadowMap.needsUpdate = false; via(M.ombre, 'aggiorna', 'ombre') }
  if (caso === 'programmi') { via(s.guardia, 'passo', 'programmi'); via(s.guardia, 'finisci', 'programmi pronti') }
  if (caso === 'terreno') { via(M.suolo, 'aggiorna', 'suolo'); via(M.contatti, 'aggiorna', 'contatti'); via(M.rilievo, 'aggiorna', 'rilievo') }
  if (caso === 'neve') via(M, 'aggiornaNeve', 'neve'); if (caso === 'bufera') via(M.cielo.fronte, 'parte', 'fronte'); if (caso === 'cose') via(M, 'aggiornaRifugi', 'rifugi'); return fatti.join(', ') || 'niente'
}
/** Come corri, ma ogni secondo di gioco la scheda finisce quello che ha in coda, come succede a chi gioca. */
export const PIANO = () => { window.finisce = async (max = 30000) => { const g = window.__s.scena.r.getContext(), t = performance.now.vero(), q = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); while (performance.now.vero() - t < max && !g.isContextLost()) { await new Promise((r) => setTimeout(r, 15)); if (g.getSyncParameter(q, g.SYNC_STATUS) === g.SIGNALED) break } g.deleteSync(q); return Math.round(performance.now.vero() - t) }; window.corriPiano = async (s, ogni) => { let basta = false, peggio = 0; for (let k = 0; k < s && !basta; k++) { window.corri(1, (...q) => (basta = !!ogni?.(...q))); peggio = Math.max(peggio, await window.finisce()) } console.log('SPIA coda più lunga', peggio, 'ms') } }
