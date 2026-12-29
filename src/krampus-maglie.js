// Il villaggio costa quello che si vede. Ogni maglia arriva dal lavoratore già divisa in riquadri, con in coda al suo indice le copie leggere (krampus-snelle.js): qui si sceglie quale disegnare.
// Le copie leggere le usano l'ombra e chi guarda da dove l'errore è grande come un punto dello schermo; da vicino si disegna tutto, com'è. Niente punti nuovi: cambiano solo gli elenchi di triangoli.
import * as THREE from 'three'
import { POSTI } from './krampus-posti.js'
/** Da quanti metri vale ogni copia leggera; da INTERA in su un pezzo diviso a riquadri si disegna in un colpo solo. */
export const DA = [3.5, 8, 19, 42, 95], INTERA = 3, STANZE = [...POSTI.capanne, ...POSTI.altre.filter((c) => c.dentro)]
/** Oltre questa distanza paglia, pelo e chiodi (sotto i 2 cm) sono meno di un punto. */
export const MINUZIE = 17
/** Quello che sta sotto un tetto: da fuori si vede solo dalla porta e dalle finestre, quindi le copie leggere arrivano prima, e oltre l'ultima misura non si disegna. */
const DENTRO = [2, 3.5, 7, 13, 1e9], BUIO = 24
/** Quale copia fa l'ombra: quella che sbaglia di un centimetro, che sotto il sole basso non si distingue. */
const OMBRA = 3

/** Monta le parti di un pezzo e torna { passo(a, b, chiuso) }: la chiama il villaggio con dove si è, nelle coordinate del pezzo. */
export function* snellisci(R) {
  const L = [], gruppi = []
  const geo = (g, { T, V, box: b }) => { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(T, 1)); h.setDrawRange(...V[0]); h.boundingBox = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])); h.boundingSphere = h.boundingBox.getBoundingSphere(new THREE.Sphere()); return h }
  const ombra = (m, h, V, i) => { m.onBeforeShadow = () => h.setDrawRange(...V[i(true)]); m.onAfterShadow = () => h.setDrawRange(...V[i(false)]) }
  for (const o of [...R.children]) {
    const { parti, lontana } = o.userData; if (!parti) continue; delete o.userData.parti; delete o.userData.lontana; const g = o.geometry, minuzia = o.userData.gruppo === 1, G = { L: [], m: null }
    for (const [n, q] of parti.entries()) {
      const m = n ? o.clone() : o, h = geo(g, q), V = q.V; m.geometry = h; h.userData = { ...g.userData, vero: V[0][1] } /* chi cammina o sfonda sente solo la forma vera */; if (n) { m.userData = o.userData; R.add(m) }
      const s = { m, h, V, i: 0, minuzia, dentro: q.dentro, B: [q.box[0], q.box[2], q.box[3], q.box[5]] }; if (q.dentro) m.castShadow = false; if (m.castShadow) ombra(m, h, V, (o) => (!o ? s.i : m.children.length ? 0 : Math.min(V.length - 1, Math.max(OMBRA, s.i + 1)))); L.push(s); if (!q.dentro) G.L.push(s)
    }
    if (lontana) { const m = o.clone(), h = geo(g, lontana), V = lontana.V; m.geometry = h; m.userData = { breccia: true, senzaUrto: true }; m.visible = false; G.m = m; G.V = V; G.h = h; G.i = 0; if (m.castShadow) ombra(m, h, V, (o) => (o ? Math.min(V.length - 1, G.i + 1) : G.i)); R.add(m); gruppi.push(G) } yield
  }
  return {
    /** Quanto dista (a, b), nelle coordinate del pezzo, dal riquadro. */
    lontano: (s, a, b) => Math.hypot(Math.max(s.B[0] - a, 0, a - s.B[2]), Math.max(s.B[1] - b, 0, b - s.B[3])),
    /** `chiuso`: chi guarda sta dentro un'altra casa e di qui vede solo quello che passa dalla porta. */
    passo(a, b, chiuso = false) {
      for (const s of L) {
        const d = this.lontano(s, a, b), D = s.dentro ? DENTRO : DA; if (s.minuzia) s.m.visible = !chiuso && d < (s.dentro ? 6 : MINUZIE) + (s.m.visible ? 1 : 0); else s.m.visible = !s.dentro || (!chiuso && d < BUIO + (s.m.visible ? 2 : 0)); if (!s.m.visible) continue
        let i = 0; for (let j = 0; j < D.length; j++) if (d > D[j] - (s.i > j ? 1 + j : 0)) i = j + 1; if (chiuso) i = Math.max(i, d > 11 ? 4 : 3); i = s.m.children.length ? 0 /* aperta da un botto (breccia.js attacca qui i bordi del buco): le copie leggere il buco non ce l'hanno */ : Math.min(i, s.V.length - 1); if (i !== s.i) { s.i = i; s.h.setDrawRange(...s.V[i]) }
      }
      for (const G of gruppi) { let i = 9; for (const s of G.L) if (s.i < i) i = s.i; const insieme = i >= INTERA; if (insieme && i - INTERA !== G.i) { G.i = i - INTERA; G.h.setDrawRange(...G.V[G.i]) } G.m.visible = insieme; if (insieme) for (const s of G.L) s.m.visible = false }
    },
    conto: () => L.filter((s) => !s.minuzia).map((s) => s.V.map((v) => v[1] / 3)), pezzi: L, gruppi,
  }
}
