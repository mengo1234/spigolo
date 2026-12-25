import * as THREE from 'three'
// Quanto paesaggio lontano si disegna: un numero per cosa, per i livelli di qualità.
// Si cambiano con regolaPaesaggio(mondo, { boscoLontano: 2600, ... }); le trame (tramaRoccia, tramaBosco) valgono solo se cambiate prima di costruire il mondo.
export const PAESAGGIO = {
  boscoLontano: 3800, // metri: fin dove il bosco è fatto di file di abeti; oltre è colore sulle montagne (0 = solo colore)
  neveSulBosco: 0.2,  // 0–1: quanta neve resta sulle chiome lontane
  nervature: 1,       // 0–1: costole e canalini sui versanti lontani (0 = pendii lisci, un paio di letture di trama in meno)
  tramaRoccia: 512,   // lato in punti della trama della pietra (256 sui telefoni deboli)
  tramaBosco: 512,    // larghezza in punti della trama delle file di abeti (256 sui telefoni deboli)
}
export function regolaPaesaggio(mondo, valori = {}) { Object.assign(PAESAGGIO, valori); mondo?.paesaggio?.regola() }
// Bordi morbidi delle chiome (alphaToCoverage) senza bucare la tela: l'opacità scritta resta 1. Senza, dai bordi traspare lo sfondo chiaro della pagina
// e ogni punta di ramo diventa un puntino bianco-azzurro.
export const BORDI = { alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }
