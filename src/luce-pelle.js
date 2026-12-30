// La luce della gente è quella della scena, e basta. Nel mondo aperto src/luce.js dà già a ogni materiale il cielo, la neve al sole che
// rimbalza dal basso (uRimbalzo, con le ombre di monti e nuvole) e le lampade vere (uLumi, uCase): qui non si aggiunge altra luce.
// Pelle, occhi, denti, capelli e barbe possono solo decidere come rispondono a quella che arriva. A luci spente devono essere neri (prove/luci-visi.mjs).
import * as THREE from 'three'

/** Dà allo shader `gSole`: il sole che arriva davvero in quel punto, con le ombre. Chi vuole un effetto legato al sole usa questo, mai directionalLights[0].color, che ignora l'ombra. */
export function conSole(testo) {
  const c = THREE.ShaderChunk.lights_fragment_begin, i = c.indexOf('getDirectionalLightInfo'), k = c.indexOf('RE_Direct(', i); if (i < 0 || k < 0) throw new Error('luce-pelle: non trovo il ciclo dei soli')
  const riga = c.lastIndexOf('\n', k) + 1
  return testo.replace('#include <common>', '#include <common>\nvec3 gSole = vec3(0.);').replace('#include <lights_fragment_begin>', c.slice(0, riga) + '#if UNROLLED_LOOP_INDEX == 0\ngSole = directLight.color;\n#endif\n' + c.slice(riga))
}
