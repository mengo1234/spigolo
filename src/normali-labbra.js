import { Vector3 } from 'three'

// Solo il profilo mediano a riposo. Gli estremi, le normali artistiche
// dei vertici vicini e le due superfici della chiusura rimangono separati.
export function normaliProfilo(g, origine, sezioni) {
  const { position, normal } = g.attributes
  if (!normal || !sezioni.length) return
  const somme = new Map()
  let medio = origine
  for (const fila of sezioni) {
    for (let j = 1; j < fila.length; j++) {
      somme.set(medio++, new Vector3())
      if (j < fila.length - 1) somme.set(fila[j], new Vector3())
    }
  }

  // Prodotto vettoriale non normalizzato per pesare ciascuna faccia
  // secondo l'area, come computeVertexNormals sulla maglia indicizzata.
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  const I = g.index.array
  for (let k = 0; k < I.length; k += 3) {
    const x = somme.get(I[k]), y = somme.get(I[k+1]), z = somme.get(I[k+2])
    if (!x && !y && !z) continue
    a.fromBufferAttribute(position, I[k])
    b.fromBufferAttribute(position, I[k+1])
    c.fromBufferAttribute(position, I[k+2])
    c.sub(b).cross(a.sub(b))
    x?.add(c)
    y?.add(c)
    z?.add(c)
  }
  for (const [i, n] of somme) {
    if (!n.lengthSq()) continue
    n.normalize()
    normal.setXYZ(i, n.x, n.y, n.z)
  }
}
