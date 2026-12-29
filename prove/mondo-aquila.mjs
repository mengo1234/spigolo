// node prove/mondo-aquila.mjs — nessun browser.
import assert from 'node:assert/strict'
import { officina } from './animali-officina.mjs'

// Stesso ingresso per la prova geometrica e per p.evaluate sul Mac.
export function prepara(A) {
  A ??= window.__s.scena.ap.animali
  const g = { x:-538, z:-500 }
  // Usa il controllo di volo reale. Il campione non entra nelle liste
  // permanenti e resta lontano dall'ascoltatore durante il calcolo.
  const regia = Object.assign(Object.create(A),{me:{x:g.x+900,z:g.z},t:0})
  const riparti = () => {
    const base = Math.PI - Math.asin(.86) - .23*.51, r = 62
    const x = g.x+r*(1+.25*Math.sin(base)), z = g.z
    const b = A.nuovo('aquila',x,z,()=>.5,g)
    Object.assign(b,{inAria:true,base,r,q:94,senso:1,fase:0,t:0,rotta:0,
      x,y:A.suolo(g.x,g.z)+94+14*Math.sin(base),z,vx:0,vy:0,vz:13})
    Object.assign(b.C,{w:.38,t:1.25,batte:.8,diedro:.14,indietro:.05})
    regia.t = 0
    return b
  }
  if (typeof window !== 'undefined') window.volo = { riparti, regia }
  else return { riparti, regia }
}

if (import.meta.main) {
  const verifica = !process.argv.includes('--base')
  const { Animali } = await import('../src/animali.js')
  const banco = await officina()
  const { F, posa, O } = await banco.carica('aquila')
  const A = F.attributi, M = new Float32Array(384)
  // L'estremo di ciascuna ala è un vero vertice delle remiganti del livello vicino.
  const penne = [...new Set(F.indici[0].array)].filter(i => A.pelo.array[4*i+1] === 220)
  const punte = [-1,1].map(d => penne.reduce((i,j) => d*A.position.getX(i) > d*A.position.getX(j) ? i : j))
  const { C } = posa({ diedro:.14, indietro:.05, gSu:-.35 })
  function punti(w, batte, rollio = 0) {
    Object.assign(C, {w, batte, rollio, t:1.25})
    C.aggiorna(0)
    return leggi()
  }
  function leggi(corpo = C) {
    corpo.scrivi(M,0,0,0,0)
    assert(M.every(Number.isFinite))
    return punte.flatMap(i => {
      const [x,y,z] = F.da.map((a,j) => a + A.position.getComponent(i,j)*F.scala)
      return [0,1,2].map(asse => {
        let q = 0
        for (let j=4*i; j<4*i+4; j++) {
          const k = 12*A.osso.array[j]+4*asse
          q += A.peso.array[j]/255*(M[k]*x+M[k+1]*y+M[k+2]*z+M[k+3])
        }
        return 1000*q
      })
    })
  }
  function massimo(a) {
    return Math.max(Math.hypot(...a.slice(0,3)), Math.hypot(...a.slice(3)))
  }
  const distanza = (a,b) => massimo(a.map((x,i) => x-b[i]))
  const inversione = (a,b,c) => massimo(a.map((x,i) => x-2*b[i]+c[i]))
  let salto = 0, residuo = 0, corsa = 0, rilascio = 0
  for (const rollio of [-.8,0,.8]) {
    for (const w of [Math.PI/2, 1.5*Math.PI]) {
      const e = .01
      salto = Math.max(salto, inversione(punti(w-e,.8,rollio),punti(w,.8,rollio),punti(w+e,.8,rollio)))
    }
    for (let fase=0; fase<24; fase++) {
      let b = .8, w = fase*Math.PI/12
      const base = punti(w,0,rollio)
      corsa = Math.max(corsa,distanza(punti(w,.8,rollio),base))
      // Come Animali.vola quando il bersaglio passa da .8 a 0.
      const fermo = punti(w,b,rollio)
      for (let i=0; i<60; i++) {
        b += (0-b)*3/60
        if (i===0) rilascio = Math.max(rilascio,distanza(fermo,punti(w,b,rollio)))
        w = (w + 1.6*6.2832*(.75+.35*b)/60) % (2*Math.PI)
      }
      residuo = Math.max(residuo,distanza(punti(w,b,rollio),punti(w,0,rollio)))
    }
  }
  console.log('Punte in mm', {salto, rilascio, residuo, corsa})
  // Seconda differenza lungo il moto, con il clock reale dell'ala.
  // Per ogni cadenza si cambia il comando dopo due passi a battito pieno.
  for (const hz of [30,60,120]) {
    let picco = 0, velocita = 0
    for (let fase=0; fase<24; fase++) {
      C.w = fase*Math.PI/12; C.batte = .8; C.rollio = 0; C.t = 1.25
      let a, b
      for (let j=0; j<=hz+2; j++) {
        if (j>=2) C.batte += (0-C.batte)*3/hz
        C.aggiorna(1/hz)
        const p = leggi()
        if (a) picco = Math.max(picco,inversione(a,b,p))
        if (b) velocita = Math.max(velocita,distanza(b,p)*hz/1000)
        a=b; b=p
      }
    }
    if (verifica) {
      assert(picco < ({30:110,60:32,120:9})[hz])
      assert(velocita < 6.8)
    }
    console.log(hz, 'Hz', {picco, velocita})
  }
  const animali = Object.assign(Object.create(Animali.prototype), {
    suolo:()=>0, disegno:{specie:new Map([['aquila',{F,O}]])}
  })
  const {riparti,regia} = prepara(animali)
  const b = riparti()
  let penultima, ultima, piccoVolo = 0, piccoRilascio = 0
  for (let i=0; i<=120; i++) {
    regia.t = i/60
    regia.vola(b,1/60)
    assert(b.C.P.every(Number.isFinite))
    const p = leggi(b.C)
    if (penultima) {
      const scarto = inversione(penultima,ultima,p)
      piccoVolo = Math.max(piccoVolo,scarto)
      if (i===31) piccoRilascio = scarto
    }
    penultima = ultima
    ultima = p
    if (i===30 || i===31 || i===120) console.log('Volo',i,b.C.batte,b.C.w)
    if (i===30) assert(b.C.batte > .79)
    if (i===31) assert(b.C.batte < .79)
  }
  assert(b.C.batte < .02)
  console.log('Animali.vola, mm a 60 Hz', {piccoVolo,piccoRilascio})
  if (verifica) {
    assert(piccoVolo < 24 && piccoRilascio < 17)
    assert(salto < .1 && rilascio < 6 && residuo < 5)
    assert(corsa > 690 && corsa < 700)
  }
}
