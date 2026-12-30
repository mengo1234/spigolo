// Il mammut del bosco nel gioco vero, accanto a una persona: tre e dieci metri, sole e ombra, il cucciolo. Lo usa prove/tunnel-partita.mjs (pagina già aperta sulla partita).
export async function mammutPartita(p, foto, ok) {
  const c = await p.evaluate(async () => {
    const M = __s.scena.ap, B = window.B = M.montagna.mammut, d = __s.S.d, D = B.D; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0); const A = M.montagna.A; if (A?.record) { A.record.mammut = 1; (A.record.tunnel ??= {}).cuccioli = { ...A.record.tunnel?.cuccioli, salvi: 1 } }
    B.va = () => {}; window.sta = (x = D.x + 5, z = D.z + 1) => { Object.assign(d, { x, z, v: 0, caduta: null, immune: 1 }); B.stato = 'bruca'; B.t = 0 }
    __s.S.giro.vai(D.x + 5, D.z + 1, 0); __s.scena.salta = true; M.prepara(D.x, D.z); await M.pronto; return !!B })
  if (!c) return ok(false, 'il mammut c’è nella partita')
  let nato = false; for (let i = 0; i < 400 && !nato; i++) { nato = await p.evaluate(() => { sta(); unPasso(); return !!B.m && B.L.length === 2 }); await new Promise((r) => setTimeout(r, 40)) } ok(nato, 'mammut e due cuccioli nella radura')
  for (const [n, ora, dist, su, chi, alto] of [['sole-3m', 11.5, 3.2, 1.7, 'madre', 2.3], ['sole-10m', 11.5, 10, 1.9, 'madre', 1.7], ['ombra-3m', 16.6, 3.2, 1.7, 'madre', 2.3], ['ombra-10m', 16.6, 10, 1.9, 'madre', 1.7], ['cucciolo-3m', 11.5, 3, 1.1, 'figlio', 0.8]]) {
    await p.evaluate((ora, dist, su, chi, alto) => { const M = __s.scena.ap, k = __s.scena.c, d = __s.S.d; M.cielo.ora?.(ora, 0); const m = B.m; m.x = B.D.x; m.z = B.D.z; m.v = 0; const S = M.cielo.sole, a0 = Math.atan2(S.x, -S.z), a = a0 + 0.45; m.rotta = a0 + 0.1
      const w = a + 1.15, q = chi === 'madre' ? 2.7 : 1.4; for (let i = 0; i < 50; i++) { const t = chi === 'madre' ? m : B.L[0]; sta(t.x + Math.sin(w) * q, t.z - Math.cos(w) * q); d.rotta = w + Math.PI; m.v = 0; unPasso() }
      const t = chi === 'madre' ? m : B.L[0]; B.m.o.visible = chi === 'madre'; const r = dist + (chi === 'madre' ? 2.6 : 0.6), x = t.x + Math.sin(a) * r, z = t.z - Math.cos(a) * r; k.position.set(x, M.altezza(x, z) + su, z); k.up.set(0, 1, 0); k.lookAt(t.x + Math.sin(w) * 0.8, M.altezza(t.x, t.z) + alto, t.z - Math.cos(w) * 0.8); k.updateMatrixWorld(true); B.m.lontano(dist); for (const c of B.L) c.lontano(dist) }, ora, dist, su, chi, alto)
    await foto('mammut-' + n)
  }
  // gli yeti, con lo stesso pelo: il grande e due piccoli accanto a chi scia, di giorno e di notte
  for (const [n, ora] of [['yeti-giorno', 11.5], ['yeti-notte', 22]]) {
    await p.evaluate(async (ora) => { const M = __s.scena.ap, k = __s.scena.c, d = __s.S.d, { CorpoYeti } = await import('/src/yeti-corpo.js'); M.cielo.ora?.(ora, 0); if (!window.Y) { window.Y = [new CorpoYeti(M.scena, { eta: 1 }), new CorpoYeti(M.scena, { eta: 0 }), new CorpoYeti(M.scena, { eta: 0 })]; await Promise.all(Y.map((y) => y.pronto)) } B.m.o.visible = false
      const S = M.cielo.sole, a = Math.atan2(S.x, -S.z) + 0.45, X = B.D.x, Z = B.D.z, lato = (l, av) => [X + Math.cos(a) * l + Math.sin(a) * av, Z + Math.sin(a) * l - Math.cos(a) * av], posti = [[0, 0, 1.12], [1.7, 0.9, 0.40], [2.6, 0.5, 0.36]]
      for (let i = 0; i < 60; i++) { const [x, z] = lato(-1.9, 0.3); Object.assign(d, { x, z, v: 0, caduta: null, immune: 1 }); d.rotta = a; B.m.x = X + 40; Y.forEach((y, j) => { const [l, av, h] = posti[j], [x, z] = lato(l, av); y.g.scale.setScalar(h); y.g.position.set(x, M.altezza(x, z), z); y.g.rotation.y = Math.PI - a; y.posa(j === 2 ? 'seduto' : 'fermo', i / 60, 1, i / 60); y.anima(1 / 60, 6, 0, ora > 20 ? 1 : 0); y.lontano(5) }); unPasso() }
      const [x, z] = lato(0.4, 5.6), [mx, mz] = lato(0.4, 0); k.position.set(x, M.altezza(x, z) + 1.7, z); k.up.set(0, 1, 0); k.lookAt(mx, M.altezza(mx, mz) + 1.35, mz); k.updateMatrixWorld(true) }, ora)
    await foto(n)
  }
}
