// Chi prende un masso per aria, nella partita vera: massi veri della montagna, camera ferma di fianco (pari) e camera del gioco (dispari). Si aggiunge a prove/atterraggi-scene.js.
const { D, M, passi, via, scatto } = SCENE, PRESE = { testa: 1.55, spalla: 1.1, gambe: 0.4, sopra: -0.3 }
let massi = null
/** Una foto da un punto fermo del mondo; le quote partono dalla neve. */
function fuori([x, z, su], [X, Z, SU]) { const s = __s.scena; s.c.position.set(x, Math.max(M().altezza(x, z), M().altezza(X, Z) - 1) + su, z); s.c.up.set(0, 1, 0); s.c.lookAt(X, M().altezza(X, Z) + SU, Z); s.c.updateMatrixWorld(); window.__scatta = true; s.disegna(); window.__scatta = false; return { foto: s.r.domElement.toDataURL('image/jpeg', 0.92) } }
/** Massi grandi fuori pista, su un pendio, con la via libera a monte. */
function trova() {
  if (massi) return massi; const m = M(), P = m.paesaggio, S = P.sagome, p = {}, visti = new Set(), L = []
  for (const pista of m.M.piste) for (let i = 0; i < pista.p.length; i += 3) for (const [a, b] of [[0, 0], [70, 0], [-70, 0], [0, 70], [0, -70]]) {
    const I = Math.floor((pista.p[i][0] + a) / 80), J = Math.floor((pista.p[i][1] + b) / 80), c = J * 4096 + I; if (visti.has(c) || L.length > 40) continue; visti.add(c); const f = P.semina(I, J); if (!f?.length) continue
    for (const q of S.riquadro(f, true)) { if (q.R < 2.4 || q.R > 5 || L.length > 40) continue; if (!q.H) S.scolpisci(q); if (q.alto < 1.3 || q.alto > 3.4 || m.piste.vicina(q.x, q.z, p).margine > -9) continue
      const gx = (m.altezza(q.x + 4, q.z) - m.altezza(q.x - 4, q.z)) / 8, gz = (m.altezza(q.x, q.z + 4) - m.altezza(q.x, q.z - 4)) / 8, G = Math.hypot(gx, gz), r = Math.atan2(-gx, gz); if (G < 0.12 || G > 0.6) continue
      let ok = true; for (let s = -14; s < 16 && ok; s += 1) for (const l of [-1, 1]) { const x = q.x + Math.sin(r) * s + Math.cos(r) * l, z = q.z - Math.cos(r) * s + Math.sin(r) * l; if (Math.abs(s) > q.largo + 1 && m.urto(x, z)) { ok = false; break } }
      if (ok) L.push({ x: q.x, z: q.z, R: q.R, alto: q.alto, largo: q.largo, r }) } }
  L.sort((a, b) => b.alto - a.alto); console.warn(`massi buoni ${L.length}: ${L.slice(0, 4).map((q) => `${q.x.toFixed(0)} ${q.z.toFixed(0)} alto ${q.alto.toFixed(1)}`).join(' | ')}`); return (massi = L)
}
function* preso(quale, attrezzo, alta, v, n) {
  const L = trova(), q = L[n % L.length], m = M(), S = m.paesaggio.sagome, d = D(), a = q.r, dx = Math.sin(a), dz = -Math.cos(a), giu = PRESE[quale]
  let l = q.R; while (l > -q.R && S.cima(q.x - dx * l, q.z - dz * l) < m.altezza(q.x - dx * l, q.z - dz * l) + Math.min(Math.max(0.5, giu + 0.3), q.alto * 0.8)) l -= 0.05
  const px = q.x - dx * l, pz = q.z - dz * l, y = S.cima(px, pz) - giu, vg = Math.sqrt(19.62 * alta), t = Math.min(0.6, vg / 9.81), P = [px - dx * v * t, pz - dz * v * t, a]
  const parte = () => { via(P, v, attrezzo); d.y = Math.max(y + vg * t - 4.905 * t * t, m.altezza(P[0], P[1]) + 0.4, S.cima(P[0], P[1]) + 0.05); d.vy = -(vg - 9.81 * t); d.aria = 0.3; d.alto = alta; d.cade = true; d.immune = 0; __s.scena.salta = true }
  for (let i = 0; i < 12; i++) { parte(); scatto(''); yield { aspetta: 350 } } parte()
  const foto = () => { const R = Math.hypot(d.x - q.x, d.z - q.z), k = Math.min(R, 7), x = q.x + (d.x - q.x) * Math.min(1, k / (R || 1)) * 0.6, z = q.z + (d.z - q.z) * Math.min(1, k / (R || 1)) * 0.6; return fuori([q.x + Math.cos(a) * (q.largo + 6.5), q.z + Math.sin(a) * (q.largo + 6.5), 2.6], [x, z, 1]) }
  const su = () => { const h = m.altezza(d.x, d.z), c = S.cima(d.x, d.z); return d.aria && c > h + 0.28 && d.y < c + 0.3 }; let sopra = 0, tm = 0
  for (const T of [0.05, 0.25, 0.45, 0.65, 0.85, 1.1, 1.4, 1.8, 2.3, 3, 4, 5.5, 7.5, 9.5]) { while (tm < T) { passi(1); tm += 1 / 60; if (su()) sopra += 1 / 60 } console.warn(`${quale} ${attrezzo} t ${T} sopra ${sopra.toFixed(2)} s · ${d.caduta?.modo ?? 'in piedi'} · v ${d.v.toFixed(1)} · alto ${(d.y - m.altezza(d.x, d.z)).toFixed(2)}`); yield foto(); yield scatto('') }
}
Object.assign(SCENE.altre, { 'masso-testa': () => preso('testa', 'sci', 2, 9, 0), 'masso-spalla': () => preso('spalla', 'sci', 1, 10, 1), 'masso-gambe': () => preso('gambe', 'sci', 1, 10, 2), 'masso-sopra': () => preso('sopra', 'sci', 5, 3, 0), 'masso-tavola': () => preso('sopra', 'tavola', 3, 3, 1), 'masso-tavola-gambe': () => preso('gambe', 'tavola', 1, 10, 2) })
window.TRICK_PRONTI = true
