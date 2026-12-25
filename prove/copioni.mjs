// I movimenti dell'attore per le registrazioni. Ognuno comincia dritto con le mani avanti (1,5 s) e poi in posizione da sci (fino a 4 s): è la calibrazione.
const PREMESSA = `const liscia=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)}, SU={sopraS:[-0.42,-0.78,0.46],sottoS:[0.02,0.12,0.99],sopraD:[0.42,-0.78,0.46],sottoD:[-0.02,0.12,0.99]};
const passa=(k)=>({piega:4+46*k,bustoAvanti:2+25*k,braccia:structuredClone(SU)}); if(t<4)return passa(liscia(1.5,2.3,t)); t-=4; const onda=(hz)=>Math.sin(2*Math.PI*hz*t)*liscia(0,0.4,t), gradini=(v,d=1.1,m=0.3)=>{const i=Math.min(v.length-1,Math.floor(t/d)),k=liscia(0,m,t-i*d);return (v[i-1]??v[0])+(v[i]-(v[i-1]??v[0]))*k};`
export const INIZIO = 4000 // ms: da qui in poi conta
const c = (corpo) => `${PREMESSA} ${corpo}`
const chinata = (k, v) => c(`return{piega:50,bustoAvanti:gradini(${v},1.3)}`).replace('2+25*k', `2+${k}*k`)
// da qui: in piedi, u = secondi dentro il cenno, q = quanto è entrato (0..1), i = quale
const CENNI = `const i=Math.min(5,Math.floor(t/3)),u=t-i*3,q=liscia(0.3,0.75,u)*(1-liscia(1.9,2.3,u)),G=structuredClone(SU),mix=(a,b)=>a.map((v,k)=>v+(b[k]-v)*q),D={piega:12,bustoAvanti:6,braccia:G};
const alza=(l,x)=>{const s=l==='D'?1:-1;return{...G,['sopra'+l]:mix(G['sopra'+l],[0.62*s,0.42,0.5]),['sotto'+l]:mix(G['sotto'+l],[x*s,0.9,0.15])}};`
const misto = c(`if(t<4)return{piega:50+6*onda(0.7)}; t-=4; if(t<4)return{piega:50+22*onda(0.7)}; t-=4; if(t<4)return{piega:50,spigolo:8*onda(0.6),angolazione:5.6*onda(0.6)}; t-=4; return{piega:50+10*onda(0.4),spigolo:20*onda(0.5),angolazione:14*onda(0.5)}`)
// Un gesto ogni due secondi, fra una posizione da sci e l'altra: serve a vedere che ognuno sia preso per quello che è. Braccia: [sopra, sotto] della destra, la sinistra allo specchio.
export const GESTI = ['ruggito', 'spinta', 'ruggito', 'cielo', 'spinta', 'sorso', 'curve', 'spinta', 'cielo', 'ruggito', 'sorso', 'spinta']
const gesti = c(`const Q=${JSON.stringify(GESTI)},i=Math.min(Q.length-1,Math.floor(t/2)),u=t-i*2,g=Q[i],sp=(v)=>[-v[0],v[1],v[2]],due=(a,b)=>({sopraS:sp(a),sottoS:sp(b),sopraD:a,sottoD:b}),mix=(A,B,k)=>{const o={};for(const n in A)o[n]=A[n].map((v,j)=>v+(B[n][j]-v)*k);return o},tiene=liscia(0.2,0.45,u)*(1-liscia(1.35,1.65,u));
if(g==='curve')return{piega:50,spigolo:28*Math.sin(u*Math.PI*2)*tiene,angolazione:18*Math.sin(u*Math.PI*2)*tiene,giroSpalle:12*Math.sin(u*Math.PI*2)*tiene};
if(g==='spinta'){const A=due([0.3,-0.2,0.93],[0,0.5,0.86]),B=due([0.2,-0.85,-0.5],[0,-0.7,-0.7]),v=(u%0.8)/0.8,k=u<1.6?liscia(0.45,0.7,v)*(1-liscia(0.9,1,v)):0,w=liscia(0,0.2,u)*(1-liscia(1.6,1.85,u));return{piega:48,bustoAvanti:27+(12+28*k-27)*w,braccia:mix(SU,mix(A,B,k),w)}}
const M={ruggito:due([0.95,0.2,0.1],[0.45,0.88,0.1]),cielo:due([0.25,0.97,0.05],[0.05,1,0]),sorso:{...SU,sopraD:[0.5,-0.22,0.84],sottoD:[-0.62,0.74,-0.25]}}[g];return{piega:48,braccia:mix(SU,M,tiene)}`)
const razzo = c(`const u=t%2.5,w=liscia(0.3,0.55,u)*(1-liscia(1.9,2.15,u)),R={sopraS:[-0.25,0.97,0.05],sottoS:[-0.05,1,0],sopraD:[0.25,0.97,0.05],sottoD:[0.05,1,0]},b={};for(const n in SU)b[n]=SU[n].map((v,j)=>v+(R[n][j]-v)*w);return{piega:48-40*w,bustoAvanti:27-21*w,braccia:b}`)
export const COPIONI = {
  fermo: { sec: 9, copione: c('return{piega:45}') },
  'piega ±22': { sec: 11, copione: c('return{piega:50+22*onda(0.7)}') },
  'piega ±6': { sec: 11, copione: c('return{piega:50+6*onda(0.7)}') },
  'piega ±3': { sec: 11, copione: c('return{piega:50+3*onda(0.9)}') },
  'inclina ±22': { sec: 11, copione: c('return{piega:50,spigolo:22*onda(0.6),angolazione:15*onda(0.6)}') },
  'inclina ±8': { sec: 11, copione: c('return{piega:50,spigolo:8*onda(0.6),angolazione:5.6*onda(0.6)}') },
  'inclina ±3': { sec: 11, copione: c('return{piega:50,spigolo:3*onda(0.7),angolazione:2*onda(0.7)}') },
  'scatti piega': { sec: 17, copione: c('return{piega:gradini([45,51,45,51,45,39,45,55,45,51,45,39],1.05,0.12)}') },
  'scatti inclina': { sec: 17, copione: c('const v=gradini([0,5,0,-5,0,5,0,-8,0,8,0,-5],1.05,0.12);return{piega:50,spigolo:v,angolazione:v*0.7}') },
  'gradi di piega': { sec: 16, copione: c('return{piega:gradini([50,8,18,30,42,55,68,80,92,102],1.2)}') },
  'busto avanti': { sec: 12, copione: c('return{piega:gradini([50,50,50,50,30,30,70],1.1),bustoAvanti:gradini([27,8,40,55,10,40,50],1.1)}') },
  'curve ferme': { sec: 15, copione: c('const v=gradini([0,10,-10,20,-20,28,-28,20,-20],1.2),g=gradini([0,1,1,1,1,1,1,0,0],1.2);return{piega:50,spigolo:v,angolazione:v*0.7*g}') },
  'un piede': { sec: 17, copione: c('const v=gradini([0,0.06,0,-0.06,0,0.12,0,-0.12,0,0.25,0,-0.25],1.05,0.25);return{piega:45,alzaS:Math.max(0,v),alzaD:Math.max(0,-v)}') },
  braccia: { sec: 12, copione: c('const k=onda(0.8);return{piega:45,braccia:{sopraS:[-0.42,-0.6+0.4*k,0.46],sottoS:[0.02,0.12+0.5*k,0.9],sopraD:[0.42,-0.6-0.4*k,0.46],sottoD:[-0.02,0.12-0.5*k,0.9]}}') },
  // otto lanci, una mano e poi l'altra: caricata in alto, scatto in due decimi, ritorno
  lanci: { sec: 21, copione: c('const i=Math.floor(t/2),u=t-i*2,l=i%2?"S":"D",sg=i%2?-1:1,K=[[0,0.42,-0.78,0.46,-0.02,0.12,0.99],[0.3,0.42,-0.78,0.46,-0.02,0.12,0.99],[0.5,0.75,0.4,-0.35,0.1,0.97,-0.2],[0.95,0.75,0.4,-0.35,0.1,0.97,-0.2],[1.02,0.6,0.35,0.5,0.05,0.6,0.8],[1.09,0.3,0,0.95,0,-0.1,1],[1.16,0.12,-0.6,0.8,0,-0.65,0.75],[1.5,0.12,-0.6,0.8,0,-0.65,0.75],[1.75,0.42,-0.78,0.46,-0.02,0.12,0.99],[9,0.42,-0.78,0.46,-0.02,0.12,0.99]];let j=0;while(u>=K[j+1][0])j++;const a=K[j],b=K[j+1],k=(u-a[0])/(b[0]-a[0]),q=a.map((v,n)=>v+(b[n]-v)*k),B={...SU};if(i<8){B["sopra"+l]=[q[1]*sg,q[2],q[3]];B["sotto"+l]=[q[4]*sg,q[5],q[6]]}return{piega:45,braccia:B}') },
  // i cenni, uno ogni tre secondi (prove/cenni.mjs): saluto destro e sinistro, piegarsi tutto a destra e a sinistra, solo il busto a destra e a sinistra
  cenni: { sec: 22.5, copione: c(CENNI + 'if(i<2)return{...D,braccia:alza(i?"S":"D",0.75*Math.sin(2*Math.PI*1.7*(u-0.3)))}; const s=i%2?-1:1; return i<4?{...D,spigolo:20*s*q}:{...D,angolazione:-26*s*q}') },
  // gli stessi, di fianco al telefono come sulla tavola: saluto con la mano davanti e con quella dietro (di qua e di là per chi guarda), punte, talloni, ondeggiare appena, stare lì
  'cenni di fianco': { sec: 22.5, copione: `const F=()=>{${c(CENNI + `const su=(l)=>{const s=l==='D'?1:-1,x=0.75*Math.sin(2*Math.PI*1.7*(u-0.3));const R={sopraS:[-0.4,-0.88,0.2],sottoS:[-0.05,-0.75,0.65],sopraD:[0.4,-0.88,0.2],sottoD:[0.05,-0.75,0.65]};return{...R,['sopra'+l]:mix(R['sopra'+l],[0.35*s,0.2,0.9]),['sotto'+l]:mix(R['sotto'+l],[0.1*s,0.9,x])}},B={piega:40,bustoAvanti:20,braccia:{sopraS:[-0.4,-0.88,0.2],sottoS:[-0.05,-0.75,0.65],sopraD:[0.4,-0.88,0.2],sottoD:[0.05,-0.75,0.65]}}; if(i<2)return{...B,braccia:su(i?"D":"S")}; return{...B,pende:[5,-5,1.2*Math.sin(2*Math.PI*0.7*u),0][i-2]*q}`)}}; return{...F(),gira:-90}` },
  // quello che non deve contare: ondeggiare appena, dondolare in fretta, una mano ferma in alto, le mani al cielo, grattarsi il casco, spinte coi bastoni
  'non cenni': { sec: 22.5, copione: c(CENNI + 'if(i===0)return{...D,spigolo:5*Math.sin(2*Math.PI*0.6*u)*q}; if(i===1)return{...D,spigolo:16*Math.sin(2*Math.PI*1.5*u)*q}; if(i===2)return{...D,braccia:alza("D",0)}; if(i===3)return{...D,braccia:{sopraS:mix(G.sopraS,[-0.25,0.97,0.05]),sottoS:mix(G.sottoS,[-0.05,1,0]),sopraD:mix(G.sopraD,[0.25,0.97,0.05]),sottoD:mix(G.sottoD,[0.05,1,0])}}; if(i===4)return{...D,braccia:{...G,sopraD:mix(G.sopraD,[0.8,0.2,0.4]),sottoD:mix(G.sottoD,[-0.6+0.12*Math.sin(u*25),0.76,-0.2])}}; const h=0.5-0.5*Math.cos(2*Math.PI*0.9*u); return{piega:20+25*h*q,bustoAvanti:10+28*h*q,braccia:{sopraS:mix(G.sopraS,[-0.3,-0.2-0.6*h,0.9-0.9*h]),sottoS:mix(G.sottoS,[0,0.4-1.2*h,0.8]),sopraD:mix(G.sopraD,[0.3,-0.2-0.6*h,0.9-0.9*h]),sottoD:mix(G.sottoD,[0,0.4-1.2*h,0.8])}}') },
  testa: { sec: 12, copione: c('return{piega:45,testaG:30*onda(0.5)}') },
  salto: { sec: 10, copione: c('const u=(t%1.5)-0.8,v=u>0&&u<0.42?0.2*4*(u/0.42)*(1-u/0.42):0;return{piega:u<0&&u>-0.3?50+20*liscia(-0.3,-0.1,u):v>0?15:45,y:v}') },
  esce: { sec: 14, condizioni: { dist: 2.6 }, copione: c('const x=2.3*liscia(1,2.2,t)-2.3*liscia(3.4,4.6,t)-1.35*liscia(6,7,t)+1.35*liscia(8,9,t);return{piega:45,x}') },
  'gente dietro': { sec: 18, condizioni: { dietro: true }, copione: c('return{piega:50+6*onda(0.5)}') },
  'copre e torna': { sec: 14, condizioni: { dietro: true }, copione: c('const x=t<2?0:t<2.6?3.2*liscia(2,2.6,t):t<6?3.2:3.2*(1-liscia(6,6.6,t));return{piega:45,x}') },
  misto: { sec: 20, copione: misto },
  'misto 60': { sec: 20, fps: 60, copione: misto },
  bambino: { sec: 20, condizioni: { altezza: 0.78, dist: 2.3, alto: 0.8 }, copione: misto },
  'alto e largo': { sec: 20, condizioni: { altezza: 1.1, largo: 1.12, dist: 3.4 }, copione: misto },
  'a 2 metri': { sec: 20, condizioni: { dist: 2.35, verticale: true, alto: 0.9 }, copione: misto },
  'a 4 metri': { sec: 20, condizioni: { dist: 4 }, copione: misto },
  'di sbieco': { sec: 20, condizioni: { giro: 20 }, copione: misto },
  buio: { sec: 20, condizioni: { luce: 0.22, grana: 0.35, mosso: 0.45 }, copione: misto },
  'vestiti larghi': { sec: 20, condizioni: { vestiti: true }, copione: misto },
  'avanti e indietro': { sec: 17, copione: c('return{piega:50+6*onda(0.7),z:gradini([0,-0.1,0,0.1,0.2,0,-0.2,0],1.6,0.5)}') }, // verso il telefono e via
  'telefono a terra': { sec: 20, condizioni: { alto: 0.25, mira: 0.9, dist: 2.8, verticale: true }, copione: misto },
  'telefono a terra 2': { sec: 20, condizioni: { alto: 0.18, mira: 1, dist: 3.3, altezza: 0.93, verticale: true }, copione: misto },
  'telefono in alto': { sec: 20, condizioni: { alto: 1.6, mira: 0.88, dist: 2.9, verticale: true }, copione: misto },
  // in piedi con le braccia al cielo, come nel Razzo: qui le mani sono tutte fuori dall'inquadratura (o quasi, nella seconda)
  // Una mano sola in alto (salta la salita): 2,2 secondi giù e 2,5 su, sei volte.
  'una mano': { sec: 33, copione: c(`const u=t%4.7,w=liscia(2.2,2.45,u)*(1-liscia(4.55,4.7,u)),R={sopraS:[-0.2,-0.98,0.02],sottoS:[-0.05,-0.99,0.1],sopraD:[0.15,0.98,0.1],sottoD:[0.02,0.99,0.1]},b={};for(const n in SU)b[n]=SU[n].map((v,j)=>v+(R[n][j]-v)*w);return{piega:50-40*w,bustoAvanti:27-25*w,braccia:b}`) },
  // Chi in posizione da sci si mette quasi dritto, o molto chino: la calibrazione deve misurarlo, non darlo per scontato.
  'sci dritto': { sec: 11, copione: chinata(6, '[8,27,45,2,8]') },
  'sci chino': { sec: 11, copione: chinata(46, '[48,27,8,60,48]') },
  'sci dritto largo': { sec: 11, condizioni: { altezza: 1.08, largo: 1.12, dist: 3.4 }, copione: chinata(10, '[12,40,12,27,12]') },
  'sci chino vestito': { sec: 11, condizioni: { vestiti: true }, copione: chinata(40, '[42,15,42,27,42]') },
  'sci chino sbieco': { sec: 11, condizioni: { giro: 20, dist: 2.6 }, copione: chinata(33, '[35,10,35,55,35]') },
  razzo: { sec: 14, copione: razzo },
  'razzo largo': { sec: 14, condizioni: { dist: 3.9 }, copione: razzo },
  gesti: { sec: 28, copione: gesti }, // qui le mani alzate escono dall'inquadratura
  'gesti largo': { sec: 28, condizioni: { dist: 3.9, vestiti: true }, copione: gesti }, // qui ci stanno, con la giacca larga
}
/** Di quanti gradi guarda in su la fotocamera della registrazione: quello che direbbero i sensori del telefono. */
export const alza = (n) => { const q = COPIONI[n]?.condizioni ?? {}, y = q.alto ?? 0.95; return Math.atan2((q.mira ?? y - 0.07) - y, q.dist ?? 3) * 180 / Math.PI }
