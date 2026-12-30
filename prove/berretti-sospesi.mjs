// Niente berretti sospesi: cappello, zaino e cose in mano si accendono solo se in quel quadro si disegna anche il corpo. La domanda è quella della guardia vera, con una scheda finta.
import * as THREE from 'three'
import { Guardia, disegnabile, siDisegna } from '../src/guardia.js'
import { Persone, corpoSiDisegna } from '../src/persone.js'
let no = 0; const di = (ok, t) => { if (!ok) no++; console.log((ok ? 'ok  ' : 'NO  ') + t) }
const maglia = (nome) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()); o.name = nome; return o }
di(siDisegna(maglia('x')), 'senza guardia (prove, pagine di studio) si disegna tutto come prima')
const G = new Guardia({ getRenderTarget: () => null, properties: { get: () => ({}) }, info: { render: {} } }); G.camera = new THREE.Camera(); G.dove = null; Object.defineProperty(G, 'accesa', { value: true, configurable: true })
const pronte = new Set(); G.pronto = (o) => pronte.has(o); G.solito = (o) => pronte.has(o); G.vede = (m, o) => pronte.has(o)

const corpo = maglia('intero'), medio = maglia('medio'), comune = maglia('comune'), gruppo = { maglia: [null, null, comune, maglia('lontano')] }; comune.visible = false
const cosa = (lato, tipo) => ({ lato, tipo, h: { visto: true, tipo } }), p = { liv: 0, prima: 0, mix: 1, maglie: [corpo, medio], gruppo, cose: [cosa('T', 'berretto1'), cosa('Z', 'zaino0'), cosa('R', 'telefono'), cosa('X', 'scio')] }
let rimesse = 0; const P = Object.create(Persone.prototype); P.cose = { nascondi: (h) => { h.visto = false } }; P.posaCose = (q) => { rimesse++; for (const k of q.cose) k.h.visto = true }
const visti = () => p.cose.filter((q) => q.h.visto).map((q) => q.tipo).join(' ')

pronte.add(corpo); P.colCorpo(p); di(visti() === 'berretto1 zaino0 telefono scio', 'corpo pronto: si vede tutto')
di(disegnabile(corpo), 'la domanda vecchia ricorda il sì'); pronte.delete(corpo) // cambia programma: la guardia lo salta
di(disegnabile(corpo) && !siDisegna(corpo), 'la domanda vecchia dice ancora sì, quella nuova no')
P.colCorpo(p); di(visti() === 'scio', `corpo saltato dalla scheda: restano solo gli sci, che hanno il loro posto (${visti()})`)
P.colCorpo(p); di(rimesse === 0, 'finché manca il corpo non si riaccende niente')
pronte.add(corpo); P.colCorpo(p); di(rimesse === 1 && visti().startsWith('berretto1'), 'torna il corpo, torna il cappello nello stesso quadro')
corpo.visible = false; P.colCorpo(p); di(visti() === 'scio', 'corpo spento perché dietro la camera: niente cappello'); corpo.visible = true; P.colCorpo(p)

Object.assign(p, { liv: 1, prima: 0, mix: .4 }); pronte.delete(medio); di(corpoSiDisegna(p), 'nel passaggio basta uno dei due corpi')
pronte.delete(corpo); di(!corpoSiDisegna(p), 'nel passaggio, se mancano tutti e due, no')
Object.assign(p, { liv: 2, mix: 1 }); di(!corpoSiDisegna(p), 'corpo comune non pronto: no'); pronte.add(comune); di(corpoSiDisegna(p), 'corpo comune pronto: sì, anche se il gruppo lo accende più tardi nello stesso quadro')
Object.assign(p, { liv: 4, mix: 1 }); P.colCorpo(p); di(visti() === 'scio', 'chi è andato via non lascia il cappello')
const veste = maglia('veste'); corpo.userData.veste = veste; pronte.add(corpo); Object.assign(p, { liv: 0 }); di(!corpoSiDisegna(p), 'vestito cucito a parte non pronto: la guardia salta il corpo, niente cappello'); pronte.add(veste); di(corpoSiDisegna(p), 'vestito pronto: sì')
// il cancello sta anche in posaCose: chi viene posato mentre il corpo manca non riaccende il cappello
let messi = 0; const V = Object.create(Persone.prototype); V.Q = { cose: 30, casco: 20 }; V.cose = { nascondi() {}, metti() { messi++ } }; Persone.prototype.posaCose.call(V, { ...p, nudo: true, dist: 3, rif: { stato: 'festa' }, corpo: { posa: {} }, gruppo: { ...gruppo, G: new THREE.Group() }, cose: [cosa('T', 'berretto1'), cosa('R', 'telefono')] }, .016); di(messi === 0, 'posaCose non riaccende niente finché manca il corpo')
console.log(no ? `${no} da guardare` : 'tutto a posto'); process.exit(no ? 1 : 0)
