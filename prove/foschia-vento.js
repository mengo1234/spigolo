// La neve che il vento solleva, nel suo momento più forte, per prove/amalgama.mjs: FAI=/prove/foschia-vento.js [METEO=bufera] node prove/amalgama.mjs cartella 01,18
import { VENTO } from '/src/vento.js'
export default async function (M, sc, c) {
  const V = sc.meteoAp.vento, sp = sc.fxAp.sp, dt = 1 / 30; let t = 50; V.mondo.cielo.auto = false; VENTO.vela = 0.55; V.m.visible = true
  for (let k = 0; k < 150; k++) { t += dt; V.qui = V.meta = 1; if (k === 40) { V.folata(1.1); V.f.c = c.position.x * 0.8 - c.position.z * 0.6 - 30 } V.aggiorna(dt, c, t); V.meta = 1; M.nevicata?.bufera?.passo?.(dt, M.cielo.T); sp.aggiorna(dt, c.position) }
}
