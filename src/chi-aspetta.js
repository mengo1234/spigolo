// Chi è fermo alle stazioni: l'elenco che le stazioni riempiono e gente-scena.js veste. Sta da solo, senza importare nulla, perché stazioni.js si carica prima della gente.
export const LISTA = []
export const aspetta = (q) => { LISTA.push(q); return q }
