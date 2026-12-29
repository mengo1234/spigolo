// Leve del ramo pronto, segno invertito: ognuna riporta un pezzo del gioco com'era su main. Il ritorno è il gioco di adesso.
globalThis.__altre ??= []; globalThis.__altre.push((S) => ({
  'alberi interi': () => { const B = S.ap.boschi, L = [...B.modelli, ...B.ricchi, ...B.leggeri, B.sotto[0]].filter((o) => Array.isArray(o.material)), M = L.map((o) => o.material); for (const o of L) o.material = o.material[2]; return () => L.forEach((o, i) => { o.material = M[i] }) },
  'tutto come prima': () => { const T = globalThis.__leveNuove(S), via = ['alberi interi', 'gente come prima', 'folla intera'].map((k) => { if (!T[k]) throw Error('manca ' + k); return T[k]() }); return () => via.reverse().forEach((f) => f()) },
}))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
