// L'interno dell'autobus com'è dopo dieci inverni di sciatori: grana, graffi, impronte, neve sciolta, cartelli; e la luce che entra dai finestrini invece che da ogni parte.
// Qui i pezzi di programma per il materiale di autobus.js e i cartelli incollati. Coordinate del modello: X sinistra, Y su, Z muso.
import * as THREE from 'three'

/** Colore, sporco (velB), ruvido (ruvB) e rilievo in metri (altB) per tipo: 9 pannelli, 10 plastica, 11 vernice gialla, 4 stoffa, 5 pavimento. Solo dentro (inB). */
export const USURA = `
  float altB=0.; if(inB>.5){
    float basso=smoothstep(1.32,.68,vB.y), angolo=1.-vCosa.w, porta=max(1.-smoothstep(.35,1.15,abs(vB.z-3.36)),1.-smoothstep(.5,1.4,abs(vB.z-.35)))*smoothstep(.35,-.75,vB.x);
    if(cheB==9.){ // laminato: puntini in rilievo, fughe con le viti, colature sotto i vetri, segni neri di scarponi e sci
      float su=step(abs(vNB.y),.75), k=vB.z/1.28+.13, sz=abs(fract(k)-.5)*1.28, w=max(fwidth(vB.z),.0008), fuga=(1.-smoothstep(.0016,.0016+w,sz))*step(vB.y,2.83);
      vec2 q=vec2(sz-.022,abs(fract(vB.y/.34)-.5)*.34); float vite=(1.-smoothstep(.0052,.0052+w,length(q)))*su;
      float cola=smoothstep(.55,.80,sB(vec3(vB.z*26.,vB.y*1.3,vB.x*3.)))*smoothstep(1.34,1.20,vB.y)*smoothstep(.70,1.05,vB.y)*su;
      float riga=smoothstep(.71,.76,sB(vec3(vB.x*5.,vB.y*62.,vB.z*4.5)))*basso*su, botta=smoothstep(.70,.74,sB(vec3(vB.x*9.,vB.y*24.,vB.z*13.)+9.))*basso;
      diffuseColor.rgb*=.86+.20*n1; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.38,.31),.16+.10*n2); diffuseColor.rgb*=1.-.80*fuga; diffuseColor.rgb*=1.-.35*vite; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035),clamp(riga*.65+botta*.55,0.,.8));
      velB=.07+.10*n2+.42*basso*smoothstep(.35,.75,n1)+.30*angolo*n1+.32*cola; ruvB=mix(.60,.40,smoothstep(.5,.75,nB(vB*13.)))*(1.-.3*vite); altB=.00022*n3-.0016*fuga-.0004*vite;
    } else if(cheB==10.){ // plastica stampata: grana fitta, graffi chiari, più lucida dove passano le mani
      float gr=nB(vB*310.), l1=abs(nB(vec3(vB.x*7.,vB.y*11.,vB.z*7.)+3.)-.5), l2=abs(nB(vec3(vB.x*15.+vB.y*9.,vB.y*5.,vB.z*9.)+17.)-.5), dove=smoothstep(.50,.66,n1), wl=max(fwidth(vB.y)*9.,.006);
      float graffi=max((1.-smoothstep(wl*.5,wl*1.4,l1))*dove,(1.-smoothstep(wl*.4,wl*1.2,l2))*smoothstep(.46,.30,n1))*fuB; graffi*=.35+.65*step(.45,nB(vB*31.));
      diffuseColor.rgb*=.82+.30*n1; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.31,.32),graffi*.42); velB=.08+.20*smoothstep(.45,.8,n2)+.26*angolo+.22*basso*n1; ruvB=mix(.58,.30,smoothstep(1.55,1.78,vB.y)*.7+.3*smoothstep(.55,.7,n2)); altB=.00030*gr*fuB-.0003*graffi;
    } else if(cheB==11.){ // smalto sui tubi: consumato ad altezza di mano, scheggiato, unto
      float mano=smoothstep(1.02,1.22,vB.y)*smoothstep(1.86,1.62,vB.y)+smoothstep(2.12,2.2,vB.y)*.7, sch=smoothstep(.735,.755,sB(vB*vec3(46.,30.,46.)))*(.35+.65*mano)+smoothstep(.70,.72,sB(vB*vec3(60.,42.,60.)+5.))*smoothstep(.95,.70,vB.y);
      diffuseColor.rgb*=.74+.30*n1; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.10,.105),clamp(sch,0.,.85)); velB=.06+.20*basso+.16*smoothstep(.5,.8,n2); ruvB=mix(.44,.20,mano*smoothstep(.35,.6,n2)); altB=-.0005*sch+.00008*n3;
    } else if(cheB==4.){ // stoffa: pelo consumato dove ci si siede, macchie, aloni
      float uso=smoothstep(.35,.62,n1); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*1.5+.018,.30*uso); diffuseColor.rgb*=1.-.38*smoothstep(.60,.72,sB(vB*5.+21.)); altB=.00045*nB(vB*vec3(260.,260.,260.))*fuB; velB=.05+.12*angolo; ruvB=.97;
    } else if(cheB==5.){ // gomma a granelli: neve portata dentro che si scioglie, pozze, impronte, sale asciutto
      vec3 sc=vec3(hB(floor(vB*165.)),hB(floor(vB*120.)+4.),0.); diffuseColor.rgb=vec3(.060,.064,.068)*(.8+.4*n1)+(step(.90,sc.x)*vec3(.16,.17,.18)+step(.955,sc.y)*vec3(.26,.20,.07))*fuB;
      float corsia=1.-smoothstep(.18,.42,abs(vB.x+.12)), via=max(corsia*.55,porta), acqua=smoothstep(.60,.67,n1*.72+n2*.22+.24*via), bordo=smoothstep(.52,.60,n1*.72+n2*.22+.24*via)*(1.-acqua);
      vec2 g=vec2((vB.x+.12)/.21,vB.z/.37); vec2 id=floor(g); float r1=hB(vec3(id,2.)), r2=hB(vec3(id,7.)); vec2 l=(fract(g)-.5)*vec2(.21,.37)+(vec2(r1,r2)-.5)*vec2(.05,.10); float an=(r2-.5)*.7; l=mat2(cos(an),-sin(an),sin(an),cos(an))*l;
      float suola=(1.-smoothstep(.040,.050,abs(l.x)+.10*l.y*l.y))*(1.-smoothstep(.135,.145,abs(l.y)))*step(.35,fract(l.y*38.+abs(l.x)*9.))*(.2+.8*smoothstep(0.,.012,abs(l.y+.03))), orma=suola*step(1.-.62*via,r1)*smoothstep(.25,.6,n2);
      float neve=smoothstep(.66,.74,n2*.8+.20*porta)*porta*smoothstep(.35,.55,n1);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.32,.30),bordo*.25+.10*n2+orma*.36); diffuseColor.rgb*=1.-.55*acqua; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.70),neve*.85); velB=.30*angolo*n1; ruvB=mix(mix(.80,.055,acqua),.75,neve); altB=(1.-acqua)*(.00035*sc.x*fuB)+.004*neve;
    } else if(cheB==3.){ velB=max(velB,.10+.22*n2*smoothstep(.2,1.,abs(vNB.y))+.25*angolo); diffuseColor.rgb*=.8+.4*n1; altB=.00020*nB(vB*280.)*fuB; }
    else if(cheB==0.){ velB=.05+.18*angolo+.10*smoothstep(.55,.8,n2); }
  }`
/** Il rilievo di altB sulla normale: le derivate stanno fuori da ogni scelta, se no sui bordi sgranano. */
export const RILIEVO = `
  { vec3 pB=-vViewPosition, dxB=dFdx(pB), dyB=dFdy(pB), r1B=cross(dyB,normal), r2B=cross(normal,dxB); float deB=dot(dxB,r1B), ax=dFdx(altB), ay=dFdy(altB); vec3 gB=sign(deB)*(ax*r1B+ay*r2B); vec3 nuB=abs(deB)*normal-gB; if(inB>.5&&dot(nuB,nuB)>1e-24) normal=normalize(mix(normal,normalize(nuB),.85)); }`
/** La luce del giorno entra dai due fianchi e dal parabrezza: chi non li guarda resta in ombra; il cielo azzurro, rimbalzato sui pannelli, scalda. Va dopo la luce indiretta. */
export const LUCE_DENTRO = `
  if(inB>.5){ float faB=0.; for(int i=0;i<2;i++){ vec3 d=vec3((i==0?1.15:-1.15)-vB.x,1.78-vB.y,0.); float l=length(d)+.02; faB+=max(0.,dot(normalize(vNB),d/l)*.8+.2)/(1.+1.1*l*l); }
    float dzB=max(0.,4.-vB.z); faB+=max(0.,normalize(vNB).z*.7+.3)*.9/(1.+.7*dzB*dzB);
    vec3 alB=max(diffuseColor.rgb*(1.-metalnessFactor),vec3(.004)), irB=reflectedLight.indirectDiffuse/alB; float luB=dot(irB,vec3(.3,.59,.11)); irB=mix(irB,luB*vec3(1.05,1.,.93),.66)*(.20+1.55*faB);
    irB+=vec3(1.,.93,.80)*(min(uAcceso.z,.35)+.35*max(0.,uAcceso.z-.35))*(.10+.42*clamp(.35+.65*vNB.y,0.,1.)+.10*(1.-abs(vNB.y))); reflectedLight.indirectDiffuse=irB*alB; reflectedLight.indirectSpecular*=.30+.9*faB; }`

// ───────── I cartelli: una tavola sola, tutti in una maglia
const W = 2048, H = 1024, FO = '"Arial Narrow", system-ui, sans-serif'
/** Le caselle della tavola: [x, y, larghezza, altezza] in punti, e chi le disegna. Nomi e imprese inventati. */
const CARTE = {
  linea: [0, 0, 1240, 330, (c, w, h) => { fondo(c, w, h, '#e9e6da'); c.fillStyle = '#0e4c56'; c.fillRect(0, 0, w, 74); testo(c, '7', 44, 38, 62, '#f0c04a', 800, 'center'); testo(c, 'VALLE – FUNIVIA', 92, 40, 46, '#f4f1e6', 700); testo(c, 'tutti i giorni · ogni 20 minuti', w - 20, 40, 28, '#cfe0df', 400, 'right'); c.strokeStyle = '#0e4c56'; c.lineWidth = 12; c.beginPath(); c.moveTo(60, 270); c.lineTo(w - 60, 270); c.stroke(); ['Stazione', 'Mulino', 'Piazza', 'Scuole', 'Ponte', 'Terme', 'Campo Neve', 'Funivia'].forEach((n, i) => { const x = 60 + i * (w - 120) / 7; c.fillStyle = '#e9e6da'; c.beginPath(); c.arc(x, 270, 15, 0, 7); c.fill(); c.lineWidth = 7; c.stroke(); c.save(); c.translate(x + 6, 238); c.rotate(-0.52); testo(c, n, 0, 0, 36, '#1b2224', 600); c.restore() }) }],
  orario: [0, 340, 380, 520, (c, w, h) => { fondo(c, w, h, '#f2efe6'); testo(c, 'ORARIO INVERNALE', w / 2, 34, 36, '#0e4c56', 800, 'center'); testo(c, 'direzione Funivia', w / 2, 68, 24, '#444', 400, 'center'); for (let r = 0; r < 14; r++) { const y = 100 + r * 29; if (r % 2) { c.fillStyle = '#e0ddcf'; c.fillRect(12, y - 14, w - 24, 28) } testo(c, String(r + 6).padStart(2, '0'), 30, y, 26, '#0e4c56', 800); testo(c, ['05', '25', '45'].slice(0, r > 11 ? 1 : 3).join('    '), 100, y, 24, '#222', 400) } }],
  tariffe: [390, 340, 330, 430, (c, w, h) => { fondo(c, w, h, '#f4f2ea'); c.fillStyle = '#b5331f'; c.fillRect(0, 0, w, 60); testo(c, 'BIGLIETTI', w / 2, 32, 40, '#fff', 800, 'center'); [['Corsa semplice', '1,80'], ['Giornaliero', '5,00'], ['Settimanale', '16,00'], ['Bambini', 'gratis'], ['Cane', '1,00']].forEach(([a, b], i) => { testo(c, a, 18, 100 + i * 46, 29, '#222', 400); testo(c, b, w - 18, 100 + i * 46, 29, '#222', 800, 'right') }); testo(c, 'Senza biglietto: multa 60 €', w / 2, 352, 25, '#b5331f', 700, 'center'); testo(c, 'Con lo skipass si viaggia gratis', w / 2, 394, 23, '#0e4c56', 600, 'center') }],
  parla: [730, 340, 460, 150, (c, w, h) => { fondo(c, w, h, '#f1c232'); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); testo(c, 'NON PARLARE', w / 2, 52, 50, '#1a1a1a', 800, 'center'); testo(c, 'AL CONDUCENTE', w / 2, 104, 46, '#1a1a1a', 800, 'center') }],
  sci: [730, 500, 460, 150, (c, w, h) => { fondo(c, w, h, '#1d5d9b'); testo(c, 'SCI E TAVOLE', w / 2, 50, 48, '#fff', 800, 'center'); testo(c, 'nella gerla, dietro', w / 2, 104, 38, '#fff', 500, 'center') }],
  reggersi: [730, 660, 460, 130, (c, w, h) => { fondo(c, w, h, '#f4f2ea'); testo(c, 'Reggersi alle maniglie', w / 2, 44, 40, '#222', 700, 'center'); testo(c, 'Please hold on · Bitte festhalten', w / 2, 92, 28, '#444', 400, 'center') }],
  adesivo: [1200, 340, 210, 210, (c, w) => { c.fillStyle = '#e9e4d2'; c.beginPath(); c.arc(w / 2, w / 2, 100, 0, 7); c.fill(); c.fillStyle = '#c4472b'; c.beginPath(); c.arc(w / 2, w / 2, 90, 0, 7); c.fill(); c.fillStyle = '#f3efe2'; c.beginPath(); c.moveTo(34, 146); c.lineTo(84, 62); c.lineTo(112, 104); c.lineTo(134, 78); c.lineTo(178, 146); c.fill(); testo(c, 'FUORI PISTA', w / 2, 168, 22, '#f3efe2', 800, 'center') }],
  strappo: [1420, 340, 210, 150, (c, w, h) => { c.fillStyle = '#d9d4c6'; c.beginPath(); c.moveTo(8, 20); for (let i = 0; i < 12; i++) c.lineTo(20 + i * 16, 12 + 14 * caso(i)); for (let i = 0; i < 9; i++) c.lineTo(196 - 60 * caso(i + 20), 26 + i * 13); for (let i = 0; i < 9; i++) c.lineTo(150 - i * 16, 130 - 40 * caso(i + 40)); c.fill() }],
  scritta1: [1200, 560, 420, 150, (c, w, h) => { c.globalAlpha = 0.8; c.save(); c.rotate(-0.06); c.font = 'italic 700 84px "Segoe Print", cursive'; c.fillStyle = '#12151c'; c.fillText('Teo + Gaia', 10, 104); c.restore(); c.globalAlpha = 1 }],
  scritta2: [1200, 720, 420, 130, (c) => { c.globalAlpha = 0.7; c.strokeStyle = '#c9cdd0'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 26; i++) c.lineTo(20 + i * 14, 60 + 44 * Math.sin(i * 1.9) * caso(i + 3)); c.stroke(); c.globalAlpha = 1 }],
  biglietto: [1640, 340, 90, 170, (c, w, h) => { fondo(c, w, h, '#ddd8c8'); c.fillStyle = '#8a857a'; for (let i = 0; i < 7; i++) c.fillRect(12, 20 + i * 19, 30 + 36 * caso(i + 60), 6) }],
  uscita: [1640, 520, 390, 130, (c, w, h) => { fondo(c, w, h, '#1f7a45'); testo(c, 'USCITA', w / 2, h / 2 + 3, 82, '#fff', 800, 'center') }],
  fumo: [1740, 340, 170, 170, (c, w) => { fondo(c, w, w, '#f4f2ea'); c.strokeStyle = '#c0281c'; c.lineWidth = 15; c.beginPath(); c.arc(w / 2, w / 2, 62, 0, 7); c.stroke(); c.fillStyle = '#1a1a1a'; c.fillRect(44, 82, 72, 13); c.beginPath(); c.moveTo(42, 42); c.lineTo(128, 128); c.stroke() }],
  pub1: [1250, 0, 798, 160, (c, w, h) => { fondo(c, w, h, '#23404b'); monti(c, w, h, '#dfe7ea', '#7e9aa3'); testo(c, 'RIFUGIO BELVEDERE', 28, 56, 60, '#f7f3e4', 800); testo(c, 'polenta, canederli e una terrazza al sole', 30, 112, 32, '#f0c04a', 500) }],
  pub2: [1250, 170, 798, 160, (c, w, h) => { fondo(c, w, h, '#c9402a'); testo(c, 'NOLEGGIO DA NINO', 28, 58, 62, '#fff', 800); testo(c, 'sci affilati stanotte, pronti stamattina', 30, 114, 33, '#ffe2bd', 500); c.fillStyle = '#f7f3e4'; c.save(); c.translate(w - 90, h / 2); c.rotate(0.5); c.fillRect(-16, -90, 12, 180); c.fillRect(6, -90, 12, 180); c.restore() }],
  pub3: [0, 868, 798, 156, (c, w, h) => { fondo(c, w, h, '#e7dcc0'); testo(c, 'TERME DI VALLE', 28, 56, 60, '#7a3b2a', 800); testo(c, 'fuori meno dieci, dentro trentasei', 30, 110, 34, '#0e4c56', 500); c.strokeStyle = '#0e4c56'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 0; x < 150; x += 6) c.lineTo(w - 180 + x, 50 + i * 28 + 9 * Math.sin(x / 12)); c.stroke() } }],
  pub4: [808, 868, 798, 156, (c, w, h) => { fondo(c, w, h, '#2b2f55'); testo(c, 'SCUOLA DI SCI', 28, 56, 62, '#f7f3e4', 800); testo(c, 'la prima curva è la più difficile', 30, 110, 34, '#9fd0e6', 500); monti(c, w, h, '#f7f3e4', '#8f97c4') }],
}
const caso = (a) => { const n = Math.sin(a * 127.1) * 43758.5453; return n - Math.floor(n) }
function testo(c, t, x, y, px, col, peso = 600, lato = 'left') { c.font = `${peso} ${px}px ${FO}`; c.fillStyle = col; c.textAlign = lato; c.textBaseline = 'middle'; c.fillText(t, x, y) }
function fondo(c, w, h, col) { c.fillStyle = col; c.fillRect(0, 0, w, h) }
function monti(c, w, h, a, b) { for (const [col, x, k] of [[b, w - 330, 0.72], [a, w - 220, 0.9]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 90, h * (1 - k)); c.lineTo(x + 130, h * (1.25 - k)); c.lineTo(x + 165, h * (1.12 - k)); c.lineTo(x + 240, h); c.fill() } }
/** Sbiadito dal sole, unto, con gli angoli che si alzano: nessun foglio resta nuovo. */
function invecchia(c, w, h, s) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(150,140,118,.17)'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${i % 3 ? '60,52,40' : '235,232,222'},${0.05 + 0.10 * caso(s + i)})`; c.beginPath(); c.ellipse(w * caso(s + i * 3), h * caso(s + i * 5), 4 + 60 * caso(s + i * 7), 2 + 14 * caso(s + i * 11), 3 * caso(s + i), 0, 7); c.fill() } c.strokeStyle = 'rgba(240,238,230,.5)'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const x = w * caso(s + i * 13), y = h * caso(s + i * 17); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 * (caso(s + i) - 0.5), y + 60 * (caso(s + i + 9) - 0.5)); c.stroke() } c.globalCompositeOperation = 'source-over' }

/** Dove stanno: casella, centro, larghezza in metri, da che parte guardano (giro attorno a Y, inclinazione, storto). */
function posti() {
  const PI = Math.PI, L = [['linea', 0.63, 1.445, 2.5585, 0.64, PI], ['orario', 0.33, 1.125, 2.5585, 0.21, PI, 0, 0.012], ['tariffe', 0.58, 1.155, 2.5585, 0.17, PI, 0, -0.02], ['parla', 0.83, 1.265, 2.5585, 0.22, PI], ['adesivo', 0.76, 0.955, 2.5585, 0.085, PI, 0, 0.3], ['strappo', 0.24, 0.92, 2.5585, 0.10, PI, 0, 0.1], ['scritta2', 0.52, 0.91, 2.5583, 0.20, PI, 0, -0.1], ['fumo', 1.05, 1.27, 2.5585, 0.07, PI]]
  for (const s of [1, -1]) ['pub1', 'pub3', 'pub2', 'pub4', 'pub1', 'pub2', 'pub3'].forEach((n, i) => { const z = -3.35 + i * 0.86 + (s < 0 ? 0.31 : 0); if (z < 2.4 && !(s < 0 && (Math.abs(z - 0.35) < 0.75)) && caso(i + s * 9) > 0.12) L.push([s < 0 ? ['pub2', 'pub4', 'pub3', 'pub1'][i % 4] : n, s * 1.1055, 2.365, z, 0.70, -s * PI / 2, 0.10, 0.006 * (caso(i) - 0.5)]) })
  L.push(['uscita', -1.105, 2.445, 0.35, 0.20, PI / 2, 0.1], ['sci', -1.105, 2.445, 0.72, 0.17, PI / 2, 0.1], ['reggersi', 1.141, 1.255, 1.26, 0.19, -PI / 2], ['adesivo', 1.140, 1.12, -0.60, 0.08, -PI / 2, 0, 0.5], ['scritta1', 1.138, 1.10, -1.95, 0.24, -PI / 2, 0, 0.05], ['strappo', -1.140, 1.10, -0.70, 0.12, PI / 2], ['fumo', -1.105, 2.445, -0.02, 0.085, PI / 2, 0.1])
  for (const [n, x, z, y, w, st] of [['scritta1', 0.38, 1.15, 1.46, 0.17, -0.05], ['adesivo', 0.38, -0.55, 1.50, 0.075, 0.4], ['scritta2', 0.80, 0.3, 1.44, 0.18, 0.1], ['strappo', 0.38, 2.0, 1.36, 0.10, 0.2], ['adesivo', -0.38, -1.6, 1.38, 0.08, -0.6], ['scritta2', 0.38, -1.4, 1.50, 0.16, 0.3], ['scritta1', -0.80, -0.75, 1.42, 0.16, 0.08]]) L.push([n, x, y, z - 0.229 - (y - 1.165) * 0.165 - 0.0135, w, PI, -0.165, st])
  for (const [x, z, g] of [[-0.28, 1.62, 0.7], [0.06, -0.9, 2.1], [-0.5, 2.5, 4.4], [0.1, -2.6, 5.2]]) L.push(['biglietto', x, 0.6515, z, 0.045, g, -PI / 2]); return L
}
/** La maglia di tutti i cartelli. `u` = le luci dell'autobus. */
export function cartelli(u) {
  const tela = document.createElement('canvas'); tela.width = W; tela.height = H; const c = tela.getContext('2d'); let s = 0
  for (const [x, y, w, h, fa] of Object.values(CARTE)) { const t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); fa(q, w, h); invecchia(q, w, h, ++s * 31); c.drawImage(t, x, y) }
  const map = new THREE.CanvasTexture(tela); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  const P = [], N = [], T = [], I = [], M = new THREE.Matrix4(), E = new THREE.Euler(), p = new THREE.Vector3(), Z = new THREE.Vector3()
  for (const [nome, x, y, z, larga, giro, pende = 0, storto = 0] of posti()) { const [a, b, w, h] = CARTE[nome], k = P.length / 3, alta = larga * h / w; M.makeRotationFromEuler(E.set(pende, giro, storto, 'YXZ')); Z.set(0, 0, 1).transformDirection(M); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.set(i * larga / 2, j * alta / 2, 0).applyMatrix4(M); P.push(p.x + x, p.y + y, p.z + z); N.push(Z.x, Z.y, Z.z); T.push((a + (i + 1) / 2 * w) / W, 1 - (b + (1 - j) / 2 * h) / H) } I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I)
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.name = 'autobus-cartelli'
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; varying vec3 vNB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position; vNB=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; varying vec3 vNB; uniform vec4 uAcceso; const float inB=1.;').replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${LUCE_DENTRO}`) }
  m.customProgramCacheKey = () => 'autobus-cartelli-1'; const o = new THREE.Mesh(g, m); o.name = 'cartelli'; o.receiveShadow = true; o.renderOrder = 1; return o
}
