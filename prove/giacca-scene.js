// La giacca di chi gioca, vista in partita: in curva accucciati e seduti in seggiovia. Si usa con prove/atterraggi-film.mjs (SCENE_IN_PIU).
const { posto, via, passi, scatto, comando } = SCENE, D = SCENE.D, V3 = () => __s.scena.pos.clone().set(0, 0, 0)
/** Una foto da vicino: `da` e `a` nel riferimento del corpo, [lato, su, avanti]. */
function vicino(da, a, dice, fov = 34) {
  const s = __s.scena, G = s.tu.gruppo; G.updateMatrixWorld(true); const w = ([x, y, z]) => G.localToWorld(V3().set(x, y, z)), p = w(da), q = w(a), c = s.c, prima = c.fov
  c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(q); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); window.__scatta = true; s.disegna(1 / 60); window.__scatta = false
  const foto = s.r.domElement.toDataURL('image/jpeg', 0.92); c.fov = prima; c.updateProjectionMatrix(); return { foto, dice }
}
const giro = function* (nome, y, da = 0) { for (const [n, a] of [['0', 0], ['40', 0.7], ['90', 1.57], ['140', 2.45], ['180', 3.14], ['220', 3.84]].slice(da)) yield vicino([Math.sin(a) * 2.5, y + 0.45, Math.cos(a) * 2.5], [0, y, 0], `${nome} ${n}`) }
SCENE.altre['giacca-curva'] = function* () {
  const P = posto('pista', [0.2, 0.42], 70); for (const verso of [1]) {
    via(P, 14); comando({}); passi(30); comando({ gambe: 16 * verso, angolazione: 14 * verso, piegaS: 82, piegaD: 82, base: 1.2, bustoAvanti: 38 }); passi(34); yield scatto('curva, camera di gioco'); yield* giro('curva', 0.95)
  }
}
SCENE.altre['giacca-seduto'] = function* () { // la risalita dura una decina di secondi: le foto si fanno nella prima inquadratura, appena seduti
  const S = __s.S, i = __s.scena.ap.impianti.find((q) => q.tipo !== 'cabinovia'); via([i.valle[0] + 9, i.valle[1] + 6, Math.atan2(-9, 6)], 3); passi(20); if (!S.giro.salita) S.giro.sali(i)
  for (let k = 0; k < 20; k++) { passi(3); scatto(''); yield { aspetta: 150 } } passi(30); yield scatto(`seggiovia, camera di gioco, ${S.giro.salita ? 'sulla linea a ' + S.giro.salita.s.toFixed(0) + ' m' : 'GIA SCESO'}`); yield* giro('seduto', 0.75, 2)
}
window.TRICK_PRONTI = true
