// La fascia disegnata cambia in funzione del piede dell'albero, prima di
// pieghe, vento e neve. Oltre le soglie SOGLIE di alberi.js il programma dei
// vertici manda TUTTI i punti fuori schermo. Su ciascuna fila già ordinata
// per distanza possiamo quindi fermarci all'ultimo albero ancora utile.
const f32 = Math.fround
export function nelLivello(o, camera, materiale, n) {
  // Gli alberi divisi per specie hanno tre materiali con gli stessi numeri (alberi-divisi.js)
  if (!(Array.isArray(o.material) ? o.material.includes(materiale) : materiale === o.material) || !n || !camera?.matrixWorld || o.userData.fasciaIntera) return n
  const u = materiale.userData.u, m = o.matrixWorld.elements
  // Le istanze sono direttamente nella scena. Se si sposta il gruppo, o
  // si usa un materiale sostitutivo, lascia tutte le decisioni allo shader.
  if (!u?.uEntra || !u.uEsce || m[0] !== 1 || m[10] !== 1 ||
      m[2] || m[4] || m[6] || m[8] || m[12] || m[14]) return n
  const c = camera.matrixWorld.elements, cx = f32(c[12]), cz = f32(c[14])
  const da = f32(u.uEntra.value.x), a = f32(u.uEsce.value.y), I = o.instanceMatrix.array
  if (da >= u.uEntra.value.y || a <= u.uEsce.value.x) return n
  while (n > 0) {
    const i = (n - 1) * 16, x = I[i + 12], z = I[i + 14]
    const dx = x - cx, dz = z - cz, d2 = dx*dx + dz*dz
    // Compensa arrotondamenti e possibili moltiplicazioni fuse in GPU.
    // Alla discontinuità di fract includiamo entrambi gli estremi 0 e 1.
    const q = x * .37 + z * .73, t = q - Math.floor(q)
    const e = (Math.abs(x) + Math.abs(z) + 1) * 1e-6
    const salta = t <= e || t >= 1 - e
    const min = .9 + .2 * (salta ? 0 : t - e)
    const max = .9 + .2 * (salta ? 1 : t + e)
    if (!(d2 * min * min > (a + .02) ** 2 ||
          da > .02 && d2 * max * max < (da - .02) ** 2)) break
    n--
  }
  return n
}

// Anche persone.js usa la distanza minore fra la camera e chi scia.
// Copre l'intera zona dei primi piani delle terrazze.
export const festaNelCampo = g => g.musica && g.visto < 90
