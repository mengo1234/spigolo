// Come scappa la gente: uno sparo, e si guarda che cosa fanno i corpi veri, a piedi (fuga-banco.mjs) e sugli sci (fuga-sci-banco.mjs). Senza grafica, meno di un minuto.
// node prove/fuga.mjs · NUMERI=1 stampa tutte le misure · SRC=cartella src di un'altra versione, per il confronto (lì le pretese possono fallire: è lo scopo)
import { scena, mondoFinto, CASA, K } from './fuga-banco.mjs'
const r = (x, n = 2) => +(+x).toFixed(n), quanto = (L, k) => { const s = [...L].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, s.length * k | 0)] : 0 }, O = {}, I = K.INDICE
const OSSA = ['Pelvis', 'Spine', 'Spine2', 'Neck', 'Head', 'L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf'].map((n) => I[n] * 4)
let male = 0; const pretendi = (cosa, ok, visto) => { if (!ok) male++; console.log((ok ? '  sì  ' : '  NO  ') + cosa + '   [' + visto + ']') }

/** Una scena e i suoi spari: torna i numeri. */
export function misura(S, spari, { T = 12, dt = 1 / 60 } = {}) {
  const { g, passo, mondo } = S, L = g.gente, casa = mondo.case[0]; for (let i = 0; i < 90; i++) passo(dt)
  const st = new Map(L.map((p) => [p, { piedi: [null, null], x0: p.corpo.x, z0: p.corpo.z, max: 0, cala: 0, reag: null, q: null, dir: null, gesto: null }])), M = { sciv: [], muro: new Set(), tavolo: new Set(), addosso: new Set(), gradi: [], ms: [] }; let k = 0, da
  for (let t = 0; t < T; t += dt) {
    while (k < spari.length && spari[k][0] <= t) { da = spari[k]; S.spara(da[1], da[2]); if (!k++) for (const p of L) { const s = st.get(p); s.max = s.d0 = Math.hypot(p.corpo.x - da[1], p.corpo.z - da[2]) } }
    const a = performance.now(); passo(dt); M.ms.push(performance.now() - a)
    for (const p of L) {
      const c = p.corpo, s = st.get(p), v = Math.hypot(c.vx, c.vz), D = Math.hypot(c.x - da[1], c.z - da[2]); if (p.rif.stato === 'via') { s.via = true; s.q = null; s.piedi = [null, null]; continue }
      s.max = Math.max(s.max, D); s.cala = Math.max(s.cala, s.max - D); if (t < 5) s.d5 = D; if (s.reag === null && p.rif.stato !== 'festa') s.reag = t; if (t < 1.2 && p.fuga) s.gesto ??= p.fuga.modo + p.fuga.gesto; if (s.dir === null && Math.hypot(c.x - s.x0, c.z - s.z0) > 2.5) s.dir = Math.atan2(c.x - s.x0, c.z - s.z0)
      if (casa && Math.abs(c.x - casa.p[0]) < 5.95 && Math.abs(c.z - casa.p[1]) < 3.95 && p.rif.stato !== 'entra') M.muro.add(p); for (const [x, z] of mondo.alberi) if (Math.hypot(c.x - x, c.z - z) < .35) M.muro.add(p)
      if (t > 1 && v > .5 && p.rif.stato !== 'festa') for (const o of g.ostacoli) { const s1 = Math.sin(o.giro ?? 0), c1 = Math.cos(o.giro ?? 0), u = (c.x - o.x) * c1 - (c.z - o.z) * s1, w = (c.x - o.x) * s1 + (c.z - o.z) * c1; if (Math.abs(u) < o.w / 2 - .12 && Math.abs(w) < o.d / 2 - .12 && (s.tav = (s.tav ?? 0) + dt) > .5) M.tavolo.add(p) }
      if (t > 1.5 && p.rif.stato !== 'giu' && !c.leva && !p.d.sul && p.rif.stato !== 'festa') for (const o of L) if (o !== p && !['via', 'giu', 'festa'].includes(o.rif.stato) && !o.d.sul && Math.hypot(o.corpo.x - c.x, o.corpo.z - c.z) < .26 && Math.abs(o.corpo.y - c.y) < .5 && (s.add = (s.add ?? 0) + dt) > .35) M.addosso.add(p)
      // il piede d'appoggio di chi corre: tacco e punta della suola come escono dalle ossa; rullando uno dei due deve stare fermo
      for (let i = 0; i < 2; i++) { if (c.piedi[i].t < 1 || c.siede || p.rif.stato === 'giu' || c.leva || v < 1.5) { s.piedi[i] = null; continue } const N = i ? 'R_Foot' : 'L_Foot', h = -c.posa.L.caviglia, [av, di] = c.calzata ? c.calzata.rigida ? [.188, -.128] : [.125, -.092] : [.125, -.078]; c.posa.punto(O, N, 0, h, av); const x = O.x, z = O.z; c.posa.punto(O, N, 0, h, di); const e = s.piedi[i]; if (e) M.sciv.push(Math.min(Math.hypot(x - e[0], z - e[1]), Math.hypot(O.x - e[2], O.z - e[3])) / dt); s.piedi[i] = [x, z, O.x, O.z] }
      const Q = c.posa.q; if (s.q && p.rif.stato !== 'giu' && s.era !== 'giu' && !c.leva && t > .05) for (const i of OSSA) { let d = 0; for (let j = 0; j < 4; j++) d += Q[i + j] * s.q[i + j]; M.gradi.push(2 * Math.acos(Math.min(1, Math.abs(d))) * 180 / Math.PI) }
      s.q ??= new Float32Array(Q.length); s.q.set(Q); s.era = p.rif.stato
    }
  }
  const V = [...st.values()], R = V.map((s) => s.reag).filter((x) => x !== null), dirs = V.map((s) => s.dir).filter((x) => x !== null)
  // i vicini di partenza (entro tre metri): quante coppie fanno proprio lo stesso gesto
  let coppie = 0, uguali = 0; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.hypot(V[i].x0 - V[j].x0, V[i].z0 - V[j].z0) < 3 && V[i].gesto && V[j].gesto) { coppie++; if (V[i].gesto === V[j].gesto && Math.abs(V[i].reag - V[j].reag) < .05) uguali++ }
  return { gente: L.length, verso: V.filter((s) => s.cala > 2).length, cala: Math.max(...V.map((s) => s.cala)), d0: quanto(V.map((s) => s.d0), .5), d5: quanto(V.map((s) => s.via && !s.d5 ? 40 : s.d5), .5), muro: M.muro.size, tavolo: M.tavolo.size, addosso: M.addosso.size, sciv: M.sciv.reduce((a, b) => a + b, 0) / (M.sciv.length || 1), sciv95: quanto(M.sciv, .95), salto: M.gradi.reduce((a, b) => Math.max(a, b), 0), salto999: quanto(M.gradi, .999), reag: [Math.min(...R), quanto(R, .5), Math.max(...R)], versi: new Set(dirs.map((d) => Math.round(d / (Math.PI / 4)) & 7)).size, uguali: coppie ? uguali / coppie : 0, gesti: new Set(V.map((s) => s.gesto).filter(Boolean)).size, ms: M.ms.reduce((a, b) => a + b, 0) / M.ms.length, ms99: quanto(M.ms, .99), L }
}
const ALBERI = [[12, 6], [15, -3], [-13, 4], [-11, 12], [8, 15], [-16, -6], [3, 17], [18, 9]], prova = (nome, w, d, x, z, semi) => misura(scena({ nome, w, d, mondo: mondoFinto({ casa: CASA(d), alberi: ALBERI }), semi, eroe: { x, z } }), [[0, x, z], [1.2, x, z], [3, x, z]])
if (process.argv[1].endsWith('fuga.mjs')) {
  const t0 = performance.now()
  for (const [nome, w, d, x, z] of [['Saxnerhütte', 10.5, 8.5, 2, 14], ['Saxnerhütte', 10.5, 8.5, -14, 2], ["Ratschingser Stub'n", 15.5, 12.5, 2, 14], ["Ratschingser Stub'n", 15.5, 12.5, -14, 2]]) {
    const R = prova(nome, w, d, x, z, 3); console.log(`\n${nome}, sparano da (${x}, ${z}), ${R.gente} persone`); if (process.env.NUMERI) console.log(JSON.stringify({ ...R, L: undefined }, (k, v) => (typeof v === 'number' ? r(v, 3) : v)))
    pretendi('nessuno corre verso chi spara', R.verso === 0, `il peggiore torna indietro di ${r(R.cala)} m`)
    pretendi('dopo cinque secondi sono più lontani', R.d5 > R.d0 + 1.5, `${r(R.d0, 1)} → ${r(R.d5, 1)} m, a metà della gente`)
    pretendi('nessuno dentro i muri (uno di striscio al più), i tavoli, gli altri', R.muro <= 1 && R.tavolo <= 1 && R.addosso === 0, `${R.muro} · ${R.tavolo} · ${R.addosso}`)
    pretendi('il piede d’appoggio sta fermo mentre si corre', R.sciv < .15 && R.sciv95 < .36, `media ${r(R.sciv, 3)} m/s, 95 su cento sotto ${r(R.sciv95, 3)}`)
    pretendi('niente salti di posa', R.salto < 100 && R.salto999 < 26, `il peggiore ${r(R.salto, 0)}° in un fotogramma, 999 su mille sotto ${r(R.salto999, 1)}°`)
    pretendi('ognuno reagisce col suo tempo', R.reag[2] - R.reag[0] > .35 && R.reag[2] < 1.6, R.reag.map((q) => r(q)).join(' / ') + ' s')
    pretendi('gesti e direzioni diversi', R.gesti >= 6 && R.versi >= 4 && R.uguali < .12, `${R.gesti} modi, ${R.versi} direzioni su 8, ${r(100 * R.uguali, 0)}% di vicini uguali`)
  }
  { // un grande e un bambino, una coppia, un anziano: chi è insieme resta insieme, e nessun bambino cade
    const S = scena({ gente: [{ tipo: 'sciatrice', fa: 'sta', x: 0, z: 0, giro: 2, seme: 11 }, { tipo: 'bambino', fa: 'sta', x: .7, z: .1, giro: 2.4, seme: 21 }, { tipo: 'nonno', fa: 'sta', x: -4, z: 1, giro: 1, seme: 31 }, { tipo: 'sciatore', fa: 'sta', x: 4, z: 0, giro: 1, seme: 41 }], mondo: mondoFinto({ alberi: [] }), ostacoli: [{ x: 0, z: 12, w: 2.4, d: 1.2, giro: 0 }], eroe: { x: 0, z: -12 } }), [G, B, N, A] = S.g.gente, dt = 1 / 60; for (let i = 0; i < 90; i++) S.passo(dt); S.spara(0, -12); let lontani = 0, giu = 0, va = 0, vn = 0, via = null
    for (let t = 0; t < 9; t += dt) { S.passo(dt); if (via === null && B.rif.stato === 'via') via = t; if (t > 2 && G.rif.stato !== 'via' && B.rif.stato !== 'via') lontani = Math.max(lontani, Math.hypot(G.corpo.x - B.corpo.x, G.corpo.z - B.corpo.z)); if (B.rif.stato === 'giu') giu++; va = Math.max(va, A.vero ?? 0); vn = Math.max(vn, N.vero ?? 0) }
    console.log('\nUna famiglia'); pretendi('il bambino resta col suo grande', lontani < 2.2, `al massimo a ${r(lontani)} m`); pretendi('il bambino è fuori scena entro 6 s', via !== null && via < 6, via === null ? 'mai' : r(via) + ' s'); pretendi('nessun bambino finisce a terra', giu === 0, giu + ' fotogrammi'); pretendi('chi è anziano va più piano', vn < va - .5, `${r(vn)} contro ${r(va)} m/s`)
  }
  const { sugliSci } = await import('./fuga-sci-banco.mjs'), zitto = console.warn; console.warn = console.error = () => {}
  for (const lato of [1, -1]) { const R = await sugliSci({ lato }); console.log(`\nSugli sci, ${R.gente} persone, sparano da ${lato > 0 ? 'valle' : 'monte'}`)
    if (process.env.NUMERI) console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? r(v, 3) : v)))
    pretendi('nessuno scende verso chi spara', R.versoChiSpara === 0 && R.vicinissimi === 0, `${R.versoChiSpara} su ${R.reagiti}, il peggiore ${r(R.calaMax, 1)} m (la frenata)`)
    pretendi('alla fine sono più lontani', R.distFine > R.dist0, `${r(R.dist0, 0)} → ${r(R.distFine, 0)} m`)
    pretendi('tempi e gesti sparsi', R.reazione[2] - R.reazione[0] > .4 && Object.keys(R.gesti).length >= 4, R.reazione.map((q) => r(q)).join(' / ') + ' s, ' + JSON.stringify(R.gesti))
    pretendi('si gira come un corpo, non di scatto', R.giraMax < 14, `${r(R.giraMax, 1)}° in un fotogramma`) }
  console.warn = zitto; console.log(`\n${male ? male + ' pretese non rispettate' : 'Tutto a posto'} in ${r((performance.now() - t0) / 1000, 0)} secondi`); process.exit(male ? 1 : 0)
}
