// Le ombre del sole. Vicino: la mappa di sempre, nitida, che segue lo sciatore. Lontano, ai livelli alti: una seconda
// mappa larga con i boschi e le case, rifatta solo ogni tanto mentre ti sposti; costa poco perché quasi sempre è ferma.
import * as THREE from 'three'

// La seconda luce non illumina: serve solo a portare la sua mappa. Dove finisce la prima si passa all'altra, sfumando.
const C = THREE.ShaderChunk, INIZIO = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'
C.lights_fragment_begin = C.lights_fragment_begin.replace(INIZIO, /* glsl */`
#if NUM_DIR_LIGHTS == 2 && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && defined( RE_Direct )
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	if ( receiveShadow ) {
		vec2 daMezzo = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ) * 2.;
		float bordo = max( daMezzo.x, daMezzo.y ), c = directionalLightShadows[ 1 ].shadowIntensity;
		float oltre = c > 0. ? smoothstep( .60, .80, bordo ) : smoothstep( .86, .99, bordo ), ombra = 1.;
		if ( oltre < 1. ) ombra = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, 1., directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
		if ( oltre > 0. ) {
			float l = 1.;
			if ( c > 0. ) {
				vec2 q = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ) * 2.;
				l = mix( getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, c, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), 1., smoothstep( .85, 1., max( q.x, q.y ) ) );
			}
			ombra = mix( ombra, l, oltre );
		}
		directLight.color *= ombra;
	}
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`)

/** La mappa vicina segue (x, y, z) a passi interi dei suoi punti: i bordi delle ombre non tremano. */
export function stendi(sole, verso, lontano, x, y, z) {
  const s = sole.shadow, k = 2 * s.camera.right / s.mapSize.x * 4, t = sole.target.position
  t.set(Math.round(x / k) * k, Math.round(y / k) * k, Math.round(z / k) * k); sole.position.copy(t).addScaledVector(verso, lontano)
}
/** Quanto prende e quanto è fitta la mappa vicina. Il raggio cambia gratis; il lato rifà la mappa, quindi solo quando si può. */
export function ritaglia(sole, Q, tranquillo) {
  const s = sole.shadow, c = s.camera, R = Q.raggio
  if (tranquillo || Q.ombra < s.mapSize.x) s.mapSize.set(Q.ombra, Q.ombra)
  if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix() }
  s.radius = Q.morbida; s.normalBias = 0.02 * (R / Q.ombra) / (48 / 2048)
}

const PASSO = 30 // ogni quanti metri si rifà la mappa lontana

export class OmbreLontane {
  /** sole: la luce vera; verso: da dove viene; boschi: funzione che dà i cartelli degli alberi (fanno ombra solo qui). */
  constructor(scena, sole, verso, { raggio = 270, boschi = () => [] } = {}) {
    Object.assign(this, { scena, sole, verso, raggio, boschi }); this.lato = 0; this.spente = []; this.accese = []
    const l = this.luce = new THREE.DirectionalLight(0x000000, 0); l.castShadow = true
    Object.assign(l.shadow.camera, { left: -raggio, right: raggio, top: raggio, bottom: -raggio, near: 10, far: 1500 })
    l.shadow.autoUpdate = false; l.shadow.needsUpdate = false; l.shadow.intensity = 0; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.5; l.shadow.radius = 1.3
    this.centro = new THREE.Vector3(1e9, 0, 0); scena.add(l, l.target)
    // questa mappa viene dopo quella vicina: appena prima di farla si nasconde chi si muove (la sua ombra resterebbe lì) e si aggiungono gli alberi
    const fai = l.shadow.updateMatrices.bind(l.shadow)
    l.shadow.updateMatrices = (...a) => { fai(...a); this.prepara() }
  }

  /** lato 0 = spente (nessun programma da rifare: lo dice un numero allo shader). La mappa si alloca solo a gioco fermo o la prima volta. */
  regola(lato, tranquillo = true) {
    const s = this.luce.shadow
    if (lato && (tranquillo || !this.lato) && this.lato !== lato) { s.mapSize.set(lato, lato); this.lato = lato; this.centro.x = 1e9 }
    if (!lato && tranquillo && s.map) { s.map.depthTexture?.dispose(); s.map.depthTexture = null; s.map.dispose(); s.map = null; this.lato = 0 }
    this.voluta = lato ? 1 : 0; if (!lato) { s.intensity = 0; this.centro.x = 1e9 }
  }

  prepara() {
    const visita = (o) => {
      if (!o.visible) return
      if (o.isMesh && o.castShadow && (o.isSkinnedMesh || o.morphTargetInfluences || !o.frustumCulled || o.userData.mobile)) { o.castShadow = false; this.spente.push(o) }
      for (const f of o.children) visita(f)
    }
    visita(this.scena)
    for (const o of this.boschi()) if (o?.visible) { o.castShadow = true; this.accese.push(o) }
  }

  /** Prima del disegno: serve una mappa nuova? */
  passo(x, y, z, camera) {
    const s = this.luce.shadow; if (!this.voluta) return
    s.intensity = 1
    if (Math.hypot(x - this.centro.x, z - this.centro.z) < PASSO) return
    // un po' davanti a dove si guarda, a passi di un punto della mappa
    const e = camera.matrixWorld.elements, L = Math.hypot(e[8], e[10]) || 1, k = this.raggio * 2 / this.lato * 4, t = this.luce.target.position
    this.centro.set(x, y, z)
    t.set(x - e[8] / L * this.raggio * 0.5, y, z - e[10] / L * this.raggio * 0.5); for (const q of ['x', 'y', 'z']) t[q] = Math.round(t[q] / k) * k
    this.luce.position.copy(t).addScaledVector(this.verso, 800); s.needsUpdate = true
  }
  /** Dopo il disegno: tutto torna com'era. */
  dopo() {
    for (const o of this.spente) o.castShadow = true
    for (const o of this.accese) o.castShadow = false
    this.spente.length = this.accese.length = 0
  }
}

/** Il cartello di un albero visto dal sole: stessa sagoma, girata verso la luce. */
export function ombraCartelli(colori, tipi, verso) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), h = Math.hypot(verso.x, verso.z)
  m.onBeforeCompile = (s) => {
    s.uniforms.uAlberi = { value: colori }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 albero; attribute vec2 specie; varying vec2 vAl;')
      .replace('#include <begin_vertex>', `vAl=vec2((specie.x+position.x+.5)/${tipi}.,position.y);
        float lg=specie.x<2.5?.65:.72; vec3 transformed=albero.xyz+vec3(${(verso.z / h).toFixed(4)}*position.x*lg,position.y*1.1-.06,${(-verso.x / h).toFixed(4)}*position.x*lg)*albero.w;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAlberi; varying vec2 vAl;')
      .replace('#include <alphatest_fragment>', 'if(texture2D(uAlberi,vAl).a<.4) discard;')
  }
  m.customProgramCacheKey = () => 'ombraCartelli'
  return m
}
