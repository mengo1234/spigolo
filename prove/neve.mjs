// La neve vera sotto sci e tavola: fresca, ghiaccio e tenuta. node prove/neve.mjs
import { DiscesaLibera } from '../src/libero.js'
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, dt = 1 / 60
let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }
const nuova = (attrezzo, pendio, { fresca = false, gelo = 0, v = 8, cade = false } = {}) => {
  const k = Math.tan(pendio * Math.PI / 180), M = { altezza: (x, z) => z * k, urto: () => null, gelo: () => gelo, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o, { margine: fresca ? -20 : 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }
  const d = new DiscesaLibera(M); d.metti(0, 0, 0); d.attrezzo = attrezzo; d.guardia = 'regular'; d.cade = cade; d.y = 0; d.v = v; d.vy = -v * k; return d
}
const vai = (d, m, sec, ogni) => { for (let t = 0; t < sec; t += dt) { d.passo({ ...base, ...m }, dt); ogni?.(t) } return d }
const curva = { sci: (q = 1) => ({ gambe: 15 * q, angolazione: 14 * q, caricoD: q > 0 ? 0.2 : 0.8 }), tavola: (q = 1) => ({ gambe: 15 * q, angolazione: 14 * q }) }
for (const a of ['sci', 'tavola']) {
  const t = a === 'sci' ? 'sci   ' : 'tavola'
  const b = vai(nuova(a, 16), {}, 12), f = vai(nuova(a, 16, { fresca: true }), {}, 12); attesa(f.v < b.v - 1 && f.v > 7, `${t} la fresca frena, ma si va`, `${Math.round(b.v * 3.6)} → ${Math.round(f.v * 3.6)} km/h`)
  const lento = vai(nuova(a, 6, { fresca: true, v: 2 }), {}, 1.5).affondo, forte = f.affondo; attesa(lento > forte * 1.6 && forte > 0.02, `${t} da piano affondi, in velocità galleggi`, `${(lento * 100).toFixed(0)} → ${(forte * 100).toFixed(0)} cm`)
  // il peso della curva ti porta sotto, il cambio ti fa risalire
  const c = nuova(a, 20, { fresca: true, v: 12 }); let min = 1, max = 0; vai(c, {}, 1.5); for (let k = 0; k < 4; k++) vai(c, curva[a](k % 2 ? 1 : -1), 0.8, () => { min = Math.min(min, c.affondo); max = Math.max(max, c.affondo) }); attesa(max - min > 0.03, `${t} in curva si va su e giù`, `${(min * 100).toFixed(0)}–${(max * 100).toFixed(0)} cm`)
  // tenuta: mai più accelerazione laterale di quella che la neve regge, e molto meno sul ghiaccio
  const g = (o) => { const d = nuova(a, 14, { v: 20, ...o }); let q = 0, sb = 0; vai(d, curva[a](), 0.7, (t) => { if (t > 0.3) q = Math.max(q, d.v * Math.abs(d.giro) / 9.81); sb = Math.max(sb, d.sbando) }); return [q, sb] }
  const [gb, sb] = g({}), [gg, sg] = g({ gelo: 1 }); attesa(gb > 0.8 && gb < 2.1, `${t} forza in curva da persona vera`, `${gb.toFixed(2)} g`); attesa(gg < gb * 0.65 && sg > sb, `${t} sul ghiaccio le lamine scappano`, `${gg.toFixed(2)} g, sbando ${sb.toFixed(2)} → ${sg.toFixed(2)}`)
  const ferma = (gelo) => { const d = nuova(a, 14, { v: 14, gelo }); let q = 9; vai(d, a === 'sci' ? { lato: 70 } : { traverso: 1, verso: 1, lamina: 42 }, 9, (t) => { if (q === 9 && d.v < 0.6) q = t }); return q }
  const f0 = ferma(0), f1 = ferma(1); attesa(f0 < 5 && f1 > f0 * 1.4, `${t} frenare sul ghiaccio è più lungo`, `${f0.toFixed(1)} s → ${f1.toFixed(1)} s`)
  // atterrare: nella fresca ci entri, in pista no
  const giu = (fresca) => { const d = nuova(a, 14, { fresca, v: 10 }); vai(d, {}, 1); d.spinta = 7; let q = 0, aria = 0; vai(d, {}, 2.4, () => { aria = Math.max(aria, d.aria); if (aria && !d.aria) q = Math.max(q, d.affondo) }); return q }
  const s1 = giu(true); attesa(s1 > 0.15 && giu(false) < 0.02, `${t} atterrando nella fresca si affonda`, `${(s1 * 100).toFixed(0)} cm`)
}
const s = vai(nuova('sci', 12, { fresca: true, v: 6 }), {}, 6), t = vai(nuova('tavola', 12, { fresca: true, v: 6 }), {}, 6); attesa(t.affondo < s.affondo, 'la tavola galleggia più degli sci', `${(t.affondo * 100).toFixed(0)} contro ${(s.affondo * 100).toFixed(0)} cm`)
const p1 = vai(nuova('sci', 0, { v: 10 }), {}, 12), p2 = vai(nuova('tavola', 0, { v: 10 }), {}, 12); attesa(p2.v < p1.v - 0.8, 'sul piano la tavola è più lenta', `${(p2.v * 3.6).toFixed(0)} contro ${(p1.v * 3.6).toFixed(0)} km/h`)
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
