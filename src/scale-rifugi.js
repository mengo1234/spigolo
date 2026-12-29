// Accesso dal sentiero al piazzale. Quota della neve locale in metri, misurata
// dopo aver spianato e appoggiato il rifugio. A Midls si scende verso la casa.
export function scalaRifugio(C, M, { SASSO, cuscino }, a, b, z, y, piano, recinto, { quota = .1, tubo = false, pilastro = 0 } = {}) {
  const sale = quota > y, h = sale ? y : y - .012
  const n = Math.max(1, Math.ceil(Math.abs(h - quota) / .19)), alzata = (quota - h) / n
  const passo = n === 1 || sale ? .48 : n === 2 ? .39 : .33, lungo = passo * n
  const pianoAl = k => h + (k + (sale ? 1 : 0)) * alzata
  const parapetto = recinto && Math.abs(y - quota) > .25
  const assi = piano.base.userData.tipo === 'legno'
  const lastra = { ...piano, base: SASSO, mosso: .09, neve: .23 }
  const fondo = Math.min(quota, y) - .22, mezzo = (b-a) / 2, l = mezzo + (pilastro ? .18 : parapetto ? .14 : .02)
  const seme = C.n, commesse = C.nc
  C.entro((a+b)/2, 0, z, 0, () => C.senza(() => {
    for (let k = 0; k < n; k++) {
      // Dal lato a monte la neve arriva già sopra la soglia. Si parte
      // una pedata prima del bordo, poi un pianerottolo di due pedate.
      const retro = (sale ? k-1 : k) * passo
      const t = pianoAl(k), profondita = sale && k === n-1 ? 2*passo : passo
      const avanti = retro + profondita
      const sp = assi ? .052 : .066, s = sale ? -1 : 1
      // Basamento interrato e alzata rientrante. La pedata copre la fuga e
      // sporge sul lato a valle. Le assi poggiano su una fascia di larice.
      const sotto = t-sp, r = retro + (sale ? .015 : -.015), fine = avanti + (sale ? .015 : -.015)
      C.asta([.018-l,(sotto+fondo)/2,(r+fine)/2], [l-.018,(sotto+fondo)/2,(r+fine)/2],
        fine-r, sotto-fondo, assi ? M.nero : M.pietraScura)
      const battuta = (sale ? retro : avanti) + s*.005
      if (assi) {
        const z = battuta-s*.018, dy = Math.abs(alzata)-sp+.025
        C.asta([.015-l,sotto-dy/2,z], [l-.015,sotto-dy/2,z], .026, dy, M.vecchioP)
        for (let i=0; i<Math.round(2*profondita/passo); i++) {
          const z = retro + passo * (.25+i*.5) + s*.005
          C.smussa([-l,t-sp/2,z], [l,t-sp/2,z], passo*.5-.005, sp, piano, .005)
        }
      } else {
        const blocchi = Math.ceil(2*l / .94), p = 2*l/blocchi, z = (retro+avanti)*.5+s*.005
        for (let i=0; i<blocchi; i++) C.smussa([i*p-l+.002,t-sp/2,z], [(i+1)*p-l-.002,t-sp/2,z],
          profondita-.004, sp, lastra, .007)
      }
      C.in(1, () => {
        // Giunto in ombra e profilo antisdrucciolo con due nervature.
        const za = battuta - s*.05, d = mezzo - .11
        C.scatola(2*l-.038,.013,.012,M.ferroA,0,sotto-.006,battuta-s*.016)
        C.scatola(2*d,.004,.046,M.lamiera,0,t+.001,za)
        for (const v of [-1,1]) {
          C.scatola(2*d-.12,.003,.006,M.zinco,0,t+.004,za+v*.012)
          const x = v*(d-.032)
          C.tondo([x,t+.002,za],[x,t+.005,za],.008,M.inox,6)
          if (assi) {
            for (let u=.25; u<profondita/passo; u+=.5) C.tondo([v*(mezzo-.054),t-.001,retro+u*passo],
              [v*(mezzo-.054),t+.002,retro+u*passo],.008,M.zinco,6)
          }
          // Piccoli accumuli sugli angoli meno calpestati.
          const ondula = Math.sin(29*k+v)
          cuscino(C, M, .174+.047*ondula, .032+.008*ondula, .56*profondita,
            v*(l-.115), t-.007, retro+profondita*(v<0 ? .43 : .34), ondula*.11)
        }
      })
    }
    if (parapetto) {
      // Asse dei montanti laterali o attacco alla faccia del pilastro di pietra.
      const basso = pianoAl(n-1), dist = lungo-.117
      for (const v of [-1,1]) {
        const x = v*(mezzo + (pilastro ? .09 : .05)), alto = recinto.alto ?? 1
        const metallo = tubo || recinto.tipo === 'vetro' || recinto.tipo === 'sasso', ferro = tubo ? M.inox : recinto.tipo === 'sasso' ? recinto.legno : M.ferro
        const p = [x, y+alto, pilastro || .02], q = [x, basso+alto-.04, dist]
        if (metallo) {
          tuboPiegato(C,M,p,q,ferro)
          C.tondo([x,basso,dist],[x,q[1]-.074,dist],.027,ferro,12,.027,false)
          for (const h of [.31,.63]) C.tondo([x,p[1]-h,0],[x,q[1]-h,dist],.012,M.zinco,6,.012,false)
        } else {
          C.smussa([x,basso,dist],[x,q[1],dist],.097,.098,recinto.legno,.006)
          const dz=.106, dy=(q[1]-p[1])*dz/(dist-p[2])
          C.smussa(p,[x,q[1]+dy,dist+dz],.097,.078,recinto.legno,.012)
          for (const h of [.31,.61]) C.asta([x,p[1]-h,pilastro],[x,q[1]-h,dist],.046,.089,recinto.m)
          C.in(1, () => {
            if (pilastro) for (const h of [0,.31,.61]) {
              C.scatola(.12,.164,.014,M.ferro,x,p[1]-h,pilastro+.005)
              C.tondo([x,p[1]-h-.064,pilastro+.012],[x,p[1]-h-.064,pilastro+.02],.011,M.inox,6)
            }
            for (const h of [.31,.61]) {
              C.tondo([x,q[1]-h,dist+.048], [x,q[1]-h,dist+.055],.017,M.ferro,10)
              C.tondo([x,q[1]-h,dist+.055], [x,q[1]-h,dist+.061],.01,M.zinco,6)
            }
          })
        }
        C.in(1, () => {
          // Piastra tassellata nel gradino, bicchiere o collare di innesto.
          C.scatola(.134,.014,.165,M.ferro,x,basso+.007,dist)
          if (metallo) C.tondo([x,basso+.014,dist],[x,basso+.077,dist],.048,M.zinco,10,.032)
          else C.scatola(.105,.108,.106,M.lamiera,x,basso+.068,dist)
          for (const d of [-1,1]) C.tondo([x+d*.046,basso+.014,dist+.067],[x+d*.046,basso+.022,dist+.067],.009,M.inox,6)
        })
      }
    }
  }))
  // Lascia invariati i semi assegnati ai pezzi che seguivano i tre blocchi.
  C.n = seme+3
  if (!C.zitto && C.gruppo < 2) C.nc = commesse+3
}

// Un tubo continuo senza sfere agli snodi. Raggio di piega 74 mm.
// Al cambio di tangente si riusa l'anello precedente, evitando fessure.
function tuboPiegato(C,M,p,q,m) {
  const [x,y,z] = p, [,h,d] = q, R = .074, r = .027
  const dz = d-z-R, dy = h-y-R
  const inizio = Math.atan2(dy,dz) + Math.asin(R/Math.hypot(dy,dz))
  const F = C.foglio(m), c = C.tinta(m)
  let ultimo
  function anello(cy,cz,t,u) {
    const punti = [], normali = []
    for (let i=0; i<12; i++) {
      const a=i*Math.PI/6, nx=Math.cos(a), ny=Math.sin(a)*Math.cos(t), nz=-Math.sin(a)*Math.sin(t)
      punti.push([x+r*nx,cy+r*ny,cz+r*nz])
      normali.push([nx,ny,nz])
    }
    if (ultimo) for (let i=0; i<12; i++) {
      const j=(i+1)%12, v=i/12, w=v+1/12, A=ultimo.punti, B=ultimo.normali
      C.tri(F,c,A[i],A[j],punti[j],B[i],B[j],normali[j],[ultimo.u,v],[ultimo.u,w],[u,w])
      C.tri(F,c,A[i],punti[j],punti[i],B[i],normali[j],normali[i],[ultimo.u,v],[u,w],[u,v])
    }
    ultimo={punti,normali,u}
  }
  anello(y,z,inizio,0)
  for (let i=0; i<=5; i++) {
    const t=inizio-(Math.PI/2+inizio)*i/5
    anello(h-R+R*Math.cos(t),d-R-R*Math.sin(t),t,d-R+R*(inizio-t))
  }
}
