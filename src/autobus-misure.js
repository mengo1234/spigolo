// Le misure dell'autobus della valle, le stesse del modello di strumenti/autobus.py: chi ci sale, chi ci cammina e chi lo disegna leggono da qui.
// Coordinate a bordo: x verso la sinistra di chi guida, z verso il muso, y dalla strada.
export const PIANO = 0.65, GRADINO = 0.36, PORTE = [{ z: 3.45, l: 0.5 }, { z: 0.35, l: 0.62 }] // l: metà del vano
export const POSTI = [[0.8, 1.07, 2.0], [0.8, 1.07, 1.15], [0.8, 1.07, 0.3], [0.8, 1.07, -0.55], [0.8, 1.07, -1.4], [0.8, 1.07, -3.1], [0.8, 1.07, -3.75], [0.38, 1.07, 2.0], [0.38, 1.07, 1.15], [0.38, 1.07, 0.3], [0.38, 1.07, -0.55], [0.38, 1.07, -1.4], [0.38, 1.07, -3.1], [0.38, 1.07, -3.75], [-0.8, 1.07, -0.75], [-0.8, 1.07, -1.6], [-0.8, 1.07, -3.1], [-0.8, 1.07, -3.75], [-0.38, 1.07, -1.6], [-0.38, 1.07, -3.1], [-0.38, 1.07, -3.75]].map(([x, y, z]) => ({ x, y, z, corridoio: Math.abs(x) < 0.6 }))
/** Chi guida: i piedi, il sedile e il centro del volante. */
export const GUIDA = { x: 0.62, y: 0.685, z: 3.02, volante: [0.62, 1.32, 3.56] }
/** I pali e le maniglie che pendono: lì si tiene la mano. */
export const PALI = [[-0.55, 1.02], [-0.55, -0.31], [0.12, 1.5], [0.12, -1.0], [-0.5, 2.88], [0.12, -2.72], [0.14, 2.58]], MANIGLIE = [2.2, 1.75, 0.72, 0.15, -0.2, -1.15, -1.9, -2.7, -3.4].flatMap((z) => [[0.34, z], [-0.34, z]])
/** Il pavimento in (x, z): il pianale, il gradino nei vani delle porte; null = fuori, sulla strada. */
export const pavimento = (x, z) => (Math.abs(x) > 1.17 || Math.abs(z) > 4.25 ? null : x > -0.925 ? PIANO : PORTE.some((p) => Math.abs(z - p.z) < p.l) ? GRADINO : PIANO)
