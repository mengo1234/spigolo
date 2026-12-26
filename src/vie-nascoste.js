// Tre vie nascoste all'aperto: il bosco che si accende quando passi, la pista che c'è solo con l'aurora,
// e una vecchia pista abbandonata, con lo skilift arrugginito e le porte di uno slalom di tanti anni fa.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fondi, metti, pannello, scatola, stampa, tinta, tinto, tubo, zona, VENTO } from './oggetti.js'
import { cumulo, tronco } from './percorsi-porte.js'
import { caso } from './pietra.js'
import { LUCE } from './luce.js'
import { Balena, Spiritelli, Volpe } from './creature.js'

const porta = (g, x, y, z, giro = 0) => g.applyMatrix4(new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z))
/** Scala di cinque note: comunque passi, suona bene. */
const NOTE = [392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5]

// ───────── Il bosco che si accende
export function creaLume({ V, G, altezza, polvere }) {
  const m = V.P.mezza, TINTE = ['#3df5d0', '#59b8ff', '#b58cff', '#ffd36b', '#ff8fc7'].map((c) => new THREE.Color(c)), Y = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z, p] }
  const U = { uL: { value: new Float32Array(72) }, uT: VENTO, uGiorno: LUCE.uGiorno }
  const ACCESO = 'uniform float uL[72],uT; float acceso(float g,float f){ return uL[int(g+.5)]*(.86+.14*sin(uT*2.1+f*7.)); }'
  // un fungo: gambo, cappello, lamelle accese sotto
  const cappello = new THREE.SphereGeometry(0.5, 16, 7, 0, 6.2832, 0, 1.62).scale(1, 0.72, 1).translate(0, 0.72, 0), lamelle = new THREE.CircleGeometry(0.49, 16).rotateX(Math.PI / 2).translate(0, 0.70, 0), gambo = new THREE.CylinderGeometry(0.075, 0.13, 0.8, 9, 3).translate(0, 0.34, 0)
  const pezzo = (g, k) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.setAttribute('parte', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g }
  const fungo = mergeGeometries([pezzo(gambo, 0), pezzo(lamelle, 1), pezzo(cappello, 2)])
  const L = [], gruppi = []; for (let s = 5, k = 0; s < V.lunga - 12; s += 6.8, k++) {
    const lato = Math.floor(k / 5) % 2 ? 1 : -1, l = lato * (m + 0.7 + 0.9 * caso(k, 1)), c = Math.floor((s / 62 + 0.6 * caso(k, 2)) % 5), n = 3 + Math.floor(3.5 * caso(k, 3)); gruppi.push({ s, l, c, lato, v: 0, meta: 0, detto: false })
    for (let i = 0; i < n; i++) { const a = i * 2.4 + k, r = i ? 0.7 + 0.9 * caso(k, i + 4) : 0, h = i ? 0.55 + 0.8 * caso(i, k + 2) : 1.6 + 1.3 * caso(k, 9), [x, y, z] = Y(s + Math.cos(a) * r, l + lato * Math.abs(Math.sin(a)) * r); L.push([x, y, z, h, k, c, a]) }
    for (let i = 0; i < 2; i++) { const [x, y, z] = Y(s + 1.4 * i + caso(k, 7), -lato * (m + 0.9 + 1.6 * caso(k, i + 11))); L.push([x, y, z, 0.35 + 0.45 * caso(i, k + 4), k, (c + 2) % 5, i + k]) }
  }
  const I = new THREE.InstancedMesh(fungo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: `attribute float parte; attribute vec2 dove; varying float vP,vA; varying vec3 vN,vC,vL; ${ACCESO}
      void main(){ vP=parte; vC=instanceColor; vA=acceso(dove.x,dove.y); vL=position; vec4 p=instanceMatrix*vec4(position*(1.+.10*vA*step(.5,parte)*vec3(1.,.4,1.)),1.); vN=normalize(mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*p; }`,
    fragmentShader: /* glsl */`varying float vP,vA; varying vec3 vN,vC,vL; uniform vec4 uGiorno;
      void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float giorno=mix(.62,.035,uGiorno.w), ombra=.45+.55*max(0.,n.y*.7+n.x*.35+.2); vec3 c;
        float punti=smoothstep(.55,.72,sin(vL.x*19.+vL.z*7.)*sin(vL.z*21.-vL.x*5.)), orlo=smoothstep(.70,.74,vL.y)*(1.-smoothstep(.74,.86,vL.y));
        if(vP<.5) c=vec3(.80,.76,.70)*giorno*ombra+vC*vA*(.25+1.1*smoothstep(.2,.7,vL.y));
        else if(vP<1.5){ float r=abs(sin(atan(vL.z,vL.x)*18.)); c=vec3(.75,.7,.62)*giorno*.5+vC*vA*(1.3+.7*r); }
        else c=mix(vC*.38,vec3(.95),punti*.8)*giorno*ombra+vC*vA*(.55+1.1*punti+.8*orlo);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }), L.length)
  const o = new THREE.Object3D(), dove = new Float32Array(L.length * 2); L.forEach(([x, y, z, h, s, c, a], i) => { o.position.set(x, y - 0.06, z); o.rotation.set(0.16 * Math.sin(a), a, 0.16 * Math.cos(a)); o.scale.setScalar(h); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, TINTE[c]); dove[i * 2] = s; dove[i * 2 + 1] = caso(i, 1) }); fungo.setAttribute('dove', new THREE.InstancedBufferAttribute(dove, 2)); I.computeBoundingSphere(); G.add(I)
  // la luce che fanno sulla neve
  const P = [], C = [], D = [], Q = [], ix = []; gruppi.forEach(({ s, l, c }, k) => { const n = 5, r = 4.4 + 1.2 * caso(k, 6), q = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const a = i / n * 2 - 1, b = j / n * 2 - 1, [x, y, z] = Y(s + a * r, l - Math.sign(l) * 0.7 + b * r); P.push(x, y + 0.07, z); C.push(TINTE[c].r, TINTE[c].g, TINTE[c].b); D.push(k, caso(k, 1)); Q.push(a, b) } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = q + i * (n + 1) + j; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1) } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('dove', new THREE.Float32BufferAttribute(D, 2)); g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(ix)
  const pozze = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, uniforms: U,
    vertexShader: `attribute vec3 color; attribute vec2 dove,q; varying vec3 vC; varying vec2 vQ; ${ACCESO} void main(){ vC=color*acceso(dove.x,dove.y); vQ=q; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: 'varying vec3 vC; varying vec2 vQ; void main(){ float r=length(vQ); gl_FragColor=vec4(vC*.75*pow(max(0.,1.-r),1.6),1.); }' })); pozze.renderOrder = 2; G.add(pozze)
  // le lucciole: si alzano dove passi
  const nL = 170, pl = new Float32Array(nL * 3), dl = new Float32Array(nL * 2), cl = new Float32Array(nL * 3); for (let i = 0; i < nL; i++) { const s = 4 + (V.lunga - 12) * i / nL, [x, y, z] = Y(s, (caso(i, 1) - 0.5) * 2 * (m + 3)), c = TINTE[Math.floor(caso(i, 3) * 5)]; pl.set([x, y + 0.5 + 2.6 * caso(i, 2), z], i * 3); dl.set([Math.min(gruppi.length - 1, Math.round((s - 5) / 6.8)), caso(i, 5)], i * 2); cl.set([c.r, c.g, c.b], i * 3) }
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.BufferAttribute(pl, 3)); gl.setAttribute('dove', new THREE.BufferAttribute(dl, 2)); gl.setAttribute('color', new THREE.BufferAttribute(cl, 3))
  G.add(new THREE.Points(gl, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `attribute vec3 color; attribute vec2 dove; varying vec4 vC; ${ACCESO} void main(){ float k=acceso(dove.x,dove.y), f=dove.y*6.28; vec3 p=position+vec3(sin(uT*.7+f*3.),.5*sin(uT*.9+f*5.)+.6*k,cos(uT*.6+f*2.))*.7; vC=vec4(color+.25,k*(.35+.65*pow(.5+.5*sin(uT*2.4+f*9.),3.))); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp(projectionMatrix[1][1]*92./-q.z,1.5,26.); }`,
    fragmentShader: 'varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC.rgb*vC.a*(exp(-r*r*14.)*1.6+max(0.,1.-r)*.22),1.); }' })))
  // due alberi piegati uno verso l'altro: l'ingresso
  const T = []; for (const l of [-1, 1]) { const B = [[l * (m + 1.1), -0.6], [l * (m + 0.9), 1.9], [l * (m - 0.2), 3.7], [l * (m - 2.2), 4.9], [l * 0.3, 5.3 + 0.2 * l]], F = V.posto(1), a = Math.atan2(F.tx, F.tz), y = altezza(F.x, F.z); for (let i = 0; i < 4; i++) T.push(porta(tronco([B[i][0], B[i][1], l * 0.18], [B[i + 1][0], B[i + 1][1], l * 0.18], 0.27 - 0.045 * i, l + i * 2, true, 10), F.x, y, F.z, a)); for (let k = 0; k < 7; k++) { const j = 1 + k % 3, u = caso(k, l + 3), x = B[j][0] + (B[j + 1][0] - B[j][0]) * u, h = B[j][1] + (B[j + 1][1] - B[j][1]) * u; T.push(porta(tronco([x, h, l * 0.18], [x + (caso(k, 2) - 0.3) * l * 1.3, h + 0.5 + 0.8 * caso(k, 4), l * 0.18 + (caso(k, 5) - 0.5) * 1.8], 0.045, k, true, 5), F.x, y, F.z, a)) } T.push(porta(cumulo(0.7, [l * (m + 1.1), 0, 0.2], 0.5, l + 4), F.x, y, F.z, a)) }
  G.add(fondi(T))
  for (let s = 30; s < V.lunga - 24; s += 6.2) if (Math.floor(s / 6.2) % 9 < 5) V.monete.push([s, (m - 2) * Math.sin(s / 11), 0.9])
  V.linea = (s) => 1.9 * (gruppi.find((q) => q.s > s - 1)?.lato ?? 0)
  const volpe = new Volpe(G, V, altezza, polvere); let dopo = 0; const L0 = U.uL.value
  return {
    // si accendono davvero solo se ci passi vicino, e stanno ora di qua ora di là; i prossimi respirano, così si vede dove andare
    inizio(S) { S.n = 0; volpe.inizio(); for (const q of gruppi) { q.detto = false; q.meta = 0 } },
    passo(dt, d, S, qui) { const out = []; if (!qui) return out; for (const q of gruppi) if (!q.detto && qui.s > q.s - 1.2) { q.detto = true; const vicino = !d.caduta && qui.l * q.lato > 0.7; q.meta = vicino ? 1 : 0.22; if (volpe.passo(vicino)) out.push({ tipo: 'volpe', n: volpe.prese }); if (vicino) { S.n++; out.push({ tipo: 'nota', f: NOTE[S.n % 14 < 8 ? S.n % 14 : 14 - S.n % 14] }) } } return out },
    anima(t, dt, d, S) {
      volpe.anima(t, dt, d, S); const s = S ? S.s : 0; if (S) dopo = 25; else if ((dopo -= dt) < 0) for (const q of gruppi) { q.meta = 0; q.detto = false }
      gruppi.forEach((q, i) => { const attesa = q.detto ? 0 : Math.max(0, 1 - (q.s - s) / 46) * (0.34 + 0.22 * Math.sin(t * 3 - q.s * 0.16)), v = Math.max(q.meta, attesa); q.v += (v - q.v) * Math.min(1, dt * 7); L0[i] = q.v })
    },
    gioco: (S) => [S.n, gruppi.length], scritta: (S) => `luci ${S.n ?? 0}/${gruppi.length}`,
  }
}

// ───────── La pista dell'aurora: di giorno non c'è
export function creaAurora({ V, G, altezza, polvere }) {
  const m = V.P.mezza, U = { uT: VENTO, uGiorno: LUCE.uGiorno, uS: { value: -99 }, uCar: { value: 0 } }, scia = (s) => 4.1 * Math.sin(s / 19) * Math.min(1, s / 40) + 0.9 * Math.sin(s / 7.7), RUM = 'float h1(float n){return fract(sin(n)*43758.5453);} float r1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}'
  const striscia = (nl, P, fine, s0 = -6) => { const pos = [], uv = [], ix = [], n = Math.floor((V.lunga - s0) / 3); for (let i = 0; i <= n; i++) for (let j = 0; j <= nl; j++) { const s = s0 + i * 3; pos.push(...P(s, j / nl)); uv.push(s, j / nl) } for (let i = 0; i < n; i++) for (let j = 0; j < nl; j++) { const a = i * (nl + 1) + j; ix.push(a, a + 1, a + nl + 1, a + 1, a + nl + 2, a + nl + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, uniforms: U, vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: `varying vec2 vU; varying float vD; uniform float uT,uS,uCar; uniform vec4 uGiorno; ${RUM} void main(){ float s=vU.x, capi=smoothstep(-6.,10.,s)*smoothstep(${V.lunga.toFixed(1)},${(V.lunga - 16).toFixed(1)},s)*smoothstep(.35,.7,uGiorno.w); ${fine} }` })); q.renderOrder = 2; G.add(q) }
  // il fondo: vene verdi che scorrono in giù, più accese dove stai passando
  striscia(8, (s, t) => { const p = V.posto(s, (t * 2 - 1) * (m + 1.5)); return [p.x, altezza(p.x, p.z) + 0.06, p.z] }, `float l=vU.y*2.-1., a=r1(s*.09-uT*.55+l*1.7), b=r1(s*.23-uT*1.1-l*3.1+7.), c=r1(s*.035-uT*.2+3.);
    float vene=pow(1.-abs(a*2.-1.),3.)*.6+pow(1.-abs(b*2.-1.),5.)*.45, tu=exp(-pow((s-uS)/9.,2.)); float bordo=smoothstep(1.,.55,abs(l));
    vec3 col=mix(vec3(.06,.85,.42),vec3(.10,.45,.95),smoothstep(.45,.8,c)); col=mix(col,vec3(.62,.22,.95),smoothstep(.72,.95,b)*.6);
    float w=4.1*sin(s/19.)*min(1.,max(0.,s)/40.)+.9*sin(s/7.7), q=abs(l*${(m + 1.5).toFixed(1)}-w), corre=.62+.38*sin(s*.55-uT*9.);
    float nastro=exp(-q*q*.62)*corre*(.75+1.1*uCar), bordi=smoothstep(.16,.0,abs(q-1.75))*.5; // la scia da seguire
    gl_FragColor=vec4((col*((.05+vene*.26)*bordo)+mix(vec3(.16,1.,.55),vec3(.75,.95,1.),uCar)*(nastro*.8+bordi*(.8+uCar)+tu*uCar*.12))*capi*.40,1.);`)
  // i veli, ai due lati: raggi che salgono e si muovono piano
  for (const l of [-1, 1]) striscia(3, (s, t) => { const a = m + 3.4 + 1.5 * Math.sin(s / 17 + l * 2) + 0.7 * Math.sin(s / 7.3 + l), p = V.posto(s, l * (a + 2.6 * t * t)); return [p.x, altezza(p.x, p.z) - 0.2 + t * (13 + 4 * Math.sin(s / 23 + l)), p.z] }, `float h=vU.y, x=s*.55+${l > 0 ? '0.' : '40.'}+sin(uT*.35+s*.06)*2.2, raggi=.35+.65*pow(r1(x*2.3+uT*.25),1.6), onda=.35+.65*r1(s*.05-uT*.16+${l > 0 ? '1.' : '9.'}), alto=mix(.45,1.,r1(x*.6-uT*.12));
    float v=smoothstep(0.,.10,h)*pow(max(0.,1.-h/alto),1.5); vec3 col=mix(vec3(.10,1.,.45),vec3(.10,.65,.95),smoothstep(.15,.5,h)); col=mix(col,vec3(.75,.18,.90),smoothstep(.4,.85,h));
    gl_FragColor=vec4(col*v*raggi*onda*capi*1.7*smoothstep(1.5,9.,vD),1.);`)
  // la polvere accesa che resta in aria
  const n = 200, pos = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { const p = V.posto(V.lunga * i / n, (caso(i, 1) - 0.5) * 2 * (m + 2)); pos.set([p.x, altezza(p.x, p.z) + 0.3 + 3.6 * caso(i, 2) ** 1.6, p.z], i * 3); f[i] = caso(i, 4) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('f', new THREE.BufferAttribute(f, 1))
  G.add(new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute float f; varying vec3 vC; uniform float uT; uniform vec4 uGiorno; void main(){ vec3 p=position+vec3(sin(uT*.4+f*40.),sin(uT*.6+f*23.)*.5,cos(uT*.35+f*31.))*.8; vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp(projectionMatrix[1][1]*52./-q.z,1.2,14.); vC=mix(vec3(.3,1.,.6),vec3(.7,.5,1.),step(.6,fract(f*7.)))*pow(.5+.5*sin(uT*(1.+f)+f*60.),2.)*smoothstep(.35,.7,uGiorno.w); }', fragmentShader: 'varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vC*exp(-r*r*7.),1.); }' })))
  for (let s = 30; s < V.lunga - 24; s += 6) if (Math.floor(s / 6) % 8 < 6) V.monete.push([s, scia(s), 0.9])
  V.linea = scia; const balena = new Balena(G, V, altezza, polvere)
  return {
    // chi resta nella scia prende velocità, chi ne esce la perde
    inizio(S) { balena.inizio(); S.car = 0; S.metri = 0; S.era = S.s },
    passo(dt, d, S, qui) {
      const out = []; if (!qui) return out; const dentro = !d.caduta && Math.abs(qui.l - scia(qui.s)) < 1.9, ds = Math.max(0, qui.s - S.era); S.era = Math.max(S.era, qui.s); if (dentro) S.metri += ds
      const p = S.car; S.car = Math.max(0, Math.min(1, S.car + dt * (dentro ? 0.42 : -0.8))); if (Math.floor(S.car * 5) > Math.floor(p * 5)) out.push({ tipo: 'nota', f: NOTE[2 + Math.floor(S.car * 5)] })
      if (S.car > 0.1 && !d.aria) d.v = Math.max(d.v, Math.min(22, d.v + S.car * 3.4 * dt)); if (balena.passo(dt, d, S.car)) out.push({ tipo: 'balena', n: balena.voli }); return out
    },
    anima(t, dt, d, S) { balena.anima(t, dt, d, S); U.uS.value = S ? S.s + 2 : -99; U.uCar.value += ((S?.car ?? 0) - U.uCar.value) * Math.min(1, dt * 5) },
    gioco: (S) => [Math.round(S.metri / V.lunga * 100), 100], scritta: (S) => `nella scia ${Math.round(100 * S.metri / Math.max(20, S.s))}%`,
  }
}

// ───────── La pista dimenticata
export function creaVecchia({ V, G, altezza }) {
  const m = V.P.mezza, S = [], Tl = [], Y = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z, p] }, RUG = ['#7a4326', '#8c5230', '#5f3520', '#93603c'], LEGNO = ['#8d8478', '#7b7267', '#a0978a', '#6e6558']
  const sul = (pezzi, teli, s, l, giro = 0) => { const [x, y, z, p] = Y(s, l), a = Math.atan2(p.tx, p.tz) + giro; for (const g of pezzi) S.push(porta(g, x, y, z, a)); for (const g of teli) Tl.push(porta(g, x, y, z, a)) }
  const suolo = (s0, l0) => (x, z) => altezza(...(() => { const p = V.posto(s0, l0); return [p.x + p.tz * x + p.tx * z, p.z - p.tx * x + p.tz * z] })()) - Y(s0, l0)[1]
  const asse = (a, b, w, h, c) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.BoxGeometry(w, h, L); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), new THREE.Vector3(1, 1, 1))); return tinto(g, c) }
  // lo skilift: pali a T storti, la fune che pende, qualche àncora ancora attaccata
  const LATO = 1, dl = m + 1.1, pali = []; for (let s = 48, k = 0; s < V.lunga - 40; s += 58, k++) pali.push([s, 0.09 * Math.sin(k * 2.3), k])
  const cima = (s, pende, l) => { const [x, y, z, p] = Y(s, LATO * dl), a = Math.atan2(p.tx, p.tz), v = new THREE.Vector3(l - pende * 6.5, 6.5, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), a); return [x + v.x, y + v.y, z + v.z] }
  for (const [s, pende, k] of pali) {
    const q = -pende * 6.5, P = [scatola(0.9, 0.7, 0.9, '#8f9196', [0, 0.05, 0]), cumulo(0.72, [0, 0.4, 0], 0.45, k)]
    for (const [a, b] of [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]) P.push(tubo([a, 0.2, b], [q + a * 0.5, 6.6, b * 0.5], 0.038, RUG[k % 4], 5)); for (let i = 0; i < 7; i++) { const u = i / 7, w = 0.24 * (1 - u * 0.5), w2 = 0.24 * (1 - (u + 1 / 7) * 0.5), h = 0.3 + 6.2 * u, h2 = h + 0.88, e = i % 2 ? 1 : -1; P.push(tubo([q * u - w * e, h, -w], [q * (u + 1 / 7) + w2 * e, h2, -w2], 0.02, RUG[(k + 1) % 4], 4), tubo([q * u - w * e, h, w], [q * (u + 1 / 7) + w2 * e, h2, w2], 0.02, RUG[(k + 2) % 4], 4)) }
    P.push(scatola(2.7, 0.14, 0.16, RUG[(k + 1) % 4], [q, 6.62, 0], [0, 0, pende]), cumulo(0.3, [q, 6.72, 0], 0.35, k + 2)); for (const l of [-1.15, 1.15]) for (const z of [-0.22, 0.22]) P.push(tinto(metti(new THREE.TorusGeometry(0.15, 0.04, 6, 14), [q + l, 6.72, z], [0, Math.PI / 2, 0]), '#3b3f45'))
    P.push(scatola(0.42, 0.3, 0.03, k % 2 ? '#c9b24a' : '#b9b2a4', [q * 0.3, 2.2, -0.28], [0, 0, 0.12 * (k % 3 - 1)])); sul(P, [], s, LATO * dl); const [x, , z] = Y(s, LATO * dl); V.ostacoli.push([x, z, 0.9]);
  }
  for (let i = 0; i < pali.length - 1; i++) for (const l of [-1.15, 1.15]) {
    if (i === 3 && l > 0) continue // qui la fune è caduta
    const A = cima(pali[i][0], pali[i][1], l), B = cima(pali[i + 1][0], pali[i + 1][1], l), n = 9, P = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 2.1 * 4 * t * (1 - t) * 0.6, A[2] + (B[2] - A[2]) * t]; for (let j = 0; j < n; j++) S.push(tubo(P(j / n), P((j + 1) / n), 0.022, '#4a3a30', 4))
    if (l < 0) for (const t of [0.3, 0.68]) { if (caso(i, t * 10) < 0.25) continue; const [x, y, z] = P(t), h = 2.5 + 0.7 * caso(i, 4), g = caso(i, 6) * 3; S.push(tubo([x, y, z], [x, y - 0.5, z], 0.05, RUG[i % 4], 6), tubo([x, y - 0.5, z], [x + 0.1, y - h, z], 0.014, '#5a4638', 4), porta(metti(tubo([-0.42, 0, 0], [0.42, 0, 0], 0.04, '#6b4a2c', 6), [0, 0, 0]), x + 0.1, y - h, z, g)) }
  }
  // le porte di uno slalom: canne di bambù storte con gli stracci di due colori scoloriti
  const porte = []; for (let s = 70, k = 0; s < V.lunga - 60 && k < 14; s += 31, k++) if (Math.abs(s - 262) > 16) porte.push({ s, l: (k % 2 ? 1 : -1) * 2.7, k })
  const straccio = (k) => zona(`straccio${k % 2}`, 96, 64, (x) => { x.clearRect(0, 0, 96, 64); x.fillStyle = k % 2 ? '#8d4a40' : '#5a6f8c'; x.beginPath(); x.moveTo(0, 0); x.lineTo(92, 4); for (let i = 0; i <= 8; i++) x.lineTo(92 - i * 4 - (i % 2) * 9, 6 + i * 7); for (let i = 0; i <= 6; i++) x.lineTo(58 - i * 9.6, 62 - (i % 2) * 11); x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 9; i++) x.fillRect(i * 11, 0, 4, 64) })
  for (const { s, l, k } of porte) { const P = [], T = []; for (const e of [-1, 1]) { const q = e * 2.5, st = 0.16 * Math.sin(k * 3.1 + e), n = 0.16 * Math.cos(k * 1.7 + e); P.push(tubo([q, -0.4, 0], [q + st * 1.9, 1.75, n * 1.5], 0.036, '#a08a5c', 6), cumulo(0.2, [q, 0, 0], 0.5, k)); T.push(pannello(straccio(k), 0.86, 0.56, [q + st * 1.5 + 0.44, 1.3, n * 1.2], 0.3 * e), pannello(straccio(k), 0.86, 0.56, [q + st * 1.5 + 0.44, 1.3, n * 1.2 - 0.02], Math.PI + 0.3 * e)) } sul(P, T, s, l) }
  // uno steccato mezzo sepolto all'ingresso, con il varco: da lì escono le tracce
  for (let i = -7; i <= 7; i++) { if (Math.abs(i) < 3) continue; const x = i * 1.25, h = 0.95 + 0.25 * caso(i, 2) - (Math.abs(i) === 3 ? 0.4 : 0), f = suolo(6, 0), b = f(x, 0), P = [asse([x, b - 0.4, 0], [x + 0.1 * Math.sin(i * 5), b + h, 0.12 * Math.cos(i * 3)], 0.1, 0.1, LEGNO[(i + 8) % 4]), cumulo(0.24, [x, b, 0.1], 0.5, i + 9)]; if (Math.abs(i) < 7) for (const y of [0.35, 0.72]) if (caso(i, y * 10) > 0.2) P.push(asse([x, b + y, 0.06], [x + 1.25 * Math.sign(i), f(x + 1.25 * Math.sign(i), 0) + y + 0.12 * (caso(i, 5) - 0.5), 0.06], 0.035, 0.13, LEGNO[(i + 9) % 4])); sul(P, [], 6, 0) }
  // la baracca del manovratore, sfondata dalla neve, e il cronometro di legno della vecchia partenza
  { const s = 34, l = LATO * (m + 4.6), P = [], T = [], w = 2.6, d = 2.3, h = 2.5; for (let i = 0; i < 11; i++) { const x = -w / 2 + w * i / 10; for (const z of [-d / 2, d / 2]) if (!(z < 0 && i > 3 && i < 7)) P.push(asse([x, -0.5, z], [x, h + 0.1 * caso(i, 3), z], 0.23, 0.05, LEGNO[i % 4])) } for (let i = 0; i < 9; i++) { const z = -d / 2 + d * i / 8; for (const x of [-w / 2, w / 2]) if (!(i > 2 && i < 6 && x < 0)) P.push(asse([x, -0.5, z], [x, h, z], 0.05, 0.25, LEGNO[(i + 2) % 4])); else P.push(asse([x, -0.5, z], [x, 0.95, z], 0.05, 0.25, LEGNO[i % 4])) }
    P.push(asse([-w / 2 - 0.3, h + 0.05, 0.7], [w / 2 + 0.3, h - 0.25, 0.7], 1.5, 0.08, '#5b4f42'), asse([-w / 2 - 0.3, h + 0.05, -0.7], [w / 2 + 0.3, h - 0.25, -0.7], 1.5, 0.08, '#4f4438'), cumulo(1.7, [0.1, h - 0.1, 0], 0.32, 6), cumulo(1.2, [w / 2 + 0.4, 0, 0.3], 0.6, 7), cumulo(0.9, [-w / 2 - 0.2, 0, -0.9], 0.5, 8), scatola(0.5, 0.8, 0.4, '#5d6b60', [0.5, 0.4, 0.4])); T.push(pannello(tinta('#ffb45a'), 0.16, 0.2, [0.5, 1.02, 0.4 - 0.21], Math.PI)) // una lampadina ancora accesa. Chi la cambia?
    sul(P, T, s, l, -LATO * 0.5); const [x, , z] = Y(s, l); V.ostacoli.push([x, z, 2.3]) }
  // sci di legno piantati nella neve dove qualcuno li ha lasciati
  for (const [s, l] of [[96, -m - 0.6], [330, -m - 0.9], [452, -m - 0.5]]) { const P = [cumulo(0.45, [0, 0, 0], 0.45, s)]; for (const e of [-1, 1]) P.push(asse([e * 0.09, -0.3, 0], [e * 0.16 + 0.05, 1.75, 0.1], 0.085, 0.02, '#7c4a28'), asse([e * 0.16 + 0.05, 1.75, 0.1], [e * 0.17 + 0.05, 1.95, 0.26], 0.075, 0.018, '#7c4a28'), scatola(0.1, 0.05, 0.05, '#33302c', [e * 0.13, 0.85, 0.03])); sul(P, [], s, l, s) }
  { const [c] = V.dossi[0], P = [tronco([-m + 0.5, -0.32, 1.35], [m - 0.5, -0.32, 1.35], 0.2, c, true)]; sul(P, [], c, 0); for (const [d, alto] of [[-9, 0.9], [-5, 0.9], [2, 1.9], [6, 2.1], [10, 1.5]]) V.monete.push([c + d, 0, alto]) }
  G.add(fondi(S), new THREE.Mesh(mergeGeometries(Tl), stampa()))
  for (const q of porte) for (const a of [-7, 0]) V.monete.push([q.s + a, q.l * (a ? 0.35 : 1), 0.9])
  const spiriti = new Spiritelli(G, V, altezza, porte.filter((q) => q.k % 2 === 0 || q.k > 8).map((q) => [q.s + 13, q.l * 0.4 + 1.2 * Math.sin(q.k * 2)]))
  V.linea = (s) => porte.find((q) => q.s > s - 9)?.l ?? 0
  return {
    inizio(A) { spiriti.inizio(); A.porte = 0; A.i = 0 },
    anima(t, dt, d) { spiriti.anima(t, dt, d) },
    passo(dt, d, A, qui) { const out = []; if (!qui) return out; spiriti.passo(dt, d, qui, out); while (A.i < porte.length && qui.s > porte[A.i].s) { const q = porte[A.i++], bene = !d.caduta && Math.abs(qui.l - q.l) < 2.4 && qui.s - q.s < 6; if (bene) A.porte++; out.push({ tipo: 'porta', bene }) } return out },
    gioco: (A) => [A.porte, porte.length], fila: () => spiriti.fila.length, scritta: (A) => `porte ${A.porte ?? 0}/${porte.length}`,
  }
}
