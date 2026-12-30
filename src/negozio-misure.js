// Il negozio di sci sotto la Ratschingser Stub'n: dove sta e com'è grande. Solo numeri: li usano i muri (negozio-casa.js, anche fuori
// dalla pagina), la merce vera (negozio-merce.js) e chi ci fa la spesa (negozio.js).
// Il sistema è quello del negozio: origine al centro della porta sul pavimento, +z verso la strada, x a destra per chi guarda la facciata da fuori.

export const NOME_CASA = "Ratschingser Stub'n"
/** Dentro la casa (rifugi-veri.js, stubn): il centro della porta e il giro della facciata sulla strada. */
export const POSTO = { x: 2.75, y: -5.85, z: -13.75, giro: Math.PI }
/** Mezza larghezza, profondità, altezza; le tre aperture: centro, larghezza, da, a. */
export const STANZA = { W: 6.2, D: 6, H: 2.88, muro: 0.27, piano: 0.19 } // `piano`: il pavimento sta un gradino sopra la strada, o il terreno e la neve ci passerebbero attraverso
export const APERTURE = [{ x: -4.35, w: 3.1, y: 0.32, h: 1.98 }, { x: 0, w: 2.1, y: 0, h: 2.3, porta: true }, { x: 4.35, w: 3.1, y: 0.32, h: 1.98 }]
/** Chi gioca, mentre cammina nella stanza: { x, z, giro } in metri dalla porta. Serve all'ombra sotto le scarpe. */
export const DENTRO_NEGOZIO = { io: null }
