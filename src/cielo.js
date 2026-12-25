// Il cielo di Racines aperta: azzurro profondo, cumuli col bordo acceso, veli d'alta quota, il sole con il suo alone;
// e l'aria fra te e le montagne. Le nuvole stanno in un'immagine di rumore fatta all'avvio: costa meno che ricalcolarle
// a ogni punto, e il cielo si disegna per ultimo, solo dove si vede davvero.
import * as THREE from 'three'

// ───── La foschia: più calda e chiara verso il sole, e un filo di latte nel fondovalle. Vale solo per il mondo aperto
// (le piste del gioco hanno la nebbia molto più fitta e restano com'erano). È l'aria limpida d'alta quota: l'azzurro si perde prima del rosso,
// così le catene si schiariscono e si fanno blu una dietro l'altra, ma si vedono fino a 60 km. La densità della scena (il brutto tempo) la infittisce.
const C = THREE.ShaderChunk
C.fog_pars_vertex = C.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFoschiaDir;')
C.fog_vertex = C.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z; vFoschiaDir = mvPosition.xyz * mat3( viewMatrix );')
C.fog_pars_fragment = C.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec3 vFoschiaDir;')
C.fog_fragment = C.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', /* glsl */`vec3 aria = fogColor, velo = vec3( fogFactor );
	#ifdef FOG_EXP2
	if ( fogDensity < 0.0005 ) {
		vec3 verso = normalize( vFoschiaDir );
		float alSole = max( dot( verso, vec3( -0.5601, 0.4701, 0.6802 ) ), 0.0 ), lontano = smoothstep( 60.0, 2600.0, vFogDepth );
		aria = mix( fogColor, vec3( 0.86, 0.82, 0.80 ), ( pow( alSole, 4.0 ) * 0.75 + pow( alSole, 24.0 ) * 0.25 ) * lontano );
		float denso = fogDensity / 0.000085, km = vFogDepth * 0.001 * denso * denso;
		velo = 1.0 - exp( - vec3( 0.0085, 0.0155, 0.0280 ) * km - smoothstep( 250.0, 2800.0, vFogDepth ) * smoothstep( 0.04, -0.22, verso.y ) * 0.08 );
	}
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, aria, velo );`)

/** Rumore che si ripete senza cuciture: R nuvole, G grana, B veli stirati. */
function rumori(L = 256) {
  const caso = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
  const giro = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), I = (i + 1) % px, J = (j + 1) % py, p = i % px, q = j % py
    return (caso(p, q, s) * (1 - a) + caso(I, q, s) * a) * (1 - b) + (caso(p, J, s) * (1 - a) + caso(I, J, s) * a) * b }
  const fbm = (u, v, px, py, ottave, s) => { let q = 0, a = 0.5, tot = 0; for (let o = 0; o < ottave; o++) { const k = 1 << o; q += a * giro(u * px * k, v * py * k, px * k, py * k, s + o); tot += a; a *= 0.55 } return q / tot }
  const d = new Uint8Array(L * L * 4)
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const u = i / L, v = j / L, k = (j * L + i) * 4, piega = (fbm(u, v, 3, 3, 3, 40) - 0.5) * 0.35
    d[k] = 255 * fbm(u, v, 5, 5, 5, 1); d[k + 1] = 255 * fbm(u, v, 16, 16, 3, 9); d[k + 2] = 255 * fbm((u + piega * 0.3) % 1 + 1, (v + piega) % 1 + 1, 2, 22, 4, 23); d[k + 3] = 255
  }
  const t = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true
  return t
}

let nuvole = null
/** Cambia il materiale della volta del mondo aperto (l'illuminazione, già calcolata, resta quella). */
export function vestiCielo(mondo, sole) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSole: { value: sole }, uTempo: { value: 0 }, mappa: { value: (nuvole ??= rumori()) } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww; }', // in fondo a tutto
    fragmentShader: /* glsl */`
    varying vec3 d; uniform vec3 uSole; uniform float uTempo; uniform sampler2D mappa;
    void main(){
      vec3 r=normalize(d); float y=max(r.y,0.), s=max(dot(r,uSole),0.);
      vec3 c=mix(vec3(.47,.66,.91),vec3(.13,.31,.66),smoothstep(0.,.3,y)); c=mix(c,vec3(.022,.105,.40),smoothstep(.22,.95,y));
      float verso=max(0.,dot(normalize(r.xz+1e-4),normalize(uSole.xz)));
      c=mix(c,vec3(.82,.80,.80),pow(1.-y,7.)*(.25+.5*verso*verso));                       // l'orizzonte lattiginoso, di più sotto il sole
      c+=vec3(1.,.70,.40)*(pow(s,6.)*.14+pow(s,48.)*.34)+vec3(1.,.86,.62)*pow(s,420.)*1.1;   // l'alone
      vec2 p=r.xz/(y+.16), vento=vec2(uTempo*.0007,uTempo*.00025);
      float velo=texture2D(mappa,p*.085+vento*.6+.31).b;
      c=mix(c,vec3(.78,.86,1.)+vec3(.25,.1,0.)*pow(s,5.),smoothstep(.5,.78,velo)*.5*smoothstep(.04,.28,y)*(1.-smoothstep(.55,.95,y)*.6));
      if(r.y>0.){
        vec2 q=p*.17+vento;
        float grana=texture2D(mappa,q*3.1).g, n=texture2D(mappa,q).r+(grana-.5)*.2;
        float nube=smoothstep(.548,.71,n)*smoothstep(.02,.13,y);
        if(nube>.002){
          float verso_sole=texture2D(mappa,q+normalize(uSole.xz)*.022).r+(grana-.5)*.2;     // più neve d'aria verso il sole = più in ombra
          float ombra=clamp((verso_sole-.53)*5.5,0.,1.)*.75+clamp((n-.64)*3.,0.,1.)*.25;
          vec3 bianco=vec3(1.05,1.01,.97)+vec3(.3,.18,.06)*pow(s,7.), grigio=vec3(.47,.57,.76);
          vec3 k=mix(bianco,grigio,ombra)+vec3(1.,.9,.7)*pow(s,9.)*(1.-smoothstep(.55,.8,n))*.55; // contro il sole i bordi si accendono
          c=mix(c,mix(vec3(.62,.72,.90),k,smoothstep(.01,.2,y)),nube*.9);
        }
      }
      c+=vec3(1.,.93,.80)*smoothstep(.99928,.99968,s)*11.;                                  // il disco
      c=mix(vec3(.40,.56,.84),c,smoothstep(-.03,.05,r.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const v = mondo.volta; v.material.dispose(); v.material = m; v.renderOrder = 1000
}
