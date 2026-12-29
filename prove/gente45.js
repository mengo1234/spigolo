// Leva per il banco: i corpi come si disegnavano prima (src/corpi-pista.js col colletto senza elenchi, ombra dall'elenco da 3 mm). Il ritorno è il gioco di adesso.
import { fasceDi } from '/src/ordine-triangoli.js'
globalThis.__altre ??= []; globalThis.__altre.push((S) => ({ 'gente come prima': () => {
  const pista = new Set([...(globalThis.__s.S?.gente?.corpi?.pronti?.values() ?? [])].map((o) => o.maglie[0])), torna = []
  S.scenaAp.traverse((o) => { const f = o.isMesh && fasceDi(o.geometry); if (!f || f.length < 5) return; const g = o.geometry, { start, count } = g.drawRange, prima = o.onBeforeShadow, dopo = o.onAfterShadow; let da = 0, n = 0
    if (pista.has(o)) { g.setDrawRange(0, f[4][0]); o.onBeforeShadow = o.onAfterShadow = () => {} } else { o.onBeforeShadow = () => { ({ start: da, count: n } = g.drawRange); g.setDrawRange(f[3][0], f[3][1]) }; o.onAfterShadow = () => g.setDrawRange(da, n) }
    torna.push(() => { g.setDrawRange(start, count); o.onBeforeShadow = prima; o.onAfterShadow = dopo }) })
  globalThis.__contati = [pista.size, torna.length]; return () => torna.forEach((f) => f()) } }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
