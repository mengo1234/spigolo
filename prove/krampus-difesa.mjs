// Chi gioca para o schiva il colpo di un Krampus: quanto fiato perde, e il corpo lo viene a sapere lo stesso. node prove/krampus-difesa.mjs
import { Krampus } from '../src/krampus.js'
import { LITE } from '../src/krampus-lite.js'
let male = 0; const dice = (n, ok, x = '') => { if (!ok) male++; console.log(ok ? '✓' : '✗ NO', n, x) }
function lite(risposta, muto = false) {
  let s = 5; const caso = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, colpi = [], versi = [], tu = { x: 900, z: 0, v: 0 }, difesa = (x, z) => { versi.push(Math.hypot(x, z)); return risposta }
  const K = new Krampus({ caso, mondo: muto ? {} : { difesa }, gioco: { manda: (t, d) => { if (t === 'krampus:colpo') colpi.push(d) } } }); for (let i = 0; i < 200; i++) K.passo(1 / 60, tu, null, { luce: 1, freddo: .3 })
  const k = K.L.find((q) => q.id === 'vroni'); tu.x = k.x + 1; tu.z = k.z; K.tu = tu; K.lite.apre(k, 4); let fiato = 100, presi = 0; for (let i = 0; i < 1800 && K.lite.ora; i++) { K.lite.ora.fermo = 0; K.passo(1 / 60, tu, null, { luce: 1, freddo: .3 }); if (K.lite.ora) { fiato = K.lite.ora.fiato; presi = K.lite.ora.presi ?? 0 } if (colpi.filter((c) => c.botta).length >= 2) break }
  return { fiato, presi, colpi: colpi.filter((c) => c.botta), versi }
}
const N = lite(null), P = lite('para'), S = lite('schiva'), V = lite(null, true)
dice('senza difesa toglie fiato', N.colpi.length > 0 && N.fiato < 100 && N.presi > 0 && N.colpi.every((c) => c.preso && !c.difesa), `fiato ${N.fiato}, colpi ${N.colpi.length}`)
dice('parato: ne passa un quarto', P.colpi.length > 0 && P.colpi.every((c) => c.difesa === 'para' && c.preso) && Math.abs(P.colpi[0].danno - N.colpi[0].danno * LITE.parato) < 1e-9 && P.fiato > N.fiato && P.presi === 0, `fiato ${P.fiato}`)
dice('schivato: niente, ma il corpo lo sa', S.colpi.length > 0 && S.fiato === 100 && S.colpi.every((c) => !c.preso && c.botta && c.danno === 0), `fiato ${S.fiato}`)
dice('il verso del colpo è un verso', [...N.versi, ...P.versi].every((l) => Math.abs(l - 1) < 1e-6)); dice('se la difesa non c’è, tutto come prima', V.fiato === N.fiato, `fiato ${V.fiato}`)
console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
