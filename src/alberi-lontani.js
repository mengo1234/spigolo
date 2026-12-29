// Gli alberi da lontano: un cartello per albero (due triangoli) con sopra l'albero vero, fotografato da dodici lati all'avvio con il suo stesso materiale, neve compresa.
// Così chi si avvicina ritrova lo stesso albero: stessi rami, stessa neve, stessa sagoma. Una carta per i colori e una per le normali: colonne = specie, righe = lati.
import { PROFILO } from './bosco-specie.js'
import * as THREE from 'three'
import { BORDI } from './paesaggio-misure.js'
import { LUCE as ARIA } from './luce.js'

export const LATI = 12, CHI = { largo: 0.84, alto: 1.12, giu: 0.07 } // il riquadro di una foto, in altezze d'albero
const ALTO = 14 // metri: la grandezza a cui si fotografa, conta per la grana della neve

/** forme: le geometrie vere, una per specie; materiale: quello di alberi.js, pronto per la fotografia. H: punti in altezza di una foto. */
export function fotografa(r, forme, materiale, rumore, H = 288) {
  const L = Math.round(H * CHI.largo / CHI.alto), n = forme.length, carta = (srgb) => { const t = new THREE.WebGLRenderTarget(L * n, H * LATI, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); if (srgb) t.texture.colorSpace = THREE.SRGBColorSpace; return t }
  const colori = carta(true), normali = carta(false)
  const scatta = () => {
    const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-CHI.largo / 2 * ALTO, CHI.largo / 2 * ALTO, (CHI.alto - CHI.giu) * ALTO, -CHI.giu * ALTO, 1, 90), luce = new THREE.DirectionalLight(0xffffff, 1); s.add(luce, luce.target); s.fog = new THREE.FogExp2(0x88aadd, 1e-5)
    const pezzi = forme.map((g) => { // attributi suoi, per non toccare quelli degli stampi del bosco
      const q = new THREE.BufferGeometry(); for (const k of ['position', 'uv', 'normal', 'color', 'fronda']) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index)
      for (const [k, m] of [['pendio', 2], ['spoglio', 3], ['moto', 3]]) q.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(m), m))
      const o = new THREE.InstancedMesh(q, materiale, 1); o.setMatrixAt(0, new THREE.Matrix4().makeScale(ALTO * 0.98, ALTO, ALTO * 0.98).setPosition(0, 0, 0)); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3); o.frustumCulled = false; o.visible = false; s.add(o); return o })
    const alfa = r.getClearAlpha(), fondo = r.getClearColor(new THREE.Color()), auto = r.autoClear, ombre = r.shadowMap.autoUpdate, prima = [ARIA.uInsieme.value, ARIA.uPolvere.value], tono = r.toneMapping
    r.autoClear = false; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; ARIA.uInsieme.value = 1; if (rumore) ARIA.uPolvere.value = rumore
    for (const [rt, cosa] of [[colori, 0], [normali, 1]]) {
      materiale.userData.u.uCosa.value = cosa; r.setClearColor(0x000000, 0); rt.viewport.set(0, 0, L * n, H * LATI); rt.scissorTest = false; r.setRenderTarget(rt); r.clear()
      pezzi.forEach((o, i) => { o.visible = true
        for (let k = 0; k < LATI; k++) { const a = k / LATI * Math.PI * 2; c.position.set(Math.sin(a) * 45, 0, Math.cos(a) * 45); c.lookAt(0, 0, 0); c.updateMatrixWorld(); rt.viewport.set(i * L, k * H, L, H); r.setRenderTarget(rt); r.render(s, c) }
        o.visible = false })
    }
    r.setRenderTarget(null); r.autoClear = auto; r.shadowMap.autoUpdate = ombre; r.setClearColor(fondo, alfa); r.toneMapping = tono; ARIA.uInsieme.value = prima[0]; ARIA.uPolvere.value = prima[1]; for (const o of pezzi) { o.geometry.dispose(); o.dispose() } luce.dispose()
  }
  // il cartello di ogni specie è un trapezio stretto attorno alla chioma, largo in basso e in cima quanto serve: meno vuoto da scartare. Il margine è per le sagome più ampie
  const larghi = forme.map((g) => {
    const p = g.attributes.position, fasce = new Float32Array(40); for (let i = 0; i < p.count; i++) { const t = Math.min(39, Math.max(0, Math.floor((p.getY(i) + CHI.giu) / CHI.alto * 40))); fasce[t] = Math.max(fasce[t], Math.hypot(p.getX(i), p.getZ(i)) * 1.14 + 0.006) }
    const m = Math.max(...fasce); let best = null
    for (let k = 1; k < 1.9; k += 0.05) { const giu = m * k; let su = 0; fasce.forEach((f, i) => { for (const t of [i / 40, (i + 1) / 40]) if (t > 0.02) su = Math.max(su, (f - giu * (1 - t)) / t) }); if (!best || giu + su < best.x + best.y) best = new THREE.Vector2(giu, su) }
    return best.multiplyScalar(2) })
  return { colori, normali, scatta, larghi, L, H }
}

/** pezzi: le parti di shader condivise con alberi.js (SOGLIE, ARIA, LUCE, PUNTINI, VELATO) e quante specie ci sono. */
export function materialeLontano(foto, u, { SOGLIE, ARIA: VELO, LUCE, PUNTINI, VELATO, TIPI, uSole }) {
  const m = new THREE.MeshLambertMaterial({ map: foto.colori.texture, alphaTest: 0.42, ...BORDI, side: THREE.DoubleSide }), f = (x) => x.toFixed(4)
  u.uNorm = { value: foto.normali.texture }; m.userData.u = u; m.userData.insieme = [0, 0]
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uSole })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 albero, specie; varying float vNudo; varying vec3 vDestra,vVerso; varying vec2 vSoglie, vDove; varying vec4 vLato; varying vec3 vCaso; varying float vTinta,vVelo,vLungi; uniform vec2 uEntra,uEsce; uniform vec2 uLarghi[${TIPI}];`)
      // il cartello gira verso chi guarda e, visto dall'alto, si china un poco per non diventare una riga
      .replace('#include <begin_vertex>', `
        vec3 occhio=cameraPosition-(albero.xyz+vec3(0.,albero.w*.45,0.)), pie=albero.xyz;
        float lontananza=distance(albero.xz,cameraPosition.xz), piano=max(length(occhio.xz),.001);
        float giro_=mod(specie.w,8.); vNudo=floor(specie.w*.125)*.25/albero.w; vec2 verso=occhio.xz/piano; float china=clamp(atan(occhio.y,piano)*.6,-.25,.65);
        vDestra=vec3(verso.y,0.,-verso.x); vVerso=vec3(verso.x,0.,verso.y);
        vec3 su=vec3(-verso.x*sin(china),cos(china),-verso.y*sin(china));
        vec2 largo_=uLarghi[int(specie.x+.5)]; vDove=vec2(position.x*mix(largo_.x,largo_.y,position.y), position.y*${f(CHI.alto)}-${f(CHI.giu)}); // in altezze d'albero
        vec3 transformed=albero.xyz+(vDestra*vDove.x*specie.z+su*vDove.y)*albero.w;
        { float da=atan(verso.x,verso.y)-giro_, q=fract(da/6.2831853+1.)*${LATI}.; vLato=vec4(floor(q),mod(floor(q)+1.,${LATI}.),fract(q),-da); }
        vCaso=albero.w>5. ? fract(sin(vec3(dot(pie.xz,vec2(.129898,.78233)),dot(pie.xz,vec2(.39346,.11135)),dot(pie.xz,vec2(.73156,.52235))))*437.585)*6.2831853 : vec3(-1.);
        // Il fusto ha la stessa inclinazione su tutto il cartello.
        vLungi=clamp((lontananza-40.)/360.,0.,1.);
        if(vLungi<.2 && albero.w>5.) vLato.w=cos(vLato.w-vCaso.y);
        if(specie.y<0.) vCaso.x=-.46-.013*vCaso.x;
        vTinta=abs(specie.y); vVelo=0.; vMapUv=vec2(specie.x,0.);
        ${SOGLIE} ${VELO}
        if(vSoglie.x<=0. || vSoglie.y>=1.) transformed=vec3(0.,-9999.,0.);`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        ${PROFILO}
        varying float vNudo; varying vec3 vDestra,vVerso; varying vec2 vSoglie, vDove; varying vec4 vLato; varying vec3 vCaso; varying float vTinta,vVelo,vLungi; uniform sampler2D uNorm; uniform vec3 uSole; vec2 doveA_, doveB_, dx_, dy_; float lato_; bool fusto_=false;`)
      .replace('#include <opaque_fragment>', LUCE)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PUNTINI)
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>' + VELATO)
      .replace('#include <map_fragment>', `
        { vec2 p=vDove; if(p.y<vNudo*(.95+.05*sin(p.x*87.+vCaso.x*9.)+.04*sin(p.x*213.+vCaso.y*7.))-abs(p.x)*.10){ if(abs(p.x)>.0125) discard; fusto_=true; } /* nel fitto, sotto la chioma si vede solo il fusto: src/boschetto.js */ bool fine_=vLungi<.2; float cala_=1.-vLungi*5.; /* oltre cento metri niente conti fini: ci si arriva a zero piano */ if(vCaso.z>=0. && fine_){ // la sagoma di quest'albero: gli stessi conti dei rami vicini, letti all'indietro
            float y_=p.y; for(int k=0;k<3;k++) y_=p.y-cala_*max(y_,0.)*.055*sin(y_*6.+vCaso.z);
            p=vec2((p.x-cala_*.045*y_*y_*vLato.w)/(1.+cala_*(profiloBosco(y_,vCaso.x)+.07*sin(y_*13.+vCaso.y))),y_); }
          lato_=smoothstep(.5-.3*max(cala_,.02),.5+.3*max(cala_,.02),vLato.z); vec2 q=vec2(p.x/${f(CHI.largo)}+.5,(p.y+${f(CHI.giu)})/${f(CHI.alto)}); if(q.x<.01 || q.x>.99 || q.y<.004 || q.y>.996) discard;
          vec2 g=vec2(vDove.x/${f(CHI.largo)},vDove.y/${f(CHI.alto)})/vec2(${TIPI}.,${LATI}.); dx_=dFdx(g); dy_=dFdy(g); // le pendenze lisce: ai bordi delle foto niente righe
          doveA_=(vec2(vMapUv.x,vLato.x)+q)/vec2(${TIPI}.,${LATI}.); doveB_=(vec2(vMapUv.x,vLato.y)+q)/vec2(${TIPI}.,${LATI}.);
          if(lato_>.5){ vec2 c_=doveA_; doveA_=doveB_; doveB_=c_; lato_=1.-lato_; } vec4 t=texture2D(map,doveA_); if(fine_ && lato_>.02) t=mix(t,texture2D(map,doveB_),lato_); if(t.a<.12 && !fusto_) discard; diffuseColor=vec4(t.rgb/max(t.a,.02)*vTinta*mix(1.,uLungi,vLungi),t.a*(1.+.22*max(0.,log2(max(length(dx_*uCarta),length(dy_*uCarta))))));
          if(uFresca.x>.004){ vec4 g=texture2D(uPolvere,vDove*vec2(1.9,2.6)+vCaso.xy); float sopra=(texture2D(uNorm,doveA_).g/max(t.a,.02)*2.-1.)*.45+(g.r-.5)*.8+(g.b-.5)*.6; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.73,.79),smoothstep(.70,1.12,sopra+uFresca.x*.66)*.62); } if(fusto_) diffuseColor=vec4(vec3(.150,.122,.104)*vTinta*mix(1.,uLungi,vLungi)*(.85+.3*fract(sin(floor(vDove.y*90.)*12.9+vCaso.x)*43.7)),1.); }`) // dopo una nevicata
      .replace('uniform sampler2D uNorm;', 'uniform sampler2D uNorm; uniform vec2 uCarta; uniform float uLungi;')
      .replace('#include <normal_fragment_maps>', `
        { vec4 t=texture2D(uNorm,doveA_); vec3 nb=t.rgb/max(t.a,.02)*2.-1.; normal=normalize((viewMatrix*vec4(vDestra*nb.x+vec3(0.,nb.y,0.)+vVerso*nb.z,0.)).xyz); if(fusto_) normal=normalize((viewMatrix*vec4(vDestra*vDove.x*62.+vVerso*.65,0.)).xyz); }`)
  }
  u.uLarghi = { value: foto.larghi }; u.uCarta = { value: new THREE.Vector2(foto.L * TIPI, foto.H * LATI) }; u.uLungi = { value: 0.42 } // da lontano fra un ramo e l'altro si vede il buio: il bosco si scurisce piano, in centinaia di metri
 ; m.customProgramCacheKey = () => 'lontani16'
  return m
}
