// La giornata del paese, senza grafica: un'ora per volta (mattina, pranzo, pomeriggio, sera) si guarda che ognuno faccia davvero i suoi lavori, con l'attrezzo in mano,
// senza passare nei muri, senza salti e senza numeri rotti; poi le tre storie fino in fondo e chi si accorge di essere guardato. node prove/giornata-paese.mjs [ora…]
import { paeseVivo, THREE } from './giornata-banco.mjs'
let rotto = 0; const dice = (che, val, ok) => { console.log((ok ? '✓ ' : '✗ ') + che + ': ' + val); if (!ok) rotto++ }
const parti = process.argv.slice(2), tutte = !parti.length, M = new THREE.Vector3(), H = new THREE.Vector3()
const ATTESI = { 10: ['spala', 'mettiLavagna', 'prendePane|posaCassa'], 12.5: ['invita|legge'], 14.6: ['scopa'], 16.6: ['togliLavagna'] }, giri = { }
for (const h of [10, 12.5, 14.6, 16.6]) {
  if (!tutte && !parti.includes(String(h))) continue
  const b = paeseVivo({ h, seme: 5 }); b.passo(); const fatti = new Map(), prima = new Map(); let nan = 0, muri = 0, salti = 0, lontani = 0, presi = 0, peggio = 0, dentro = 0, quale = ''; const dove = new Map()
  b.camera.position.set(248, b.V.P.quota(248, -1330) + 7, -1322); b.camera.lookAt(248, b.V.P.quota(248, -1343), -1343); b.camera.updateMatrixWorld(true); b.eroe.set(256, 0, -1318)
  b.va(150, () => {
    const g = b.g; for (const p of g.gente) {
      const c = p.corpo, k = p.m.piano?.[p.m.n]?.k; if (![c.x, c.y, c.z, c.giro].every(Number.isFinite)) nan++; if (k) { if (!fatti.has(k)) fatti.set(k, new Set()); fatti.get(k).add(p) }
      if (p.rif.stato === 'via') { dentro++; prima.delete(p); continue } const q = prima.get(p); if (q && p.davanti && b.t > 5 && Math.hypot(c.x - q[0], c.z - q[1]) > 0.35) { salti++; quale += ' ' + p.d.ruolo + ':' + k + '@' + b.t.toFixed(1) + '/' + Math.hypot(c.x - q[0], c.z - q[1]).toFixed(1) } prima.set(p, [c.x, c.z]); if (b.V.P.tipo(c.x + b.V.ox, c.z + b.V.oz) === 0 && p.d.capo === undefined && !['scala', 'fila', 'assente', 'bus', 'sale'].includes(k) && !(c.x + b.V.ox > 249 && c.x + b.V.ox < 255 && c.z + b.V.oz > -1342 && c.z + b.V.oz < -1326) /* i gradini della stazione, che sulla pianta sono chiusi */) { muri++; const K = p.d.ruolo + ':' + k + ':' + p.rif.stato; dove.set(K, (dove.get(K) ?? 0) + 1) }
      if (['spala', 'scopa'].includes(k) && p.davanti && p.dist < 45) for (const o of p.cose) if (/^(pala|scopa)$/.test(o.tipo) && o.h.visto && o.h.m) { const e = o.h.m.elements; H.set(e[12], e[13], e[14]); const asse = new THREE.Vector3(e[4], e[5], e[6]).normalize(), asse2 = new THREE.Vector3(e[8], e[9], e[10]).normalize(); let m = 9; for (const n of ['L_Hand', 'R_Hand']) { c.posa.punto(M, n, 0, 0, 0); M.applyMatrix4(g.G.matrixWorld).sub(H); m = Math.min(m, M.clone().addScaledVector(asse, -M.dot(asse)).length(), M.clone().addScaledVector(asse2, -M.dot(asse2)).length()) } presi++; if (m > 0.16) lontani++; peggio = Math.max(peggio, m) }
    }
  })
  console.log('— ore', h, [...fatti].map(([k, s]) => k + ' ' + s.size).join(', ')); for (const a of ATTESI[h]) dice('qualcuno fa ' + a, a.split('|').filter((x) => fatti.has(x)).join(' ') || 'nessuno', a.split('|').some((x) => fatti.has(x)))
  dice('numeri rotti', nan, !nan); dice('dentro un muro (quadri)', muri + ' ' + [...dove].sort((a, b) => b[1] - a[1]).slice(0, 6).join(' '), muri < 260 /* il bordo del parcheggio, come prima */); dice('salti in vista', salti + ' ' + quale, !salti); if (presi) dice('attrezzo lontano dalla mano', `${lontani} quadri su ${presi}, al peggio ${(peggio * 100).toFixed(0)} cm`, lontani < presi * 0.03)
}
for (const nome of ['lite', 'ritrovo', 'guanto']) if (tutte || parti.includes(nome)) {
  let finite = 0, viste = 0, dura = 0; for (const seme of [1, 2, 3]) { const b = paeseVivo({ h: 11, seme }); b.V.giornata.solo = nome; b.V.giornata.prossima = 3; let da = null, S = null; b.va(300, () => { if (b.t % 5 < 0.02) { const p = b.g.gente.filter((p) => ['amici', 'parla', 'passeggia'].includes(p.d.ruolo) && p.rif.stato === 'festa')[(b.t / 5 | 0) % 9]; if (p && !S) b.eroe.set(p.corpo.x + b.V.ox + 9, 0, p.corpo.z + b.V.oz - 5) } const s = b.V.giornata.storia; if (s && !S) { S = s; da = b.t; viste++ } if (S && !s) { finite++; dura += b.t - da; return false } }) }
  dice(`storia «${nome}» cominciata e finita`, `${finite} su ${viste}, ${(dura / Math.max(1, finite)).toFixed(0)} s in media`, viste === 3 && finite === 3)
}
if (tutte || parti.includes('nota')) { const b = paeseVivo({ h: 11, seme: 4 }); b.V.giornata.prossima = 1e9; b.passo(); const p = b.di('spalatore'); let presto = null; let da = null; b.va(200, () => { const c = p.corpo, x = c.x + b.V.ox, z = c.z + b.V.oz; if (p.rif.stato !== 'festa' || p.m.piano?.[p.m.n]?.k !== 'spala' && da === null) return; if (da === null) da = b.t; if (Math.hypot(b.eroe.x - x, b.eroe.z - z) > 6) b.eroe.set(x + Math.sin(c.giro) * 3.4, 0, z + Math.cos(c.giro) * 3.4); if (p.m.occhi?.ora > 0) { presto = b.t - da; return false } }); dice('chi lavora si accorge di chi lo fissa dopo', presto === null ? 'mai' : presto.toFixed(1) + ' s', presto > 2 && presto < 40) }
console.log(rotto ? `NON PASSA: ${rotto}` : 'passa'); process.exit(rotto ? 1 : 0)
