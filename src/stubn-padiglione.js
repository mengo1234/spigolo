// Il padiglione a vetri dello Stub'n, l'ottagono con la lanterna e la guglia accanto alla casa. Posto e misure ricavati riportando
// in pianta la veduta aerea 42 del panorama (raggio 4,5 m, a 10 m dallo spigolo della casa); forme dalla veduta 38. Nessuna immagine copiata.
import * as THREE from 'three'

const PI = Math.PI, LATI = 8, META = PI / LATI
/** `porta` è il lato con le ante, `pannelli` i lati col tetto cieco. Il centro è l'origine, il pavimento a 0,5. */
export function* padiglione(C, M, { r = 4.3, porta = 0, pannelli = [3, 4, 5], ambra }) {
  const oliva = M.T('metallo', 0x9b9581, { neve: 0.12 }), beige = M.T('metallo', 0xa79a86, { neve: 0.55 }), bianco = { ...M.bianco, neve: 0.1 }, verde = M.T('metallo', 0x394342, { neve: 0.12 }), assi = { ...ambra, vert: true, neve: 0.1 }
  const t = Math.tan(META), P = (R, y, s) => [s * R * t, y, R], L = 2 * r * t, G = 3.12, su = 5.55, rl = 1.02 // gronda, piede della lanterna e suo raggio
  C.impronta(0, 0, 2 * r + 0.5, 2 * r + 0.5, META)
  C.tondo([0, -4.4, 0], [0, 0.46, 0], (r + 0.5) / Math.cos(META), M.conci, LATI * 3); C.tondo([0, 0.46, 0], [0, 0.5, 0], (r + 0.42) / Math.cos(META), M.lastre, LATI * 3)
  yield
  for (let k = 0; k < LATI; k++) {
    const apre = k === porta, cieco = pannelli.includes(k), base = apre ? 0.52 : 1.42
    C.entro(0, 0, 0, k * 2 * META, () => {
      // tre specchiature per lato, telaio bianco; sotto il davanzale le tavole di larice
      C.asta(P(r, 0.56, -1), P(r, 0.56, 1), 0.16, 0.14, oliva); C.asta(P(r, G - 0.1, -1), P(r, G - 0.1, 1), 0.16, 0.24, oliva)
      const a = L / 2 - 0.16, p = 2 * a / 3
      if (!apre) { C.scatola(2 * a, 0.78, 0.08, assi, 0, 1.0, r - 0.02); C.scatola(2 * a + 0.04, 0.07, 0.22, bianco, 0, 1.41, r + 0.03) }
      for (let j = 0; j < 3; j++) {
        const x0 = -a + j * p + 0.035, x1 = x0 + p - 0.07
        C.quad(M.lastra, [x0, base, r], [x1, base, r], [x1, G - 0.22, r], [x0, G - 0.22, r])
        for (const x of [x0, x1]) C.asta([x, base, r + 0.015], [x, G - 0.2, r + 0.015], 0.085, 0.09, bianco, [0, 0, 1])
        for (const y of [base + 0.05, G - 0.25]) C.asta([x0, y, r + 0.015], [x1, y, r + 0.015], 0.085, 0.1, bianco)
      }
      if (apre) C.in(1, () => { for (const l of [-1, 1]) { const x = l * (p / 2 - 0.13); C.tondo([x, 1.3, r + 0.13], [x, 1.86, r + 0.13], 0.018, M.inox, 7); for (const y of [1.36, 1.8]) C.tondo([x, y, r + 0.03], [x, y, r + 0.13], 0.012, M.inox, 6) } C.scatola(1.6, 0.03, 0.8, { ...M.vimini, neve: 0 }, 0, 0.53, r + 0.34) })
      if (apre) C.soglia(0, 0.5, r, 1.8)
      // la falda: tre vetri fra i travetti, oppure il pannello di lamiera con le coste e la neve rimasta
      const g = r + 0.42, m = cieco ? beige : M.T('metallo', 0x46627e, { neve: 0.1 }), F = (u, v, h = 0) => { const R = g + (rl - g) * v; return [u * R * t, G + (su - G) * v + h, R] }
      C.quad(m, F(-1, 0), F(1, 0), F(1, 1), F(-1, 1)); C.quad(M.miele, F(-1, 1, -0.05), F(1, 1, -0.05), F(1, 0, -0.05), F(-1, 0, -0.05))
      for (const u of [-1 / 3, 1 / 3]) C.asta(F(u, 0, 0.03), F(u, 0.985, 0.03), 0.055, 0.07, cieco ? beige : bianco)
      C.asta(F(-1, 0, 0.02), F(-1, 1, 0.02), 0.13, 0.12, oliva)
      C.asta(F(-1, 0.5, 0.025), F(1, 0.5, 0.025), 0.05, 0.05, cieco ? beige : bianco)
      C.asta(F(-1, 0, -0.03), F(1, 0, -0.03), 0.1, 0.16, oliva)
      if (cieco) C.metti(falda(t, F), M.neve)
      C.in(1, () => { C.tondo(F(-1, -0.02, -0.12), F(1, -0.02, -0.12), 0.06, M.zinco, 7) })
      // la lanterna: due finestre per lato fra cornici bianche, la gronda e il cappello
      C.asta(P(rl, su, -1), P(rl, su, 1), 0.12, 0.26, oliva); C.asta(P(rl, su + 1.05, -1), P(rl, su + 1.05, 1), 0.1, 0.16, bianco)
      C.quad(M.vetro, P(rl - 0.02, su + 0.1, -1), P(rl - 0.02, su + 0.1, 1), P(rl - 0.02, su + 1, 1), P(rl - 0.02, su + 1, -1), [[0.3, 0.39], [0.36, 0.39], [0.36, 0.46], [0.3, 0.46]])
      for (const u of [-1, 0]) C.asta([u * rl * t, su + 0.1, rl], [u * rl * t, su + 1, rl], 0.09, 0.09, bianco)
      const h0 = su + 1.1, h1 = su + 1.55, rg = rl + 0.34, rs = 0.52
      C.quad(beige, P(rg, h0, -1), P(rg, h0, 1), P(rs, h1, 1), P(rs, h1, -1)); C.quad(bianco, P(rl, h0 - 0.01, -1), P(rl, h0 - 0.01, 1), P(rg, h0 - 0.01, 1), P(rg, h0 - 0.01, -1))
      C.asta(P(rg, h0 - 0.03, -1), P(rg, h0 - 0.03, 1), 0.07, 0.15, bianco); C.asta(P(rg, h0 + 0.03, -1), P(rs, h1 + 0.03, -1), 0.06, 0.06, bianco)
      // La parte scura si restringe prima del puntale chiaro. I coprigiunti
      // seguono la piega della lamiera senza convergere tutti nello stesso punto.
      const profilo = [[rs, h1], [.37, 7.79], [.19, 9.38], [.045, 10.7]]
      for (let i=0;i<profilo.length-1;i++) {
        const [ra,ya] = profilo[i], [rb,yb] = profilo[i+1]
        C.quad(i===2 ? bianco : verde, P(ra,ya,-1), P(ra,ya,1), P(rb,yb,1), P(rb,yb,-1))
        if (i<2) C.asta(P(ra+.012,ya,-1), P(rb+.012,yb,-1), .053, .038, bianco, [0,0,1])
      }
      // Sotto la falda, dal montante di spigolo alla trave della lanterna.
      C.asta([-(r-.06)*t, G-.025, r-.06], P(rl, su-.16, -1), .14, .20, M.vecchio)
      C.asta(P(rs + 0.02, h1 + 0.02, -1), P(rs + 0.02, h1 + 0.02, 1), 0.08, 0.1, bianco)
    })
    // il costolone d'acciaio sullo spigolo: due lame inclinate con i fori tondi
    C.entro(0, 0, 0, (2 * k + 1) * META, () => {
      const R = r / Math.cos(META), A = [0, 0.5, R + 0.44], B = [0, G + 0.02, R + 0.06]
      C.asta([0, 0.5, R - 0.02], [0, G, R - 0.02], 0.15, 0.13, oliva, [0, 0, 1]); C.asta(A, B, 0.075, 0.13, oliva, [0, 0, 1])
      C.scatola(0.24, 0.05, 0.6, oliva, 0, 0.525, R + 0.3)
      C.in(1, () => { for (let j = 1; j < 5; j++) { const v = j / 5.4, z = R + 0.42 - 0.38 * v, y = 0.5 + (G - 0.5) * v; C.asta([0, y, R + 0.03], [0, y, z], 0.03, 0.14, oliva); for (const l of [-1, 1]) C.tondo([l * 0.079, y, R - 0.02], [l * 0.082, y, R - 0.02], 0.036, M.buio, 10) } })
    })
    if (k % 2) yield
  }
  C.tondo([0,10.68,0],[0,10.73,0],.049,bianco,8,.025)
  // sotto la guglia: la trave ad anello, il banco tondo di legno con le bottiglie, le lampade; in cima il galletto
  C.metti(new THREE.TorusGeometry(rl + 0.05, 0.09, 6, 24).rotateX(PI / 2), M.miele, 0, su - 0.12, 0)
  yield
  const polare = (a,y,raggio) => [Math.sin(a)*raggio,y,Math.cos(a)*raggio]
  // Corona sospesa ai quattro tiranti. Ogni cavo scende da un nodo
  // della corona, a 1,60 m dal centro, anziché interrompersi sotto il tetto.
  const nodo = i => polare(.3+i*PI/6, su-1.1, 1.6)
  for (let i=0;i<12;i++) {
    C.asta(nodo(i), nodo(i+1), .072, .095, M.ferroA)
    if (i%3===0) C.tondo(nodo(i), polare(.3+i*PI/6,su-.12,rl+.05), .022, M.ferroA, 6)
  }

  // Banco stimato: zoccolo arretrato, fronte a doghe su ventiquattro
  // facce e piano col bordo smussato. Invariati l'aggetto e la quota delle bottiglie.
  // Era un tronco solo di tre metri e mezzo: la vena di un'asse girava tutt'attorno e macchiava il fronte a triangoli.
  // Adesso ogni faccia è un pannello di assi in piedi, tutte della stessa tinta, e i piani sono tavole parallele.
  const rovere = {...ambra, neve:0, vert:true}, scuro = {...M.vecchio, neve:0}, piano = {...M.miele, neve:0}
  const giro = (m,n,r0,y0,r1,y1) => { const col = C.tinta(m); for (let i=0;i<n;i++) { const a = i*2*PI/n, b = (i+1)*2*PI/n; C.quad(m,polare(a,y0,r0),polare(b,y0,r0),polare(b,y1,r1),polare(a,y1,r1),null,col) } }
  const disco = (m,n,r,y) => {
    const F = C.foglio(m), col = C.tinta(m), q = m.base.userData.metri, su = [0,1,0], P = Array.from({length:n},(_,i)=>polare(i*2*PI/n,y,r)), u = v => [v[0]/q,v[2]/q]
    for (let i=0;i<n;i++) { const a = P[i], b = P[(i+1)%n], c = [0,y,0]; C.tri(F,col,c,a,b,su,su,su,u(c),u(a),u(b)) }
    C.segna({k:'piano',tipo:'legno',vert:false,col,N:su,p:P})
  }
  giro({...scuro,vert:true},24,1.56,.5,1.56,.66)
  giro(scuro,24,1.56,.66,1.69,.66) // sotto lo sbalzo
  giro(rovere,24,1.69,.66,1.69,1.48)
  giro(scuro,24,1.69,1.48,1.84,1.48); giro(scuro,24,1.84,1.48,1.84,1.52)
  giro(piano,24,1.84,1.52,1.95,1.52); giro(piano,24,1.95,1.52,1.95,1.58); giro(piano,24,1.95,1.58,1.93,1.6)
  disco(piano,24,1.93,1.6)
  giro({...scuro,vert:true},12,.5,1.6,.5,2.3)
  giro(piano,14,.5,2.3,.72,2.3); giro(piano,14,.72,2.3,.72,2.34); disco(piano,14,.72,2.34)
  C.in(1,()=>{
    for (let i=0;i<24;i++) {
      const w = i*PI/12
      C.asta(polare(w,.66,1.69),polare(w,1.48,1.69),.045,.04,M.vecchio,polare(w,0,1))
      C.tondo(polare(w,.71,1.84),polare(w+PI/12,.71,1.84),.026,M.ottone,6,.026,false)
      if (i%3===0) C.tondo(polare(w,.71,1.66),polare(w,.71,1.84),.021,M.ferroA,6)
    }
  })
  yield
  C.in(1, () => {
    for (let k = 0; k < 16; k++) { const w = k * 2 * PI / 16, q = k % 2 ? 0.62 : 1.2, y = k % 2 ? 2.34 : 1.6, m = [M.verdone, M.ottone, M.terracotta, M.bianco][k % 4]; C.tondo([Math.sin(w) * q, y, Math.cos(w) * q], [Math.sin(w) * q, y + 0.2, Math.cos(w) * q], 0.038, m, 7); C.tondo([Math.sin(w) * q, y + 0.2, Math.cos(w) * q], [Math.sin(w) * q, y + 0.3, Math.cos(w) * q], 0.034, m, 7, 0.013) }
    for (let k = 0; k < 6; k++) { const w = k * PI / 3 + 0.3; C.tondo(nodo(2*k), [Math.sin(w) * 1.6, 2.86, Math.cos(w) * 1.6], 0.008, M.ferroA, 5); C.tondo([Math.sin(w) * 1.6, 2.86, Math.cos(w) * 1.6], [Math.sin(w) * 1.6, 2.68, Math.cos(w) * 1.6], 0.05, M.ferroA, 12, 0.17, false); C.scatola(0.12, 0.05, 0.12, M.luce, Math.sin(w) * 1.6, 2.7, Math.cos(w) * 1.6) }
    C.tondo([0, 10.6, 0], [0, 11.5, 0], 0.022, M.ferroA, 7); C.metti(new THREE.SphereGeometry(0.1, 12, 8), M.ottone, 0, 10.85, 0)
    C.scatola(0.62, 0.14, 0.025, M.vermiglio, 0.04, 11.3, 0); C.scatola(0.2, 0.26, 0.026, M.bianco, -0.26, 11.42, 0); C.scatola(0.16, 0.2, 0.026, M.vermiglio, 0.34, 11.44, 0)
  })
  for (const [w, q] of [[0.5, 2.5], [1.5, 2.6], [2.9, 2.5], [4.2, 2.6], [5.4, 2.5]]) C.persona(Math.sin(w) * q, 0.5, Math.cos(w) * q, Math.floor(w * 9), false, w + PI)
}
/** La neve rimasta sui pannelli: un cuscino che si assottiglia verso i bordi. */
function falda(t, F) {
  const N = 6, K = 5, p = [], i = []
  for (let b = 0; b <= K; b++) for (let a = 0; a <= N; a++) { const u = -0.93 + 1.86 * a / N, v = 0.03 + 0.62 * b / K, bordo = Math.min(1, 3.2 * Math.min(a / N, 1 - a / N, b / K + 0.12, 1 - b / K)); p.push(...F(u, v + 0.05 * Math.sin(a * 2.1), 0.012 + 0.17 * Math.sqrt(bordo))) }
  for (let b = 0; b < K; b++) for (let a = 0; a < N; a++) { const q = b * (N + 1) + a; i.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g
}
