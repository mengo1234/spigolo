// A estremità ferme, il gomito o il ginocchio descrive un cerchio
// ortogonale all'asse dell'arto. Cerca il punto sul piano della neve
// più vicino alla posa richiesta. Le lunghezze delle ossa restano fisse.
export function sopraNeve(d, n, centroY, raggio, minimo) {
  if (!minimo || centroY + n.y * raggio >= minimo || raggio < 1e-8) return
  const proiezione = Math.hypot(d.x,d.z)
  if (proiezione < 1e-7) return
  const cos = Math.min(1, (minimo - centroY) / (raggio * proiezione))
  const sin = Math.sqrt(Math.max(0,1-cos*cos)) * (n.x*d.z - n.z*d.x < 0 ? -1 : 1)
  n.set((d.z*sin - d.x*d.y*cos) / proiezione, proiezione*cos, (-d.x*sin - d.z*d.y*cos) / proiezione)
}
