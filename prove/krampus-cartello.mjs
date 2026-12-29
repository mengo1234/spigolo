// La scritta «Villaggio dei Krampus» esce arrivando, una volta sola, e torna solo dopo essersene andati davvero.
import { CENTRO } from '../src/krampus-posti.js'
import { campoKrampus } from '../src/krampus-campo.js'
const el = [], nodo = () => ({ setAttribute() {}, addEventListener(_, f) { this.fine = f }, remove() { el.splice(el.indexOf(this), 1) } })
globalThis.document = { head: { append() {} }, createElement: nodo, getElementById: (i) => i === 'sci' ? { append: (e) => el.push(e) } : null, querySelector: () => el[0] ?? null }
let passi = 0; const S = { quota: () => 0, mira: () => null, davanti: () => null, corridoio: () => false, passo: () => { passi++; return [] } }, mondo = { urto: () => null, altezza: () => 0 }
campoKrampus(mondo, S); const T = S.targaKrampus, va = (x, z, s) => { for (let t = 0; t < s; t += 0.1) S.passo(0.1, { x, z }) }, prove = []
const vale = (n, v) => { prove.push(v); console.log(v ? 'ok' : 'NO', n) }
va(CENTRO.x - 900, CENTRO.z, 5); vale('lontano non compare', T.volte === 0)
va(CENTRO.x, CENTRO.z, 0.2); vale('arrivando compare in un attimo', T.volte === 1 && el.length === 1 && /Villaggio dei Krampus/.test(el[0].innerHTML))
va(CENTRO.x, CENTRO.z, 200); vale('restando dentro non si ripete', T.volte === 1); el[0].fine(); vale('finita l’animazione sparisce', el.length === 0)
va(CENTRO.x - 900, CENTRO.z, 10); va(CENTRO.x, CENTRO.z, 1); vale('uscire e rientrare subito non la ripete', T.volte === 1)
va(CENTRO.x - 900, CENTRO.z, 80); va(CENTRO.x, CENTRO.z, 1); vale('tornando più tardi compare di nuovo', T.volte === 2)
vale('le sorprese continuano a girare', passi > 2000); process.exit(prove.every(Boolean) ? 0 : 1)
