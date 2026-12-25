// I cubi di ghiaccio con dentro un pacchetto, e quello che ci trovi: palle di neve, il pallone gigante, la cioccolata, l'urlo dello yeti.
// Si usano con il corpo: tiri davvero, porti la mano alla bocca, apri le braccia e ruggisci.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO, grumo, metti, scatola, tinto, tubo } from './oggetti.js'
import { fumetto } from './gente-pista.js'
import { Gesti } from './gesti.js'
import { posata } from './pedane.js'

const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
const SPLAT = ['Ehi! Chi è stato?!', 'Brrr, mi è finita nel collo!', 'Adesso te la tiro io!', 'Bella mira, però…', 'Ma sei un bambino?!', 'La giacca era nuova!']

// ───────── Le figurine: braccia in coordinate del disegno, come nei trick
const FERMO = { bs: 'M60 46 L45 62 L42 78', bd: 'M60 46 L75 62 L78 78' }
const figura = (moto, extra = '') => `<svg viewBox="8 12 104 112" aria-hidden="true"><circle cx="60" cy="30" r="11"/><path d="M60 41 L60 78"/><path d="M60 78 L50 98 L48 118"/><path d="M60 78 L70 98 L72 118"/>${['bs', 'bd'].map((k) => `<path d="${FERMO[k]}">${moto[k] ? `<animate attributeName="d" dur="${moto.dur}s" repeatCount="indefinite" values="${moto[k].join(';')}" keyTimes="${moto.quando}"/>` : ''}</path>`).join('')}${extra}</svg>`
export const OGGETTI = {
  palla: { nome: 'Palla di neve', quante: 3, gesto: 'lancio', come: 'Tira!', peso: 0.46, colore: '#1d6fd6',
    figura: figura({ dur: 1.1, quando: '0;0.35;0.5;0.62;1', bd: [FERMO.bd, 'M60 46 L82 40 L88 18', 'M60 46 L82 40 L88 18', 'M60 46 L84 52 L104 62', FERMO.bd] }, '<circle r="7" cx="88" cy="14"><animate attributeName="cx" dur="1.1s" repeatCount="indefinite" values="78;88;88;106;150" keyTimes="0;0.35;0.5;0.62;1"/><animate attributeName="cy" dur="1.1s" repeatCount="indefinite" values="78;12;12;56;70" keyTimes="0;0.35;0.5;0.62;1"/></circle>') },
  pallone: { nome: 'Pallone gigante', quante: 1, gesto: 'lancio', come: 'Lancialo!', peso: 0.16, colore: '#0f8a9c',
    figura: figura({ dur: 1.2, quando: '0;0.35;0.5;0.62;1', bd: [FERMO.bd, 'M60 46 L82 40 L88 20', 'M60 46 L82 40 L88 20', 'M60 46 L84 54 L102 68', FERMO.bd] }, '<circle r="14" cx="92" cy="22"><animate attributeName="cx" dur="1.2s" repeatCount="indefinite" values="86;92;92;112;150" keyTimes="0;0.35;0.5;0.62;1"/><animate attributeName="cy" dur="1.2s" repeatCount="indefinite" values="84;20;20;78;104" keyTimes="0;0.35;0.5;0.62;1"/></circle>') },
  tazza: { nome: 'Cioccolata calda', quante: 1, gesto: 'sorso', come: 'Mano alla bocca', breve: 'Bevi!', peso: 0.2, colore: '#a34a1c',
    figura: figura({ dur: 1.4, quando: '0;0.35;0.8;1', bd: [FERMO.bd, 'M60 46 L82 56 L70 34', 'M60 46 L82 56 L70 34', FERMO.bd] }) },
  yeti: { nome: 'Urlo dello yeti', quante: 1, gesto: 'ruggito', come: 'Braccia larghe, su!', breve: 'Ruggisci!', peso: 0.18, colore: '#5b2bc4',
    figura: figura({ dur: 1.3, quando: '0;0.35;0.8;1', bs: [FERMO.bs, 'M60 46 L36 40 L26 18', 'M60 46 L36 40 L26 18', FERMO.bs], bd: [FERMO.bd, 'M60 46 L84 40 L94 18', 'M60 46 L84 40 L94 18', FERMO.bd] }) },
}
const ICONE = {
  palla: '<svg viewBox="0 0 64 64"><circle cx="32" cy="33" r="23" fill="#f3f8ff"/><path d="M12 42a23 23 0 0 0 42-1 26 26 0 0 1-42 1Z" fill="#b6cbec"/><circle cx="25" cy="25" r="3" fill="#cfdef5"/><circle cx="39" cy="31" r="2.4" fill="#cfdef5"/><circle cx="28" cy="38" r="2" fill="#cfdef5"/></svg>',
  pallone: '<svg viewBox="0 0 64 64"><circle cx="36" cy="34" r="27" fill="#f3f8ff"/><path d="M12 45a27 27 0 0 0 50-3 31 31 0 0 1-50 3Z" fill="#a9c2ea"/><path d="M2 20h9M0 32h7M3 44h7" stroke="#8ff0e6" stroke-width="4" stroke-linecap="round"/><path d="M24 22l5 4M42 18l-3 6M46 36l-7-1" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round"/></svg>',
  tazza: '<svg viewBox="0 0 64 64"><path d="M13 27h32v18a11 11 0 0 1-11 11H24a11 11 0 0 1-11-11Z" fill="#e0483b"/><path d="M45 31h5a7 7 0 0 1 0 15h-5" fill="none" stroke="#e0483b" stroke-width="5"/><ellipse cx="29" cy="27" rx="16" ry="5" fill="#5a2c14"/><path d="M19 26c3-7 7-2 10-5s8 0 9 5c-5 3-14 3-19 0Z" fill="#fff"/><path d="M23 13c-3-4 3-5 0-9M34 13c-3-4 3-5 0-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 38h26" stroke="#fff" stroke-width="4"/></svg>',
  yeti: '<svg viewBox="0 0 64 64"><path d="M14 17C8 15 6 8 8 4c4 5 9 6 13 7M50 17c6-2 8-9 6-13-4 5-9 6-13 7" fill="#f0c27a"/><path d="M32 6l5 5 7-2 2 7 8 2-2 8 6 6-6 6 2 8-7 2-1 8-8-1-6 6-6-6-8 1-1-8-7-2 2-8-6-6 6-6-2-8 8-2 2-7 7 2Z" fill="#eaf5ff"/><ellipse cx="32" cy="34" rx="16" ry="15" fill="#6fa6dc"/><path d="M19 27l9 3M45 27l-9 3" stroke="#eaf5ff" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="32" r="2.8" fill="#10233c"/><circle cx="38" cy="32" r="2.8" fill="#10233c"/><path d="M22 38c4-2 16-2 20 0 0 12-20 12-20 0Z" fill="#7a1420"/><path d="M25 38l2 5 2-5M35 38l2 5 2-5" fill="#fff"/></svg>',
}

const STILE = `#cuboBox{--l:clamp(104px,27vmin,210px);position:absolute;z-index:4;right:calc(12px + var(--dx,0px));top:calc(max(330px,46%) + var(--su,0px));width:var(--l);border-radius:calc(var(--l)*.24);padding:calc(var(--l)*.06) 4px calc(var(--l)*.08);display:grid;justify-items:center;color:#fff;text-align:center;border:4px solid #fff;box-shadow:0 7px 0 rgba(4,17,40,.55),0 14px 26px rgba(8,30,66,.4);opacity:0;transform:translateX(130%) rotate(8deg);transition:transform .3s,opacity .2s;pointer-events:none}
#cuboBox.su{opacity:1;transform:none;transition:transform .42s cubic-bezier(.2,1.7,.4,1),opacity .12s}#cuboBox .ico2{width:62%;filter:drop-shadow(0 4px 0 rgba(0,0,0,.28))}#cuboBox .ico2 svg{width:100%;display:block}
#cuboBox .fig{width:64%;margin-top:-2%}#cuboBox .fig svg{width:100%;fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-linejoin:round;display:block}#cuboBox .fig circle{fill:#fff;stroke:none}#cuboBox b{font:700 calc(var(--l)*.2)/.95 var(--t,sans-serif);text-shadow:0 3px 0 rgba(0,0,0,.3);text-wrap:balance}
#cuboBox .n{position:absolute;left:-14px;top:-14px;min-width:1.5em;border-radius:1em;background:#fff;color:#0b2a52;font:700 calc(var(--l)*.27)/1.45 var(--t,sans-serif);box-shadow:0 4px 0 rgba(4,17,40,.4)}#cuboBox .n:empty{display:none}#cuboBox.carico{outline:6px solid #ffd24a;outline-offset:2px}
.inPausa #cuboBox,.cartina #cuboBox,.seggiovia #cuboBox{opacity:0}
@media (orientation:landscape){#cuboBox{--l:clamp(92px,24vmin,200px);top:auto;bottom:calc(18px + var(--giu,0px))}#cuboBox .fig{width:52%}#cuboBox .ico2{width:52%}}`

export class Cubi {
  constructor({ scena, altezza, posti, polvere, gente, sorprese, urto }) {
    Object.assign(this, { scena, altezza, polvere, gente, sorprese, urto, t: 0, gesti: new Gesti(), ho: null, palle: [], ultimo: null })
    // file di due o tre attraverso la pista: se ne prende uno
    this.lista = posti.flatMap((p, k) => { const n = p.w > 24 ? 3 : 2; return Array.from({ length: n }, (_, i) => { const l = (i - (n - 1) / 2) * 3.4, x = p.x + p.tz * l, z = p.z - p.tx * l; return { x, z, y: altezza(x, z), rotto: 0, fase: k * 1.7 + i * 0.8, tx: p.tx, tz: p.tz } }) })
    this.crea(); this.o = new THREE.Object3D()
  }

  crea() {
    const n = this.lista.length, L = 1.15, h = L / 2, P = []
    // dentro: il pacchetto rosso col nastro, appeso in mezzo; fuori: neve sul coperchio e spigoli brinati
    P.push(scatola(0.5, 0.42, 0.5, '#e02f4a', [0, -0.05, 0]), scatola(0.56, 0.12, 0.56, '#f0506a', [0, 0.2, 0]), scatola(0.12, 0.57, 0.57, '#ffffff', [0, 0.0, 0]), scatola(0.58, 0.57, 0.12, '#ffffff', [0, 0.0, 0]))
    for (const q of [-1, 1]) P.push(tinto(metti(new THREE.TorusGeometry(0.1, 0.035, 6, 12), [q * 0.1, 0.34, 0], [0, 0, q * 0.6], [1, 0.75, 1]), '#ffffff'))
    P.push(tinto(metti(grumo(0.62, 0.07, 4, 12), [0, h + 0.02, 0], [0, 0, 0], [1.02, 0.24, 1.02]), (x, y) => (y < h ? '#cfe0f7' : '#f8fbff'))); for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.55; P.push(tinto(metti(new THREE.ConeGeometry(0.05, 0.2 + 0.16 * caso(k), 6), [Math.cos(a) * r, h - 0.1, Math.sin(a) * r], [Math.PI, 0, 0]), '#dcebfc')) }
    const spigolo = (a, b) => P.push(tubo(a, b, 0.032, '#e9f6ff', 5)); for (const a of [-h, h]) for (const b of [-h, h]) { spigolo([a, -h, b], [a, h, b]); spigolo([-h, a, b], [h, a, b]); spigolo([a, b, -h], [a, b, h]) }
    this.dentro = new THREE.InstancedMesh(mergeGeometries(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: 0x1a2a40, emissiveIntensity: 0.6 }), n); this.dentro.castShadow = true
    this.guscio = new THREE.InstancedMesh(new THREE.BoxGeometry(L, L, L, 1, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: VENTO },
      vertexShader: 'varying vec3 vN,vV,vP; varying vec2 vU; void main(){ vU=uv; vP=position; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vN=normalMatrix*mat3(instanceMatrix)*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }',
      fragmentShader: /* glsl */`
        varying vec3 vN,vV,vP; varying vec2 vU; uniform float uT;
        float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        void main(){ vec3 n=normalize(vN),v=normalize(vV); float f=pow(1.-abs(dot(n,v)),2.);
          vec2 e=min(vU,1.-vU); float brina=smoothstep(.2,.0,min(e.x,e.y));
          // crepe: celle spezzate
          vec2 g=vU*3.2+floor(n.xy*2.), i=floor(g), r=fract(g); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec2 c=o+vec2(h2(i+o),h2(i+o+7.3))-r; float d=dot(c,c); if(d<a){b=a;a=d;}else if(d<b)b=d; }
          float crepa=smoothstep(.08,.0,sqrt(b)-sqrt(a));
          float lampo=pow(max(0.,1.-abs(fract(vU.x*.5+vU.y*.5-uT*.32)-.5)*9.),2.);
          vec3 c=mix(vec3(.10,.55,.95),vec3(.75,.95,1.),clamp(f+brina*.7+crepa*.35,0.,1.));
          gl_FragColor=vec4(c+lampo*.55,clamp(.34+.45*f+.5*brina+.3*crepa+.5*lampo,0.,.96));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }), n); this.guscio.renderOrder = 2
    // l'alone azzurro sulla neve
    const tela = document.createElement('canvas'); tela.width = tela.height = 64; const c = tela.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(20,90,230,.62)'); q.addColorStop(0.6, 'rgba(30,150,255,.4)'); q.addColorStop(0.78, 'rgba(90,220,255,.55)'); q.addColorStop(1, 'rgba(90,220,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64)
    const mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace
    this.alone = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: mappa, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), n); this.alone.renderOrder = 1
    this.lista.forEach((q) => { q.piatto = posata(q, this.altezza, 0.09) })
    // i cocci, le palle in volo, la neve appiccicata addosso, l'onda dell'urlo, il mirino
    this.cocci = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.22), new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: 0.15, emissive: 0x2a7fc0, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 16); this.pezzi = []; this.cocci.visible = false
    this.neve = new THREE.MeshStandardMaterial({ color: 0xf6faff, roughness: 1, emissive: 0x2c4468, emissiveIntensity: 0.4 })
    this.tiri = new THREE.InstancedMesh(grumo(1, 0.12, 5, 14), this.neve, 8); this.tiri.castShadow = true
    this.onda = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.onda.visible = false; this.ondaT = 9
    { const t = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'); x.lineCap = 'round'; for (const [col, w] of [['rgba(10,30,60,.85)', 17], ['#ffb52e', 9]]) { x.strokeStyle = col; x.lineWidth = w; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(64, 64, 46, k * Math.PI / 2 + 0.35, k * Math.PI / 2 + 1.22); x.stroke() } }
      const T = new THREE.CanvasTexture(t); T.colorSpace = THREE.SRGBColorSpace; this.mirino = new THREE.Sprite(new THREE.SpriteMaterial({ map: T, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false })); this.mirino.renderOrder = 8; this.mirino.visible = false }
    // quello che tieni in mano
    this.mani = { palla: new THREE.Mesh(grumo(0.15, 0.12, 5, 14), this.neve), pallone: new THREE.Mesh(grumo(0.27, 0.1, 8, 18), this.neve),
      tazza: new THREE.Mesh(mergeGeometries([tinto(new THREE.CylinderGeometry(0.1, 0.085, 0.2, 14), '#e0483b'), tinto(new THREE.CylinderGeometry(0.102, 0.1, 0.04, 14).translate(0, -0.02, 0), '#ffffff'), tinto(metti(new THREE.TorusGeometry(0.06, 0.02, 6, 12), [0.12, 0, 0]), '#e0483b'), tinto(metti(grumo(0.09, 0.1, 3, 10), [0, 0.1, 0], [0, 0, 0], [1, 0.5, 1]), '#fff6e8')]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 })),
      yeti: new THREE.Mesh(new THREE.OctahedronGeometry(0.17).scale(0.75, 1.3, 0.75), new THREE.MeshStandardMaterial({ color: 0x8a6bff, emissive: 0x5b2bff, emissiveIntensity: 1.3, roughness: 0.2, flatShading: true })) }
    for (const m of Object.values(this.mani)) { m.visible = false; m.castShadow = true; this.scena.add(m) }
    for (const m of [this.dentro, this.guscio, this.alone, this.cocci, this.tiri]) { m.frustumCulled = false; this.scena.add(m) } this.scena.add(this.onda, this.mirino)
    this.macchie = Array.from({ length: 6 }, (_, k) => { const g = new THREE.Mesh(mergeGeometries([[0, 0, 0.2], [0.13, 0.09, 0.12], [-0.14, 0.05, 0.13], [0.04, -0.15, 0.12], [-0.08, 0.17, 0.09], [0.17, -0.09, 0.08]].map(([x, y, r], i) => metti(grumo(r, 0.2, i + k, 10), [x, y, 0], [0, 0, 0], [1, 1, 0.42]))), this.neve); g.visible = false; return { g, t: 9 } })
  }

  /** Il riquadro con l'oggetto e la figurina del gesto. */
  carta(dove) {
    if (this.box) return; const s = document.createElement('style'); s.textContent = STILE; document.head.append(s)
    this.box = Object.assign(document.createElement('div'), { id: 'cuboBox' }); dove.append(this.box)
  }
  mostra() { const h = this.ho; if (!this.box) return; this.box.classList.toggle('su', !!h); if (!h) return; const O = OGGETTI[h.id]; this.box.style.background = `linear-gradient(180deg, ${O.colore}, #10233c 160%)`; this.box.innerHTML = `<span class="n">${h.n > 1 ? h.n : ''}</span><span class="ico2">${ICONE[h.id]}</span><span class="fig">${O.figura}</span><b>${O.breve ?? O.come}</b><kbd class="segno"></kbd>`; this.segna?.() }

  dai(id) {
    if (!id) { const C = Object.entries(OGGETTI).filter(([k]) => k !== this.ultimo || k === 'palla'); let r = Math.random() * C.reduce((s, [, o]) => s + o.peso, 0); id = C.find(([, o]) => (r -= o.peso) <= 0)?.[0] ?? 'palla' }
    this.ultimo = id; this.ho = { id, n: OGGETTI[id].quante, t: 0 }; this.gesti.azzera(); this.mostra(); return id
  }
  posa() { this.ho = null; this.mostra(); this.mirino.visible = false; for (const m of Object.values(this.mani)) m.visible = false }

  /** Chi si può colpire: sciatori, pupazzi. Il più vicino a dove guardi. */
  bersaglio(d) {
    const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); let meglio = null, voto = 1e9
    const prova = (o, x, y, z, vx = 0, vz = 0) => { const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); if (l < 2.5 || l > 38) return; const a = Math.abs(Math.atan2(dx * fz - dz * fx, dx * fx + dz * fz)); if (a > 0.5) return; const v = l + a * 45; if (v < voto) { voto = v; meglio = { o, x, y, z, vx, vz, l } } }
    for (const n of this.gente()) if (n.vivo && n.g?.visible && !(n.giu > 0 && n.giu < 2.6)) { const s = n.giu ? 0 : n.vero ?? n.v ?? 0; prova(n, n.x, (n.y ?? this.altezza(n.x, n.z)) + 1.05, n.z, Math.sin(n.yaw ?? 0) * s, Math.cos(n.yaw ?? 0) * s) }
    for (const p of this.sorprese?.pupazzi ?? []) if (!p.rotto) prova(p, p.x, this.altezza(p.x, p.z) + 0.9, p.z)
    return meglio
  }

  usa(d, G, da) {
    const h = this.ho; if (!h) return null; const id = h.id, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), y0 = d.y ?? this.altezza(d.x, d.z), out = { tipo: 'usa', id }
    if (id === 'palla') {
      const p = da ?? new THREE.Vector3(d.x + fx * 0.4, y0 + 1.6, d.z + fz * 0.4), B = this.bersaglio(d), v = d.v + 17; let vx = fx * v, vy = 2.6, vz = fz * v
      // aiuto alla mira: anticipa chi si muove
      if (B) { let t = B.l / 17; for (let k = 0; k < 3; k++) t = Math.hypot(B.x + B.vx * t - p.x, B.z + B.vz * t - p.z) / v; t = Math.max(0.12, t); const T = [B.x + B.vx * t, 0, B.z + B.vz * t], yT = this.altezza(T[0], T[2]) + (B.y - this.altezza(B.x, B.z)); vx = (T[0] - p.x) / t; vz = (T[2] - p.z) / t; vy = (yT - p.y) / t + 3.6 * t }
      this.palle.push({ x: p.x, y: p.y, z: p.z, vx, vy, vz, r: 0.13, t: 0, a: 0, b: B }); G.lancio()
    } else if (id === 'pallone') { this.palle.push({ x: d.x + fx * 2.2, y: y0 + 0.7, z: d.z + fz * 2.2, vx: fx * (d.v + 10), vz: fz * (d.v + 10), vy: 0, r: 0.55, t: 0, a: 0, rotola: true, rotta: d.rotta, v: d.v + 10, presi: new Set() }); G.lancio(); G.neve() }
    else if (id === 'tazza') { G.sorso(); out.spinta = 3; for (let k = 0; k < 14; k++) this.polvere.lancia(d.x + fx * 0.3, y0 + 1.6, d.z + fz * 0.3, fx * d.v + (Math.random() - 0.5), 1.5 + Math.random() * 2, fz * d.v + (Math.random() - 0.5), 0.3) }
    else if (id === 'yeti') { this.ondaT = 0; this.centro = [d.x, d.z]; this.travolti = new Set(); d.scossa = 1; G.ruggito() }
    if (--h.n <= 0) this.posa(); else { h.t = 0; this.mostra() }
    return out
  }

  sbuffo(x, y, z, forza = 1, vx = 0, vz = 0) { for (let k = 0; k < 26 * forza; k++) { const a = Math.random() * 6.28, r = (1 + Math.random() * 3) * Math.min(1.6, forza); this.polvere.lancia(x, y, z, Math.cos(a) * r + vx * 0.3, 0.8 + Math.random() * 3 * Math.min(1.4, forza), Math.sin(a) * r + vz * 0.3, 0.2 + 0.18 * forza) } }

  /** Una persona colpita: se scia cade, se è ferma resta lì imbiancata e protesta. */
  colpisci(n, vx, vz, S, forte = false) {
    const L = Math.hypot(vx, vz) || 1, ux = vx / L, uz = vz / L, y = (n.y ?? this.altezza(n.x, n.z)) + 1.1; this.sbuffo(n.x - ux * 0.3, y, n.z - uz * 0.3, forte ? 1.6 : 1, vx, vz)
    const m = this.macchie.reduce((a, b) => (a.t > b.t ? a : b)); m.t = 0; m.g.visible = true; n.g.add(m.g)
    const loc = n.g.worldToLocal(new THREE.Vector3(n.x - ux, 0, n.z - uz)); loc.y = 0; loc.normalize(); m.g.position.set(loc.x * 0.2, 1.18, loc.z * 0.2); m.g.rotation.y = Math.atan2(loc.x, loc.z)
    const G = S.gente, cade = !n.fermo && !(n.giu > 0) && !n.sta && (n.v ?? 0) > 1
    if (cade && G?.butta) { G.butta(n, Math.random() < 0.5 ? -1 : 1, n.x - ux * 2.4, n.z - uz * 2.4); return 'cade' }
    const testo = SPLAT[Math.random() * SPLAT.length | 0]
    if (G && 'detto' in G || G) { if (n.fum) n.g.remove(n.fum); n.fum = fumetto(testo); n.fum.position.y = 2.35; n.g.add(n.fum); n.fumFino = this.t + 3.6; this.parlano ??= new Set(); this.parlano.add(n); G.detto = testo }
    return 'sporco'
  }

  /** S: la sessione; A.mano(i): dov'è il guanto. Restituisce gli eventi. */
  passo(dt, S, A, G) {
    const d = S.d, out = []; this.t += dt; this.carta(document.getElementById('sci') ?? document.body)
    // ── i cubi
    const o = this.o; let k0 = 0 // si mandano alla scheda grafica solo quelli vicini
    this.lista.forEach((q) => {
      const l = Math.hypot(d.x - q.x, d.z - q.z)
      if (!q.rotto && l < 1.75 && !d.caduta && Math.abs((d.y ?? q.y) - q.y) < 1.7) { q.rotto = this.t; G.cubo(); this.rompi(q, d); if (this.ho || S.passi) { /* nei primi passi niente oggetti in mano */ A.moneta(2); out.push({ tipo: 'doppio' }) } else out.push({ tipo: 'preso', id: this.dai() }) }
      if (q.rotto && this.t - q.rotto > 15 && l > 25) q.rotto = 0
      if (q.rotto || l > 240) return
      const k = (1 + Math.max(0, l - 70) / 220) * Math.min(1, (240 - l) / 40)
      o.position.set(q.x, q.y + 1.06 + 0.1 * Math.sin(this.t * 2.2 + q.fase), q.z); o.rotation.set(0.16, this.t * 0.9 + q.fase, 0.12); o.scale.setScalar(k); o.updateMatrix(); this.dentro.setMatrixAt(k0, o.matrix); this.guscio.setMatrixAt(k0, o.matrix); this.alone.setMatrixAt(k0++, q.piatto)
    }); this.dentro.count = this.guscio.count = this.alone.count = k0; this.dentro.instanceMatrix.needsUpdate = this.guscio.instanceMatrix.needsUpdate = this.alone.instanceMatrix.needsUpdate = true
    this.cocci.visible = this.pezzi.length > 0
    if (this.cocci.visible) { this.pezzi.forEach((p, i) => { p.t += dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.t * 9 + i, p.t * 7, 0); o.scale.setScalar(Math.max(0, 1 - p.t / 0.9) * p.k); o.updateMatrix(); this.cocci.setMatrixAt(i, o.matrix) }); this.cocci.instanceMatrix.needsUpdate = true; if (this.pezzi[0].t > 0.9) this.pezzi = [] }

    // ── l'oggetto in mano e il suo gesto
    const h = this.ho
    if (h) {
      h.t += dt; const O = OGGETTI[h.id], libero = !d.caduta && !d.trick && h.t > 0.35
      let via = null
      if (S.demo) { if (h.t > 2.2 && (O.gesto !== 'lancio' || this.bersaglio(d) || h.t > 6)) via = { mano: 'D' } } else if (libero) { via = S.m?.leva ? (S.m.usa ? { gesto: O.gesto, mano: 'D' } : null) : this.gesti.leggi(S.m, O.gesto); if (via?.gesto === 'ruggito') S.mani = -0.8 } else this.gesti.azzera()
      const l = this.gesti.caricata ?? 'D'; this.box?.classList.toggle('carico', !!this.gesti.caricata)
      const m = this.mani[h.id], p = A.mano?.(l === 'S' ? 0 : 1); for (const q of Object.values(this.mani)) q.visible = q === m && !!p && !d.caduta
      if (p) { m.position.copy(p); m.position.y += h.id === 'pallone' ? 0.24 : 0.12; m.rotation.y = this.t * (h.id === 'yeti' ? 3 : 0.6) }
      const B = O.gesto === 'lancio' && h.id === 'palla' ? this.bersaglio(d) : null; this.mirino.visible = !!B; if (B) { this.mirino.position.set(B.x, B.y, B.z); const k = 0.075 + 0.006 * Math.sin(this.t * 9); this.mirino.scale.set(k, k, 1); this.mirino.material.rotation = this.t * 1.4 }
      if (via) { const e = this.usa(d, G, A.mano?.(via.mano === 'S' ? 0 : 1)); if (e) out.push(e) }
    }

    // ── le palle in volo e quelle che rotolano
    this.palle = this.palle.filter((b) => {
      b.t += dt
      if (b.rotola) {
        b.r = Math.min(1.45, 0.55 + b.t * 0.32); const T = this.pista?.(b.x, b.z); if (T) { let a = Math.atan2(T.tx, -T.tz); if (Math.cos(a - b.rotta) < 0) a += Math.PI; b.rotta += Math.atan2(Math.sin(a - b.rotta), Math.cos(a - b.rotta)) * Math.min(1, dt * 0.9) }
        b.vx = Math.sin(b.rotta) * b.v; b.vz = -Math.cos(b.rotta) * b.v; b.x += b.vx * dt; b.z += b.vz * dt; b.y = this.altezza(b.x, b.z) + b.r * 0.92; b.a += b.v * dt / b.r
        if (Math.random() < dt * 40) this.polvere.lancia(b.x, b.y - b.r * 0.7, b.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.5)
        for (const n of this.gente()) if (n.vivo && !b.presi.has(n) && Math.hypot(n.x - b.x, n.z - b.z) < b.r + 0.75) { b.presi.add(n); G.splat(); out.push({ tipo: 'colpito', come: this.colpisci(n, b.vx, b.vz, S, true) }) }
        this.sfascia(b.x, b.z, b.r + 0.7, b.vx, b.vz, out, G)
        if (b.t > 7 || this.urto(b.x, b.z)) { this.sbuffo(b.x, b.y, b.z, 3, b.vx, b.vz); G.splat(); return false }
        return true
      }
      b.vy -= 7.2 * dt; const n0 = 3; let fine = false
      for (let k = 0; k < n0 && !fine; k++) {
        b.x += b.vx * dt / n0; b.y += b.vy * dt / n0; b.z += b.vz * dt / n0
        for (const n of this.gente()) if (n.vivo && !(n.giu > 0 && n.giu < 1.2) && Math.hypot(n.x - b.x, n.z - b.z) < 0.85 && Math.abs((n.y ?? 0) + 1 - b.y) < 1.15) { G.splat(); out.push({ tipo: 'colpito', come: this.colpisci(n, b.vx, b.vz, S) }); fine = true; break }
        if (!fine && this.sfascia(b.x, b.z, 0.8, b.vx, b.vz, out, G)) fine = true
        if (!fine && b.y < this.altezza(b.x, b.z)) { this.sbuffo(b.x, b.y + 0.1, b.z, 0.7); G.splat(); fine = true }
      }
      b.a += dt * 14; return !fine && b.t < 4
    })
    for (let i = 0; i < 8; i++) { const b = this.palle[i]; if (b) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.a, b.rotola ? -b.rotta + Math.PI : 0, 0, 'YXZ'); o.scale.setScalar(b.r) } else o.scale.setScalar(0); o.updateMatrix(); this.tiri.setMatrixAt(i, o.matrix) } o.rotation.order = 'XYZ'
    this.tiri.instanceMatrix.needsUpdate = true; this.tiri.visible = this.palle.length > 0

    // ── l'urlo: un'onda che si allarga sulla neve
    if (this.ondaT < 1.1) {
      this.ondaT += dt; const r = 27 * Math.min(1, this.ondaT / 0.9) ** 0.7, [x, z] = this.centro; this.onda.visible = true; this.onda.scale.set(r, 1, r); this.onda.position.set(x, this.altezza(x, z) + 1, z); this.onda.material.opacity = 0.75 * Math.max(0, 1 - this.ondaT / 1.05)
      for (let k = 0; k < 90 * dt; k++) { const a = Math.random() * 6.28, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; this.polvere.lancia(X, this.altezza(X, Z) + 0.2, Z, Math.cos(a) * 6, 1.5 + Math.random() * 2, Math.sin(a) * 6, 0.65) }
      for (const n of this.gente()) if (n.vivo && !this.travolti.has(n) && Math.hypot(n.x - x, n.z - z) < r) { this.travolti.add(n); out.push({ tipo: 'colpito', come: this.colpisci(n, n.x - x, n.z - z, S, true) }) }
      this.sfascia(x, z, r, 0, 0, out, G)
    } else this.onda.visible = false
    for (const m of this.macchie) if (m.g.visible) { m.t += dt; m.g.scale.setScalar(m.t > 6 ? Math.max(0, 1 - (m.t - 6) / 1.5) : 1); if (m.t > 7.5) { m.g.visible = false; m.g.removeFromParent() } }
    for (const n of this.parlano ?? []) if (this.t > n.fumFino) { if (n.fum) n.fum.visible = false; this.parlano.delete(n) }
    return out
  }
  rompi(q, d) { this.pezzi = Array.from({ length: 16 }, () => ({ t: 0, k: 0.6 + Math.random() * 0.9, x: q.x + (Math.random() - 0.5), y: q.y + 0.7 + Math.random(), z: q.z + (Math.random() - 0.5), vx: Math.sin(d.rotta) * d.v * 1.05 + (Math.random() - 0.5) * 6, vy: 1.5 + Math.random() * 4, vz: -Math.cos(d.rotta) * d.v * 1.05 + (Math.random() - 0.5) * 6 })); this.sbuffo(q.x, q.y + 1, q.z, 0.8, Math.sin(d.rotta) * d.v, -Math.cos(d.rotta) * d.v) }
  /** I pupazzi di neve saltano per aria. */
  sfascia(x, z, r, vx, vz, out, G) { let si = false; for (const p of this.sorprese?.pupazzi ?? []) if (!p.rotto && Math.hypot(p.x - x, p.z - z) < r) { p.rotto = 0.001; p.spinta = vx || vz ? [vx, vz] : [(p.x - x) * 0.6, (p.z - z) * 0.6]; this.sbuffo(p.x, this.altezza(p.x, p.z) + 1, p.z, 1.2, vx, vz); G.splat(); out.push({ tipo: 'colpito', come: 'pupazzo' }); si = true } return si }
}
