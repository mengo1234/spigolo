import { urtoMuri } from './appoggio.js'

// La mappa dei contatti degli sci può aprire i rifugi quando il giocatore
// si toglie gli sci. Per gli animali i muri restano al loro posto.
function solido(M, x, z) {
  if (M.urto(x, z) || M.paese?.muro?.(x, z)) return true
  if (M.aPiedi) for (const c of M.case ?? []) if (urtoMuri(c, x, z)) return true
  return false
}

// Un solo elenco di ostacoli vicini, riutilizzato da un animale al successivo.
// Le coordinate dei clienti si leggono anche per i piccoli, esclusi da vicine().
export class Ostacoli {
  vicini = []

  aggiungi(q, r) {
    const b = this.b, x = q.x - b.x, z = q.z - b.z
    if (Math.abs(x) > 10 || Math.abs(z) > 10) return
    if (Math.abs(q.y - b.y) > 2 + Math.hypot(x, z) * .8) return
    this.vicini.push(x, z, r + b.S.raggio * b.k)
  }

  guarda(A, b) {
    this.b = b
    this.M = A.mondo
    this.vicini.length = 0
    if (b.D < 10) this.aggiungi(A.me, .78)
    for (const q of A.cubiFauna ?? []) if (!q.rotto) this.aggiungi(q, 1.15)
    for (const q of A.sciatoriFauna ?? []) if (q.vivo) this.aggiungi(q, .65)
    for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) {
      const q = p.rif
      if (!q.alVolante && q.stato !== 'via') this.aggiungi(q, .56)
    }
    for (const q of this.M.urti?.comparse ?? []) if (q.visibile !== false) this.aggiungi(q, .55)
  }

  // Proietta il centro sul segmento. Se qualcuno arriva già a contatto
  // si può ancora uscire, senza spostare né urtare quella persona.
  chiuso(a, metri, passo = .95) {
    const b = this.b, M = this.M, s = Math.sin(a), c = Math.cos(a), v = this.vicini
    for (let i = 0; i < v.length; i += 3) {
      const x = v[i], z = v[i+1], r = v[i+2], t = Math.min(metri, x*s + z*c)
      if (t > 0 && (x-s*t)**2 + (z-c*t)**2 < r*r) return true
    }
    if (M.barriere?.tocca(b.x, b.z, b.x + s*metri, b.z + c*metri)) return true
    const n = Math.ceil(metri / passo)
    for (let i = 1; i <= n; i++) {
      const d = metri * i / n
      if (solido(M, b.x + d*s, b.z + d*c)) return true
    }
    return false
  }

  direzione() {
    const b = this.b, a = b.verso
    // Ricalcola dopo mezzo metro, una nuova meta o un arresto imprevisto.
    // Il tratto davvero percorso si controlla comunque ad ogni fotogramma.
    if (b.liberoPer > 0 && Math.abs(a - b.metaFuga) < .15) return a + b.scartoFuga
    b.metaFuga = a
    b.liberoPer = .5
    const avanti = Math.min(7, 1.5 + .52 * b.v)
    b.scartoFuga = 0
    if (!this.chiuso(a, avanti)) return a
    const lato = b.latoFuga ?? (Math.sin(b.base) > 0 ? 1 : -1)
    for (const angolo of [.55, 1.05, 1.6, 2.2, 2.85]) {
      for (const k of [lato, -lato]) {
        if (!this.chiuso(a + angolo*k, Math.min(avanti, 4))) {
          b.latoFuga = k
          b.scartoFuga = angolo*k
          return a + b.scartoFuga
        }
      }
    }
    return a
  }
}
