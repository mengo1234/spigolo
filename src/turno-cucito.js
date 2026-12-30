// Chi si cuce prima, fra la gente della festa e del paese (il numero più basso). Un corpo medio costa una trentina di millesimi, uno intero mezzo secondo:
// se gli interi di chi è vicino passano davanti, chi sta a quindici o venti metri resta per decine di secondi con la figura da lontano. Prima il medio a tutti, poi gli interi dal più vicino.
// Solo chi è a tu per tu, sotto i quattro metri, ha subito il suo intero.
export const TU_PER_TU = 4
export const turnoCucito = (dist, livello) => livello || dist < TU_PER_TU ? dist : 1000 + dist
