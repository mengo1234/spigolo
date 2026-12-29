// Lo snowboard: la fisica da sola, con misure note. node prove/tavola.mjs
import { DiscesaTavola } from './tavola-finta.js'
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 20, caricoD: 0.5, visto: 1 }, G = 180 / Math.PI, dt = 1 / 60
let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }
const nuova = (o = {}) => new DiscesaTavola(o)
const vai = (d, m, sec, ogni) => { const via = []; for (let t = 0; t < sec; t += dt) { d.passo({ ...base, ...(typeof m === 'function' ? m(t, d) : m) }, dt); ogni?.(t, d); via.push([d.x, d.z, d.v, d.rotta, d.corsa ?? d.rotta]) } return via }
const kmh = (d) => `${Math.round(d.v * 3.6)} km/h`, tipi = (d) => d.eventi.map((e) => e.causa ?? e.tipo)

{ // dritto e sul piano
  const d = nuova({ pendio: 14 }); d.v = 5; vai(d, {}, 12); attesa(d.v > 13 && d.v < 25, 'dritto prende velocità', kmh(d))
  const u = nuova({ pendio: 14 }); u.v = 5; vai(u, { piegaS: 90, piegaD: 90 }, 12); attesa(u.v > d.v + 1, 'raccolto va più forte', kmh(u))
  const p = nuova({ pendio: 0 }); p.v = 12; vai(p, {}, 14); attesa(p.v < 3.2 && p.v > 1.5, 'sul piano rallenta e spinge col piede', kmh(p)); attesa(p.piedeFuori > 0.9, 'il piede dietro è sganciato')
  const s = nuova({ pendio: 0 }); s.v = 2; vai(s, { spinta: 1 }, 5); attesa(s.v > p.v + 0.6, 'spingendo di più va di più', kmh(s))
  const t = nuova({ pendio: 14 }); t.v = 5; vai(t, {}, 2); attesa(!t.piedeFuori, 'in discesa i piedi restano attaccati')
}
{ // conduzione: destra e sinistra, lamina giusta
  for (const [q, nome] of [[1, 'destra'], [-1, 'sinistra']]) {
    const d = nuova({ pendio: 12 }); d.v = 10; let maxVn = 0; vai(d, { gambe: 14 * q, angolazione: 12 * q }, 0.8, () => { maxVn = Math.max(maxVn, d.sbando) })
    attesa(d.rotta * q > 0.35 && d.rotta * q < 1.6, `lamina a ${nome}: curva`, `${Math.round(d.rotta * G)}°, sbando ${maxVn.toFixed(2)}`); attesa(maxVn < 0.45, 'in conduzione non sbanda'); attesa(d.lamina === (q > 0 ? 'punte' : 'talloni'), 'regular: a destra punte, a sinistra talloni', d.lamina)
  }
  const y = nuova({ pendio: 12, guardia: 'goofy' }); y.v = 10; vai(y, { gambe: 14, angolazione: 12 }, 0.5); attesa(y.lamina === 'talloni', 'goofy: a destra talloni', y.lamina)
  const r = (g) => { const d = nuova({ pendio: 8 }); d.v = 8; const a = vai(d, { gambe: g }, 0.7); return Math.abs(d.rotta) }; attesa(r(16) > r(6) * 1.3, 'più lamina, curva più stretta', `${(r(6) * G).toFixed(0)}° contro ${(r(16) * G).toFixed(0)}°`)
  const f = nuova({ pendio: 12 }); f.v = 21; let sb = 0; vai(f, { gambe: 16, angolazione: 14 }, 0.6, () => { sb = Math.max(sb, f.sbando) }); attesa(f.v * Math.abs(f.giro) < 18, 'forte non gira più di quanto la neve regge', `${(f.v * Math.abs(f.giro) / 9.81).toFixed(1)} g`)
}
{ // di traverso: frenata, derapata, foglia morta
  for (const pend of [14, 28]) for (const verso of [1, -1]) {
    const d = nuova({ pendio: pend }); d.v = 14; let fermo = null; vai(d, { traverso: 1, verso, lamina: 42 }, 6, (t) => { if (fermo === null && d.v < 0.5) fermo = t })
    attesa(fermo !== null && fermo < 5, `frenata di traverso a ${pend}°, punta a ${verso > 0 ? 'destra' : 'sinistra'}`, `${fermo?.toFixed(1)} s, tavola a ${Math.round(d.rotta * G)}°`); attesa(Math.abs(Math.abs(d.rotta * G) - 90) < 14 && !d.caduta && Math.sign(d.rotta) === verso, 'la tavola è di traverso'); attesa(d.fakie === false, 'fermarsi non rovescia la guida')
    vai(d, {}, 4); attesa(d.v > 4 && Math.abs(d.rotta) < 0.4, 'lasciata, riparte dritta', kmh(d))
  }
  for (const [gradi, verso] of [[50, 1], [85, 1], [-50, -1], [-85, 1]]) { // anche chi sta già tagliando il pendio
    const d = nuova({ pendio: 15, cade: true }); d.v = 10; d.rotta = gradi / G; let fermo = null; vai(d, { traverso: 1, verso, lamina: 42 }, 6, (t) => { if (fermo === null && d.v < 0.6) fermo = t }); attesa(fermo !== null && fermo < 3 && !d.caduta, `frenata tagliando il pendio a ${gradi}°`, `${fermo?.toFixed(1)} s, resta a ${kmh(d)}`)
  }
  const c = nuova({ pendio: 14 }); c.v = 12; vai(c, { traverso: 0.45, verso: 1, lamina: 30 }, 0.8); attesa(c.x > 0.8 && c.v > 5 && c.v < 11.5, 'derapata: gira e rallenta senza fermarsi', `${kmh(c)}, ${c.x.toFixed(1)} m a destra`)
  // foglia morta: di qua, di là, e la punta non cambia lato sotto i piedi
  const l = nuova({ pendio: 24 }); l.v = 5; vai(l, { traverso: 1, verso: -1, lamina: 40 }, 2); const x0 = l.x; vai(l, { traverso: 1, verso: -1, lamina: 26, foglia: 1 }, 3); const x1 = l.x; vai(l, { traverso: 1, verso: -1, lamina: 26, foglia: -1 }, 5); const x2 = l.x
  attesa(x1 - x0 > 1.5 && x2 - x1 < -1.5, 'foglia morta: va di qua e poi di là', `${(x1 - x0).toFixed(1)} m, ${(x2 - x1).toFixed(1)} m`); attesa(!l.caduta, 'senza cadere'); attesa(tipi(l).filter((t) => t === 'switch').length >= 1, 'andando dalla parte della coda si è in switch'); attesa(l.v < 7, 'e resta lento', kmh(l))
  const lam = nuova({ pendio: 24 }); lam.v = 4; vai(lam, { traverso: 1, verso: -1, lamina: 40 }, 2); const a = lam.lamina; vai(lam, { traverso: 1, lamina: 26, foglia: 1 }, 1.5); vai(lam, { traverso: 1, lamina: 26, foglia: -1 }, 1.5); attesa(a === 'talloni' && lam.lamina === 'talloni', 'la lamina a monte resta la stessa', lam.lamina)
}
{ // contro-lamina
  const d = nuova({ pendio: 14, cade: true }); d.v = 13; vai(d, { traverso: 0.6, verso: 1, lamina: 30 }, 0.35); const prima = d.caduta; vai(d, { gambe: -16, angolazione: -14 }, 0.8); attesa(!prima && (d.caduta?.causa === 'controlamina'), 'lamina sbagliata mentre derapi: si cade', String(d.caduta?.causa))
  const s = nuova({ pendio: 14, cade: true }); s.v = 14; vai(s, (t) => ({ gambe: 15 * Math.sign(Math.sin(t * 3)), angolazione: 13 * Math.sign(Math.sin(t * 3)) }), 20); attesa(!tipi(s).includes('caduta') && !s.caduta, 'cambiare curva di scatto non butta giù'); const e = nuova({ pendio: 24, cade: true }); e.v = 6; vai(e, { traverso: 1, verso: -1, lamina: 40 }, 8); attesa(!e.caduta, 'frenare a lungo non butta giù')
  const r = nuova({ pendio: 14, cade: true }); r.v = 12; r.mandaGiu(); vai(r, {}, 6); attesa(!r.caduta && r.v > 2, 'dopo la caduta ci si rialza', kmh(r))
}
{ // ollie, giri in volo, switch
  const salto = (carica) => { const d = nuova({ pendio: 10 }); d.v = 9; vai(d, {}, 0.2); d.salta(carica); let su = 0; vai(d, {}, 1.4, () => { su = Math.max(su, d.y - d.terreno(d.x, d.s)) }); return su }
  attesa(salto(1) > salto(0) * 1.5 && salto(0) > 0.4, 'ollie: più ti carichi, più sali', `${salto(0).toFixed(2)} m, ${salto(1).toFixed(2)} m`)
  const d = nuova({ pendio: 10, cade: true }); d.v = 9; vai(d, {}, 0.2); d.spinta = 6; vai(d, (t) => ({ avvita: t < 0.76 ? 1 : 0 }), 1.8); attesa(d.fakie && !d.caduta, 'mezzo giro in volo: atterri in switch', `${Math.round(d.rotta * G)}° ${tipi(d)}`)
  const y = d.lamina; vai(d, { gambe: 14, angolazione: 12 }, 0.5); attesa(d.lamina === 'talloni', 'in switch le lamine si scambiano', `${y} → ${d.lamina}`)
  const c = nuova({ pendio: 10, cade: true }); c.v = 11; vai(c, {}, 0.2); c.spinta = 6; vai(c, (t) => ({ avvita: 0.36 }), 2); attesa(tipi(c).includes('controlamina') || c.caduta, 'atterrare di traverso fa cadere')
}
{ // neve fresca
  const p = nuova({ pendio: 16, fresca: true }); p.v = 4; const via = []; vai(p, {}, 10, () => via.push(p.affondo)); attesa(p.v > 9, 'in fresca si va', kmh(p)); attesa(via.at(-1) < Math.max(...via.slice(0, 60)) * 0.7, 'e in velocità si galleggia', `${(Math.max(...via.slice(0, 60)) * 100).toFixed(0)} cm → ${(via.at(-1) * 100).toFixed(0)} cm`)
}
{ // niente numeri rotti, con comandi a caso
  const d = nuova({ pendio: 20, cade: true }); let r = 1; const caso = () => (r = (r * 16807) % 2147483647) / 2147483647; let m = {}; vai(d, (t) => { if (caso() < 0.05) m = { gambe: caso() * 40 - 20, traverso: caso() < 0.4 ? caso() : 0, verso: caso() < 0.5 ? 1 : -1, foglia: caso() * 2 - 1, avvita: caso() * 2 - 1 }; if (caso() < 0.01) d.salta(caso()); return m }, 120); attesa([d.x, d.z, d.v, d.rotta, d.y, d.spigolo, d.giro, d.piega].every(Number.isFinite), 'due minuti di comandi a caso: tutti i numeri interi', tipi(d).filter((t) => t === 'controlamina').length + ' contro-lamine')
}
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
