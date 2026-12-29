// Quanto tempo manca un attrezzo la prima volta che si usa: dal momento in cui il gioco prova a disegnarlo a quando la guardia lo lascia passare. A tempo vero, in partita, tavola e poi di nuovo sci.
const dormi = (ms) => new Promise((f) => setTimeout(f, ms))
globalThis.__preparaLeve = async (S) => {
  (await import('/prove/leve45.js')).scongela(); const D = __s.S, r = S.r, tu = S.tu, esito = {}; await __giro.vai('saxner'); await dormi(6000)
  const nome = (o) => { const T = tu.tavola3d, A = tu.attrezzi; if (T) { if (o === T.lama) return 'tavola'; if (T.attacchi.includes(o)) return 'attacchi'; if (T.scarponi.some((q) => q.maglia === o)) return 'scarponi morbidi' } for (const P of A.piedi) { if (P.userData.lama === o) return 'sci'; if (P.userData.scarpa.maglia === o) return 'scarponi da sci' } if (A.bastoni.some((q) => q.children[0] === o)) return 'bastoni'; return null }
  let Q = null, quadri = 0; const suo = r.renderBufferDirect, dis = S.disegna
  r.renderBufferDirect = function (c, sc, g, m, o, gr) {
    const n = Q && !c?.userData?.occhio ? nome(o) : null; if (!n) return suo.call(this, c, sc, g, m, o, gr)
    const k = n + (sc === null ? ' · ombra' : ''), v = (Q.v[k] ??= { chiesto: Math.round(performance.now() - Q.t0), quadri: 0 }), era = r.info.render.calls; suo.call(this, c, sc, g, m, o, gr)
    if (v.manca === undefined) { if (r.info.render.calls > era) { v.manca = Math.round(performance.now() - Q.t0) - v.chiesto; v.quadri = quadri - (v.q0 ?? quadri); delete v.q0 } else v.q0 ??= quadri }
  }
  S.disegna = function (...a) { quadri++; return dis.apply(this, a) }
  const prova = async (come, attrezzo) => { const programmi = r.info.programs.length, q0 = quadri; Q = { t0: performance.now(), v: {} }; D.d.attrezzo = attrezzo; const t = performance.now(); if (attrezzo === 'tavola' && !tu.tavola3d) { const { posaDi } = await import('/src/tavola-scena.js'); posaDi(S) } const nasce = Math.round(performance.now() - t)
    while (performance.now() - Q.t0 < 60000) { await dormi(250); const L = Object.values(Q.v); if (performance.now() - Q.t0 > 12000 && L.length && L.every((v) => v.manca !== undefined)) break }
    const ms = performance.now() - Q.t0; esito[come] = { nasce, fps: Math.round((quadri - q0) / ms * 1000), programmi: r.info.programs.length - programmi, fila: S.guardia.fila.length + S.guardia.corso.length, ...Q.v }; Q = null }
  const c0 = performance.now(), erano = !!tu.tavola3d
  await prova('sci (già in uso)', 'sci'); await prova('tavola, prima volta', 'tavola'); await prova('sci, di ritorno', 'sci'); await prova('tavola, seconda volta', 'tavola')
  D.d.attrezzo = 'sci'; r.renderBufferDirect = suo; S.disegna = dis; return { tavolaGiaNata: erano, secondi: Math.round((performance.now() - c0) / 1000), ...esito }
}
