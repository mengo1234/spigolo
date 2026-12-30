// I corpi di profilo visti in partita, sulla terrazza di un rifugio, e quanto costa la gente vicina. Con prove/atterraggi-film.mjs (SCENE_IN_PIU).
const { passi, via, scatto } = SCENE, S = __s.S, G = () => S.R.extra.festa.persone
const tutti = () => G().gruppi.flatMap((g) => (g.pronto ? g.gente.map((p) => ({ g, p })) : [])), V = () => __s.scena.pos.clone()
const posto = () => S.R.extra.festa.posti.find((o) => o.nome.startsWith('Kalcher')) ?? S.R.extra.festa.posti[0]
function* arriva() {
  const q = posto(); via([q.x + 4, q.z + 4, 0], 0); __s.scena.bloccaQualita = true
  for (let k = 0; k < 70; k++) { passi(2); scatto(''); yield { aspetta: 250 }; if (k > 20 && tutti().filter(({ p }) => p.dist < 30).length > 12 && G().conti[0] > 4) break }
}
const mondo = ({ g, p }, x, y, z) => { g.G.updateWorldMatrix(true, false); return V().set(p.corpo.x + x, p.corpo.y + y, p.corpo.z + z).applyMatrix4(g.G.matrixWorld) }
function inquadra(chi, a, m, dice) { // a: di quanto si gira attorno alla persona, da davanti
  const s = __s.scena, c = s.c, r = chi.p.corpo.giro + a, fov = c.fov; c.position.copy(mondo(chi, Math.sin(r) * m, 1.15, Math.cos(r) * m)); c.up.set(0, 1, 0); c.lookAt(mondo(chi, 0, 0.92, 0)); c.fov = 42; c.updateProjectionMatrix(); c.updateMatrixWorld()
  window.__scatta = true; s.disegna(1 / 60); window.__scatta = false; const foto = s.r.domElement.toDataURL('image/jpeg', 0.92); c.fov = fov; c.updateProjectionMatrix(); return { foto, dice }
}
SCENE.altre['corpi-gioco'] = function* () {
  yield* arriva(); const L = tutti().filter(({ p }) => p.spec.forma && !p.rif.bambino && !p.corpo.siede && p.liv < 4 && !p.spec.forma.gonna && p.dist < 60).sort((a, b) => a.p.dist - b.p.dist), forma = (q) => q.p.spec.forma
  yield scatto(`terrazza: ${L.length} adulti vicini, livelli ${[...G().conti].join('/')}`)
  const donne = L.filter((q) => forma(q).donna).sort((a, b) => (forma(b).sedere ?? 0) - (forma(a).sedere ?? 0)), uomini = L.filter((q) => !forma(q).donna).sort((a, b) => ((forma(b).pancia ?? 0) + (forma(b).robusto ?? 0)) - ((forma(a).pancia ?? 0) + (forma(a).robusto ?? 0)))
  for (const [n, R] of [['donna', [donne[0], donne[donne.length >> 1]]], ['uomo', [uomini[0], uomini[1]]]]) for (const [k, chi] of R.entries()) if (chi) {
    const w = mondo(chi, 0, 0, 0); S.giro.vai(w.x + 7, w.z + 7, 0); for (let i = 0; i < 24 && (i < 3 || chi.p.liv > 0); i++) { passi(2); scatto(''); yield { aspetta: 200 } }
    for (const [v, a] of [['fianco', 1.57], ['tre quarti', 0.7]]) yield inquadra(chi, a, 2.7, `${n} ${k + 1} ${v}, livello ${chi.p.liv}, ${chi.p.spec.tipo ?? ''}`)
  }
}
/** Quanto costa: sempre dallo stesso punto della terrazza, scheda compresa. */
SCENE.altre['corpi-ms'] = function* () {
  yield* arriva(); const s = __s.scena, gl = s.r.getContext(), px = new Uint8Array(4), T = [], C = [], ora = () => new Event('x').timeStamp; window.__scatta = true
  for (let k = 0; k < 6; k++) { for (let n = 0; n < 70; n++) { const a = ora(); passi(1); const b = ora(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (n > 9) { T.push(ora() - a); C.push(b - a) } } yield { aspetta: 200 } }
  window.__scatta = false; const q = (L, k) => [...L].sort((a, b) => a - b)[Math.floor(L.length * k)].toFixed(1)
  yield scatto(`MS gente: ${T.length} fotogrammi, persone entro 30 m ${tutti().filter(({ p }) => p.dist < 30).length}, livelli ${[...G().conti].join('/')}, mediana ${q(T, 0.5)}, 90% ${q(T, 0.9)}, solo processore ${q(C, 0.5)}`)
}
window.TRICK_PRONTI = true
