// Si mira dentro il ghiaccio, nel gioco vero: accanto alla parete, dalla spalla e con gli occhi suoi. La camera deve guardare dove va il colpo e non uscire dal ghiaccio.
export async function miraPartita(p, foto, ok) {
  for (const [n, s, l, giro, vista, arma] of [['spalla-parete', 34, 0.9, 0.9, false, 'caccia'], ['occhi-parete', 34, 0.9, 0.9, true, 'caccia'], ['occhi-lungo', 20, 0, 0.1, true, 'pistola'], ['spalla-lungo', 20, 0, 0.1, false, 'pistola']]) {
    const r = await p.evaluate(async ([s, l, giro, vista, arma]) => { let dove = 'inizio'; try {
      const S = __s.S, az = S.R.extra.azione, A = az.armi, d = S.d, G = T.G, W = G.mezza(G.da + s) - 0.8, a = al(G.da + s, l * W), via = Object.keys((await import('/src/armi.js')).ARMI), quale = via.includes(arma) ? arma : 'caccia'
      dove = 'via'; az.crea(); A.via(); dove = 'dai'; A.dai(quale); if (!A.zaino.length) throw Error('niente arma'); dove = 'aspetta'; await A.gruppo?.userData.pronto; dove = 'vista'; if (!!A.vista !== vista) A.comando({ che: 'vista', giu: true }); const qui = () => Object.assign(d, { x: a.x, z: a.z, rotta: a.rotta + giro, v: 0, caduta: null, immune: 1 })
      dove = 'mira'; A.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); dove = 'corri'; corri(2, () => void qui()); unPasso(); dove = 'misura'; const c = __s.scena.c, q = G.dove(c.position.x, c.position.z, {}), e = c.matrixWorld.elements, v = A.dir, n = Math.hypot(v.x, v.y, v.z), dot = -(e[8] * v.x + e[9] * v.y + e[10] * v.z) / n
      return { quale, kk: +A.kk.toFixed(2), occ: +(A.occ ?? 0).toFixed(2), fuori: +(180 / Math.PI * Math.acos(Math.min(1, dot))).toFixed(1), parete: +(G.mezza(q?.s ?? 0) - Math.abs(q?.l ?? 99)).toFixed(2), armiViste: __s.scena.ap.montagna.S?.R?.extra?.azione?.armi === A } } catch (e) { return { rotto: dove + ' ' + String(e.stack).slice(0, 600) } }
    }, [s, l, giro, vista, arma]); await foto('mira-' + n); ok(r.kk > 0.9 && r.armiViste && r.fuori < 6 && r.parete > 0.25 && (vista ? r.occ > 0.9 : r.occ < 0.1), `mira ${n}: ${JSON.stringify(r)}`); await p.evaluate(() => { __s.S.R.extra.azione.armi.comando({ che: 'mira', giu: false }); corri(1, () => {}) })
  }
}
