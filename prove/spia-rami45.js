// Spia: il gioco rifà tutte le matrici come sempre, e qui si segna chi legge quella di un oggetto invisibile quando, saltando il ramo, sarebbe rimasta vecchia.
import { Object3D } from 'three'
import { RAMI } from '/src/rami.js'
const P = Object3D.prototype, GIRA = P.updateMatrixWorld, MONDO = P.updateWorldMatrix, seg = new Map(), chi = globalThis.__spiaRami = {}
let dentro = 0, letture = 0
const vecchia = (t) => { const a = t.m.elements, b = t.f; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-4) return true; return false }
const pari = (o) => { const t = seg.get(o); if (t) t.f.set(t.m.elements) }
const segna = (o, che) => { letture++; const r = (new Error().stack ?? '').split('\n').filter((x) => /\/src\/|three/.test(x)).map((x) => x.trim().replace(/https?:\/\/[^/]+/, '').replace(/\?[^:]*/, '').slice(3)).filter((x) => !/spia-rami/.test(x)).slice(0, 4).join(' < '), k = che + ' ' + r; const q = chi[k] ??= { volte: 0, di: o.name || o.type }; q.volte++ }
function mira(o) {
  let t = seg.get(o); if (t) return
  t = { m: o.matrixWorld, f: Float64Array.from(o.matrixWorld.elements) }; seg.set(o, t)
  Object.defineProperty(o, 'matrixWorld', { configurable: true, enumerable: true, get() { if (!dentro && vecchia(t)) { dentro++; segna(o, 'legge'); dentro-- } return t.m }, set(v) { t.m = v } })
}
const lascia = (o) => { const t = seg.get(o); if (t) { Object.defineProperty(o, 'matrixWorld', { configurable: true, enumerable: true, writable: true, value: t.m }); seg.delete(o) } }
const giro = (o, giu) => { if (giu) mira(o); else lascia(o); for (const c of o.children) giro(c, giu || !c.visible) }
globalThis.__spiaAvvia = () => {
  RAMI.salta = false
  P.updateMatrixWorld = function (force) {
    if (dentro) return GIRA.call(this, force)
    dentro++; try {
      if (this.isScene && RAMI.foto) { giro(this, false); GIRA.call(this, force) }
      else { const p = this.parent && seg.get(this.parent); if (p && vecchia(p)) segna(this, 'aggiorna sotto un ramo vecchio'); GIRA.call(this, force); if (seg.size) this.traverse(pari) }
    } finally { dentro-- }
  }
  P.updateWorldMatrix = function (su, giu, force) {
    if (dentro) return MONDO.call(this, su, giu, force)
    dentro++; try { const p = this.parent && seg.get(this.parent); if (!su && p && vecchia(p)) segna(this, 'aggiorna sotto un ramo vecchio'); const r = MONDO.call(this, su, giu, force); if (seg.size) { if (su) for (let o = this; o; o = o.parent) pari(o); if (giu) this.traverse(pari); else pari(this) } return r } finally { dentro-- }
  }
}
globalThis.__spiaLeggi = () => ({ seguiti: seg.size, letture, chi: Object.entries(chi).sort((a, b) => b[1].volte - a[1].volte).slice(0, 80) })
