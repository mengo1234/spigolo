// node prove/fermo-copione.mjs [reato …] · il fermo scritto riga per riga coi secondi: si legge se è coerente, se si ripete e quanto dura.
import { Caso, coppia, memoriaNuova } from '../src/fermo.js'
import { Colloquio } from '../src/fermo-dialoghi.js'
import { Dialogo } from '../src/dialogo.js'
const semina = (s) => () => (s = s * 16807 % 2147483647) / 2147483647
export function recita({ tipo, visto = 2, addosso = {}, scelte = ['si', 'si'], seme = 7 }) {
  const R = semina(seme * 911), M = memoriaNuova(null), [a, b] = coppia(M, R), K = new Caso({ reati: [{ tipo, visto }], addosso, agente: a, memoria: M, caso: R }), righe = []; let t = 0, n = 0, fine = '', D = null
  const C = new Colloquio(K, { seconda: b, fa: (q) => { righe.push([t, `[${q}]`]); if (q === 'fuga' || q === 'esito') { fine = q; D.chiudi(q) } } }), io = (chi) => ({ chi, dice: (f) => righe.push([t, `${chi.nome}: ${f}`]), fai() {}, senti() {} }); D = new Dialogo(C.copione, { persone: { a: io(a), b: io(b) }, x: C.x, tu: {} })
  while (!D.finito && t < 120) { if (D.scelta?.t > 1.5) { const q = D.scelta.opzioni.find((o) => o.che === scelte[Math.min(n, scelte.length - 1)]) ?? D.scelta.opzioni[0]; n++; righe.push([t, `TU (${D.scelta.opzioni.map((o) => o.parole).join(' / ')}): ${q.parole}`]); D.comando(q.che) } D.passo(1 / 30); t += 1 / 30 }
  return { t, righe, esito: fine === 'fuga' ? 'fuga' : K.esito().tipo, multa: fine === 'fuga' ? 0 : K.esito().multa }
}
if (process.argv[1]?.endsWith('fermo-copione.mjs')) for (const tipo of process.argv.slice(2).length ? process.argv.slice(2) : ['auto', 'erbaPoca', 'pericoloso']) for (const [seme, scelte] of [[3, ['si', 'si']], [8, ['no', 'si']]]) { const r = recita({ tipo, seme, scelte, addosso: tipo === 'erbaPoca' ? { erba: 2 } : {} }); console.log(`\n── ${tipo}: ${r.t.toFixed(0)} s, ${r.esito} ${r.multa || ''}`); for (const [t, x] of r.righe) console.log(t.toFixed(1).padStart(5), x) }
