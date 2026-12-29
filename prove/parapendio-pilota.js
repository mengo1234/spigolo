// Chi vola nelle prove: usa solo i comandi di chi gioca (levetta e tasto dei freni). Va verso il bersaglio, smaltisce la quota girandoci attorno, poi scende dritto e dà il colpo di freni.
// alto(x, z), se c'è: quanto è alto l'ostacolo in quel punto. Come chi gioca, che la casa la vede, le gira attorno.
// pilota(v, b, quota) → { x: −1..1, y: −1..1, su }    v: il Volo · b: { x, z } · quota(x, z): il terreno
export function pilota(v, b, quota, alto_) {
  const S = pilota.s ??= new WeakMap(), s = S.get(v) ?? { senso: 1, finale: false }; S.set(v, s); const dx = b.x - v.x, dz = b.z - v.z, l = Math.hypot(dx, dz), alto = v.y - quota(b.x, b.z), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)); let mira = Math.atan2(dx, -dz), y = 0
  if (v.fase !== 'vola') return { x: 0, y: 0, su: false }
  const suolo = Math.max(alto, 0), dritto = suolo <= l / 7.6 + 2.5 + 2.5 * Math.min(1, Math.abs(giro(mira - v.rotta)))
  if (!s.finale && l < 130 && !dritto) { if (!s.gira) { s.gira = true; s.senso = Math.sign(giro(mira - v.rotta)) || 1 } mira += s.senso * (Math.PI / 2) * Math.max(0.5, Math.min(1.4, 1 + (30 - l) / 34)); if (l < 60) y = -0.45 } // troppo alti: in tondo stretto attorno al bersaglio
  else if (l < 60 && dritto) s.finale = true
  if (s.finale && suolo > l / 6 + 8) s.finale = false
  if (s.finale && l > 6 && alto > l / 7.5) { y = -0.85; if (v.h > 6 && l > 25) mira += 0.95 * Math.sin(v.durata * 1.5) * Math.min(1, (alto - l / 7.5) / 5) } // un po' lunghi: freni e qualche esse
  let a = giro(mira - v.rotta); const k = Math.sin(v.rotta), c = -Math.cos(v.rotta); if (!s.finale && v.y - quota(v.x + k * 55, v.z + c * 55) < 9 && v.durata > 6) { const d = quota(v.x + k * 40 - c * 40, v.z + c * 40 + k * 40), q = quota(v.x + k * 40 + c * 40, v.z + c * 40 - k * 40); a = d < q ? 1 : -1 } // la montagna davanti risale: si gira dove scende
  if (v.durata < 12 && v.h < 22 && !s.finale) a = Math.max(-0.25, Math.min(0.25, giro((s.via ??= v.rotta) - v.rotta))) // prima ci si stacca dal monte
  let schiva = false
  if (alto_ && v.durata > 4) { // la strada libera più vicina a quella voluta
    const passa = (r) => { const s = Math.sin(r), c = -Math.cos(r); for (let m = 2; m <= (v.h < 6 ? 8 + v.h * 6 : 50); m += 3) for (const t of [-6, -3, 0, 3, 6]) { const x = v.x + s * m - c * t, z = v.z + c * m + s * t; if (v.y - m / 7 - quota(x, z) < alto_(x, z) + (alto_(x, z) ? 2.5 : -99)) return false } return true }
    const verso = v.rotta + Math.max(-1.2, Math.min(1.2, a)); if (!passa(verso) || !passa(v.rotta)) for (let q = 0; q < 14; q++) { const g = (q >> 1) * 0.22 * (q & 1 ? -1 : 1) * (a < 0 ? -1 : 1); if (passa(v.rotta + g)) { a = g ? g + Math.sign(g) * 0.35 : a * 0.2; schiva = true; break } }
  }
  if (v.h < 8 && schiva) { const k = v.h > 4 ? 0.45 : 0.1; a = Math.max(-k, Math.min(k, a)) } else if (v.h < 5) a = Math.max(-0.22, Math.min(0.22, a))
  if (v.h < 5 && Math.abs(v.rollio) > 0.28) a = 0 // vicino a terra si sta dritti: un sasso si schiva prima, non toccando
  if (v.stato !== 'bene') y = v.stato === 'chiusa' ? -0.4 : 0
  const arriva = -v.vy + quota(v.x + v.vx, v.z + v.vz) - quota(v.x, v.z) // a quanti metri al secondo viene incontro la neve: contro la salita si frena prima
  return { x: Math.max(-1, Math.min(1, a * 1.5 - v.vr * 0.4)), y, su: v.durata > 5 && (v.h < 1.5 || v.h < 6 && v.h < arriva * 0.95) }
}
