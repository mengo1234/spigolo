// Il bordo di luce della luna alle spalle: pelo che si accende sulle punte, giacca e casco staccati dal buio. Non tocca i materiali degli
// altri: si aggancia dopo di loro, vale zero di giorno e si prepara quando il fiato è corto, prima che faccia notte.

export const ORLA = { uOrla: { value: 0 } } // 0–1
const BLU = 'vec3(.62,.78,1.)', fatti = new WeakSet()

function aggancia(m, pelo) {
  if (fatti.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return; fatti.add(m)
  const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey
  m.onBeforeCompile = function (s, r) {
    prima?.call(this, s, r); if (!s.fragmentShader.includes('#include <opaque_fragment>')) return
    s.uniforms.uOrla = ORLA.uOrla; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uOrla;').replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
      if(uOrla>.001){ vec3 vO=normalize(vViewPosition), lO=directionalLights[0].direction; float taglio=1.-clamp(dot(normal,vO),0.,1.), dietro=smoothstep(-.35,.75,-dot(lO,vO)), verso=smoothstep(-.35,.45,dot(normal,lO));
        outgoingLight+=uOrla*dietro*verso*${BLU}*(pow(taglio,${pelo ? '2.2' : '3.2'})*${pelo ? '1.35*(.25+.75*smoothstep(.1,.8,vChi.y))' : '1.0'}+pow(taglio,9.)*${pelo ? '1.4' : '.5'}); }
      #endif
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = function () { return `${chiave.call(this)}|orla${pelo ? 'P' : ''}` }; m.needsUpdate = true
}
/** Lo sciatore e tutto quello che porta addosso. */
export function orlaCorpo(gruppo) { gruppo?.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m && !m.transparent) aggancia(m, false) }) }
/** Il pelo di una specie già scesa dalla rete. */
export function orlaPelo(X) { if (X) for (const L of [...X.livelli, ...X.gusci]) aggancia(L.o.material, true) }
