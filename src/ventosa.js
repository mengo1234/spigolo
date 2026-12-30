// L'appiccicosa: dove si attacca e quando scoppia. Prende neve, alberi, muri e mezzi; sulle persone non si attacca mai, scivola via.
export const VENTOSA = { conta: 3, scatti: [0, 0.75, 1.4, 1.9, 2.25, 2.5, 2.68, 2.82, 2.92] } // secondi dal contatto · a ogni scatto un bip e una luce, sempre più fitti
/** Il mezzo toccato da q, o null. lista: i mezzi con f = { x, y, z, rotta }. */
export const mezzoToccato = (lista, q, largo = 1.15) => { for (const m of lista ?? []) if (m.f && !m.perso && Math.hypot(m.f.x - q.x, m.f.z - q.z) < largo && q.y > m.f.y - 0.1 && q.y < m.f.y + 1.9) return m; return null }
/** Attaccata a un mezzo: si ricorda il punto nel suo verso e gli resta addosso. */
export function attacca(q, m) { q.presa = true; q.t0 = q.t; q.vx = q.vy = q.vz = 0; if (!m) return; const s = Math.sin(m.f.rotta), c = Math.cos(m.f.rotta), dx = q.x - m.f.x, dz = q.z - m.f.z; q.su = { m, a: dx * c + dz * s, b: -dx * s + dz * c, h: q.y - m.f.y } }
export function segue(q) { const u = q.su; if (!u) return; const f = u.m.f; if (!f || u.m.perso) { q.su = null; return } const s = Math.sin(f.rotta), c = Math.cos(f.rotta); q.x = f.x + u.a * c - u.b * s; q.z = f.z + u.a * s + u.b * c; q.y = f.y + u.h }
/** Quanti scatti sono passati a t secondi dal contatto. */
export const scatti = (t) => VENTOSA.scatti.filter((s) => t >= s).length
