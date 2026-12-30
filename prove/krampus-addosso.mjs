// Il colpo di un Krampus arriva davvero sul corpo di chi gioca: ogni arma, a piedi e sugli sci. node prove/krampus-addosso.mjs
import { banco } from './gesti-nodo.mjs'
const B = await banco('.'), { Lotta } = await B.usa('lotta'), { BOTTA } = await B.usa('krampus-lite'), { KrampusScena } = await B.usa('krampus-scena'), { vivo } = await B.usa('vivo'), { INDICE } = await B.usa('persone-corpo')
let male = 0; const dice = (n, ok, x = '') => { if (!ok) male++; console.log(ok ? '✓' : '✗ NO', n, x) }, ev = []; vivo.su('colpito', (e) => { if (e.chi === 'tu') ev.push(e) })
const DT = 1 / 60, giro = (che, dove, piedi) => {
  const d = { x: 214, y: 0, z: 1320, v: piedi ? 0 : 6, rotta: 0 }, passi = { fase: 0, p: [0, 1].map((i) => ({ x: d.x + (i ? .1 : -.1), z: d.z, r: 0, giu: true, su: 0 })) }
  const P = { attivo: piedi, d, vx: 0, vz: 0, neve: () => 0, muro: () => null, passi, posato() {}, M: { altezza: () => 0, scena: { add() {}, remove() {} } }, scena: null }, L = new Lotta(P, null); P.M.lotta = L
  const s = Object.assign(Object.create(KrampusScena.prototype), { H: { S: { d } }, M: P.M, K: { L: [{ id: 'murl', x: d.x, z: d.z - 1.4 }] } }); ev.length = 0
  s.addosso({ chi: 'murl', botta: { che, dove, x: 0, z: 1, lato: 1, forza: 1, da: 'murl' } }); const vita = L.tu.R.vita; let rotto = false, sposta = 0
  if (piedi) for (let i = 0; i < 240; i++) { L.tu.passo(DT); sposta = Math.max(sposta, Math.hypot(d.x - 214, d.z - 1320)); if (![d.x, d.z, d.rotta].every(Number.isFinite)) rotto = true }
  return { d, L, vita, sposta, rotto, ev: ev.length, attivo: L.tu.attivo }
}
dice('le ossa ci sono', INDICE.Pelvis !== undefined)
for (const che in BOTTA) for (const dove of new Set(BOTTA[che].dove)) { const q = giro(che, dove, true); dice(`${che} su ${dove}`, q.ev === 1 && !q.rotto && (q.sposta > .01 || BOTTA[che].sposta < .5 /* verghe e fionda bruciano, non spostano */) && q.sposta < 3 && q.L.tu.ultimo, `spostato di ${q.sposta.toFixed(2)} m, tenuta ${q.vita.toFixed(2)}${q.L.tu.R.giu ? ', a terra' : ''}`) }
{ const q = giro('mazza', 'spalla', false); dice('sugli sci: botta e rallenta, senza corpo a corpo', q.ev === 1 && q.d.v < 6 && q.d.v > 3 && !q.attivo && q.d.scossa > 0) }
console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
