// Leva: "rami interi" rifà anche le matrici dei rami invisibili, com'era (segno invertito: quanto costa in più il vecchio modo).
import { RAMI } from '/src/rami.js'
globalThis.__altre ??= []; globalThis.__altre.push(() => ({ 'rami interi': () => { RAMI.salta = false; return () => { RAMI.salta = true } } }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
