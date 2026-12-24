(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={naso:0,orecchioS:7,orecchioD:8,spallaS:11,spallaD:12,gomitoS:13,gomitoD:14,polsoS:15,polsoD:16,ancaS:23,ancaD:24,ginocchioS:25,ginocchioD:26,cavigliaS:27,cavigliaD:28,talloneS:29,talloneD:30,puntaS:31,puntaD:32},t=180/Math.PI,n=(e,t,n)=>Math.min(n,Math.max(t,e)),r=(e,t)=>({x:(e.x+t.x)/2,y:(e.y+t.y)/2,f:((e.f??0)+(t.f??0))/2}),i=(e,t)=>Math.hypot(e.x-t.x,e.y-t.y),a=class{constructor(e=1.4,t=.5,n=1){this.m=e,this.b=t,this.d=n,this.x=null,this.dx=0}passa(e,t){if(this.x===null)return this.x=e,e;let n=e=>{let n=2*Math.PI*e*t;return n/(n+1)},r=(e-this.x)/t;return this.dx+=n(this.d)*(r-this.dx),this.x+=n(this.m+this.b*Math.abs(this.dx))*(e-this.x),this.x}};function o(e,r,i){let a=[e.x-r.x,e.y-r.y,e.f-r.f],o=[i.x-r.x,i.y-r.y,i.f-r.f],s=Math.hypot(...a)*Math.hypot(...o)||1e-6;return Math.acos(n((a[0]*o[0]+a[1]*o[1]+a[2]*o[2])/s,-1,1))*t}function s(t){let n=[[.081,r(t[e.orecchioS],t[e.orecchioD])],[.497,c(r(t[e.spallaS],t[e.spallaD]),r(t[e.ancaS],t[e.ancaD]),.5)],[.028,r(t[e.spallaS],t[e.gomitoS])],[.028,r(t[e.spallaD],t[e.gomitoD])],[.022,r(t[e.gomitoS],t[e.polsoS])],[.022,r(t[e.gomitoD],t[e.polsoD])],[.1,c(t[e.ancaS],t[e.ginocchioS],.433)],[.1,c(t[e.ancaD],t[e.ginocchioD],.433)],[.061,c(t[e.ginocchioS],t[e.cavigliaS],.606)],[.061,c(t[e.ginocchioD],t[e.cavigliaD],.606)]],i={x:0,y:0,f:0};for(let[e,t]of n)i.x+=e*t.x,i.y+=e*t.y,i.f+=e*t.f;return i}var c=(e,t,n)=>({x:e.x+(t.x-e.x)*n,y:e.y+(t.y-e.y)*n,f:e.f+(t.f-e.f)*n}),l=[e.spallaS,e.spallaD,e.ancaS,e.ancaD,e.ginocchioS,e.ginocchioD,e.cavigliaS,e.cavigliaD],u=class{constructor(){this.filtri=null,this.t=null,this.dritto=null,this.sci=null}leggi(e,t,r,i){if(!e?.length)return null;this.t!==null&&i-this.t>700&&(this.filtri=null);let o=n(this.t===null?1/30:(i-this.t)/1e3,1/120,.2);this.t=i,this.filtri??=e.map(()=>[new a(4,14,5),new a(4,14,5),new a(4,7,5),new a(4,7,5),new a(2,4,3)]);let s=[],c=[];for(let n=0;n<e.length;n++){let i=this.filtri[n],a=e[n],l=t[n];s.push({x:-(i[0].passa(a.x,o)-.5)*r,y:.5-i[1].passa(a.y,o),f:0,v:a.visibility??1}),c.push({x:-i[2].passa(l.x,o),y:-i[3].passa(l.y,o),f:-i[4].passa(l.z,o)})}return{img:s,w:c,aspetto:r,t:i}}inquadratura(t,n=!1){if(!t)return`assente`;let i=t.img,a=t.aspetto/2,o=n?this.latoVicino(t):null,s=o?[e[`spalla`+o],e[`anca`+o],e[`ginocchio`+o],e[`caviglia`+o]]:l,c=Math.max(i[e.naso].y,i[e.orecchioS].y,i[e.orecchioD].y)+.05,u=Math.min(i[e.cavigliaS].y,i[e.cavigliaD].y);if(u<-.485)return c>.47||c-u>.9?`indietro`:`inclina_giu`;if(c>.5)return`inclina_su`;if(c-u<.42)return`vicino`;let d=r(i[e.ancaS],i[e.ancaD]).x;return Math.abs(d)>a*.55?d>0?`a_sinistra`:`a_destra`:s.some(e=>i[e].v<.5)?`coperto`:null}latoVicino(t){let n=t.img[e.ancaS].v+t.img[e.ginocchioS].v+t.img[e.cavigliaS].v,r=t.img[e.ancaD].v+t.img[e.ginocchioD].v+t.img[e.cavigliaD].v;return Math.abs(n-r)>.15?n>r?`S`:`D`:t.w[e.ancaS].f>t.w[e.ancaD].f?`S`:`D`}grezze(n){let a=n.img,c=n.w,u=r(a[e.cavigliaS],a[e.cavigliaD]),f=r(a[e.ancaS],a[e.ancaD]),p=r(a[e.spallaS],a[e.spallaD]),m=r(c[e.ancaS],c[e.ancaD]),h=r(c[e.spallaS],c[e.spallaD]),g=s(a),_=a[e.cavigliaD].x-a[e.cavigliaS].x,v=Math.hypot(h.x-m.x,h.y-m.y,h.f-m.f)||.5,y=t=>{let n=c[e[`polso`+t]],r=c[e[`spalla`+t]],i=c[e[`anca`+t]];return{alta:(a[e[`polso`+t]].y-a[e[`anca`+t]].y)/(Math.abs(a[e[`spalla`+t]].y-a[e[`anca`+t]].y)||.001),avanti:(n.f-r.f)/v,larga:(t===`D`?1:-1)*(n.x-r.x)/v,v:a[e[`polso`+t]].v,anca:i.f}},b=(e,n)=>Math.atan2(c[n].f-c[e].f,c[n].x-c[e].x)*t;return{gambaS:i(a[e.ancaS],a[e.cavigliaS]),gambaD:i(a[e.ancaD],a[e.cavigliaD]),ginS:180-o(c[e.ancaS],c[e.ginocchioS],c[e.cavigliaS]),ginD:180-o(c[e.ancaD],c[e.ginocchioD],c[e.cavigliaD]),gambe:Math.atan2(f.x-u.x,f.y-u.y)*t,busto:Math.atan2(p.x-f.x,p.y-f.y)*t,spalle:Math.atan2(a[e.spallaD].y-a[e.spallaS].y,a[e.spallaD].x-a[e.spallaS].x)*t,bustoLungo:i(p,f),maniFuori:(r(a[e.polsoS],a[e.polsoD]).x-p.x)/(i(p,f)||.001),maniViste:Math.min(a[e.polsoS].v,a[e.polsoD].v),fuoriAsse:d(g,u,f),piedi:_,ginocchia:a[e.ginocchioD].x-a[e.ginocchioS].x,spalleLarghe:Math.hypot(a[e.spallaD].x-a[e.spallaS].x,a[e.spallaD].y-a[e.spallaS].y),giroSpalle:b(e.spallaS,e.spallaD),giroAnche:b(e.ancaS,e.ancaD),manoS:y(`S`),manoD:y(`D`),cx:u.x,cy:u.y,yS:a[e.cavigliaS].y,yD:a[e.cavigliaD].y,anche:f.y,visto:Math.min(...l.map(e=>a[e].v)),polsiSu:a[e.polsoS].y>a[e.naso].y+.03&&a[e.polsoD].y>a[e.naso].y+.03}}calibraDritto(e){this.dritto=p(e)}calibraSci(e){this.sci=p(e)}misura(e){let r=this.grezze(e),i=this.dritto,a=this.sci??i;if(!i)return null;let o=(e,r,i,a)=>{let o=2*Math.acos(n(e/r,.2,1))*t,s=n(i-Math.min(a,45),0,o+20),c=n((o-8)/20,.5,.72);return o*c+s*(1-c)},s=r.gambe-i.gambe,c=r.busto-i.busto;return{t:e.t,piegaS:o(r.gambaS,i.gambaS,r.ginS,i.ginS),piegaD:o(r.gambaD,i.gambaD,r.ginD,i.ginD),gambe:s,busto:c,angolazione:s-c,spalle:r.spalle-i.spalle,bustoAvanti:Math.acos(n(r.bustoLungo/i.bustoLungo,.3,1))*t,caricoD:n(.5+(r.fuoriAsse-i.fuoriAsse)/Math.max(r.piedi,i.spalleLarghe*.45),0,1),giroSpalle:Math.min(r.manoS.alta,r.manoD.alta)>.12&&r.maniViste>.5?-Math.asin(n((r.maniFuori-a.maniFuori)/.85,-.95,.95))*t:0,base:r.piedi/i.spalleLarghe,asseGinocchia:r.ginocchia/Math.max(r.piedi,.02)/(i.ginocchia/Math.max(i.piedi,.02)||1),manoS:r.manoS,manoD:r.manoD,spostato:Math.hypot(r.cx-i.cx,(r.cy-i.cy)*1.5)/i.spalleLarghe,visto:r.visto,polsiSu:r.polsiSu,yS:r.yS,yD:r.yD,anche:r.anche,braccia:f(e.w)}}profilo(n){let r=this.latoVicino(n),a=n.img,c=t=>a[e[t+r]],l=Math.sign(c(`punta`).x-c(`tallone`).x)||1,u=(e,t)=>(t.x-e.x)*l,d=c(`anca`),f=c(`ginocchio`),p=c(`caviglia`),m=c(`spalla`),h=c(`polso`),g=s(a.map(e=>({...e,f:0}))),_=Math.max(u(c(`tallone`),c(`punta`)),(i(d,f)+i(f,p))*.25),v=Math.atan2(u(p,f),f.y-p.y)*t,y=Math.atan2(u(d,m),m.y-d.y)*t,b=Math.abs(a[e.spallaD].x-a[e.spallaS].x)/(i(m,d)||1);return{t:n.t,lato:r,verso:l,tibia:v,busto:y,ginocchio:180-o({...d,f:0},{...f,f:0},{...p,f:0}),appoggio:u(c(`tallone`),g)/_,parallelo:y-v,mano:u(d,h)/(i(m,d)||1),manoAlta:(h.y-d.y)/(Math.abs(m.y-d.y)||1),diProfilo:b<.45,visto:Math.min(d.v,f.v,p.v,m.v),polsiSu:h.y>a[e.naso].y+.03}}};function d(e,t,n){let r=Math.atan2(n.x-t.x,n.y-t.y);return(e.x-t.x)*Math.cos(r)-(e.y-t.y)*Math.sin(r)}function f(t){let n=(e,n)=>{let r=[t[n].x-t[e].x,t[n].y-t[e].y,t[n].f-t[e].f],i=Math.hypot(...r)||1;return r.map(e=>e/i)};return{sopraS:n(e.spallaS,e.gomitoS),sottoS:n(e.gomitoS,e.polsoS),sopraD:n(e.spallaD,e.gomitoD),sottoD:n(e.gomitoD,e.polsoD)}}function p(e){let t={};for(let n of Object.keys(e[0])){let r=e.map(e=>e[n]);typeof r[0]==`number`&&(t[n]=r.sort((e,t)=>e-t)[r.length>>1])}return t}var m={base:{nome:`Base`,k:.8},medio:{nome:`Intermedio`,k:1},esperto:{nome:`Esperto`,k:1.2}},h={gambe:`Lavoro di gambe`,carico:`Peso sullo sci esterno`,spigolo:`Angolazione`,busto:`Busto e spalle`,mani:`Mani`},g=e=>e>0?`destra`:`sinistra`,_=e=>e>0?`destro`:`sinistro`,v={gambe_dritte:{abilita:`gambe`,parte:`gambe`,quando:`sempre`,valore:(e,t,n)=>(31*n-(e.piegaS+e.piegaD)/2)/14,voce:()=>`Piega di più le gambe`,titolo:`Gambe troppo dritte`,perche:`Con la gamba tesa non hai molla: ogni gobba ti sposta e lo spigolo non lavora.`,come:`Scendi con caviglie e ginocchia insieme, come se schiacciassi la linguetta dello scarpone. Il sedere non va indietro.`,esercizio:`Schiena vicino al muro senza toccarlo: 3 serie da 40 secondi in posizione da sci.`},interna_dritta:{abilita:`gambe`,parte:e=>e>0?`gambaD`:`gambaS`,quando:`curva`,valore:(e,t,n)=>{let[r,i]=t>0?[e.piegaD,e.piegaS]:[e.piegaS,e.piegaD];return(-3/n-(r-i))/12},voce:e=>`Piega di più la gamba ${g(e)}`,titolo:`Gamba interna troppo rigida`,perche:`In curva la gamba interna deve accorciarsi: se resta lunga ti spinge fuori e ti toglie spigolo.`,come:`Porta il ginocchio interno verso l’alto e verso l’interno della curva, mentre quella esterna resta lunga e forte.`,esercizio:`Da fermo, di lato a una sedia: 15 spinte del bacino per lato, tenendo la gamba esterna quasi lunga.`},peso_interno:{abilita:`carico`,parte:e=>e>0?`gambaS`:`gambaD`,quando:`curva`,valore:(e,t,n)=>{let r=t>0?1-e.caricoD:e.caricoD;return(.5+.06*n-r)/.28},voce:e=>`Peso sul piede ${_(-e)}`,titolo:`Peso sullo sci interno`,perche:`È lo sci esterno a tenere la curva. Se carichi quello interno, scivoli e perdi lo sci esterno sul duro.`,come:`Entra con le ginocchia e il bacino nella curva, ma tieni la testa e lo sterno sopra il piede esterno.`,esercizio:`Curve sollevando di un dito il piede interno: se ci riesci, il peso è giusto.`},spalla_dentro:{abilita:`spigolo`,parte:`busto`,quando:`curva`,valore:(e,t,n)=>(e.busto*t-(5-5*(n-.8)))/12,voce:e=>`Su la spalla ${g(e)}`,titolo:`Spalla che cade dentro la curva`,perche:`Stai inclinando tutto il corpo come una moto. Così lo spigolo tiene poco e il peso va dentro.`,come:`Piegati di fianco all’altezza delle anche: bacino dentro la curva, spalle parallele alla neve.`,esercizio:`Mani sui fianchi: spingi il bacino di lato e schiaccia la mano esterna con le costole.`},poca_angolazione:{abilita:`spigolo`,parte:`busto`,quando:`curva`,livelli:[`medio`,`esperto`],valore:(e,t,n)=>(8*n-e.angolazione*t)/14,voce:()=>`Bacino dentro, spalle fuori`,titolo:`Poca angolazione`,perche:`L’angolo fra gambe e busto è ciò che ti fa stare sullo spigolo restando in equilibrio.`,come:`Spingi il bacino verso il centro della curva e lascia il busto verso l’esterno, come una C.`,esercizio:`Davanti allo specchio: forma una C a destra e una a sinistra, 10 volte, tenendola 3 secondi.`},busto_piegato:{abilita:`busto`,parte:`busto`,quando:`sempre`,valore:(e,t,n)=>(e.bustoAvanti-48)/18,voce:()=>`Alza il petto`,titolo:`Busto troppo piegato in avanti`,perche:`Piegarsi in vita non è piegare le gambe: carichi la schiena e perdi equilibrio.`,come:`Raddrizza il busto finché è parallelo alle tibie, e scendi con le ginocchia.`,esercizio:`Un bastone lungo la schiena, dalla testa al bacino: 15 piegamenti senza staccarlo.`},busto_ruotato:{abilita:`busto`,parte:`busto`,quando:`curva`,valore:(e,t,n)=>(-e.giroSpalle*t-20/n)/22,voce:()=>`Il petto guarda a valle`,titolo:`Giri con le spalle`,perche:`Se la curva parte dalle spalle, le code sbandano e la curva dopo comincia già in ritardo.`,come:`Sono i piedi e le ginocchia a girare. Il petto resta verso valle, come se tenessi un vassoio.`,esercizio:`Bastoncini tenuti orizzontali davanti a te: devono restare puntati allo schermo per tutta la curva.`},mani_basse:{abilita:`mani`,parte:`mani`,quando:`sempre`,valore:(e,t,n)=>{let r=e=>e.v<.4?1:e.alta;return(.16*n-Math.min(r(e.manoS),r(e.manoD)))/.3},voce:(e,t)=>{let n=t.manoS.alta,r=t.manoD.alta;return Math.abs(n-r)>.22?`Su la mano ${n<r?`sinistra`:`destra`}`:`Mani su e avanti`},titolo:`Mani basse`,perche:`Le mani giù o dietro tirano indietro tutto il corpo e ti fanno ruotare.`,come:`Tienile davanti, poco sopra il bacino e larghe, sempre dentro il tuo campo visivo.`,esercizio:`Una discesa intera immaginando di portare un vassoio: non deve inclinarsi.`},ginocchia_strette:{abilita:`gambe`,parte:`gambe`,quando:`sempre`,valore:(e,t,n)=>(.72*n-e.asseGinocchia)/.3,voce:()=>`Apri le ginocchia`,titolo:`Ginocchia che cedono verso l’interno`,perche:`A forma di X gli sci prendono spigoli diversi, e il ginocchio lavora male.`,come:`Ginocchio in linea con il secondo dito del piede. Muovi le due gambe insieme.`,esercizio:`Un cuscino fra le ginocchia: 15 piegamenti senza stringerlo né farlo cadere.`},piedi_stretti:{abilita:`carico`,parte:`gambe`,quando:`sempre`,valore:e=>(.5-e.base)/.25,voce:()=>`Allarga i piedi`,titolo:`Piedi troppo vicini`,perche:`Con i piedi attaccati non puoi spostare il bacino e piegare le gambe in modo diverso.`,come:`Piedi larghi quanto le anche: fra gli scarponi deve passarci un pugno e mezzo.`,esercizio:`Segna due strisce di nastro a terra e parti sempre da lì.`}},y=[`Ecco, così`,`Bravo, tienila`,`Perfetto`,`Così va bene`,`Bella curva`],b=class{constructor({livello:e=`medio`,fuoco:t=null,parla:n,suCorrezione:r}){Object.assign(this,{livello:e,k:m[e].k,parla:n,suCorrezione:r}),this.fuoco=t,this.attivi=Object.entries(v).filter(([n,r])=>(!r.livelli||r.livelli.includes(e))&&(!t||t.includes(n))),this.azzera()}azzera(){this.acc={},this.somma={},this.tempo=0,this.curve=[],this.lato=0,this.picco=0,this.ultimaVoce=-99,this.dette={},this.inCorso=null,this.conta={},this.peggiori={},this.lode=0,this.nuovaCurva(0)}nuovaCurva(e){this.cur={lato:e,da:this.tempo,picco:0,n:0,ang:0,est:0,int:0,carico:0,min:999,max:0,busto:0}}passo(e,t,r){if(!e||e.visto<.35)return;this.tempo+=r;let i=Math.sign(t),a=Math.abs(t);a>9&&i!==this.lato&&(this.chiudiCurva(),this.lato=i,this.nuovaCurva(i));let o=this.cur,s=a>20;o.picco=Math.max(o.picco,a);let c=(e.piegaS+e.piegaD)/2;o.min=Math.min(o.min,c),o.max=Math.max(o.max,c),s&&(o.n++,o.ang+=e.angolazione*i,o.busto+=e.busto*i,o.est+=i>0?e.piegaS:e.piegaD,o.int+=i>0?e.piegaD:e.piegaS,o.carico+=i>0?1-e.caricoD:e.caricoD),this.stato={};let l=null;for(let[a,o]of this.attivi){if(o.quando===`curva`&&!s)continue;let c=n(o.valore(e,i||1,this.k),0,1);this.stato[a]=c;let u=this.somma[a]??={t:0,male:0};u.t+=r,u.male+=c*r,this.acc[a]=n((this.acc[a]??0)+(c>.25?r*(.6+c):-r*1.6),0,1.6);let d=c*(this.fuoco?1.4-.12*this.fuoco.indexOf(a):1);this.acc[a]>.75&&(!l||d>l.peso)&&(l={id:a,d:o,v:c,peso:d}),c>(this.peggiori[a]?.v??.12)&&this.acc[a]>.4&&(this.peggiori[a]={id:a,v:c,m:structuredClone(e),spigolo:t,lato:i||1})}this.rispondi(l,e,i||1)}rispondi(e,t,n){let r=this.tempo,i=this.inCorso;if(i&&(this.stato[i.id]??0)<.08&&this.stato[i.id]!==void 0){if(i.bene=(i.bene??0)+1,i.bene>14&&r-this.ultimaVoce>1.4){this.di(y[this.lode++%y.length],{bene:!0}),this.inCorso=null;return}}else i&&(i.bene=0);if(!e||r-this.ultimaVoce<4.2||i&&e.id!==i.id&&r-i.da<10&&e.v<.85||r-(this.dette[e.id]??-99)<7.5)return;this.dette[e.id]=r,this.conta[e.id]=(this.conta[e.id]??0)+1,this.inCorso={id:e.id,da:r};let a=typeof e.d.parte==`function`?e.d.parte(n):e.d.parte;this.di(e.d.voce(n,t),{id:e.id,parte:a})}di(e,t){this.ultimaVoce=this.tempo,this.parla(e),this.suCorrezione?.({testo:e,...t})}chiudiCurva(){let e=this.cur;if(e.n<6||!e.lato)return;let t=e.n;this.curve.push({lato:e.lato,durata:this.tempo-e.da,picco:e.picco,angolazione:e.ang/t,busto:e.busto/t,esterna:e.est/t,interna:e.int/t,carico:e.carico/t,escursione:e.max-e.min})}riepilogo(){this.chiudiCurva(),this.cur.n=0;let e={};for(let t of Object.keys(h)){let n=this.attivi.filter(([e,n])=>n.abilita===t&&this.somma[e]?.t>1.5);if(!n.length)continue;let r=n.map(([e])=>this.somma[e].male/this.somma[e].t);e[t]=Math.round(100*(1-Math.min(1,Math.max(...r)*1.25)))}let t=Object.values(e),n=Object.entries(this.somma).map(([e,t])=>({id:e,gravita:t.t>1.5?t.male/t.t:0,volte:this.conta[e]??0})).filter(e=>e.gravita>.12).sort((e,t)=>t.gravita-e.gravita),r=[-1,1].map(e=>{let t=this.curve.filter(t=>t.lato===e),n=e=>t.length?t.reduce((t,n)=>t+n[e],0)/t.length:0;return{lato:e,n:t.length,picco:n(`picco`),angolazione:n(`angolazione`),carico:n(`carico`),interna:n(`interna`),esterna:n(`esterna`)}});return{voto:t.length?Math.round(t.reduce((e,t)=>e+t,0)/t.length):null,voti:e,difetti:n,lati:r,curve:this.curve,peggio:this.peggiori[n[0]?.id]??null,tempo:this.tempo}}},x=class{constructor({livello:e=`medio`,parla:t,suCorrezione:n}){Object.assign(this,{k:m[e].k,parla:t,suCorrezione:n}),this.acc={},this.bene=0,this.ultima=-99,this.tempo=0,this.serie=0,this.record=0}controlli(e){return[{id:`appoggio`,nome:`Appoggio sul piede`,val:`${Math.round(n(e.appoggio,0,1)*100)}%`,ok:e.appoggio>.36&&e.appoggio<.88,voce:e.appoggio<=.36?`Sei sui talloni. Porta il bacino avanti`:`Troppo sulle punte. Torna al centro del piede`,parte:`gambe`},{id:`tibia`,nome:`Tibia in avanti`,val:`${Math.round(e.tibia)}°`,ok:e.tibia>12*this.k,voce:`Spingi le tibie in avanti, contro lo scarpone`,parte:`gambe`},{id:`ginocchio`,nome:`Piega del ginocchio`,val:`${Math.round(e.ginocchio)}°`,ok:e.ginocchio>28*this.k&&e.ginocchio<75,voce:e.ginocchio>=75?`Sei troppo basso, risali un poco`:`Piega di più le ginocchia`,parte:`gambe`},{id:`busto`,nome:`Busto come le tibie`,val:`${Math.round(e.busto)}°`,ok:Math.abs(e.parallelo)<20/this.k,voce:e.parallelo>0?`Alza il petto`:`Porta il busto un poco avanti`,parte:`busto`},{id:`mani`,nome:`Mani davanti`,val:e.mano>.3?`sì`:`no`,ok:e.mano>.3&&e.manoAlta>.02,voce:`Mani su e avanti`,parte:`mani`}]}passo(e,t){this.tempo+=t;let r=this.controlli(e),i=r.find(e=>(this.acc[e.id]=n((this.acc[e.id]??0)+(e.ok?-2*t:t),0,1.5),this.acc[e.id]>.8));if(r.every(e=>e.ok)?(this.serie+=t,this.bene+=t,this.record=Math.max(this.record,this.serie)):i&&(this.serie=0),i&&this.tempo-this.ultima>5)this.ultima=this.tempo,this.parla(i.voce),this.suCorrezione?.({testo:i.voce,parte:i.parte,id:i.id});else if(!i&&this.serie>4&&this.tempo-this.ultima>9){this.ultima=this.tempo;let e=`Perfetto, senti questa posizione`;this.parla(e),this.suCorrezione?.({testo:e,bene:!0})}return r}},S=[{id:`posizione`,giorno:1,n:1,colore:`blu`,nome:`La posizione base`,sotto:`Di profilo: piedi, tibie, busto, mani`,tipo:`profilo`,durata:75,intro:`Mettiti di profilo rispetto allo schermo. Correggo la posizione da cui parte tutto.`,guarda:[`Peso al centro del piede`,`Tibie in avanti`,`Busto parallelo alle tibie`]},{id:`molla`,giorno:1,n:2,colore:`blu`,nome:`Le gambe come molle`,sotto:`Dritto sulla pista, piega e distendi`,tipo:`pista`,durata:70,pendenza:9,pista:{a:0,l:60},molla:!0,intro:`Scendi dritto. Piegati quando la pista si alza sotto di te, distenditi dopo la gobba.`,guarda:[`Scendi con le ginocchia, non con la schiena`,`Mani ferme davanti`],fuoco:[`gambe_dritte`,`busto_piegato`,`mani_basse`,`ginocchia_strette`]},{id:`peso`,giorno:2,n:3,colore:`blu`,nome:`Il piede esterno`,sotto:`Curve larghe, peso fuori`,tipo:`pista`,durata:90,pendenza:11,pista:{a:7,l:74},intro:`Curve larghe. Bacino dentro la curva, ma il peso resta sul piede esterno.`,guarda:[`Destra: peso sul sinistro`,`Sinistra: peso sul destro`],fuoco:[`peso_interno`,`spalla_dentro`,`piedi_stretti`,`gambe_dritte`]},{id:`spalle`,giorno:2,n:4,colore:`rossa`,nome:`Spalle ferme`,sotto:`Il petto guarda a valle`,tipo:`pista`,durata:90,pendenza:13,pista:{a:7,l:62},intro:`Girano le gambe, non le spalle. Il petto guarda sempre lo schermo.`,guarda:[`Spalle parallele alla neve`,`Mani sempre visibili`],fuoco:[`busto_ruotato`,`spalla_dentro`,`mani_basse`,`busto_piegato`]},{id:`spigolo`,giorno:3,n:5,colore:`rossa`,nome:`Sullo spigolo`,sotto:`Angolazione e gamba interna`,tipo:`pista`,durata:100,pendenza:15,pista:{a:8,l:60},intro:`Adesso conduciamo. Bacino dentro, spalle fuori, e la gamba interna si piega.`,guarda:[`Forma una C con il corpo`,`Piega la gamba interna`],fuoco:[`poca_angolazione`,`interna_dritta`,`peso_interno`,`spalla_dentro`]},{id:`ritmo`,giorno:3,n:6,colore:`rossa`,nome:`Curve corte`,sotto:`Ritmo e cambi veloci`,tipo:`pista`,durata:80,pendenza:15,pista:{a:4,l:38},intro:`Curve corte e continue. Le gambe lavorano, il busto resta calmo.`,guarda:[`Cambia senza fermarti`,`Busto calmo`],fuoco:[`busto_ruotato`,`gambe_dritte`,`peso_interno`,`mani_basse`]},{id:`gigante`,giorno:4,n:7,colore:`nera`,nome:`Le porte`,sotto:`Slalom gigante, tutto insieme`,tipo:`pista`,durata:100,pendenza:17,pista:{a:7.5,l:70},porte:!0,intro:`Ora le porte. Guarda sempre quella dopo.`,guarda:[`Anticipa la curva`,`Peso fuori, spalle ferme`]},{id:`libera`,giorno:4,n:8,colore:`nera`,nome:`Discesa libera`,sotto:`Vai dove vuoi, guardo tutto`,tipo:`pista`,durata:150,pendenza:15,pista:null,intro:`Pista tua. Scia come sai, io guardo tutto e ti correggo.`,guarda:[`Curve complete`,`Stesso lavoro a destra e a sinistra`]}],C=9.81,w=Math.PI/180;function T(e){let t=Math.sign(e.gambe)||1,r=Math.abs(e.gambe)+.3*n(e.angolazione*t,0,20),i=Math.max(0,r-1.6);return t*64*(1-Math.exp(-i/9.5))}var E=class{constructor({pendenza:e=13,pista:t=null,corridoio:n=15}){Object.assign(this,{pendenza:e,pista:t,corridoio:n}),this.x=0,this.s=0,this.v=4,this.rotta=0,this.spigolo=0,this.sbando=0,this.giro=0,this.max=0,this.y=null,this.vy=0,this.aria=0,this.alto=0,this.eventi=[]}get gradi(){return this.profilo?.pendenza(this.s)??this.pendenza}salta(){this.aria||(this.spinta=3.3)}linea(e){if(!this.pista?.a)return 0;let t=n((e-25)/30,0,1);return this.pista.a*t*t*(3-2*t)*Math.sin(2*Math.PI*(e-25)/this.pista.l)}passo(e,t){t=Math.min(t,.05);let r=e?e.piegaS==null?e.piega??45:(e.piegaS+e.piegaD)/2:45;this.pieg=r;let i=e?T(e):0;this.spigolo+=(i-this.spigolo)*(1-Math.exp(-t*20));let a=Math.sign(this.spigolo)||1,o=Math.abs(this.spigolo)*w,s=n(.45+((e?a>0?1-e.caricoD:e.caricoD:.6)-.3)*1.6,.4,1);this.sbando+=((1-s)*Math.min(1,o*1.8)-this.sbando)*(1-Math.exp(-t*5));let c=Math.max(7.5,22*Math.cos(Math.min(o,1.2))),l=Math.min(1,o/.55);this.giro=a*l*s*this.v/c*(this.aria?.15:1);let u=-Math.sin(this.rotta)*.5*(1-l);if(this.rotta=n(this.rotta+(this.giro+u)*t,-1.25,1.25),this.pista){let e=9+this.v*.5,n=Math.atan2(this.linea(this.s+e)-this.x,e)-this.rotta,r=!this.pista.a||Math.sign(n)===Math.sign(this.spigolo)||Math.abs(this.spigolo)<8;this.rotta+=n*t*(r?this.pista.a?1.3:2:.25)}Math.abs(this.x)>this.corridoio-4&&(this.rotta+=-Math.sign(this.x)*t*1.6*(Math.abs(this.x)-this.corridoio+4));let d=this.gradi*w;this.raccolto=n((r-55)/25,0,1);let f=r>55?1-.45*this.raccolto:1+.35*n((30-r)/25,0,1),p=C*Math.sin(d)*Math.cos(this.rotta),m=this.aria?.0045*this.v*this.v*f:C*Math.cos(d)*(.045+.32*this.sbando)+.0068*this.v*this.v*f+Math.abs(this.giro)*.55;this.v=n(this.v+((this.aria?0:p)-m)*t,3.2,27),this.x+=Math.sin(this.rotta)*this.v*t,this.s+=Math.cos(this.rotta)*this.v*t,this.max=Math.max(this.max,this.v),this.terreno&&this.verticale(t,r),this.piega=Math.atan(this.v*Math.abs(this.giro)/C)/w*a}verticale(e,t){let n=this.terreno(this.x,this.s);if(this.y===null){this.y=n,this.vy=0;return}let r=this.y+this.vy*e-C*e*e/2;if(this.spinta&&!this.aria)this.vy=Math.max(0,this.vy)+this.spinta,this.spinta=0,this.y+=this.vy*e,this.aria=e,this.alto=0,this.eventi.push({tipo:`stacco`});else{if(this.spinta=0,this.aria||r>n+.09){if(this.aria||this.eventi.push({tipo:`stacco`}),this.aria+=e,this.vy-=C*e,this.aria>.25&&(this.ammortizzo=Math.max(this.ammortizzo??0,t)),this.y=r,this.alto=Math.max(this.alto,this.y-n),this.y<=n){let e=this.aria;this.aria=0,this.y=n,this.eventi.push({tipo:`atterra`,durata:e,alto:this.alto}),this.vy=0,this.daAtterrare=e>.35?.3:0,this.piegaVolo=t,this.piegaMax=this.ammortizzo??t,this.ammortizzo=0}}else{let t=(n-this.y)/e;this.vy+=(t-this.vy)*Math.min(1,e*25),this.y=n}this.daAtterrare>0&&(t>32||this.piegaMax>32||t-this.piegaVolo>14?(this.daAtterrare=0,this.eventi.push({tipo:`morbido`})):(this.daAtterrare-=e)<=0&&(this.v*=.72,this.eventi.push({tipo:`duro`})))}}},D=class{constructor({suPosa:e,suStato:t}){this.suPosa=e,this.suStato=t??(()=>{}),this.video=Object.assign(document.createElement(`video`),{playsInline:!0,muted:!0}),this.attiva=!1,this.inVolo=!1,this.ms=0,this.fps=0,this.modello=null,this.lenti=0}nuovo(e,t){return new Promise((n,r)=>{let i=new Worker(new URL(new URL(`posa.worker-yPOEZXyS.js`,import.meta.url).href,``+import.meta.url),{type:`module`});i.onmessage=({data:e})=>{e.tipo===`pronto`?(this.worker?.terminate(),this.worker=i,this.modello=e.modello,this.delegato=e.delegato,this.inVolo=!1,this.ms=0,this.suStato(e),n(e)):e.tipo===`errore`?(console.warn(`[posa]`,e.testo),i.terminate(),r(Error(`modello`))):e.tipo===`avviso`?console.warn(`[posa]`,e.testo):i===this.worker&&(this.inVolo=!1,e.tipo===`posa`&&(this.ricevi(e),this.spedisci()))},i.onerror=e=>{console.warn(`[posa]`,e.message),i.terminate(),r(Error(`worker`))},i.postMessage({tipo:`carica`,modello:e,delegato:t,base:new URL(`./`,location.href).href})})}prepara(e=`full`){return this.promessa??=this.nuovo(e,`GPU`).catch(()=>this.nuovo(`full`,`CPU`)).catch(e=>{throw this.promessa=null,e}),this.promessa}ricevi(e){this.ms=this.ms?this.ms*.9+e.ms*.1:e.ms,this.ultimo&&(this.fps=this.fps*.9+1e3/Math.max(1,e.t-this.ultimo)*.1),this.ultimo=e.t,this.attiva&&this.suPosa(e)}async accendi(e=`user`){if(!navigator.mediaDevices?.getUserMedia)throw Error(`insicuro`);this.spegni(),this.flusso=await navigator.mediaDevices.getUserMedia({audio:!1,video:{facingMode:e,width:{ideal:960},height:{ideal:540},frameRate:{ideal:60}}}),this.video.srcObject=this.flusso,await this.video.play(),this.attiva=!0,this.ciclo()}async spedisci(){if(!this.attiva||!this.worker||this.inVolo||!this.fresco||this.video.readyState<2)return;this.inVolo=!0,this.fresco=!1;let e=this.tSpedito=Math.max(this.preso,(this.tSpedito??0)+1);try{let t=await createImageBitmap(this.video);this.worker.postMessage({tipo:`fotogramma`,immagine:t,t:e},[t])}catch{this.inVolo=!1}}ciclo(){let e=this.giro=(this.giro??0)+1,t=(t,r)=>{if(!this.attiva||e!==this.giro)return;let i=performance.now(),a=r?.captureTime;this.preso=a>i-250&&a<=i?a:i,this.fresco=!0,this.spedisci(),n()},n=()=>this.video.requestVideoFrameCallback?this.video.requestVideoFrameCallback(t):requestAnimationFrame(t);n()}spegni(){this.attiva=!1,this.flusso?.getTracks().forEach(e=>e.stop()),this.flusso=null,this.video.srcObject=null}},O=`attached`,k=1e3,A=1001,j=1002,M=1003,N=1004,ee=1005,P=1006,te=1007,ne=1008,re=1009,ie=1010,ae=1011,oe=1012,se=1013,ce=1014,le=1015,ue=1016,de=1017,fe=1018,pe=1020,me=35902,he=35899,ge=1021,_e=1022,ve=1023,ye=1026,be=1027,xe=1028,Se=1029,Ce=1030,we=1031,Te=1033,Ee=33776,et=33777,tt=33778,nt=33779,rt=35840,it=35841,at=35842,ot=35843,st=36196,F=37492,ct=37496,lt=37488,ut=37489,I=37490,dt=37491,L=37808,ft=37809,pt=37810,mt=37811,ht=37812,gt=37813,_t=37814,vt=37815,yt=37816,bt=37817,xt=37818,St=37819,Ct=37820,wt=37821,Tt=36492,Et=36494,en=36495,tn=36283,nn=36284,rn=36285,an=36286,on=2300,sn=2301,cn=2302,ln=2303,un=2400,dn=2401,fn=2402,pn=2500,mn=3200,hn=`srgb`,gn=`srgb-linear`,_n=`linear`,vn=`srgb`,yn=7680,bn=35044,xn=2e3;function Sn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Cn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function wn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Tn(){let e=wn(`canvas`);return e.style.display=`block`,e}var En={};function er(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function tr(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=tr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=tr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function nr(...e){let t=e.join(` `);t in En||(En[t]=!0,R(...e))}function rr(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ir={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ar=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},or=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),sr=1234567,cr=Math.PI/180,lr=180/Math.PI;function ur(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(or[e&255]+or[e>>8&255]+or[e>>16&255]+or[e>>24&255]+`-`+or[t&255]+or[t>>8&255]+`-`+or[t>>16&15|64]+or[t>>24&255]+`-`+or[n&63|128]+or[n>>8&255]+`-`+or[n>>16&255]+or[n>>24&255]+or[r&255]+or[r>>8&255]+or[r>>16&255]+or[r>>24&255]).toLowerCase()}function B(e,t,n){return Math.max(t,Math.min(n,e))}function dr(e,t){return(e%t+t)%t}function fr(e,t,n){return(1-n)*e+n*t}function pr(e){return 2**Math.floor(Math.log2(e))}function mr(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function hr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=mr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function gr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=mr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var _r={DEG2RAD:cr,RAD2DEG:lr,generateUUID:ur,clamp:B,euclideanModulo:dr,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:fr,damp:function(e,t,n,r){return fr(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(dr(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(sr=e);let t=sr+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*cr},radToDeg:function(e){return e*lr},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:pr,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:R(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:gr,denormalize:hr},V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(B(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(br.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(br.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return yr.copy(this).projectOnVector(e),this.sub(yr)}reflect(e){return this.sub(yr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},yr=new H,br=new vr,U=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return nr(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(xr.makeScale(e,t)),this}rotate(e){return nr(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(xr.makeRotation(-e)),this}translate(e,t){return nr(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(xr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},xr=new U,Sr=new U().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Cr=new U().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),wr=function(){let e={enabled:!0,workingColorSpace:gn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Tr(e.r),e.g=Tr(e.g),e.b=Tr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Er(e.r),e.g=Er(e.g),e.b=Er(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?_n:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[gn]:{primaries:t,whitePoint:r,transfer:_n,toXYZ:Sr,fromXYZ:Cr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:t,whitePoint:r,transfer:vn,toXYZ:Sr,fromXYZ:Cr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),e}();function Tr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Er(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ei,ti=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ei===void 0&&(ei=wn(`canvas`)),ei.width=e.width,ei.height=e.height;let t=ei.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ei}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=wn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Tr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Tr(t[e]/255)*255):t[e]=Tr(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ni=0,ri=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ni++}),this.uuid=ur(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ii(r[t].image)):e.push(ii(r[t]))}else e=ii(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ii(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ti.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var ai=0,oi=new H,si=class e extends ar{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=A,i=A,a=P,o=ne,s=ve,c=re,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ai++}),this.uuid=ur(),this.name=``,this.source=new ri(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(oi).x}get height(){return this.source.getSize(oi).y}get depth(){return this.source.getSize(oi).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case k:e.x-=Math.floor(e.x);break;case A:e.x=e.x<0?0:1;break;case j:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case k:e.y-=Math.floor(e.y);break;case A:e.y=e.y<0?0:1;break;case j:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};si.DEFAULT_IMAGE=null,si.DEFAULT_MAPPING=300,si.DEFAULT_ANISOTROPY=1;var ci=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=B(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this.w=B(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this.w=B(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},li=class extends ar{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:P,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ci(0,0,e,t),this.scissorTest=!1,this.viewport=new ci(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new si({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:P,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new ri(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ui=class extends li{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},di=class extends si{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=M,this.minFilter=M,this.wrapR=A,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},fi=class extends si{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=M,this.minFilter=M,this.wrapR=A,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},W=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/pi.setFromMatrixColumn(e,0).length(),i=1/pi.setFromMatrixColumn(e,1).length(),a=1/pi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hi,e,gi)}lookAt(e,t,n){let r=this.elements;return yi.subVectors(e,t),yi.lengthSq()===0&&(yi.z=1),yi.normalize(),_i.crossVectors(n,yi),_i.lengthSq()===0&&(Math.abs(n.z)===1?yi.x+=1e-4:yi.z+=1e-4,yi.normalize(),_i.crossVectors(n,yi)),_i.normalize(),vi.crossVectors(yi,_i),r[0]=_i.x,r[4]=vi.x,r[8]=yi.x,r[1]=_i.y,r[5]=vi.y,r[9]=yi.y,r[2]=_i.z,r[6]=vi.z,r[10]=yi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],P=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*P,i[12]=a*w+o*O+s*M+c*te,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*P,i[13]=l*w+u*O+d*M+f*te,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*P,i[14]=p*w+m*O+h*M+g*te,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*P,i[15]=_*w+v*O+y*M+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=pi.set(r[0],r[1],r[2]).length(),o=pi.set(r[4],r[5],r[6]).length(),s=pi.set(r[8],r[9],r[10]).length();i<0&&(a=-a),mi.copy(this);let c=1/a,l=1/o,u=1/s;return mi.elements[0]*=c,mi.elements[1]*=c,mi.elements[2]*=c,mi.elements[4]*=l,mi.elements[5]*=l,mi.elements[6]*=l,mi.elements[8]*=u,mi.elements[9]*=u,mi.elements[10]*=u,t.setFromRotationMatrix(mi),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=xn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=xn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},pi=new H,mi=new W,hi=new H(0,0,0),gi=new H(1,1,1),_i=new H,vi=new H,yi=new H,bi=new W,xi=new vr,Si=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(B(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-B(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(B(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-B(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(B(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-B(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return bi.makeRotationFromQuaternion(e),this.setFromRotationMatrix(bi,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xi.setFromEuler(this),this.setFromQuaternion(xi,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Si.DEFAULT_ORDER=`XYZ`;var Ci=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},wi=0,Ti=new H,Ei=new vr,ea=new W,ta=new H,na=new H,ra=new H,ia=new vr,aa=new H(1,0,0),oa=new H(0,1,0),sa=new H(0,0,1),ca={type:`added`},la={type:`removed`},ua={type:`childadded`,child:null},da={type:`childremoved`,child:null},fa=!0,pa=!0,ma=class e extends ar{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wi++}),this.uuid=ur(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new Si,r=new vr,i=new H(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new W},normalMatrix:{value:new U}}),this.matrix=new W,this.matrixWorld=new W,this.matrixAutoUpdate=fa,this.matrixWorldAutoUpdate=pa,this.matrixWorldNeedsUpdate=!1,this.layers=new Ci,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ei.setFromAxisAngle(e,t),this.quaternion.multiply(Ei),this}rotateOnWorldAxis(e,t){return Ei.setFromAxisAngle(e,t),this.quaternion.premultiply(Ei),this}rotateX(e){return this.rotateOnAxis(aa,e)}rotateY(e){return this.rotateOnAxis(oa,e)}rotateZ(e){return this.rotateOnAxis(sa,e)}translateOnAxis(e,t){return Ti.copy(e).applyQuaternion(this.quaternion),this.position.add(Ti.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(aa,e)}translateY(e){return this.translateOnAxis(oa,e)}translateZ(e){return this.translateOnAxis(sa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ea.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ta.copy(e):ta.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),na.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ea.lookAt(na,ta,this.up):ea.lookAt(ta,na,this.up),this.quaternion.setFromRotationMatrix(ea),r&&(ea.extractRotation(r.matrixWorld),Ei.setFromRotationMatrix(ea),this.quaternion.premultiply(Ei.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(z(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ca),ua.child=e,this.dispatchEvent(ua),ua.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(la),da.child=e,this.dispatchEvent(da),da.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ea.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ea.multiply(e.parent.matrixWorld)),e.applyMatrix4(ea),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ca),ua.child=e,this.dispatchEvent(ua),ua.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(na,e,ra),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(na,ia,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return nr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),fa}static set DEFAULT_MATRIX_AUTO_UPDATE(e){nr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),fa=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return nr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),pa}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){nr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),pa=e}};ma.DEFAULT_UP=new H(0,1,0);var ha=class extends ma{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ga={type:`move`},_a=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ha,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ha,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ha,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ga)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ha;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},va={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ya={h:0,s:0,l:0},ba={h:0,s:0,l:0};function xa(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var G=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=hn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,wr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=wr.workingColorSpace){return this.r=e,this.g=t,this.b=n,wr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=wr.workingColorSpace){if(e=dr(e,1),t=B(t,0,1),n=B(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=xa(i,r,e+1/3),this.g=xa(i,r,e),this.b=xa(i,r,e-1/3)}return wr.colorSpaceToWorking(this,r),this}setStyle(e,t=hn){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=hn){let n=va[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Tr(e.r),this.g=Tr(e.g),this.b=Tr(e.b),this}copyLinearToSRGB(e){return this.r=Er(e.r),this.g=Er(e.g),this.b=Er(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=hn){return wr.workingToColorSpace(Sa.copy(this),e),Math.round(B(Sa.r*255,0,255))*65536+Math.round(B(Sa.g*255,0,255))*256+Math.round(B(Sa.b*255,0,255))}getHexString(e=hn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=wr.workingColorSpace){wr.workingToColorSpace(Sa.copy(this),t);let n=Sa.r,r=Sa.g,i=Sa.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=wr.workingColorSpace){return wr.workingToColorSpace(Sa.copy(this),t),e.r=Sa.r,e.g=Sa.g,e.b=Sa.b,e}getStyle(e=hn){wr.workingToColorSpace(Sa.copy(this),e);let t=Sa.r,n=Sa.g,r=Sa.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ya),this.setHSL(ya.h+e,ya.s+t,ya.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ya),e.getHSL(ba),ya.s===0&&(ya.h=ba.h),ba.s===0&&(ba.h=ya.h);let n=fr(ya.h,ba.h,t),r=fr(ya.s,ba.s,t),i=fr(ya.l,ba.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Sa=new G;G.NAMES=va;var Ca=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new G(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},wa=class extends ma{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Si,this.environmentIntensity=1,this.environmentRotation=new Si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ta=new H,Ea=new H,eo=new H,to=new H,no=new H,ro=new H,io=new H,ao=new H,oo=new H,so=new H,co=new ci,lo=new ci,uo=new ci,fo=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ta.subVectors(e,t),r.cross(Ta);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ta.subVectors(r,t),Ea.subVectors(n,t),eo.subVectors(e,t);let a=Ta.dot(Ta),o=Ta.dot(Ea),s=Ta.dot(eo),c=Ea.dot(Ea),l=Ea.dot(eo),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,to)!==null&&to.x>=0&&to.y>=0&&to.x+to.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,to)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,to.x),s.addScaledVector(a,to.y),s.addScaledVector(o,to.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return co.setScalar(0),lo.setScalar(0),uo.setScalar(0),co.fromBufferAttribute(e,t),lo.fromBufferAttribute(e,n),uo.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(co,i.x),a.addScaledVector(lo,i.y),a.addScaledVector(uo,i.z),a}static isFrontFacing(e,t,n,r){return Ta.subVectors(n,t),Ea.subVectors(e,t),Ta.cross(Ea).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ta.subVectors(this.c,this.b),Ea.subVectors(this.a,this.b),Ta.cross(Ea).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;no.subVectors(r,n),ro.subVectors(i,n),ao.subVectors(e,n);let s=no.dot(ao),c=ro.dot(ao);if(s<=0&&c<=0)return t.copy(n);oo.subVectors(e,r);let l=no.dot(oo),u=ro.dot(oo);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(no,a);so.subVectors(e,i);let f=no.dot(so),p=ro.dot(so);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ro,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return io.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(io,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(no,a).addScaledVector(ro,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},po=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ho.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ho.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ho.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ho):ho.fromBufferAttribute(r,t),ho.applyMatrix4(e.matrixWorld),this.expandByPoint(ho);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),go.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),go.copy(e.boundingBox)),go.applyMatrix4(e.matrixWorld),this.union(go)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,ho),ho.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Co),wo.subVectors(this.max,Co),_o.subVectors(e.a,Co),vo.subVectors(e.b,Co),yo.subVectors(e.c,Co),!ts(es,_o,vo,yo,wo)))return!1;bo.subVectors(vo,_o),xo.subVectors(yo,vo),So.subVectors(_o,yo);let t=[0,-bo.z,bo.y,0,-xo.z,xo.y,0,-So.z,So.y,bo.z,0,-bo.x,xo.z,0,-xo.x,So.z,0,-So.x,-bo.y,bo.x,0,-xo.y,xo.x,0,-So.y,So.x,0];return ts(t,_o,vo,yo,wo)?(To.crossVectors(bo,xo),t=[To.x,To.y,To.z],ts(t,_o,vo,yo,wo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ho).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ho).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(mo[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),mo[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),mo[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),mo[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),mo[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),mo[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),mo[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),mo[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(mo)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},mo=[new H,new H,new H,new H,new H,new H,new H,new H],ho=new H,go=new po,_o=new H,vo=new H,yo=new H,bo=new H,xo=new H,So=new H,Co=new H,wo=new H,To=new H,Eo=new H,es=[1,0,0,0,1,0,0,0,1];function ts(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Eo.fromArray(e,a);let o=i.x*Math.abs(Eo.x)+i.y*Math.abs(Eo.y)+i.z*Math.abs(Eo.z),s=t.dot(Eo),c=n.dot(Eo),l=r.dot(Eo);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ns=new H,rs=new V,is=0,as=class extends ar{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:is++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=bn,this.updateRanges=[],this.gpuType=le,this.version=0,this._normalizationScale=e===void 0?void 0:mr(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)rs.fromBufferAttribute(this,t),rs.applyMatrix3(e),this.setXY(t,rs.x,rs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ns.fromBufferAttribute(this,t),ns.applyMatrix3(e),this.setXYZ(t,ns.x,ns.y,ns.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ns.fromBufferAttribute(this,t),ns.applyMatrix4(e),this.setXYZ(t,ns.x,ns.y,ns.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ns.fromBufferAttribute(this,t),ns.applyNormalMatrix(e),this.setXYZ(t,ns.x,ns.y,ns.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ns.fromBufferAttribute(this,t),ns.transformDirection(e),this.setXYZ(t,ns.x,ns.y,ns.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?hr(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?gr(e,this.array):Math.round(e*t)}},os=class extends as{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ss=class extends as{constructor(e,t,n){super(new Uint32Array(e),t,n)}},K=class extends as{constructor(e,t,n){super(new Float32Array(e),t,n)}},cs=new po,ls=new H,us=new H,ds=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?cs.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ls.subVectors(e,this.center);let t=ls.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ls,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(us.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ls.copy(e.center).add(us)),this.expandByPoint(ls.copy(e.center).sub(us))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},fs=0,ps=new W,ms=new ma,hs=new H,gs=new po,_s=new po,vs=new H,ys=new H,bs=new H,xs=class e extends ar{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fs++}),this.uuid=ur(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Sn(e)?ss:os)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new U().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ps.makeRotationFromQuaternion(e),this.applyMatrix4(ps),this}rotateX(e){return ps.makeRotationX(e),this.applyMatrix4(ps),this}rotateY(e){return ps.makeRotationY(e),this.applyMatrix4(ps),this}rotateZ(e){return ps.makeRotationZ(e),this.applyMatrix4(ps),this}translate(e,t,n){return ps.makeTranslation(e,t,n),this.applyMatrix4(ps),this}scale(e,t,n){return ps.makeScale(e,t,n),this.applyMatrix4(ps),this}lookAt(e){return ms.lookAt(e),ms.updateMatrix(),this.applyMatrix4(ms.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hs).negate(),this.translate(hs.x,hs.y,hs.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new K(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new po);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];gs.setFromBufferAttribute(n),this.morphTargetsRelative?(ys.addVectors(this.boundingBox.min,gs.min),bs.addVectors(this.boundingBox.max,gs.max),this.boundingBox.expandByPoint(ys),this.boundingBox.expandByPoint(bs)):(this.boundingBox.expandByPoint(gs.min),this.boundingBox.expandByPoint(gs.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ds);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(gs.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];_s.setFromBufferAttribute(n),this.morphTargetsRelative?(ys.addVectors(gs.min,_s.min),bs.addVectors(gs.max,_s.max),gs.expandByPoint(ys),gs.expandByPoint(bs)):(gs.expandByPoint(_s.min),gs.expandByPoint(_s.max))}gs.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)vs.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(vs));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)vs.fromBufferAttribute(a,t),o&&(hs.fromBufferAttribute(e,t),vs.add(hs)),r=Math.max(r,n.distanceToSquared(vs))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new as(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new as(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)vs.fromBufferAttribute(e,t),vs.normalize(),e.setXYZ(t,vs.x,vs.y,vs.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new as(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ss=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=bn,this.updateRanges=[],this.version=0,this.uuid=ur()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Cs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Cs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Cs(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=ur()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var ws=new H,Ts=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:mr(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ws.fromBufferAttribute(this,t),ws.applyMatrix4(e),this.setXYZ(t,ws.x,ws.y,ws.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ws.fromBufferAttribute(this,t),ws.applyNormalMatrix(e),this.setXYZ(t,ws.x,ws.y,ws.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ws.fromBufferAttribute(this,t),ws.transformDirection(e),this.setXYZ(t,ws.x,ws.y,ws.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){er(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new as(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){er(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?hr(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?gr(e,this.data.array):Math.round(e*t)}},Es=new H,ec=new H,tc=new U,nc=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Es.subVectors(n,t).cross(ec.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Es),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||tc.getNormalMatrix(e),r=this.coplanarPoint(Es).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},rc=0,ic=class extends ar{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rc++}),this.uuid=ur(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new G(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=yn,this.stencilZFail=yn,this.stencilZPass=yn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new G().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new nc().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ac=class extends ic{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new G(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},oc,sc=new H,cc=new H,lc=new H,uc=new V,dc=new V,fc=new W,pc=new H,mc=new H,hc=new H,gc=new V,_c=new V,vc=new V,yc=class extends ma{constructor(e=new ac){if(super(),this.isSprite=!0,this.type=`Sprite`,oc===void 0){oc=new xs;let e=new Ss(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);oc.setIndex([0,1,2,0,2,3]),oc.setAttribute(`position`,new Ts(e,3,0,!1)),oc.setAttribute(`uv`,new Ts(e,2,3,!1))}this.geometry=oc,this.material=e,this.center=new V(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&z(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),cc.setFromMatrixScale(this.matrixWorld),fc.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),lc.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&cc.multiplyScalar(-lc.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;bc(pc.set(-.5,-.5,0),lc,a,cc,r,i),bc(mc.set(.5,-.5,0),lc,a,cc,r,i),bc(hc.set(.5,.5,0),lc,a,cc,r,i),gc.set(0,0),_c.set(1,0),vc.set(1,1);let o=e.ray.intersectTriangle(pc,mc,hc,!1,sc);if(o===null&&(bc(mc.set(-.5,.5,0),lc,a,cc,r,i),_c.set(0,1),(o=e.ray.intersectTriangle(pc,hc,mc,!1,sc))===null))return;let s=e.ray.origin.distanceTo(sc);s<e.near||s>e.far||t.push({distance:s,point:sc.clone(),uv:fo.getInterpolation(sc,pc,mc,hc,gc,_c,vc,new V),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function bc(e,t,n,r,i,a){uc.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?dc.copy(uc):(dc.x=a*uc.x-i*uc.y,dc.y=i*uc.x+a*uc.y),e.copy(t),e.x+=dc.x,e.y+=dc.y,e.applyMatrix4(fc)}var xc=new H,Sc=new H,Cc=class extends ma{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type=`LOD`,Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(e){super.copy(e,!1);let t=e.levels;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.addLevel(n.object.clone(),n.distance,n.hysteresis)}return this.autoUpdate=e.autoUpdate,this.transition=e.transition,this}addLevel(e,t=0,n=0){t=Math.abs(t);let r=this.levels,i=0;for(;i<r.length&&!(t<r[i].distance);i++);return r.splice(i,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let e=t.splice(n,1);return this.remove(e[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,r;for(n=1,r=t.length;n<r;n++){let r=t[n].distance;if(t[n].object.visible&&this.transition===!1&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){xc.setFromMatrixPosition(this.matrixWorld);let n=e.ray.origin.distanceTo(xc);this.getObjectForDistance(n).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){xc.setFromMatrixPosition(e.matrixWorld),Sc.setFromMatrixPosition(this.matrixWorld);let n=xc.distanceTo(Sc)/e.zoom,r,i;for(t[0].object.visible=!0,r=1,i=t.length;r<i;r++){let e=t[r].distance;if(t[r].object.visible&&this.transition===!1&&(e-=e*t[r].hysteresis),n>=e)t[r-1].object.visible=!1,t[r].object.visible=!0;else break}if(this._currentLevel=r-1,this._transitionProgress=0,this.transition===!0&&r<i&&t[r].hysteresis>0){let e=t[r].distance,i=e*(1-Math.min(t[r].hysteresis,1));n>i&&(t[r].object.visible=!0,this._transitionProgress=(n-i)/(e-i),r++)}for(;r<i;r++)t[r].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.transition=this.transition,t.object.levels=[];let n=this.levels;for(let e=0,r=n.length;e<r;e++){let r=n[e];t.object.levels.push({object:r.object.uuid,distance:r.distance,hysteresis:r.hysteresis})}return t}},wc=new H,Tc=new H,Ec=new H,el=new H,tl=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wc)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=wc.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wc.copy(this.origin).addScaledVector(this.direction,t),wc.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Tc.copy(e).add(t).multiplyScalar(.5),Ec.copy(t).sub(e).normalize(),el.copy(this.origin).sub(Tc);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Ec),o=el.dot(this.direction),s=-el.dot(Ec),c=el.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Tc).addScaledVector(Ec,d),f}intersectSphere(e,t){if(e.radius<0)return null;wc.subVectors(e.center,this.origin);let n=wc.dot(this.direction),r=wc.dot(wc)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,wc)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,P=C/w,te=1/w,ne=T-ee*D,re=E-P*D,ie=O-ee*A,ae=k-P*A,oe=j-ee*N,se=M-P*N,ce=oe*ae-se*ie,le=ne*se-re*oe,ue=ie*re-ae*ne;if(r){if(ce<0||le<0||ue<0)return null}else if((ce<0||le<0||ue<0)&&(ce>0||le>0||ue>0))return null;let de=ce+le+ue;if(de===0)return null;let fe=te*(ce*D+le*A+ue*N);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nl=class extends ic{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new G(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},rl=new W,il=new tl,al=new ds,ol=new H,sl=new H,cl=new H,ll=new H,ul=new H,dl=new H,fl=new H,pl=new V,ml=new V,hl=new V,gl=new ci,_l=new ci,vl=new H,yl=new H,bl=class extends ma{constructor(e=new xs,t=new nl){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){_l.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(gl.fromBufferAttribute(a[e],t),o?_l.addScaledVector(gl,r):_l.addScaledVector(gl.sub(n),r))}n.add(_l)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),al.copy(n.boundingSphere),al.applyMatrix4(i),il.copy(e.ray).recast(e.near),al.containsPoint(il.origin)===!1&&(il.intersectSphere(al,ol)===null||il.origin.distanceToSquared(ol)>(e.far-e.near)**2)||(rl.copy(i).invert(),il.copy(e.ray).applyMatrix4(rl),(n.boundingBox===null||il.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,il)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=Sl(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=Sl(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=Sl(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=Sl(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function xl(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;yl.copy(s),yl.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(yl);return c<n.near||c>n.far?null:{distance:c,point:yl.clone(),object:e}}function Sl(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,sl),e.getVertexAttribute(`position`,c,cl),e.getVertexAttribute(`position`,l,ll);let u=xl(e,t,n,r,sl,cl,ll,vl);if(u){let t=new H;fo.getBarycoord(vl,sl,cl,ll,t),i&&(e.getVertexAttribute(`uv`,s,pl),e.getVertexAttribute(`uv`,c,ml),e.getVertexAttribute(`uv`,l,hl),u.uv=new V().addScaledVector(pl,t.x).addScaledVector(ml,t.y).addScaledVector(hl,t.z)),a&&(e.getVertexAttribute(`uv1`,s,pl),e.getVertexAttribute(`uv1`,c,ml),e.getVertexAttribute(`uv1`,l,hl),u.uv1=new V().addScaledVector(pl,t.x).addScaledVector(ml,t.y).addScaledVector(hl,t.z)),o&&(e.getVertexAttribute(`normal`,s,ul),e.getVertexAttribute(`normal`,c,dl),e.getVertexAttribute(`normal`,l,fl),u.normal=new H().addScaledVector(ul,t.x).addScaledVector(dl,t.y).addScaledVector(fl,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new H,materialIndex:0};fo.getNormal(sl,cl,ll,n.normal),u.face=n,u.barycoord=t}return u}var Cl=new ci,wl=new ci,Tl=new ci,El=new ci,eu=new ci,tu=new H,nu=new ds,ru=new W,iu=new tl,au=class extends bl{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=O,this.bindMatrix=new W,this.bindMatrixInverse=new W,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new po),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,tu),this.boundingBox.expandByPoint(tu)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ds),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,tu),this.boundingSphere.expandByPoint(tu)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),nu.copy(this.boundingSphere),nu.applyMatrix4(r),e.ray.intersectsSphere(nu)!==!1&&(ru.copy(r).invert(),iu.copy(e.ray).applyMatrix4(ru),this.boundingBox===null||iu.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,iu))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(eu.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,eu),n.x=eu.x,n.y=eu.y,n.z=eu.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new ci,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():R(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;wl.fromBufferAttribute(r.attributes.skinIndex,e),Tl.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Cl.copy(t),t.set(0,0,0,0)):(Cl.set(t.x,t.y,t.z,1),t.set(0,0,0)),Cl.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=Tl.getComponent(e);if(r!==0){let i=wl.getComponent(e);El.copy(Cl).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(El,r)}}return t.isVector4&&(t.w=Cl.w),t.applyMatrix4(this.bindMatrixInverse)}},ou=class extends ma{constructor(){super(),this.isBone=!0,this.type=`Bone`}},su=class extends si{constructor(e=null,t=1,n=1,r,i,a,o,s,c=M,l=M,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},cu=new W,lu=new W,uu=class e{constructor(e=[],t=[]){this.uuid=ur(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){R(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new W)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new W;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:lu;cu.multiplyMatrices(i,t[r]),cu.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new su(t,e,e,ve,le);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(R(`Skeleton: No bone found with UUID:`,r),i=new ou),this.bones.push(i),this.boneInverses.push(new W().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},du=class extends as{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},fu=new W,pu=new W,mu=[],hu=new po,gu=new W,_u=new bl,vu=new ds,yu=class extends bl{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new du(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,gu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new po),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fu),hu.copy(e.boundingBox).applyMatrix4(fu),this.boundingBox.union(hu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ds),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fu),vu.copy(e.boundingSphere).applyMatrix4(fu),this.boundingSphere.union(vu)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(_u.geometry=this.geometry,_u.material=this.material,_u.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vu.copy(this.boundingSphere),vu.applyMatrix4(n),e.ray.intersectsSphere(vu)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,fu),pu.multiplyMatrices(n,fu),_u.matrixWorld=pu,_u.raycast(e,mu);for(let e=0,n=mu.length;e<n;e++){let n=mu[e];n.instanceId=i,n.object=this,t.push(n)}mu.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new du(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new su(new Float32Array(r*this.count),r,this.count,xe,le));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},bu=new ds,xu=new V(.5,.5),Su=new H,Cu=class{constructor(e=new nc,t=new nc,n=new nc,r=new nc,i=new nc,a=new nc){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=xn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),bu.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),bu.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(bu)}intersectsSprite(e){return bu.center.set(0,0,0),bu.radius=.7071067811865476+xu.distanceTo(e.center),bu.applyMatrix4(e.matrixWorld),this.intersectsSphere(bu)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Su.x=r.normal.x>0?e.max.x:e.min.x,Su.y=r.normal.y>0?e.max.y:e.min.y,Su.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Su)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},wu=new W,Tu=class e{constructor(){this.coordinateSystem=xn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];wu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Cu),n[e].setFromProjectionMatrix(wu,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Cu),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Eu=class extends ic{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new G(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ed=new H,td=new H,nd=new W,rd=new tl,id=new ds,ad=new H,od=new H,sd=class extends ma{constructor(e=new xs,t=new Eu){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)ed.fromBufferAttribute(t,e-1),td.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=ed.distanceTo(td);e.setAttribute(`lineDistance`,new K(n,1))}else R(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),id.copy(n.boundingSphere),id.applyMatrix4(r),id.radius+=i,e.ray.intersectsSphere(id)===!1)return;nd.copy(r).invert(),rd.copy(e.ray).applyMatrix4(nd);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=cd(this,e,rd,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=cd(this,e,rd,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=cd(this,e,rd,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=cd(this,e,rd,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function cd(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(ed.fromBufferAttribute(s,i),td.fromBufferAttribute(s,a),n.distanceSqToSegment(ed,td,ad,od)>r)return;ad.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(ad);if(!(c<t.near||c>t.far))return{distance:c,point:od.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var ld=new H,ud=new H,dd=class extends sd{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)ld.fromBufferAttribute(t,e),ud.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+ld.distanceTo(ud);e.setAttribute(`lineDistance`,new K(n,1))}else R(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},fd=class extends sd{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},pd=class extends ic{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new G(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},md=new W,hd=new tl,gd=new ds,_d=new H,vd=class extends ma{constructor(e=new xs,t=new pd){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gd.copy(n.boundingSphere),gd.applyMatrix4(r),gd.radius+=i,e.ray.intersectsSphere(gd)===!1)return;md.copy(r).invert(),hd.copy(e.ray).applyMatrix4(md);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);_d.fromBufferAttribute(l,n),yd(_d,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)_d.fromBufferAttribute(l,a),yd(_d,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function yd(e,t,n,r,i,a,o){let s=hd.distanceSqToPoint(e);if(s<n){let n=new H;hd.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var bd=class extends si{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},xd=class extends si{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Sd=class extends si{constructor(e,t,n=ce,r,i,a,o=M,s=M,c,l=ye,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ri(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Cd=class extends Sd{constructor(e,t=ce,n=301,r,i,a=M,o=M,s,c=ye){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},wd=class extends si{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Td=class e extends xs{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new K(c,3)),this.setAttribute(`normal`,new K(l,3)),this.setAttribute(`uv`,new K(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ed=class e extends xs{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new H,g=new H;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new K(o,3)),this.setAttribute(`normal`,new K(s,3)),this.setAttribute(`uv`,new K(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ef=class e extends xs{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new K(a,3)),this.setAttribute(`normal`,new K(o,3)),this.setAttribute(`uv`,new K(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},tf=class e extends xs{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new K(u,3)),this.setAttribute(`normal`,new K(d,3)),this.setAttribute(`uv`,new K(f,2));function _(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},nf=class e extends tf{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},rf=class e extends xs{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new H,r=new H,i=new H;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new H;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new H;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new K(i,3)),this.setAttribute(`normal`,new K(i.slice(),3)),this.setAttribute(`uv`,new K(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new H,t=new H,n=new H,r=new H,o=new V,s=new V,c=new V;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},af=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){R(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new V:new H);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,r=[],i=[],a=[],o=new H,s=new W;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(B(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(B(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},of=class extends af{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new V){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},sf=class extends of{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function cf(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var lf=new H,uf=new H,df=new cf,ff=new cf,pf=new cf,mf=class extends af{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(uf.subVectors(r[0],r[1]).add(r[0]),c=uf);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(lf.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=lf),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),df.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),ff.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),pf.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(df.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),ff.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),pf.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(df.calc(s),ff.calc(s),pf.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function hf(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function gf(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function _f(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var vf=class extends af{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(_f(e,r.x,i.x,a.x,o.x),_f(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},yf=class extends af{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(_f(e,r.x,i.x,a.x,o.x),_f(e,r.y,i.y,a.y,o.y),_f(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},bf=class extends af{constructor(e=new V,t=new V){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xf=class extends af{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new H){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sf=class extends af{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(gf(e,r.x,i.x,a.x),gf(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cf=class extends af{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(gf(e,r.x,i.x,a.x),gf(e,r.y,i.y,a.y),gf(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wf=class extends af{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new V){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(hf(o,s.x,c.x,l.x,u.x),hf(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this}},Tf=Object.freeze({__proto__:null,ArcCurve:sf,CatmullRomCurve3:mf,CubicBezierCurve:vf,CubicBezierCurve3:yf,EllipseCurve:of,LineCurve:bf,LineCurve3:xf,QuadraticBezierCurve:Sf,QuadraticBezierCurve3:Cf,SplineCurve:wf}),Ef=class extends af{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Tf[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Tf[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ep=class extends Ef{constructor(e){super(),this.type=`Path`,this.currentPoint=new V,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new bf(this.currentPoint.clone(),new V(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Sf(this.currentPoint.clone(),new V(e,t),new V(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new vf(this.currentPoint.clone(),new V(e,t),new V(n,r),new V(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new wf([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new of(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},tp=class extends ep{constructor(e){super(e),this.uuid=ur(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ep().fromJSON(n))}return this}};function np(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=rp(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=up(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ap(a,o,n,s,c,l,0),o}function rp(e,t,n,r,i){let a;if(i===sm(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=im(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=im(i/r|0,e[i],e[i+1],a);return a&&Cp(a,a.next)&&(am(a),a=a.next),a}function ip(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Cp(n,n.next)||Sp(n.prev,n,n.next)===0)){if(am(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ap(e,t,n,r,i,a,o){if(!e)return;!o&&a&&hp(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?sp(e,r,i,a):op(e))t.push(c.i,e.i,l.i),am(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=cp(ip(e),t),ap(e,t,n,r,i,a,2)):o===2&&lp(e,t,n,r,i,a):ap(ip(e),t,n,r,i,a,1);break}}}function op(e){let t=e.prev,n=e,r=e.next;if(Sp(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&bp(i,s,a,c,o,l,m.x,m.y)&&Sp(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function sp(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Sp(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=_p(p,m,t,n,r),v=_p(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&bp(s,u,c,d,l,f,y.x,y.y)&&Sp(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&bp(s,u,c,d,l,f,b.x,b.y)&&Sp(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&bp(s,u,c,d,l,f,y.x,y.y)&&Sp(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&bp(s,u,c,d,l,f,b.x,b.y)&&Sp(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function cp(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Cp(r,i)&&wp(r,n,n.next,i)&&tm(r,i)&&tm(i,r)&&(t.push(r.i,n.i,i.i),am(n),am(n.next),n=e=i),n=n.next}while(n!==e);return ip(n)}function lp(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&xp(o,e)){let s=rm(o,e);o=ip(o,o.next),s=ip(s,s.next),ap(o,t,n,r,i,a,0),ap(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function up(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=rp(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(vp(o))}i.sort(dp);for(let e=0;e<i.length;e++)n=fp(i[e],n);return n}function dp(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function fp(e,t){let n=pp(e,t);if(!n)return t;let r=rm(n,e);return ip(r,r.next),ip(n,n.next)}function pp(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Cp(e,n))return n;do{if(Cp(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&yp(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);tm(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&mp(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function mp(e,t){return Sp(e.prev,e,t.prev)<0&&Sp(t.next,e,e.next)<0}function hp(e,t,n,r){let i=e;do i.z===0&&(i.z=_p(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,gp(i)}function gp(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function _p(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function vp(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function yp(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function bp(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&yp(e,t,n,r,i,a,o,s)}function xp(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!em(e,t)&&(tm(e,t)&&tm(t,e)&&nm(e,t)&&(Sp(e.prev,e,t.prev)||Sp(e,t.prev,t))||Cp(e,t)&&Sp(e.prev,e,e.next)>0&&Sp(t.prev,t,t.next)>0)}function Sp(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Cp(e,t){return e.x===t.x&&e.y===t.y}function wp(e,t,n,r){let i=Ep(Sp(e,t,n)),a=Ep(Sp(e,t,r)),o=Ep(Sp(n,r,e)),s=Ep(Sp(n,r,t));return!!(i!==a&&o!==s||i===0&&Tp(e,n,t)||a===0&&Tp(e,r,t)||o===0&&Tp(n,e,r)||s===0&&Tp(n,t,r))}function Tp(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Ep(e){return e>0?1:e<0?-1:0}function em(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&wp(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function tm(e,t){return Sp(e.prev,e,e.next)<0?Sp(e,t,e.next)>=0&&Sp(e,e.prev,t)>=0:Sp(e,t,e.prev)<0||Sp(e,e.next,t)<0}function nm(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function rm(e,t){let n=om(e.i,e.x,e.y),r=om(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function im(e,t,n,r){let i=om(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function am(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function om(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function sm(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var cm=class{static triangulate(e,t,n=2){return np(e,t,n)}},lm=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];um(e),dm(n,e);let a=e.length;t.forEach(um);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,dm(n,t[e]);let o=cm.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function um(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function dm(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var fm=class e extends xs{constructor(e=new tp([new V(.5,.5),new V(-.5,.5),new V(-.5,-.5),new V(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new K(r,3)),this.setAttribute(`uv`,new K(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?pm:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new H,b=new H,x=new H}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;lm.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];lm.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||z(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new V(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new V(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,ee=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),ee=ee.concat(N)}let P;if(p===0)P=lm.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ie(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);ie(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}P=lm.triangulateShape(e,t)}let te=P.length,ne=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],ee[e],ne):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ie(x.x,x.y,x.z)):ie(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],ee[t],ne):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ie(x.x,x.y,x.z)):ie(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ie(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?ie(i.x,i.y+g[s-1].y,g[s-1].x+n):ie(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<te;e++){let n=P[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<te;e++){let n=P[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<te;e++){let t=P[e];ae(t[2],t[1],t[0])}for(let e=0;e<te;e++){let t=P[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ie(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return mm(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Tf[i.type]().fromJSON(i)),new e(r,t.options)}},pm={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new V(a,o),new V(s,c),new V(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new V(o,1-c),new V(l,1-d),new V(f,1-m),new V(h,1-_)]:[new V(s,1-c),new V(u,1-d),new V(p,1-m),new V(g,1-_)]}};function mm(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var hm=class e extends rf{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},gm=class e extends xs{constructor(e=[new V(0,-.5),new V(.5,0),new V(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=B(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new H,d=new V,f=new H,p=new H,m=new H,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new K(a,3)),this.setAttribute(`uv`,new K(o,2)),this.setAttribute(`normal`,new K(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},_m=class e extends rf{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},vm=class e extends xs{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new K(p,3)),this.setAttribute(`normal`,new K(m,3)),this.setAttribute(`uv`,new K(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ym=class e extends xs{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new K(p,3)),this.setAttribute(`normal`,new K(m,3)),this.setAttribute(`uv`,new K(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},bm=class e extends xs{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new H,f=new H,p=new H;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new K(c,3)),this.setAttribute(`normal`,new K(l,3)),this.setAttribute(`uv`,new K(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},xm=class e extends xs{constructor(e=new Cf(new H(-1,-1,0),new H(-1,1,0),new H(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new H,s=new H,c=new V,l=new H,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new K(u,3)),this.setAttribute(`normal`,new K(d,3)),this.setAttribute(`uv`,new K(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new Tf[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Sm(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(wm(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(wm(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Cm(e){let t={};for(let n=0;n<e.length;n++){let r=Sm(e[n]);for(let e in r)t[e]=r[e]}return t}function wm(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Tm(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Em(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:wr.workingColorSpace}var eh={clone:Sm,merge:Cm},th=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,rh=class extends ic{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=th,this.fragmentShader=nh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Sm(e.uniforms),this.uniformsGroups=Tm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new G().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new ci().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new W().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ih=class extends rh{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ah=class extends ic{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new G(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new G(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},oh=class extends ah{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new V(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new G(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new G(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new G(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return B(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return nr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){nr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},sh=class extends ic{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=mn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ch=class extends ic{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function lh(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function uh(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function dh(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function fh(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}function ph(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}}var mh=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},hh=class extends mh{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:un,endingEnd:un}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case dn:i=e,o=2*t-n;break;case fn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case dn:a=e,s=2*n-t;break;case fn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},gh=class extends mh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},_h=class extends mh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},vh=class extends mh{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=xh(n,t,g,y,r);i[p]=yh(x,o,_,b,m)}return i}};function yh(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function bh(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function xh(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=yh(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=bh(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Sh=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=lh(t,this.TimeBufferType),this.values=lh(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:lh(e.times,Array),values:lh(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),uh(e.settings)&&(n.settings={inTangents:lh(e.settings.inTangents,Array),outTangents:lh(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new _h(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new gh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new hh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new vh(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case on:t=this.InterpolantFactoryMethodDiscrete;break;case sn:t=this.InterpolantFactoryMethodLinear;break;case cn:t=this.InterpolantFactoryMethodSmooth;break;case ln:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return on;case this.InterpolantFactoryMethodLinear:return sn;case this.InterpolantFactoryMethodSmooth:return cn;case this.InterpolantFactoryMethodBezier:return ln}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;uh(this.settings)&&(Ch(this.settings.inTangents,e),Ch(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;uh(this.settings)&&(wh(this.settings.inTangents,e),wh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Cn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===cn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,uh(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Ch(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function wh(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Sh.prototype.ValueTypeName=``,Sh.prototype.TimeBufferType=Float32Array,Sh.prototype.ValueBufferType=Float32Array,Sh.prototype.DefaultInterpolation=sn;var Th=class extends Sh{constructor(e,t,n){super(e,t,n)}};Th.prototype.ValueTypeName=`bool`,Th.prototype.ValueBufferType=Array,Th.prototype.DefaultInterpolation=on,Th.prototype.InterpolantFactoryMethodLinear=void 0,Th.prototype.InterpolantFactoryMethodSmooth=void 0;var Eh=class extends Sh{constructor(e,t,n,r){super(e,t,n,r)}};Eh.prototype.ValueTypeName=`color`;var eg=class extends Sh{constructor(e,t,n,r){super(e,t,n,r)}};eg.prototype.ValueTypeName=`number`;var tg=class extends mh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)vr.slerpFlat(i,0,a,c-o,a,c,s);return i}},ng=class extends Sh{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new tg(this.times,this.values,this.getValueSize(),e)}};ng.prototype.ValueTypeName=`quaternion`,ng.prototype.InterpolantFactoryMethodSmooth=void 0;var rg=class extends Sh{constructor(e,t,n){super(e,t,n)}};rg.prototype.ValueTypeName=`string`,rg.prototype.ValueBufferType=Array,rg.prototype.DefaultInterpolation=on,rg.prototype.InterpolantFactoryMethodLinear=void 0,rg.prototype.InterpolantFactoryMethodSmooth=void 0;var ig=class extends Sh{constructor(e,t,n,r){super(e,t,n,r)}};ig.prototype.ValueTypeName=`vector`;var ag=class{constructor(e=``,t=-1,n=[],r=pn){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=ur(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(sg(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(Sh.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=dh(o);o=fh(o,1,c),s=fh(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new eg(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let t=e;n=t.geometry&&t.geometry.animations||t.animations}for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function og(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return eg;case`vector`:case`vector2`:case`vector3`:case`vector4`:return ig;case`color`:return Eh;case`quaternion`:return ng;case`bool`:case`boolean`:return Th;case`string`:return rg}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}function sg(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=og(e.type),n;if(e.times===void 0){let t=[],n=[];ph(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),uh(e.settings)&&(n.settings={inTangents:lh(e.settings.inTangents,Float32Array),outTangents:lh(e.settings.outTangents,Float32Array)}),n}var cg={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(lg(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!lg(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function lg(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var ug=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},dg=class{constructor(e){this.manager=e===void 0?ug:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};dg.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var fg={},pg=class extends Error{constructor(e,t){super(e),this.response=t}},mg=class extends dg{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=cg.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(fg[e]!==void 0){fg[e].push({onLoad:t,onProgress:n,onError:r});return}fg[e]=[],fg[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&R(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=fg[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new pg(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{cg.add(`file:${e}`,t);let n=fg[e];delete fg[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=fg[e];if(n===void 0)throw this.manager.itemError(e),t;delete fg[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},hg=new WeakMap,gg=class extends dg{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=cg.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=hg.get(a);e===void 0&&(e=[],hg.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=wn(`img`);function s(){l(),t&&t(this);let n=hg.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}hg.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),cg.remove(`image:${e}`);let n=hg.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}hg.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),cg.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},_g=class extends dg{constructor(e){super(e)}load(e,t,n,r){let i=new si,a=new gg(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},vg=class extends ma{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new G(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},yg=class extends vg{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(ma.DEFAULT_UP),this.updateMatrix(),this.groundColor=new G(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},bg=new W,xg=new H,Sg=new H,Cg=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=re,this.map=null,this.mapPass=null,this.matrix=new W,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cu,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new ci(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;xg.setFromMatrixPosition(e.matrixWorld),t.position.copy(xg),Sg.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Sg),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){bg.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(bg,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(bg)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wg=new H,Tg=new vr,Eg=new H,e_=class extends ma{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new W,this.projectionMatrix=new W,this.projectionMatrixInverse=new W,this.coordinateSystem=xn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(wg,Tg,Eg),Eg.x===1&&Eg.y===1&&Eg.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wg,Tg,Eg.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(wg,Tg,Eg),Eg.x===1&&Eg.y===1&&Eg.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wg,Tg,Eg.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},t_=new H,n_=new V,r_=new V,i_=class extends e_{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=lr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(cr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return lr*2*Math.atan(Math.tan(cr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){t_.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(t_.x,t_.y).multiplyScalar(-e/t_.z),t_.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(t_.x,t_.y).multiplyScalar(-e/t_.z)}getViewSize(e,t){return this.getViewBounds(e,n_,r_),t.subVectors(r_,n_)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(cr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},a_=class extends Cg{constructor(){super(new i_(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=lr*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},o_=class extends vg{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(ma.DEFAULT_UP),this.updateMatrix(),this.target=new ma,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new a_}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},s_=class extends Cg{constructor(){super(new i_(90,1,.5,500)),this.isPointLightShadow=!0}},c_=class extends vg{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new s_}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},l_=class extends e_{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},u_=class extends Cg{constructor(){super(new l_(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},d_=class extends vg{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(ma.DEFAULT_UP),this.updateMatrix(),this.target=new ma,this.shadow=new u_}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},f_=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},p_=new WeakMap,m_=class extends dg{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&R(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&R(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=cg.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{p_.has(a)===!0?(r&&r(p_.get(a)),i.manager.itemError(e),i.manager.itemEnd(e)):(t&&t(n),i.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return cg.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),p_.set(s,t),cg.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});cg.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},h_=-90,g_=1,__=class extends ma{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new i_(h_,g_,e,t);r.layers=this.layers,this.add(r);let i=new i_(h_,g_,e,t);i.layers=this.layers,this.add(i);let a=new i_(h_,g_,e,t);a.layers=this.layers,this.add(a);let o=new i_(h_,g_,e,t);o.layers=this.layers,this.add(o);let s=new i_(h_,g_,e,t);s.layers=this.layers,this.add(s);let c=new i_(h_,g_,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},v_=class extends i_{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},y_=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=b_.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function b_(){this._document.hidden===!1&&this.reset()}var x_=RegExp(`[\\[\\]\\.:\\/]`,`g`),S_=`[^\\[\\]\\.:\\/]`,C_=`((?:WC+[\\/:])*)`.replace(`WC`,S_),w_=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,S_),T_=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,S_),E_=RegExp(`^`+C_+`([^\\[\\]:\\/]+)?`+w_+T_+`$`),e1=[`material`,`materials`,`bones`,`map`],t1=[`__proto__`,`constructor`,`prototype`],n1=class{constructor(e,t,n){let r=n||r1.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},r1=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(x_,``)}static parseTrackName(e){let t=E_.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);e1.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(t1.includes(r)||t1.includes(n.objectIndex)||t1.includes(i)||t1.includes(a)){z(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){z(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){z(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};r1.Composite=n1,r1.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},r1.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},r1.prototype.GetterByBindingType=[r1.prototype._getValue_direct,r1.prototype._getValue_array,r1.prototype._getValue_arrayElement,r1.prototype._getValue_toArray],r1.prototype.SetterByBindingTypeAndVersioning=[[r1.prototype._setValue_direct,r1.prototype._setValue_direct_setNeedsUpdate,r1.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[r1.prototype._setValue_array,r1.prototype._setValue_array_setNeedsUpdate,r1.prototype._setValue_array_setMatrixWorldNeedsUpdate],[r1.prototype._setValue_arrayElement,r1.prototype._setValue_arrayElement_setNeedsUpdate,r1.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[r1.prototype._setValue_fromArray,r1.prototype._setValue_fromArray_setNeedsUpdate,r1.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function i1(e,t,n,r){let i=a1(r);switch(n){case ge:return e*t;case xe:case Se:return e*t/i.components*i.byteLength;case Ce:case we:return e*t*2/i.components*i.byteLength;case _e:return e*t*3/i.components*i.byteLength;case ve:case Te:return e*t*4/i.components*i.byteLength;case Ee:case et:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case tt:case nt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case it:case ot:return Math.max(e,16)*Math.max(t,8)/4;case rt:case at:return Math.max(e,8)*Math.max(t,8)/2;case st:case F:case lt:case ut:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ct:case I:case dt:case L:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ft:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case pt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case mt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ht:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case gt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case _t:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case vt:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case yt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case bt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case xt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case St:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ct:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case wt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Tt:case Et:case en:return Math.ceil(e/4)*Math.ceil(t/4)*16;case tn:case nn:return Math.ceil(e/4)*Math.ceil(t/4)*8;case rn:case an:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function a1(e){switch(e){case re:case ie:return{byteLength:1,components:1};case oe:case ae:case ue:return{byteLength:2,components:1};case de:case fe:return{byteLength:2,components:4};case ce:case se:case le:return{byteLength:4,components:1};case me:case he:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function o1(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function s1(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},c1=class extends ui{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new bd(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Td(5,5,5),i=new rh({name:`CubemapFromEquirect`,uniforms:Sm(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new bl(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=P),new __(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},l1=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new __(1,10,null),this._boxMesh=new bl(new Td(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=p1(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=f1(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=p1(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=f1(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function u1(e,t,n){return new c1(e,{minFilter:ne,generateMipmaps:t,type:ue,colorSpace:gn,depthBuffer:n})}function d1(e,t,n){return new rh({name:e,uniforms:t,vertexShader:q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function f1(e){return d1(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function p1(e){return d1(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var m1=256,h1=256,g1=512,_1=class{constructor(e){this._cubeMapGenerator=new l1(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(pr(6/i),16),m1),o=Math.min(2*a,h1),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=u1(a,!1,!1),n.texture.minFilter=P);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=v1());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(pr(n),h1),g1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=u1(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function v1(){return d1(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var J={common:{diffuse:{value:new G(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new G(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new G(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new G(0xffffff)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},y1={basic:{uniforms:Cm([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:Cm([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new G(0)},envMapIntensity:{value:1}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:Cm([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new G(0)},specular:{value:new G(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:Cm([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new G(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:Cm([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new G(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:Cm([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:Cm([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:Cm([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:Cm([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:Cm([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:Cm([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distance:{uniforms:Cm([J.common,J.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distance_vert,fragmentShader:q.distance_frag},shadow:{uniforms:Cm([J.lights,J.fog,{color:{value:new G(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};y1.physical={uniforms:Cm([y1.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new U},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new G(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new G(0)},specularColor:{value:new G(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var b1={r:0,b:0,g:0},x1=new W,S1=new U;S1.set(-1,0,0,0,1,0,0,0,1);function C1(e,t,n,r,i,a){let o=new G(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new _1(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(b1,Em(e)),n.buffers.color.setClear(b1.r,b1.g,b1.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new bl(new Td(1,1,1),new rh({name:`BackgroundCubeMaterial`,uniforms:Sm(y1.backgroundCube.uniforms),vertexShader:y1.backgroundCube.vertexShader,fragmentShader:y1.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(x1.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(S1),l.material.toneMapped=wr.getTransfer(i.colorSpace)!==vn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new bl(new vm(2,2),new rh({name:`BackgroundMaterial`,uniforms:Sm(y1.background.uniforms),vertexShader:y1.background.vertexShader,fragmentShader:y1.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=wr.getTransfer(i.colorSpace)!==vn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function w1(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function T1(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function E1(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(R(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function e0(e){let t=this,n=null,r=0,i=!1,a=!1,o=new nc,s=new U,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var t0=256,n0=3,r0=20,i0=256,a0=16,o0=3,s0=new H,c0=new G,l0=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new l1(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=s0}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(c0));let h=new __(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(t0,pr(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?t0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=u1(e,!1,!1),n=Math.log2(e)-n0;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=u1(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=u0(),this._integrationMaterial=d0());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/a0);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-o0)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(i0*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=f0());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function u0(){return d1(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${i0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function d0(){return d1(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:a0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function f0(){return d1(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${r0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function p0(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new c1(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new l0(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new l0(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function m0(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&nr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function h0(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?ss:os)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function g0(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function _0(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}}}function v0(e,t,n){let r=new WeakMap,i=new ci;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new di(h,p,m,u);g.type=le,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new V(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function y0(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var b0={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function x0(e,t,n,r,i,a){let o=new ui(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new xs;u.setAttribute(`position`,new K([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new K([0,2,0,0,2,0],2));let d=new ih({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new bl(u,d),p=new l_(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ui(t,n,{type:ue,depthBuffer:!1,stencilBuffer:!1}),c=new ui(t,n,{type:ue,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Sd(t,n),a===!0&&(l.format=be,l.type=pe)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},wr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=b0[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var S0=new si,C0=new Sd(1,1),w0=new Cd(1),T0=new di,E0=new fi,ev=new bd,tv=[],nv=[],rv=new Float32Array(16),iv=new Float32Array(9),av=new Float32Array(4);function ov(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=tv[i];if(a===void 0&&(a=new Float32Array(i),tv[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function sv(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function cv(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function lv(e,t){let n=nv[t];n===void 0&&(n=new Int32Array(t),nv[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function uv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function dv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sv(n,t))return;e.uniform2fv(this.addr,t),cv(n,t)}}function fv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(sv(n,t))return;e.uniform3fv(this.addr,t),cv(n,t)}}function pv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sv(n,t))return;e.uniform4fv(this.addr,t),cv(n,t)}}function mv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sv(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),cv(n,t)}else{if(sv(n,r))return;av.set(r),e.uniformMatrix2fv(this.addr,!1,av),cv(n,r)}}function hv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sv(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),cv(n,t)}else{if(sv(n,r))return;iv.set(r),e.uniformMatrix3fv(this.addr,!1,iv),cv(n,r)}}function gv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sv(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),cv(n,t)}else{if(sv(n,r))return;rv.set(r),e.uniformMatrix4fv(this.addr,!1,rv),cv(n,r)}}function _v(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function vv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sv(n,t))return;e.uniform2iv(this.addr,t),cv(n,t)}}function yv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sv(n,t))return;e.uniform3iv(this.addr,t),cv(n,t)}}function bv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sv(n,t))return;e.uniform4iv(this.addr,t),cv(n,t)}}function xv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Sv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sv(n,t))return;e.uniform2uiv(this.addr,t),cv(n,t)}}function Cv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sv(n,t))return;e.uniform3uiv(this.addr,t),cv(n,t)}}function wv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sv(n,t))return;e.uniform4uiv(this.addr,t),cv(n,t)}}function Tv(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Ev(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?Tv(C0):S0,n.setTexture2D(t||a,i)}function ey(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||E0,i)}function ty(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?Tv(w0):ev,n.setTextureCube(t||a,i)}function ny(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||T0,i)}function ry(e){switch(e){case 5126:return uv;case 35664:return dv;case 35665:return fv;case 35666:return pv;case 35674:return mv;case 35675:return hv;case 35676:return gv;case 5124:case 35670:return _v;case 35667:case 35671:return vv;case 35668:case 35672:return yv;case 35669:case 35673:return bv;case 5125:return xv;case 36294:return Sv;case 36295:return Cv;case 36296:return wv;case 35678:case 36198:case 36298:case 36306:case 35682:return Ev;case 35679:case 36299:case 36307:return ey;case 35680:case 36300:case 36308:case 36293:return ty;case 36289:case 36303:case 36311:case 36292:return ny}}function iy(e,t){e.uniform1fv(this.addr,t)}function ay(e,t){let n=ov(t,this.size,2);e.uniform2fv(this.addr,n)}function oy(e,t){let n=ov(t,this.size,3);e.uniform3fv(this.addr,n)}function sy(e,t){let n=ov(t,this.size,4);e.uniform4fv(this.addr,n)}function cy(e,t){let n=ov(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ly(e,t){let n=ov(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function uy(e,t){let n=ov(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function dy(e,t){e.uniform1iv(this.addr,t)}function fy(e,t){e.uniform2iv(this.addr,t)}function py(e,t){e.uniform3iv(this.addr,t)}function my(e,t){e.uniform4iv(this.addr,t)}function hy(e,t){e.uniform1uiv(this.addr,t)}function gy(e,t){e.uniform2uiv(this.addr,t)}function _y(e,t){e.uniform3uiv(this.addr,t)}function vy(e,t){e.uniform4uiv(this.addr,t)}function yy(e,t,n){let r=this.cache,i=t.length,a=lv(n,i),o;sv(r,a)||(e.uniform1iv(this.addr,a),cv(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?Tv(C0):S0;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function by(e,t,n){let r=this.cache,i=t.length,a=lv(n,i);sv(r,a)||(e.uniform1iv(this.addr,a),cv(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||E0,a[e])}function xy(e,t,n){let r=this.cache,i=t.length,a=lv(n,i),o;sv(r,a)||(e.uniform1iv(this.addr,a),cv(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?Tv(w0):ev;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Sy(e,t,n){let r=this.cache,i=t.length,a=lv(n,i);sv(r,a)||(e.uniform1iv(this.addr,a),cv(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||T0,a[e])}function Cy(e){switch(e){case 5126:return iy;case 35664:return ay;case 35665:return oy;case 35666:return sy;case 35674:return cy;case 35675:return ly;case 35676:return uy;case 5124:case 35670:return dy;case 35667:case 35671:return fy;case 35668:case 35672:return py;case 35669:case 35673:return my;case 5125:return hy;case 36294:return gy;case 36295:return _y;case 36296:return vy;case 35678:case 36198:case 36298:case 36306:case 35682:return yy;case 35679:case 36299:case 36307:return by;case 35680:case 36300:case 36308:case 36293:return xy;case 36289:case 36303:case 36311:case 36292:return Sy}}var wy=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ry(t.type)}},Ty=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Cy(t.type)}},Ey=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},e2=/(\w+)(\])?(\[|\.)?/g;function t2(e,t){e.seq.push(t),e.map[t.id]=t}function n2(e,t,n){let r=e.name,i=r.length;for(e2.lastIndex=0;;){let a=e2.exec(r),o=e2.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){t2(n,l===void 0?new wy(s,e,t):new Ty(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Ey(s),t2(n,e)),n=e}}}var r2=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);n2(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function i2(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var a2=37297,o2=0;function s2(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var c2=new U;function l2(e){wr._getMatrix(c2,wr.workingColorSpace,e);let t=`mat3( ${c2.elements.map(e=>e.toFixed(4))} )`;switch(wr.getTransfer(e)){case _n:return[t,`LinearTransferOETF`];case vn:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function u2(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+s2(e.getShaderSource(t),r)}return i}var d2={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},f2=new H;function p2(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function m2(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function h2(e){return e!==``}function g2(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function _2(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var v2=/^[ \t]*#include +<([\w\d./]+)>/gm;function y2(e){return e.replace(v2,b2)}function b2(e,t){let n=q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return y2(n)}var x2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function S2(e){return e.replace(x2,C2)}function C2(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function w2(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var T2={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},E2={302:`ENVMAP_MODE_REFRACTION`},e4={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function t4(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return T2[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:E2[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:e4[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(h2).join(`
`),p=p2(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h2).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h2).join(`
`)).length>0&&(g+=`
`)):(h=[w2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(h2).join(`
`),g=[w2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=d2[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,function(e,t){let n=l2(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(wr.getLuminanceCoefficients(f2),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${f2.x.toFixed(4)}, ${f2.y.toFixed(4)}, ${f2.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(h2).join(`
`)),o=y2(o),o=g2(o,n),o=_2(o,n),s=y2(s),s=g2(s,n),s=_2(s,n),o=S2(o),s=S2(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=i2(i,i.VERTEX_SHADER,v),x=i2(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=u2(i,b,`vertex`),n=u2(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new r2(i,m),w=m2(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,a2)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=o2++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var n4=0,r4=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new i4(e),t.set(e,n)),n}},i4=class{constructor(e){this.id=n4++,this.code=e,this.usedTimes=0}};function a4(e,t,n,r,i,a){let o=new Ci,s=new r4,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=y1[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,P=!!i.map,te=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,ce=!!i.displacementMap,le=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,et=ve&&!!i.sheenColorMap,tt=ve&&!!i.sheenRoughnessMap,nt=!!i.specularMap,rt=!!i.specularColorMap,it=!!i.specularIntensityMap,at=ye&&!!i.transmissionMap,ot=ye&&!!i.thicknessMap,st=!!i.gradientMap,F=!!i.alphaMap,ct=i.alphaTest>0,lt=!!i.alphaHash,ut=!!i.extensions,I=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(I=e.toneMapping);let dt=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,L={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:wr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:te,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?dt.length-1:null,envMapSize:re?dt[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:ce,emissiveMap:le,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:et,sheenRoughnessMap:tt,specularMap:nt,specularColorMap:rt,specularIntensityMap:it,transmission:ye,transmissionMap:at,thicknessMap:ot,gradientMap:st,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:F,alphaTest:ct,alphaHash:lt,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:ce&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:ue&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:et&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:tt&&p(i.sheenRoughnessMap.channel),specularMapUv:nt&&p(i.specularMap.channel),specularColorMapUv:rt&&p(i.specularColorMap.channel),specularIntensityMapUv:it&&p(i.specularIntensityMap.channel),transmissionMapUv:at&&p(i.transmissionMap.channel),thicknessMapUv:ot&&p(i.thicknessMap.channel),alphaMapUv:F&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(P||F),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:I,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&wr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&wr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ut&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ut&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return L.vertexUv1s=c.has(1),L.vertexUv2s=c.has(2),L.vertexUv3s=c.has(3),c.clear(),L},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=y1[t];n=eh.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new t4(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function o4(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function s4(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function c4(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function l4(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||s4),r.length>1&&r.sort(t||c4),i.length>1&&i.sort(t||c4)}}}function u4(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new l4,e.set(t,[i])):n>=r.length?(i=new l4,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function d4(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new G};break;case`SpotLight`:n={position:new H,direction:new H,color:new G,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new G,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new G,groundColor:new G};break;case`RectAreaLight`:n={color:new G,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function f4(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var p4=0;function m4(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function h4(e){let t=new d4,n=f4(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new H,a=new W,o=new W;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(m4);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=J.LTC_FLOAT_1,r.rectAreaLTC2=J.LTC_FLOAT_2):(r.rectAreaLTC1=J.LTC_HALF_1,r.rectAreaLTC2=J.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=p4++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function g4(e){let t=new h4(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function _4(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new g4(e),t.set(n,[a])):r>=i.length?(a=new g4(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var v4=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,y4=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,b4=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],x4=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],S4=new W,C4=new H,w4=new H;function T4(e,t,n){let r=new Cu,i=new V,a=new V,o=new ci,s=new sh,c=new ch,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new rh({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:v4,fragmentShader:y4}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new xs;m.setAttribute(`position`,new as(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new bl(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){R(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ui(i.x,i.y,{format:Ce,type:ue,minFilter:P,magFilter:P,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Sd(i.x,i.y,le),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ye,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=M,d.map.depthTexture.magFilter=M}else l.isPointLight?(d.map=new c1(i.x),d.map.depthTexture=new Cd(i.x,ce)):(d.map=new ui(i.x,i.y),d.map.depthTexture=new Sd(i.x,i.y,ce)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ye,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=P,d.map.depthTexture.magFilter=P):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=M,d.map.depthTexture.magFilter=M);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),C4.setFromMatrixPosition(l.matrixWorld),e.position.copy(C4),w4.copy(e.position),w4.add(b4[t]),e.up.copy(x4[t]),e.lookAt(w4),e.updateMatrixWorld(),n.makeTranslation(-C4.x,-C4.y,-C4.z),S4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(S4,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ui(i.x,i.y,{format:Ce,type:ue}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function E4(e,t){let n=new function(){let t=!1,n=new ci,r=null,i=new ci(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ir[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,ee={},P=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new ci().fromArray(P),re=new ci().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),de(!1),fe(1),oe(e.CULL_FACE),ue(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function se(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(se(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ce[n],ce[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function de(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function fe(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function pe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):se(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:se,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ue,setMaterial:function(t,a){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),de(o),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:de,setCullFace:fe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:pe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,ee={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function e3(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new V,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):wn(`canvas`)}function v(e,t,n){let r=1,i=rt(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?_n:wr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){re(e.target)}function O(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,D),E(e),ae(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function ie(e){e.removeEventListener(`dispose`,O),E(e),se(e)}function ae(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&oe(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function oe(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function se(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let ce=0;function le(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ue(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ye(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function de(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?xe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let fe={[k]:e.REPEAT,[A]:e.CLAMP_TO_EDGE,[j]:e.MIRRORED_REPEAT},pe={[M]:e.NEAREST,[N]:e.NEAREST_MIPMAP_NEAREST,[ee]:e.NEAREST_MIPMAP_LINEAR,[P]:e.LINEAR,[te]:e.LINEAR_MIPMAP_NEAREST,[ne]:e.LINEAR_MIPMAP_LINEAR},me={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function he(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&nr(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=M,s=s!==1003&&s!==1006&&a.mipmaps.length>0?N:M),e.texParameteri(n,e.TEXTURE_WRAP_S,fe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,fe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,fe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,pe[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,pe[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,me[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ge(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=le(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&oe(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function _e(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ve(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=_e(n.start,r.width,4),c=_e(t.start,r.width,4);n.start<=i+1&&a===c&&_e(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ye(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ge(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=wr.getPrimaries(wr.workingColorSpace),r=o.colorSpace===``?null:wr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=nt(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);he(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===be,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&ve(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=i1(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=i1(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=rt(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=rt(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function xe(t,o,s){if(o.image.length!==6)return;let c=ge(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=wr.getPrimaries(wr.workingColorSpace),r=o.colorSpace===``?null:wr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=nt(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(he(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===be,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=rt(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Se(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),tt(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,et(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Ce(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;tt(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,et(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,et(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);tt(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,et(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,et(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function we(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?de(i.depthTexture,0):ue(i.depthTexture,0);let u=c.__webglTexture,d=et(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)tt(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)tt(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Te(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)we(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?we(i.__webglFramebuffer[0],t,0):we(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Ce(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Ce(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let Ee=[];function et(e){return Math.min(i.maxSamples,e.samples)}function tt(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function nt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(wr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function rt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ce;return e>=i.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ce+=1,e},this.resetTextureUnits=function(){ce=0},this.getTextureUnits=function(){return ce},this.setTextureUnits=function(e){ce=e},this.setTexture2D=ue,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ye(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ye(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=de,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&Se(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Te(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&tt(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=et(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),Ce(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),he(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)Se(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else Se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),he(c,a),Se(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),he(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)Se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else Se(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&Te(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(tt(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ee.length=0,Ee.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ee.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ee))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=Te,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=tt,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}m.clear(),d.clear()}}function t3(e,t){return{convert:function(n,r=``){let i,a=wr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var n3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,r3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,i3=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new wd(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new rh({vertexShader:n3,fragmentShader:r3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bl(new vm(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},a3=class extends ar{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new i3,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new V,C=null,w=null,T=new i_;T.viewport=new ci;let E=new i_;E.viewport=new ci;let D=[T,E],O=new v_,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new _a,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new _a,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new _a,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?be:ye,a=_.stencil?pe:ce);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ui(d.textureWidth,d.textureHeight,{format:ve,type:re,depthTexture:new Sd(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ui(f.framebufferWidth,f.framebufferHeight,{format:ve,type:re,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),P(e,O,i)};function P(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=lr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let te=null,ne=new o1;ne.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new i_,o.layers.enable(n),o.viewport=new ci,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new wd,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}te&&te(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){te=e},this.dispose=function(){}}},o3=new W,s3=new U;s3.set(-1,0,0,0,1,0,0,0,1);function c3(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(o3.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(s3),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,Em(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function l3(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var u3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),d3=null;function f3(){return d3===null&&(d3=new su(u3,16,16,Ce,ue),d3.name=`DFG_LUT`,d3.minFilter=P,d3.magFilter=P,d3.wrapS=A,d3.wrapT=A,d3.generateMipmaps=!1,d3.needsUpdate=!0),d3}var p3=class{constructor(e={}){let{canvas:t=Tn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=re}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Te,we,Se]),g=new Set([re,ce,oe,pe,de,fe]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=hn;let j=0,M=0,N=null,ee=-1,P=null,te=new ci,ie=new ci,ae=null,se=new G(0),le=0,me=t.width,he=t.height,ge=1,_e=null,ve=null,ye=new ci(0,0,me,he),be=new ci(0,0,me,he),xe=!1,Ce=new Cu,Ee=new Tu,et=!1,tt=!1,nt=new W,rt=new H,it=new ci,at={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ot=!1;function st(){return N===null?ge:1}let F=n;function ct(e,n){return t.getContext(e,n)}let lt,ut,I,dt,L,ft,pt,mt,ht,gt,_t,vt,yt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,on,!1),t.addEventListener(`webglcontextrestored`,sn,!1),t.addEventListener(`webglcontextcreationerror`,cn,!1),F===null){let t=`webgl2`;if((F=ct(t,e))===null)throw ct(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}rn()}catch(e){throw t.removeEventListener(`webglcontextlost`,on,!1),t.removeEventListener(`webglcontextrestored`,sn,!1),t.removeEventListener(`webglcontextcreationerror`,cn,!1),z(`WebGLRenderer: `+e.message),e}function rn(){lt=new m0(F),lt.init(),en=new t3(F,lt),ut=new E1(F,lt,e,en),I=new E4(F,lt),ut.reversedDepthBuffer&&d&&I.buffers.depth.setReversed(!0),O=F.createFramebuffer(),k=F.createFramebuffer(),A=F.createFramebuffer(),dt=new _0(F),L=new o4,ft=new e3(F,lt,I,L,ut,en,dt),pt=new p0(T),mt=new s1(F),tn=new w1(F,mt),ht=new h0(F,mt,dt,tn),gt=new y0(F,ht,mt,tn,dt),wt=new v0(F,ut,ft),xt=new e0(L),_t=new a4(T,pt,lt,ut,tn,xt),vt=new c3(T,L),yt=new u4,bt=new _4(lt),Ct=new C1(T,pt,I,gt,p,s),St=new T4(T,gt,ut),nn=new l3(F,dt,ut,I),Tt=new T1(F,lt,dt),Et=new g0(F,lt,dt),dt.programs=_t.programs,T.capabilities=ut,T.extensions=lt,T.properties=L,T.renderLists=yt,T.shadowMap=St,T.state=I,T.info=dt}m!==1009&&(w=new x0(m,t.width,t.height,o,r,i));let an=new a3(T,F);this.xr=an,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=lt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=lt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(e){e!==void 0&&e!==ge&&(ge=e,this.setSize(me,he,!1))},this.getSize=function(e){return e.set(me,he)},this.setSize=function(e,n,r=!0){an.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(me=e,he=n,t.width=Math.floor(e*ge),t.height=Math.floor(n*ge),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(me*ge,he*ge).floor()},this.setDrawingBufferSize=function(e,n,r){me=e,he=n,ge=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(te)},this.getViewport=function(e){return e.copy(ye)},this.setViewport=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),I.viewport(te.copy(ye).multiplyScalar(st()).round())},this.getScissor=function(e){return e.copy(be)},this.setScissor=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),I.scissor(ie.copy(be).multiplyScalar(st()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(e){I.setScissorTest(xe=e)},this.setOpaqueSort=function(e){_e=e},this.setTransparentSort=function(e){ve=e},this.getClearColor=function(e){return e.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor(...arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Ct.getClearColor(),r=Ct.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,F.clearBufferuiv(F.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,F.clearBufferiv(F.COLOR,0,v))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,on,!1),t.removeEventListener(`webglcontextrestored`,sn,!1),t.removeEventListener(`webglcontextcreationerror`,cn,!1),w!==null&&w.dispose(),Ct.dispose(),yt.dispose(),bt.dispose(),ft.dispose(),L.dispose(),pt.dispose(),gt.dispose(),ht.dispose(),tn.dispose(),nn.dispose(),_t.dispose(),an.dispose(),an.removeEventListener(`sessionstart`,fn),an.removeEventListener(`sessionend`,pn),mn.stop()};function on(e){e.preventDefault(),er(`WebGLRenderer: Context Lost.`),E=!0}function sn(){er(`WebGLRenderer: Context Restored.`),E=!1;let e=dt.autoReset,t=St.enabled,n=St.autoUpdate,r=St.needsUpdate,i=St.type;rn(),dt.autoReset=e,St.enabled=t,St.autoUpdate=n,St.needsUpdate=r,St.type=i}function cn(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ln(e){let t=e.target;t.removeEventListener(`dispose`,ln),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){_t.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&_t.releaseShaderCache(e)})(e),L.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=at);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=nr(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ht.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;tn.setup(i,r,s,n,c);let h,g=Tt;if(c!==null&&(h=mt.get(c),(g=Et).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*st()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*st()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(lt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?mt.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function un(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),et===!0&&xt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Cn(e,t,r),e.side=0,e.needsUpdate=!0,Cn(e,t,r),e.side=2):Cn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=bt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),tt=this.localClippingEnabled,(et=xt.init(this.clippingPlanes,tt))===!0&&xt.setGlobalState(this.clippingPlanes,t),D!==null&&St.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];un(o,n,t,e),r.add(o)}else un(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}lt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let dn=null;function fn(){mn.stop()}function pn(){mn.start()}let mn=new o1;mn.setAnimationLoop(function(e){dn&&dn(e)}),typeof self<`u`&&mn.setContext(self),this.setAnimationLoop=function(e){dn=e,an.setAnimationLoop(e),e===null?mn.stop():mn.start()},an.addEventListener(`sessionstart`,fn),an.addEventListener(`sessionend`,pn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=an.enabled===!0&&an.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),an.enabled===!0&&an.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(an.cameraAutoUpdate===!0&&an.updateCamera(t),t=an.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=bt.get(e,C.length),x.init(t),x.state.textureUnits=ft.getTextureUnits(),C.push(x),nt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ee.setFromArrayCamera(t):Ce.setFromProjectionMatrix(nt,xn,t.reversedDepth),tt=this.localClippingEnabled,et=xt.init(this.clippingPlanes,tt),b=yt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,an.enabled===!0&&an.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&gn(e,t,-1/0,T.sortObjects)}gn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(_e,ve),(ot=an.enabled===!1||an.isPresenting===!1||an.hasDepthSensing()===!1)&&Ct.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),et===!0&&xt.beginShadows();let i=x.state.shadowsArray;if(St.render(i,e,t),et===!0&&xt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)vn(n,r,e,i[t]);ot&&Ct.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];_n(b,e,n,n.viewport)}}else r.length>0&&vn(n,r,e,t),ot&&Ct.render(e),_n(b,e,t)}N!==null&&M===0&&(ft.updateMultisampleRenderTarget(N),ft.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),tn.resetDefaultState(),ee=-1,P=null,C.pop(),C.length>0?(x=C[C.length-1],ft.setTextureUnits(x.state.textureUnits),et===!0&&xt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function gn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ee:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&it.setFromMatrixPosition(e.matrixWorld).applyMatrix4(nt);let i=gt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,it.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ee:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=gt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),it.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),it.copy(e.boundingSphere.center)),it.applyMatrix4(e.matrixWorld).applyMatrix4(nt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,it.z,s,t)}}else a.visible&&b.push(e,i,a,n,it.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)gn(i[e],t,n,r)}function _n(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),et===!0&&xt.setGlobalState(T.clippingPlanes,n),r&&I.viewport(te.copy(r)),i.length>0&&yn(i,t,n),a.length>0&&yn(a,t,n),o.length>0&&yn(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function vn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=lt.has(`EXT_color_buffer_half_float`)||lt.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ui(1,1,{generateMipmaps:!0,type:e?ue:re,minFilter:ne,samples:Math.max(4,ut.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:wr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||te;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(se),(le=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ot&&Ct.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),et===!0&&xt.setGlobalState(T.clippingPlanes,r),yn(e,n,r),ft.updateMultisampleRenderTarget(a),ft.updateRenderTargetMipmap(a),lt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,bn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(ft.updateMultisampleRenderTarget(a),ft.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(se,le),d!==void 0&&(r.viewport=d),T.toneMapping=u}function yn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&bn(o,t,n,s,l,c)}}function bn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function Sn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Cn(e,t,n){t.isScene!==!0&&(t=at);let r=L.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=_t.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=_t.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=pt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ln),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return tr(e,s),d}else s.uniforms=_t.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=_t.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=xt.uniform),tr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Sn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function wn(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Cn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function En(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=r2.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function tr(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function nr(e,t,n,r,i){t.isScene!==!0&&(t=at),ft.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:wr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=pt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),b=x.state.lights;if(et===!0&&(tt===!0||e!==P)){let t=e===P&&r.id===ee;xt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==xt.numPlanes||v.numIntersection!==xt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Sn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?wn(r,t,i,s,h):Cn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(I.useProgram(w.program)&&(k=O=E=!0),r.id!==ee&&(ee=r.id,O=!0),E||P!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(F,`projectionMatrix`,e.projectionMatrix),A.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(F,rt.setFromMatrixPosition(e.matrixWorld)),ut.logarithmicDepthBuffer&&A.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),P!==e&&(P=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(F,`sunShadowMap`,b.state.sunShadowMap,ft),b.state.directionalShadowMap.length>0&&A.setValue(F,`directionalShadowMap`,b.state.directionalShadowMap,ft),b.state.spotShadowMap.length>0&&A.setValue(F,`spotShadowMap`,b.state.spotShadowMap,ft),b.state.pointShadowMap.length>0&&A.setValue(F,`pointShadowMap`,b.state.pointShadowMap,ft)),i.isSkinnedMesh){A.setOptional(F,i,`bindMatrix`),A.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(F,`boneTexture`,e.boneTexture,ft))}i.isBatchedMesh&&(A.setOptional(F,i,`batchingTexture`),A.setValue(F,`batchingTexture`,i._matricesTexture,ft),A.setOptional(F,i,`batchingIdTexture`),A.setValue(F,`batchingIdTexture`,i._indirectTexture,ft),A.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(F,`batchingColorTexture`,i._colorsTexture,ft));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&wt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=f3()),O){if(A.setValue(F,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ir(j,k),a&&r.fog===!0&&vt.refreshFogUniforms(j,a),vt.refreshMaterialUniforms(j,r,ge,he,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}r2.upload(F,En(v),j,ft)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(r2.upload(F,En(v),j,ft),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(F,`center`,i.center),A.setValue(F,`modelViewMatrix`,i.modelViewMatrix),A.setValue(F,`normalMatrix`,i.normalMatrix),A.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];nn.update(n,w),nn.bind(n,w)}}return w}function ir(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),te.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,I.viewport(te),I.scissor(ie),I.setScissorTest(ae),ee=-1;return}if(o.__webglFramebuffer===void 0)ft.setupRenderTarget(e);else if(o.__hasExternalTextures)ft.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);ft.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&ft.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,te.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else te.copy(ye).multiplyScalar(ge).round(),ie.copy(be).multiplyScalar(ge).round(),ae=xe;if(n!==0&&(r=O),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(te),I.scissor(ie),I.setScissorTest(ae),i){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=L.get(e.textures[t]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ee=-1};function ar(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ut.textureFormatReadable(e.format),t.__typeReadable=ut.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=ar(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,en.convert(c),en.convert(l),a)}finally{I.bindFramebuffer(F.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let f=ar(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,en.convert(u),en.convert(d),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),I.bindFramebuffer(F.READ_FRAMEBUFFER,o);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await rr(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(p),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;ft.setTexture2D(e,0),I.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=en.convert(t.format),_=en.convert(t.type),v;t.isData3DTexture?(ft.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(ft.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(ft.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,k),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&ft.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?ft.setTextureCube(e,0):e.isData3DTexture?ft.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?ft.setTexture2DArray(e,0):ft.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,I.reset(),tn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=wr._getDrawingBufferColorSpace(e),t.unpackColorSpace=wr._getUnpackColorSpace()}},m3={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},h3=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},g3=new l_(-1,1,1,-1,0,1),_3=new class extends xs{constructor(){super(),this.setAttribute(`position`,new K([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new K([0,2,0,0,2,0],2))}},v3=class{constructor(e){this._mesh=new bl(_3,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,g3)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},y3=class extends h3{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof rh?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=eh.clone(e.uniforms),this.material=new rh({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new v3(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},b3=class extends h3{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},x3=class extends h3{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},S3=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new V);this._width=n.width,this._height=n.height,t=new ui(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ue}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new y3(m3),this.copyPass.material.blending=0,this.timer=new y_}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}b3!==void 0&&(r instanceof b3?n=!0:r instanceof x3&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new V);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},C3=class extends h3{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new G}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},w3={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new G(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},T3=class e extends h3{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new V(256,256):new V(e.x,e.y),this.clearColor=new G(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ui(i,a,{type:ue,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new ui(i,a,{type:ue,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new ui(i,a,{type:ue,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=w3;this.highPassUniforms=eh.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new rh({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=eh.clone(m3.uniforms),this.blendMaterial=new rh({uniforms:this.copyUniforms,vertexShader:m3.vertexShader,fragmentShader:m3.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new G,this._oldClearAlpha=1,this._basic=new nl,this._fsQuad=new v3(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new rh({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new V(.5,.5)},direction:{value:new V(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new rh({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};T3.BlurDirectionX=new V(1,0),T3.BlurDirectionY=new V(0,1);var E3={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},e6=class extends h3{constructor(){super(),this.isOutputPass=!0,this.uniforms=eh.clone(E3.uniforms),this.material=new ih({name:E3.name,uniforms:this.uniforms,vertexShader:E3.vertexShader,fragmentShader:E3.fragmentShader}),this._fsQuad=new v3(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},wr.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function t6(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new xs;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=n6(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=n6(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function n6(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?le:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new as(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var r6=new Float64Array(1),i6=new Int32Array(r6.buffer);function a6(e,t=1e-4){t=Math.max(t,2**-52);let n=e.getIndex(),r=Object.values(e.attributes),i=0;for(let e of r)i+=e.itemSize;let a=r.length>0?r[0].count:0,o=n?n.count:a,s=t*.5,c=10**Math.log10(1/t),l=s*c,u=new Float64Array(a*i),d=0;for(let e of r){let t=e.itemSize;for(let n=0;n<a;n++)for(let r=0;r<t;r++){let t=Math.trunc(e.getComponent(n,r)*c+l)+0;u[n*i+d+r]=t===t?t:.5}d+=t}let f=1;for(;f<a*2;)f<<=1;let p=f-1,m=new Uint32Array(f).fill(0xffffffff),h=new Uint32Array(a).fill(0xffffffff),g=new Uint32Array(a),_=new Uint32Array(o),v=0;for(let e=0;e<o;e++){let t=n?n.getX(e):e,r=h[t];if(r===0xffffffff){let e=t*i,n=-0x7ee3623b;for(let t=0;t<i;t++)r6[0]=u[e+t],n^=i6[0]^i6[1],n=Math.imul(n,0x9e3779b1),n^=n>>>16;n=Math.imul(n,0x85ebca6b),n^=n>>>13,n=Math.imul(n,0xc2b2ae35),n^=n>>>16;let a=n&p;for(;;){let n=m[a];if(n===0xffffffff){g[v]=t,r=v++,m[a]=t;break}let o=n*i,s=!0;for(let t=0;t<i;t++)if(u[o+t]!==u[e+t]){s=!1;break}if(s){r=h[n];break}a=a+1&p}h[t]=r}_[e]=r}let y=g.subarray(0,v),b=new Map,x=e.clone();for(let t in e.attributes)x.setAttribute(t,s6(e.attributes[t],y,b));for(let t in e.morphAttributes)x.morphAttributes[t]=e.morphAttributes[t].map(e=>s6(e,y,b));return x.setIndex(v>65535?new ss(_.buffer,1):new os(_,1)),x}function o6(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function s6(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var c6=new H;function l6(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;c6.copy(t),c6[r]=0,c6.normalize();let l=.5*o/(o+s),u=1-c6.angleTo(e)/c;return Math.sign(c6[n])===1?u*l:s/(o+s)+l+l*(1-u)}var u6=class e extends Td{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new H,c=new H,l=new H(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new H,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=l6(m,c,`z`,`y`,i,n),f[a+1]=1-l6(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-l6(m,c,`z`,`y`,i,n),f[a+1]=1-l6(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-l6(m,c,`x`,`z`,i,e),f[a+1]=l6(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-l6(m,c,`x`,`z`,i,e),f[a+1]=1-l6(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-l6(m,c,`x`,`y`,i,e),f[a+1]=1-l6(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=l6(m,c,`x`,`y`,i,e),f[a+1]=1-l6(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function d6(e){let t=new Map,n=new Map,r=e.clone();return f6(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=e,i=t.get(e),a=i.skeleton.bones;r.skeleton=i.skeleton.clone(),r.bindMatrix.copy(i.bindMatrix),r.skeleton.bones=a.map(function(e){return n.get(e)}),r.bind(r.skeleton,r.bindMatrix)}),r}function f6(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)f6(e.children[r],t.children[r],n)}var p6=class extends dg{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new b6(e)}),this.register(function(e){return new x6(e)}),this.register(function(e){return new S6(e)}),this.register(function(e){return new ib(e)}),this.register(function(e){return new ab(e)}),this.register(function(e){return new ob(e)}),this.register(function(e){return new w6(e)}),this.register(function(e){return new T6(e)}),this.register(function(e){return new E6(e)}),this.register(function(e){return new eb(e)}),this.register(function(e){return new y6(e)}),this.register(function(e){return new tb(e)}),this.register(function(e){return new C6(e)}),this.register(function(e){return new rb(e)}),this.register(function(e){return new nb(e)}),this.register(function(e){return new _6(e)}),this.register(function(e){return new sb(e,g6.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new sb(e,g6.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new cb(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=f_.extractUrlBase(e);a=f_.resolveURL(t,this.path)}else a=f_.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new mg(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===lb){try{a[g6.KHR_BINARY_GLTF]=new fb(e)}catch(e){r&&r(e);return}i=JSON.parse(a[g6.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new d8(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case g6.KHR_MATERIALS_UNLIT:a[t]=new v6;break;case g6.KHR_DRACO_MESH_COMPRESSION:a[t]=new pb(i,this.dracoLoader);break;case g6.KHR_TEXTURE_TRANSFORM:a[t]=new mb;break;case g6.KHR_MESH_QUANTIZATION:a[t]=new hb;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function m6(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function h6(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var g6={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},_6=class{constructor(e){this.parser=e,this.name=g6.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new G(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],gn);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new d_(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new c_(s),o.distance=c;break;case`spot`:o=new o_(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),r8(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},v6=class{constructor(){this.name=g6.KHR_MATERIALS_UNLIT}getMaterialType(){return nl}extendParams(e,t,n){let r=[];e.color=new G(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],gn),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,hn))}return Promise.all(r)}},y6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},b6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new V(e,e)}return Promise.all(r)}},x6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},S6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_DISPERSION}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},C6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},w6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_SHEEN}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new G(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],gn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,hn)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},T6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},E6=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_VOLUME}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new G().setRGB(i[0],i[1],i[2],gn),Promise.all(r)}},eb=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_IOR}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},tb=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_SPECULAR}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new G().setRGB(i[0],i[1],i[2],gn),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,hn)),Promise.all(r)}},nb=class{constructor(e){this.parser=e,this.name=g6.EXT_MATERIALS_BUMP}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},rb=class{constructor(e){this.parser=e,this.name=g6.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return h6(this.parser,e,this.name)===null?null:oh}extendMaterialParams(e,t){let n=h6(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},ib=class{constructor(e){this.parser=e,this.name=g6.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},ab=class{constructor(e){this.parser=e,this.name=g6.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},ob=class{constructor(e){this.parser=e,this.name=g6.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},sb=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},cb=class{constructor(e){this.name=g6.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==yb.TRIANGLES&&e.mode!==yb.TRIANGLE_STRIP&&e.mode!==yb.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new W,n=new H,a=new vr,s=new H(1,1,1),c=new yu(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new du(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new xs,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new du(t.array,t.itemSize,t.normalized))}ma.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},lb=`glTF`,ub=12,db={JSON:0x4e4f534a,BIN:5130562},fb=class{constructor(e){this.name=g6.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,ub),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==lb)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-ub,i=new DataView(e,ub),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===db.JSON){let r=new Uint8Array(e,ub+a,t);this.content=n.decode(r)}else if(r===db.BIN){let n=ub+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},pb=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=g6.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=wb[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=wb[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=bb[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,gn,n)})})}},mb=class{constructor(){this.name=g6.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},hb=class{constructor(){this.name=g6.KHR_MESH_QUANTIZATION}},gb=class extends mh{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},_b=new vr,vb=class extends gb{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return _b.fromArray(i).normalize().toArray(i),i}},yb={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},bb={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},xb={9728:M,9729:P,9984:N,9985:te,9986:ee,9987:ne},Sb={33071:A,33648:j,10497:k},Cb={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},wb={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},Tb={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},Eb={CUBICSPLINE:void 0,LINEAR:sn,STEP:on},e8={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function t8(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new ah({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function n8(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function r8(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function i8(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}function a8(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function o8(e){let t,n=e.extensions&&e.extensions[g6.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+s8(n.attributes):e.indices+`:`+s8(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+s8(e.targets[n]);return t}function s8(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function c8(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}function l8(e){return e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0?`image/jpeg`:e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0?`image/webp`:e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`}var u8=new W,d8=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new m6,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>`u`||n&&r<17||i&&a<98?(this.textureLoader=new _g(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new m_(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new mg(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return n8(i,a,r),r8(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[g6.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(f_.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=Cb[r.type],t=bb[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new as(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=Cb[r.type],o=bb[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new Ss(f,u/s),t.cache.add(n,c)),p=new Ts(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new as(f,a,d);if(r.sparse!==void 0){let t=Cb.SCALAR,n=bb[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new as(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=xb[n.magFilter]||1006,t.minFilter=xb[n.minFilter]||1008,t.wrapS=Sb[n.wrapS]||1e3,t.wrapT=Sb[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new si(e);t.needsUpdate=!0,n(t)}),t.load(f_.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){return c===!0&&o.revokeObjectURL(s),r8(e,a),e.userData.mimeType=a.mimeType||l8(a.uri),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[g6.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[g6.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[g6.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new pd,ic.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new Eu,ic.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return ah}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[g6.KHR_MATERIALS_UNLIT]){let e=r[g6.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new G(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],gn),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,hn)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||e8.OPAQUE;if(l===e8.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===e8.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==nl&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new V(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==nl&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==nl){let e=i.emissiveFactor;o.emissive=new G().setRGB(e[0],e[1],e[2],gn)}return i.emissiveTexture!==void 0&&a!==nl&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,hn)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),r8(n,i),t.associations.set(n,{materials:e}),i.extensions&&n8(r,n,i),n})}createUniqueName(e){let t=r1.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[g6.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return p8(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=o8(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[g6.KHR_DRACO_MESH_COMPRESSION]?i(o):p8(new xs,o,t),o.mode===yb.TRIANGLE_STRIP?e=e.then(e=>o6(e,1)):o.mode===yb.TRIANGLE_FAN&&(e=e.then(e=>o6(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?t8(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===yb.TRIANGLES||u.mode===yb.TRIANGLE_STRIP||u.mode===yb.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new au(l,f):new bl(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===yb.LINES)d=new dd(l,f);else if(u.mode===yb.LINE_STRIP)d=new sd(l,f);else if(u.mode===yb.LINE_LOOP)d=new fd(l,f);else if(u.mode===yb.POINTS)d=new vd(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&a8(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),r8(d,i),u.extensions&&n8(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&n8(r,c[0],i),c[0];let l=new ha;i.extensions&&n8(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new i_(_r.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new l_(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),r8(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=e,i=[],a=[];for(let e=0,o=r.length;e<o;e++){let o=r[e];if(o){i.push(o);let t=new W;n!==null&&t.fromArray(n.array,e*16),a.push(t)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[e])}return new uu(i,a)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new ag(i,void 0,l);return r8(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,u8)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new H().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new ou:t.length>1?new ha:t.length===1?t[0]:new ma)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),r8(o,i),i.extensions&&n8(n,o,i),i.matrix!==void 0){let e=new W;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new ha;n.name&&(i.name=r.createUniqueName(n.name)),r8(i,n),n.extensions&&n8(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(d6(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof ic||e instanceof si)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(Tb[i.path]===Tb.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),Tb[i.path]){case Tb.weights:c=eg;break;case Tb.rotation:c=ng;break;case Tb.translation:case Tb.scale:c=ig;break;default:c=n.itemSize===1?eg:ig}let u=r.interpolation===void 0?sn:Eb[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+Tb[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=c8(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof ng?vb:gb)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function f8(e,t,n){let r=t.attributes,i=new po;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new H(t[0],t[1],t[2]),new H(a[0],a[1],a[2])),e.normalized){let t=c8(bb[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new H,t=new H;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=c8(bb[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new ds;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}function p8(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=wb[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return wr.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${wr.workingColorSpace}" not supported.`),r8(e,t),f8(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:i8(e,t.targets,n)})}var m8=(e=0,t=0,n=0)=>new H(e,t,n),h8=()=>new vr,g8=new W,_8=(e,t)=>{let n=e.clone().normalize(),r=m8().crossVectors(n,t).normalize(),i=m8().crossVectors(r,n);return h8().setFromRotationMatrix(g8.makeBasis(n,i,r))},v8=(e,t)=>{let n=e.clone().normalize(),r=m8().crossVectors(t,n).normalize(),i=m8().crossVectors(n,r);return h8().setFromRotationMatrix(g8.makeBasis(i,n,r))},y8={},b8={};async function x8(){let e=`./atleti/tuta`,t=new _g,[n,r,i]=await Promise.all([fetch(e+`.json`).then(e=>e.json()),fetch(e+`.bin`).then(e=>e.arrayBuffer()),t.loadAsync(e+`_n.jpg`)]);i.anisotropy=8;let a=0,o=(e,t)=>{let n=new e(r,a,t);return a+=Math.ceil(n.byteLength/4)*4,n},s=n.vertici,c=new xs;for(let[e,t,n]of[[`position`,Float32Array,3],[`normal`,Float32Array,3],[`disegno`,Float32Array,4],[`skinWeight`,Float32Array,4],[`skinIndex`,Uint16Array,4],[`uv`,Float32Array,2]])c.setAttribute(e,new as(o(t,s*n),n));return c.setIndex(new as(o(Uint16Array,n.indici),1)),{g:c,ossa:n.ossa,misure:n.misure,rilievo:i}}var S8=Promise.all([`tu`,`maestro`].map(async e=>{y8[e]=(await new p6().loadAsync(`./atleti/${e}.gltf`)).scene,b8[e]=await(b8.una??=x8())})),C8=class{constructor(e,t){let n=this.gruppo=new ha,r=d6(y8[e]);n.add(r),n.updateMatrixWorld(!0);let i=this.B={};r.traverse(e=>{e.isBone&&(i[e.name]=e)}),this.tinta={value:new ci(1,.05,.03,0)},this.scelta={value:0},this.completo(r,b8[e],t),r.rotation.y=Math.PI,n.updateMatrixWorld(!0);let a=(e,t)=>i[e].getWorldPosition(m8()).distanceTo(i[t].getWorldPosition(m8())),o=.87/(a(`L_Thigh`,`L_Calf`)+a(`L_Calf`,`L_Foot`));r.scale.multiplyScalar(o),n.updateMatrixWorld(!0),this.scala=o,r.traverse(e=>{e.isSkinnedMesh&&!e.userData.tuta&&this.vesti(e,t)});let s=this.legame={};for(let[e,t]of Object.entries(i))s[e]={q:t.getWorldQuaternion(h8()),p:t.getWorldPosition(m8()),l:t.quaternion.clone()};let c=(e,t)=>s[t].p.clone().sub(s[e].p).normalize();this.radice=i.Pelvis.parent,this.rq=this.radice.getWorldQuaternion(h8()).invert();let l=m8(1,0,0),u=this.riposo={};for(let e of[`L`,`R`]){u[e+`cos`]=v8(c(`${e}_Thigh`,`${e}_Calf`),l).invert(),u[e+`tib`]=v8(c(`${e}_Calf`,`${e}_Foot`),l).invert();let t=c(`${e}_UpperArm`,`${e}_Forearm`),n=c(`${e}_Forearm`,`${e}_Hand`),r=m8().crossVectors(t,n).normalize();u[e+`om`]=v8(t,r).invert(),u[e+`av`]=v8(n,r).invert(),u[e+`cer`]=r;let a=c(`${e}_Finger4`,`${e}_Finger1`),o=e===`R`?1:-1,d=m8().crossVectors(a,c(`${e}_Hand`,`${e}_Finger2`)).normalize().multiplyScalar(o);for(let t=0;t<=4;t++)for(let n=0;n<3;n++){let r=`${e}_Finger${t}${n||``}`,c=i[r];if(!c)continue;let l=t?a.clone():d.clone().cross(a).multiplyScalar(-1).lerp(a,.25).normalize(),u=t?[62,82,48][n]:[18,30,34][n];c.quaternion.copy(h8().setFromAxisAngle(l.applyQuaternion(s[c.parent.name].q.clone().invert()).normalize(),o*(t?1:-1)*u*Math.PI/180)).multiply(s[r].l)}}this.lun={cos:s.L_Thigh.p.distanceTo(s.L_Calf.p),tib:s.L_Calf.p.distanceTo(s.L_Foot.p),om:s.L_UpperArm.p.distanceTo(s.L_Forearm.p),av:s.L_Forearm.p.distanceTo(s.L_Hand.p)},this.palmi=[m8(),m8()],this.cima=m8(),this.gambe=[],this.braccia=[]}completo(e,t,n){let r=new ah({roughness:.6,metalness:0,side:2,normalMap:t.rilievo}),i=e=>({value:new G(e)}),a=t.misure;r.onBeforeCompile=e=>{Object.assign(e.uniforms,{cG:i(n.giacca),cS:i(n.spalle),cP:i(n.pantaloni),cM:i(n.guanti),tinta:this.tinta,scelta:this.scelta,mis:{value:new ci(a.orlo,a.spalla,a.anca,a.sx)}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 disegno; varying vec4 vD;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vD=disegno;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 cG,cS,cP,cM; uniform vec4 tinta,mis; uniform float scelta; varying vec4 vD;
float riga(float d, float w){ float f=fwidth(d); return 1.-smoothstep(w-f, w+f, abs(d)); }`).replace(`#include <map_fragment>`,`
          float x=vD.x, z=vD.y, f=vD.z, ax=abs(x), tipo=vD.w;
          float pant=step(tipo,.5), giac=step(.5,tipo)*step(tipo,1.5), collo=step(1.5,tipo)*step(tipo,2.5), guanto=step(2.5,tipo);
          float fodera=collo*smoothstep(2.12,2.3,tipo);
          float raglan=(z-(mis.y+.052-(ax-.055)*(.175/(mis.w-.055))))*.72; // la cucitura dal colletto all'ascella
          float zona=step(.05,ax)*step(ax,mis.w+.015)*step(mis.y-.15,z);
          vec3 g=mix(cG,cG*.8, smoothstep(-.004,.004,raglan)*zona);                                 // spalle dello stesso colore, appena piu' cariche
          g=mix(g,cS, riga(raglan,.0042)*zona);                                                     // profilo scuro sulla cucitura
          g=mix(g,cS, riga(z-(mis.y-.135),.011)*step(ax,mis.w-.03)*step(0.,f));                     // fascia sul petto
          g*=mix(1.,.55, riga(x,.004)*step(0.,f));                                                  // cerniera
          g*=mix(1.,.6, riga((z-(mis.y-.2))-(x-.09)*.55,.003)*step(.045,x)*step(x,.14)*step(0.,f));  // tasca sul petto
          g*=mix(1.,.62, step(z,mis.x+.032));                                                      // elastico in fondo
          g=mix(g,vec3(.85), step(.105,x)*step(x,.15)*riga(z-(mis.y-.09),.013)*step(0.,f));         // toppa
          vec3 p=cP*mix(1.,.6, step(mis.z+.075,z));                                                 // cintura
          p=mix(p,cG, riga(ax-.155-.05*max(0.,mis.z-z),.0045)*step(mis.z-.3,z)*step(z,mis.z-.08)*step(0.,f)); // cerniera di ventilazione
          p*=mix(1.,.55, step(z,.235));                                                              // ghetta antineve
          vec3 orlo=mix(cG*.8,vec3(.03),riga(x,.0045)*step(0.,f));                        // il colletto, con la cerniera
          vec3 cc=pant*p+giac*g+collo*mix(orlo,cS*.8,fodera)+guanto*cM;
          vec2 tr=floor(vec2(x+f,z)*430.); cc*=.94+.06*fract(sin(dot(tr,vec2(12.9,78.2)))*437.5);
          diffuseColor.rgb=cc;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(.66,.74,max(giac,collo)),.9,fodera);`).replace(`#include <opaque_fragment>`,`{ float acc = scelta<.5?0.: scelta<1.5?pant: scelta<2.5?giac+collo: scelta<3.5?guanto: scelta<5.5?1.: scelta<6.5?pant*step(0.,x):pant*step(x,0.);
          float w=acc*tinta.a, b=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.); outgoingLight=mix(outgoingLight,tinta.rgb*(.35+dot(outgoingLight,vec3(.6))),w*.62)+tinta.rgb*b*w*1.3; }
          outgoingLight+=diffuseColor.rgb*(.16+.3*max(0.,dot(normal,normalize(vViewPosition))))*.55;
          #include <opaque_fragment>`)};let o=new au(t.g,r);o.userData.tuta=!0,o.castShadow=o.receiveShadow=!0,o.frustumCulled=!1,e.add(o),e.updateMatrixWorld(!0);let s=t.ossa.map(e=>this.B[e]);o.bind(new uu(s,s.map(e=>e.matrixWorld.clone().invert())),o.matrixWorld.clone())}vesti(e,t){e.castShadow=e.receiveShadow=!0,e.frustumCulled=!1,e.material=e.material.clone(),e.geometry=e.geometry.clone();let n=e.material;if(n.metalness=0,n.map&&(n.map.anisotropy=8),n.name===`capelli`){e.visible=!1;return}let r=e.skeleton.bones,i=e.geometry.attributes.skinIndex,a=e.geometry.attributes.skinWeight,o=new Float32Array(i.count);for(let e=0;e<i.count;e++)for(let t=0;t<4;t++)/Hand|Finger/.test(r[i.getComponent(e,t)].name)&&(o[e]+=a.getComponent(e,t));e.geometry.setAttribute(`mano`,new as(o,1));let s=(1/this.scala).toFixed(4);n.onBeforeCompile=e=>{Object.assign(e.uniforms,{cM:{value:new G(t.guanti)},tinta:this.tinta,scelta:this.scelta}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float mano; varying float vM; varying vec3 vB;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
          vM=mano; vB=position; transformed+=normal*(mano*.007)*${s}; // il guanto sta staccato dalla pelle`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 cM; uniform vec4 tinta; uniform float scelta; varying float vM; varying vec3 vB;`).replace(`#include <map_fragment>`,`#include <map_fragment>
          float zm=step(.5,vM);
          if(zm<.5 && vB.y<1.548) discard; // sotto il colletto non si vede pelle
          diffuseColor.rgb=mix(diffuseColor.rgb,cM,zm);`).replace(`#include <opaque_fragment>`,`{ float acc = scelta<2.5?0.: scelta<3.5?zm: scelta<4.5?0.: scelta<5.5?1.: 0.;
          float w=acc*tinta.a, b=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.); outgoingLight=mix(outgoingLight,tinta.rgb*(.35+dot(outgoingLight,vec3(.6))),w*.62)+tinta.rgb*b*w*1.3; }
          outgoingLight+=diffuseColor.rgb*(.1+.22*max(0.,dot(normal,normalize(vViewPosition))));
          #include <opaque_fragment>`)},n.customProgramCacheKey=()=>`sci`+s}evidenzia(e,t,n){this.scelta.value={gambe:1,busto:2,mani:3,tutto:5,gambaS:6,gambaD:7}[e]??0;let r=this.tinta.value;n?r.set(.06,.85,.3,t):r.set(1,.06,.03,t)}osso(e,t){let n=this.B[e],r=this.W[n.parent.name],i=t.clone().multiply(this.legame[e].q),a=r?r.q:this.rq.clone().invert();return n.quaternion.copy(a.clone().invert().multiply(i)),this.W[e]={q:i,D:t,p:r?this.posto(e,n.parent.name):this.W0},this.W[e]}posto(e,t){let n=this.W[t],r=this.legame;return r[e].p.clone().sub(r[t].p).applyQuaternion(n.D).add(n.p)}piega(e,t,r,i,a){let o=t.clone().sub(e),s=n(o.length(),.08,(r+i)*.9992);o.normalize();let c=(r*r-i*i+s*s)/(2*s),l=Math.sqrt(Math.max(0,r*r-c*c)),u=a.clone().sub(e),d=u.addScaledVector(o,-u.dot(o));return d.lengthSq()<1e-8&&d.set(0,0,-1),d.normalize(),{mezzo:e.clone().addScaledVector(o,c).addScaledVector(d,l),fine:e.clone().addScaledVector(o,s),n:d,d:o}}locale(e,t){let n=this.W[t],r=this.radice.getWorldScale(m8()).x/(this.gruppo.getWorldScale(m8()).y||1);return e.clone().sub(n.p).applyQuaternion(n.q.clone().invert()).divideScalar(Math.abs(r)||1)}applica(e){let t=this.riposo,n=this.W={},r=this.legame,i=m8(0,1,0);m8(1,0,0),this.gruppo.updateMatrixWorld(!0);let a=e.petto.clone().sub(e.anche).normalize(),o=_8(e.assB,i.clone().lerp(a,.35).normalize()),s=_8(e.assS,a),c=e.anche.clone().addScaledVector(a,.02);this.W0=c.clone(),this.B.Pelvis.position.copy(this.radice.worldToLocal(this.gruppo.localToWorld(c.clone()))),this.osso(`Pelvis`,o),this.osso(`Spine`,o.clone().slerp(s,.25)),this.osso(`Spine1`,o.clone().slerp(s,.65)),this.osso(`Spine2`,s);let l=h8().setFromEuler(e.testa);this.osso(`Neck`,s.clone().slerp(l,.5)),this.osso(`Head`,l);for(let[a,l]of[`L`,`R`].entries()){let u=r[l+`_Thigh`].p.clone().sub(r.Pelvis.p).applyQuaternion(o).add(c),d=this.piega(u,e.cav[a],this.lun.cos,this.lun.tib,e.ginocchia[a].clone().add(m8(0,0,-.25))),f=m8().crossVectors(d.d,d.n).normalize();this.osso(l+`_Thigh`,v8(d.mezzo.clone().sub(u),f).multiply(t[l+`cos`])),this.B[l+`_Thigh`].position.copy(this.locale(u,this.B[l+`_Thigh`].parent.name)),n[l+`_Thigh`].p=u,this.osso(l+`_Calf`,v8(d.fine.clone().sub(d.mezzo),f).multiply(t[l+`tib`])),n[l+`_Calf`].p=d.mezzo;let p=m8(0,0,-1).applyQuaternion(o).setY(0).normalize(),m=_8(m8().crossVectors(p,i),i);this.gambe[a]={anca:u,ginocchio:d.mezzo,caviglia:d.fine},this.osso(l+`_Foot`,m),n[l+`_Foot`].p=d.fine,this.osso(l+`_Toe0`,m);let h=r[l+`_Clavicle`].p.clone().sub(r.Spine2.p).applyQuaternion(s).add(n.Spine2.p);this.osso(l+`_Clavicle`,s),n[l+`_Clavicle`].p=h;let g=this.posto(l+`_UpperArm`,l+`_Clavicle`),_=this.piega(g,e.manine[a],this.lun.om,this.lun.av,e.gomiti[a]),v=m8().crossVectors(_.mezzo.clone().sub(g),_.fine.clone().sub(_.mezzo));v.length()<.004&&v.copy(t[l+`cer`]),v.normalize();let y=v8(_.fine.clone().sub(_.mezzo),v).multiply(t[l+`av`]);this.osso(l+`_UpperArm`,v8(_.mezzo.clone().sub(g),v).multiply(t[l+`om`])),this.osso(l+`_Forearm`,y),this.osso(l+`_Hand`,y),n[l+`_Hand`].p=_.fine,this.braccia[a]={gomito:_.mezzo,polso:_.fine},this.palmi[a].copy(r[l+`_Finger2`].p).sub(r[l+`_Hand`].p).applyQuaternion(y).multiplyScalar(.8).add(_.fine)}this.cima.copy(this.posto(`Head`,`Neck`))}},w8=class{constructor(){this.m=new Map}metti(e,t,n=0,r=0,i=0,a=0,o=0,s=0){(e=e.index?e.toNonIndexed():e).applyMatrix4(new W().compose(new H(n,r,i),new vr().setFromEuler(new Si(a,o,s)),new H(1,1,1))),this.m.has(t)||this.m.set(t,[]),this.m.get(t).push(e)}monta(e){for(let[t,n]of this.m){let r=new bl(t6(n),t);r.castShadow=r.receiveShadow=!0,e.add(r)}return e}},T8=(e,t,n,r=.008)=>new u6(e,t,n,3,Math.min(r,e/2.2,t/2.2,n/2.2));function E8(e){let t=(e,t={})=>new oh({color:e,roughness:.3,clearcoat:.8,clearcoatRoughness:.18,...t}),n=e===`tu`;return{scafo:t(n?0xe9edf2:2106926),gambale:t(n?0xf08a12:0xb8141c),nero:new ah({color:1250841,roughness:.62}),metallo:new ah({color:0xc9ced4,metalness:.92,roughness:.24}),attacco:t(n?1843754:0xe9edf2,{roughness:.42}),acceso:t(n?0xf2601d:0xd9201c)}}var ex={},tx=Promise.all([`d`,`s`].map(async function(e){let t=`./attrezzi/scarpone_${e}`,[n,r]=await Promise.all([fetch(t+`.json`).then(e=>e.json()),fetch(t+`.bin`).then(e=>e.arrayBuffer())]),i=0,a=(e,t)=>{let n=new e(r,i,t);return i+=Math.ceil(n.byteLength/4)*4,n};ex[e]=n.map(({m:e,v:t,i:n})=>{let r=new xs;return r.setAttribute(`position`,new as(a(Float32Array,t*3),3)),r.setAttribute(`normal`,new as(a(Float32Array,t*3),3)),r.setIndex(new as(a(Uint16Array,n),1)),{m:e,g:r}})})),nx=new H(0,.186,.048);function rx(e,t){let n=new ha,r=new ha,i=new ha;return r.position.copy(nx),i.position.copy(nx).negate(),r.add(i),n.add(r),n.userData.gambale=r,tx.then(()=>{for(let{m:r,g:a}of ex[t>0?`d`:`s`]){let t=new bl(a,e[r.replace(`c_`,``)]);t.castShadow=t.receiveShadow=!0,(r.startsWith(`c_`)?i:n).add(t)}}),n}function ix(e,t){let n=new w8;n.metti(new tf(.0095,.0065,1.1,10),t,0,-.51),n.metti(new tf(.0175,.0135,.135,12),e.nero,0,.012),n.metti(new ym(.019,12,8),e.acceso,0,.083),n.metti(new bm(.038,.0055,6,20),e.nero,0,.03,.035,1.25,.2),n.metti(new bm(.043,.0055,6,20),e.nero,0,-1,0,Math.PI/2);for(let t of[0,Math.PI/2])n.metti(T8(.086,.005,.009,.002),e.nero,0,-1,0,0,t);n.metti(new nf(.007,.055,8),e.metallo,0,-1.085,0,Math.PI);for(let t of[-.16,-.2])n.metti(new tf(.0103,.0103,.016,10),e.acceso,0,t);return n.monta(new ha)}function ax(e,t,n){let r=new w8,i=.117,a=.129,o=new oh({color:t,roughness:.34,clearcoat:.9,clearcoatRoughness:.12,side:2}),s=new oh({color:n,roughness:.35,clearcoat:.8}),c=new ah({color:329223,roughness:.95,side:2}),l=new ah({color:new G(t).multiplyScalar(.34),roughness:.62,side:2}),u=new oh({color:9058832,metalness:1,roughness:.06,iridescence:1,iridescenceIOR:1.7,envMapIntensity:2.4,side:2}),d=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},f=e=>{let t=Math.abs(e);return .004-.092*d(.75,1.42,t)+.03*d(1.95,2.55,t)},p=(e,t,n=1)=>{let r=t*Math.acos(Math.max(-.98,Math.min(.98,f(e)/a))),o=1-.1*d(1.6,2.4,r);return new H(i*n*Math.sin(r)*Math.sin(e)*o,a*n*Math.cos(r),-.14*n*Math.sin(r)*Math.cos(e)*o)},m=(e,t,n)=>{let r=[],i=[];for(let i=0;i<=e;i++)for(let a=0;a<=t;a++){let o=n(i/e,a/t);r.push(o.x,o.y,o.z)}for(let n=0;n<e;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,a=r+t+1;i.push(r,a,r+1,a,a+1,r+1)}let a=new xs;return a.setAttribute(`position`,new K(r,3)),a.setIndex(i),a.computeVertexNormals(),a.setAttribute(`uv`,new K(new Float32Array(r.length/3*2),2)),a},h=(e,t,n=!1,r=80)=>new xm(new mf(e,n),r,t,8,n),g=(e,t,n=48)=>Array.from({length:n},(r,i)=>p(-Math.PI+i/n*Math.PI*2,e,t));r.metti(m(72,20,(e,t)=>p(-Math.PI+e*Math.PI*2,t)),o),r.metti(h(g(1,1),.0068,!0,96),e.nero),r.metti(m(72,3,(e,t)=>p(-Math.PI+e*Math.PI*2,.82+.18*t,1.006)),l),r.metti(h(g(.82,1.01),.0024,!0,96),s),r.metti(m(18,3,(e,t)=>{let n=(e-.5)*1.5,r=p(n,.9,1.008+.075*Math.sin(t*Math.PI/2)*Math.cos(n*2));return r.y-=t*.004,r}),l),r.metti(m(30,4,(e,t)=>{let n=e*2-1,r=n<0?0:Math.PI,i=Math.abs(n)*(n<0?.62:.8),a=p(r,i,1.012);return a.x+=(t-.5)*.024,a}),s);for(let e of[-1,1])for(let[t,n,i]of[[.5,.43,.1],[1.12,.37,.09],[2.5,.43,.08]]){let a=(r,a,o)=>p(e*(t+r*.09+(a-.5)*i*(.35+.65*Math.sin(Math.PI*r)**.5)),n-.11+r*.22,o);r.metti(m(10,3,(e,t)=>a(e,t,1.006-.004*Math.sin(Math.PI*t))),c);let s=[];for(let e=0;e<=8;e++)s.push(a(e/8,0,1.012));for(let e=8;e>=0;e--)s.push(a(e/8,1,1.012));r.metti(h(s,.0022,!0,48),o)}for(let t of[-1,1])r.metti(m(10,6,(e,n)=>p(t*(1.28+e*.66),.985-(.04+.2*Math.sin(Math.PI*e)**.6)*(1-n),1.018)),e.nero),r.metti(h([p(t*1.5,.99),new H(t*.082,-.125,-.012),new H(t*.048,-.148,-.052),new H(0,-.155,-.064)],.0042,!1,24),e.nero);let _=(e,t,n)=>{let r=(e-.5)*2.2,i=Math.exp(-((r/.2)**2)),a=1-.28*(Math.abs(r)/1.1)**4,o=-.008-.004*(r/1.1)**2,s=o+(o-.056*a+.02*i-o)*t;return new H(.107*n*Math.sin(r),s,-.124*n*Math.cos(r)-.004*Math.sin(t*Math.PI)*Math.cos(r))};r.metti(m(40,8,(e,t)=>_(e,t,1.1)),u);let v=[];for(let e=0;e<=24;e++)v.push(_(e/24,0,1.105));for(let e=24;e>=0;e--)v.push(_(e/24,1,1.105));r.metti(h(v,.0062,!0,140),e.nero),r.metti(m(40,2,(e,t)=>_(e,t*.16-.14,1.06)),e.nero);for(let t of[-1,1]){let n=(e,n)=>Array.from({length:14},(r,o)=>{let s=t*(1.08+o/13*(Math.PI-1.08)),c=-.032+e,l=Math.acos(c/a),u=1-.1*d(1.6,2.4,l);return new H(i*n*Math.sin(l)*Math.sin(s)*u,c,-.14*n*Math.sin(l)*Math.cos(s)*u)});r.metti(m(13,4,(e,t)=>{let r=Math.round(e*13);return n(-.023+t*.046,1.036)[r]}),e.nero);for(let e of[-.011,.011])r.metti(m(13,1,(t,r)=>{let i=Math.round(t*13);return n(e-.0035+r*.007,1.047)[i]}),s);r.metti(h([p(t*1.02,.83,1.03),p(t*1.02,.99,1.05)],.008,!1,4),e.attacco)}return r.monta(new ha)}var ox=Math.PI/180,sx=(e=0,t=0,n=0)=>new H(e,t,n),cx=.44,lx=.43,ux=.13,dx=.055,fx=null;function px(){if(fx)return fx;let e=document.createElement(`canvas`);e.width=e.height=256;let t=e.getContext(`2d`),n=t.createImageData(256,256),r=new Float32Array(65536);for(let e=0;e<256;e++)for(let t=0;t<256;t++){let n=t/256*6.2832,i=e/256*6.2832,a=.5*Math.sin(i*5+1.6*Math.sin(n*2+i)+.7*Math.sin(n*3))+.3*Math.sin(i*9+2.1*Math.sin(n+1)+n*2)+.12*Math.sin(n*7-i*4);r[e*256+t]=Math.sign(a)*Math.abs(a)**.8+.05*((t+e)%2)}for(let e=0;e<256;e++)for(let t=0;t<256;t++){let i=r[e*256+(t+1)%256]-r[e*256+(t+256-1)%256],a=r[(e+1)%256*256+t]-r[(e+256-1)%256*256+t],o=1/Math.hypot(i*2,a*2,1),s=(e*256+t)*4;n.data.set([(-i*2*o*.5+.5)*255,(-a*2*o*.5+.5)*255,(o*.5+.5)*255,255],s)}return t.putImageData(n,0,0),fx=new xd(e),fx.wrapS=fx.wrapT=k,fx.anisotropy=4,fx}var mx=class{constructor(e,t,n){this.a=e,this.l=t;let r=e*(t+1),i=this.g=new xs,a=[],o=[];this.p=new Float32Array((r+2)*3),this.nn=new Float32Array((r+2)*3);for(let n=0;n<e;n++)for(let r=0;r<=t;r++)if(o.push(r/t*2,n/e*1.6),n<e-1&&r<t){let e=n*(t+1)+r,i=e+t+1;a.push(e,i,e+1,i,i+1,e+1)}o.push(0,0,0,1);for(let n=0;n<t;n++){a.push(r,n,n+1);let i=(e-1)*(t+1)+n;a.push(r+1,i+1,i)}i.setAttribute(`position`,new as(this.p,3)),i.setAttribute(`normal`,new as(this.nn,3)),i.setAttribute(`uv`,new K(o,2)),i.setIndex(a),this.m=new bl(i,n),this.m.castShadow=this.m.receiveShadow=!0,this.m.frustumCulled=!1,this.t=sx(),this.s=sx(),this.u=sx()}posa(e,t,n){if(!this.m.visible)return;let{t:r,s:i,u:a,a:o,l:s}=this;for(let c=0;c<o;c++){let l=e[Math.max(0,c-1)],u=e[Math.min(o-1,c+1)],d=e[c],f=Array.isArray(n)?n[c]:n;r.subVectors(u,l);let p=r.length()||1;r.divideScalar(p),i.copy(f).addScaledVector(r,-f.dot(r)).normalize(),a.crossVectors(i,r);let m=t[Math.max(0,c-1)],h=t[Math.min(o-1,c+1)],g=t[c],_=(h[0]+h[1]-m[0]-m[1])/2/p;for(let e=0;e<=s;e++){let t=e/s*6.283185,n=Math.cos(t),o=Math.sin(t),l=(c*(s+1)+e)*3;this.p[l]=d.x+i.x*n*g[0]+a.x*o*g[1],this.p[l+1]=d.y+i.y*n*g[0]+a.y*o*g[1],this.p[l+2]=d.z+i.z*n*g[0]+a.z*o*g[1];let u=n*g[1],f=o*g[0],p=1/(Math.hypot(u,f)||1);this.nn[l]=(i.x*u+a.x*f)*p-r.x*_,this.nn[l+1]=(i.y*u+a.y*f)*p-r.y*_,this.nn[l+2]=(i.z*u+a.z*f)*p-r.z*_}}let c=o*(s+1)*3;for(let[t,n,i]of[[c,0,-1],[c+3,o-1,1]]){let a=e[n];this.p.set([a.x,a.y,a.z],t),r.subVectors(e[Math.min(o-1,n+1)],e[Math.max(0,n-1)]).normalize().multiplyScalar(i),this.nn.set([r.x,r.y,r.z],t)}this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=!0}},hx=(e,t)=>{let r=0;for(;r<e.length-2&&t>e[r+1][0];)r++;let i=e[r],a=e[r+1],o=n((t-i[0])/(a[0]-i[0]),0,1),s=o*o*(3-2*o);return[i[1]+(a[1]-i[1])*s,i[2]+(a[2]-i[2])*s]};function gx(e,t,n,r,i=.09,a=0){let o=e.distanceTo(t),s=o/(o+t.distanceTo(n)),c=r=>r<s?e.clone().lerp(t,r/s):t.clone().lerp(n,(r-s)/(1-s));return Array.from({length:r},(e,t)=>{let n=t/(r-1)*(1+a),o=Math.min(i,n,Math.abs(1+a-n));return c(n-o).add(c(n)).add(c(n+o)).divideScalar(3)})}function _x(e,t,r,i,a){let o=t.clone().sub(e),s=n(o.length(),.05,(r+i)*.9995);o.normalize();let c=(r*r-i*i+s*s)/(2*s),l=Math.sqrt(Math.max(0,r*r-c*c)),u=a.clone().addScaledVector(o,-a.dot(o)).normalize();return e.clone().addScaledVector(o,c).addScaledVector(u,l)}var vx={tu:{guanti:1382428,giacca:0xf08a12,spalle:1450028,pantaloni:1779766,casco:0xf4f6f8,zaino:2372676,sci:[`#17222f`,`#f08a12`,`#f08a12`]},maestro:{guanti:1382428,giacca:0xb8141c,spalle:0xf2f3f5,pantaloni:2237996,casco:0xb8141c,zaino:9375510,sci:[`#b8141c`,`#1a1a1a`,`#ffffff`]}},yx={sopraS:[-.42,-.78,.46],sottoS:[.02,.12,.99],sopraD:[.42,-.78,.46],sottoD:[-.02,.12,.99]};function bx(e,t=0){let n=Math.abs(e),r=Math.sign(e);return{piega:50+10*Math.min(1,n/45)+t,spigolo:e,angolazione:r*Math.min(26,n*.52),bustoAvanti:28,giroSpalle:0,avanti:0,base:1,braccia:yx}}var xx=class{constructor(e=`tu`){let t=vx[e],n=this.gruppo=new ha,r=(e,t={})=>new ah({color:e,roughness:.62,normalMap:px(),normalScale:new V(.55,.55),...t}),i=(e,t={})=>new oh({color:e,roughness:.28,clearcoat:.7,clearcoatRoughness:.2,...t});this.mat={gambaS:r(t.pantaloni),gambaD:r(t.pantaloni),busto:r(t.giacca),braccia:r(t.giacca),spalle:r(t.spalle),mani:r(1382428,{roughness:.75})},this.torso=new mx(22,28,this.mat.busto),this.carre=new mx(8,28,this.mat.spalle),this.collo=new mx(4,16,this.mat.spalle),this.bacino=new mx(7,24,r(t.pantaloni)),this.gambe=[new mx(30,22,this.mat.gambaS),new mx(30,22,this.mat.gambaD)],this.maniche=[new mx(20,14,this.mat.braccia),new mx(20,14,this.mat.braccia)],this.polsini=[new mx(4,14,this.mat.spalle),new mx(4,14,this.mat.spalle)];for(let e of[this.torso,this.carre,this.collo,this.bacino,...this.gambe,...this.maniche,...this.polsini])n.add(e.m);let a=(e,t,r=n)=>{let i=new bl(e,t);return i.castShadow=i.receiveShadow=!0,r.add(i),i},o=this.testa=new ha;n.add(o),a(new ym(.102,24,18),new ah({color:0xd9a583,roughness:.7}),o).scale.set(.86,1.1,.95);let s=new ah({color:1316635,roughness:.55}),c=E8(e);o.add(ax(c,t.casco,e===`tu`?0xf08a12:0xf2f3f5));let l=this.zaino=new ha;n.add(l);let u=r(t.zaino,{roughness:.7});a(new u6(.25,.36,.11,5,.045),u,l),a(new u6(.19,.17,.05,4,.02),u,l).position.set(0,-.06,.065);for(let e of[-.065,.065])a(new Td(.016,.35,.004),s,l).position.set(e,0,.058);this.mani=[0,1].map(()=>{let e=new ha;n.add(e),a(new ym(.052,18,14),this.mat.mani,e).scale.set(.86,1.05,1.15);let t=a(new ym(.02,10,8),this.mat.mani,e);return t.scale.set(1,1,2),t.position.set(0,.035,-.02),e}),this.bastoni=[0,1].map(()=>{let t=ix(c,i(e===`tu`?0xf08a12:0xe8eaee,{metalness:.4}));return n.add(t),t});let d=this.graficaSci(t.sci),f=Sx();this.piedi=[0,1].map(e=>{let t=new ha;n.add(t);let r=a(f,[new oh({map:d,roughness:.22,clearcoat:1,clearcoatRoughness:.08}),new ah({color:790033,roughness:.45}),new ah({color:0xd4d9de,metalness:.95,roughness:.18}),new ah({color:2303788,roughness:.6})],t);return r.position.y=.01,t.add(rx(c,e?1:-1)),t}),this.posa=bx(0),this.punti={},this.applica(this.posa),this.pronto=Promise.all([S8,tx]).then(()=>this.vesti(e,t)).catch(e=>console.warn(`[atleta]`,e))}vesti(e,t){this.atleta=new C8(e,t),this.gruppo.add(this.atleta.gruppo);for(let e of[this.torso,this.carre,this.collo,this.bacino,...this.gambe,...this.maniche,...this.polsini])e.m.visible=!1;for(let e of this.mani)e.visible=!1;this.zaino.visible=!1,this.testa.children[0].visible=!1,this.testa.scale.setScalar(1.02),this.applica(this.posa)}graficaSci([e,t,n]){let r=2048,i=document.createElement(`canvas`);i.width=256,i.height=r;let a=i.getContext(`2d`),o=(e,...t)=>{a.fillStyle=e,a.beginPath(),a.moveTo(t[0],t[1]);for(let e=2;e<t.length;e+=2)a.lineTo(t[e],t[e+1]);a.fill()},s=a.createLinearGradient(0,0,256,0);s.addColorStop(0,e),s.addColorStop(.5,e),s.addColorStop(1,`#05080c`),a.fillStyle=s,a.fillRect(0,0,256,r),o(t,0,0,256,0,256,380,0,640),o(n,0,668,256,408,256,452,0,712),o(n,0,736,256,476,256,490,0,750),o(t,0,1560,256,1760,256,1800,0,1600),o(n,0,1800,256,1880,256,r,0,r),a.strokeStyle=`rgba(255,255,255,.09)`,a.lineWidth=3;for(let e=760;e<1540;e+=34)a.beginPath(),a.moveTo(0,e),a.lineTo(256,e-120),a.stroke();let c=(e,t,n,r,i=0)=>{a.save(),a.translate(128+i,t),a.rotate(-Math.PI/2),a.textAlign=`center`,a.textBaseline=`middle`,a.font=`italic 800 ${n}px "Barlow Condensed", sans-serif`,a.fillStyle=r,a.fillText(e,0,0),a.restore()};c(`SPIGOLO`,1100,150,`#ffffff`,-10),c(`RACE CARVE  GS`,1080,44,n===e?`#fff`:t,84),c(`172  R17`,1470,40,`#aeb7c0`,80),c(`SPIGOLO`,330,88,e),a.strokeStyle=`#8b939b`,a.lineWidth=10,a.beginPath(),a.moveTo(0,70),a.quadraticCurveTo(128,120,256,70),a.stroke(),a.fillStyle=`#20262d`,a.fillRect(0,0,256,66);let l=new xd(i);return l.colorSpace=hn,l.anisotropy=8,l}applica(e){this.posa=e;let t=Math.sign(e.spigolo)||1,r=e.spigolo,i=r*.74*ox,a=.17*n(e.base??1,.55,1.5)+.02*Math.min(1,Math.abs(r)/40),o=n(e.piega,4,105),s=(3+o*.33)*ox,c=o*ox-s,l=lx*Math.cos(s)+cx*Math.cos(c),u=-.43*Math.sin(s)+cx*Math.sin(c)-n((e.avanti??0)/100,-.35,.2)*.87,d=[0,1].map(e=>{let n=e?1:-1,i=n===t;return sx(n*a,ux,(i?-.07:.03)*Math.min(1,Math.abs(r)/35))}),f=sx(Math.sin(i)*l,ux+Math.cos(i)*l,u),p=r*.3*ox,m=sx(Math.cos(p),-Math.sin(p),0),h=[f.clone().addScaledVector(m,-.095),f.clone().addScaledVector(m,.095)];for(let e=0;e<6;e++)for(let e=0;e<2;e++){let t=h[e].distanceTo(d[e])-.85695;if(t>0){let n=d[e].clone().sub(h[e]).normalize().multiplyScalar(t);h[0].add(n),h[1].add(n),f.add(n)}}let g=n(i/ox-(e.angolazione??0)*1.35,-30,58)*ox,_=n(e.bustoAvanti??27,-5,75)*ox,v=n((e.giroSpalle??0)+(e.rotta??0)*.65,-70,70)*ox,y=sx(Math.sin(g),Math.cos(g)*Math.cos(_),-Math.cos(g)*Math.sin(_)).normalize(),b=f.clone().addScaledVector(y,.47),x=sx(Math.cos(v),0,-Math.sin(v)).addScaledVector(sx(0,-1,0),Math.sin(g)*.9);x.addScaledVector(y,-x.dot(y)).normalize();let S=sx().crossVectors(y,x).normalize();S.z>0&&S.negate();let C=[];for(let e of[0,1]){let i=sx(Math.sin(r*ox)*.35+(e?.05:-.05),.1,-1),a=_x(h[e],d[e],cx,lx,i);C.push(a);let s=gx(h[e].clone().add(sx(0,-.02,0)),a,d[e].clone().lerp(a,.27),30,.12);this.gambe[e].posa(s,s.map((e,t)=>{let n=t/29,r=1+.035*Math.sin(n*46)*Math.exp(-(((n-.6)/.16)**2))*Math.min(1,o/40),i=hx([[0,.098,.112],[.3,.098,.108],[.58,.082,.088],[.75,.083,.09],[.93,.088,.098],[1,.084,.094]],n);return[i[0]*r,i[1]*r]}),sx(1,0,0));let c=d[e],l=this.piedi[e];l.position.set(c.x,0,c.z-dx),l.rotation.set(0,0,-r*ox*(e===+(t>0)?.94:1)),l.position.y=Math.abs(Math.sin(r*ox))*.03;let u=l.children.find(e=>e.userData.gambale)?.userData.gambale;if(u){let e=l.quaternion.clone().invert(),t=c.clone().sub(l.position).applyQuaternion(e),r=a.clone().sub(c).applyQuaternion(e).normalize(),i=(nx.y-t.y)/Math.max(.3,r.y),o=n(Math.atan2(-r.z,r.y),.08,.8);u.position.set(t.x+r.x*i,nx.y,t.z+r.z*i),u.rotation.set(-(o-.291),0,n(Math.atan2(-r.x,r.y),-.25,.25))}}let w=gx(f.clone().addScaledVector(y,-.13).lerp(C[0].clone().add(C[1]).multiplyScalar(.5),.13),f.clone().addScaledVector(y,.16),b.clone().addScaledVector(y,.075),22,.16),T=w.map((e,t)=>m.clone().lerp(x,n((t/21-.15)/.6,0,1)).normalize()),E=[[0,.212,.2],[.06,.213,.2],[.2,.198,.176],[.36,.168,.13],[.55,.182,.134],[.78,.196,.136],[.9,.165,.115],[1,.082,.078]];this.torso.posa(w,w.map((e,t)=>{let n=t/21,r=hx(E,n),i=1+.022*Math.sin(n*50);return[r[0]*i,r[1]*i]}),T);let D=Array.from({length:8},(e,t)=>b.clone().addScaledVector(y,-.075+t*.0225));this.carre.posa(D,D.map((e,t)=>{let n=hx(E,.735+t*.0378);return[n[0]*1.03+.004,n[1]*1.03+.004]}),x);let O=[-.13,-.1,-.06,-.02,.02,.06,.1].map(e=>f.clone().addScaledVector(y,e));this.bacino.posa(O,[[.04,.04],[.08,.068],[.112,.084],[.13,.092],[.132,.09],[.12,.086],[.1,.078]],m);let k=b.clone().addScaledVector(y,.05),A=b.clone().addScaledVector(y,.22).addScaledVector(S,.035);this.collo.posa([0,1,2,3].map(e=>k.clone().lerp(A,e/3.4)),[[.085,.08],[.074,.074],[.071,.073],[.074,.076]],x),this.testa.position.copy(b).addScaledVector(y,.245).addScaledVector(S,.05).add(sx(0,.02,0)),this.testa.rotation.set(-.08,n(-(e.rotta??0)*-.7,-50,50)*ox,-g*.35,`YXZ`);let j=new W().makeBasis(x,y,sx().crossVectors(x,y));this.zaino.quaternion.setFromRotationMatrix(j),this.zaino.position.copy(b).addScaledVector(y,-.13).addScaledVector(S,-.178);let M=e.braccia??yx,N=[],ee=[];for(let t of[0,1]){let n=t?`D`:`S`,r=t=>sx(t[0],t[1],-t[2]).applyAxisAngle(sx(0,1,0),(e.rotta??0)*.65*ox).normalize(),a=b.clone().addScaledVector(x,t?.172:-.172).addScaledVector(y,-.012),o=a.clone().addScaledVector(r(M[`sopra`+n]),.285),s=o.clone().addScaledVector(r(M[`sotto`+n]),.25);N.push(o),ee.push(s);let c=gx(a.clone().addScaledVector(x,t?-.05:.05),o,s,20,.1);this.maniche[t].posa(c,c.map((e,t)=>{let n=t/19,r=hx([[0,.075,.08],[.12,.084,.088],[.35,.069,.072],[.58,.061,.063],[.85,.053,.055],[1,.05,.052]],n),i=1+.045*Math.sin(n*52)*(.4+Math.exp(-(((n-.58)/.14)**2)));return[r[0]*i,r[1]*i]}),sx(1,.01,0));let l=s.clone().sub(o).normalize();this.polsini[t].posa([0,1,2,3].map(e=>s.clone().addScaledVector(l,-.015+e*.018)),[[.05,.052],[.053,.055],[.051,.053],[.044,.046]],sx(1,.01,0)),this.mani[t].position.copy(s).addScaledVector(l,.065),this.mani[t].lookAt(this.gruppo.localToWorld(this.mani[t].position.clone().addScaledVector(l,-1)));let u=sx((t?1:-1)*.16+Math.sin(i)*.25,-.72,.68).normalize();this.bastoni[t].position.copy(this.mani[t].position),this.bastoni[t].quaternion.setFromUnitVectors(sx(0,-1,0),u)}this.punti={cav:d,ginocchia:C,ank:h,anche:f,petto:b,gomiti:N,manine:ee,testa:this.testa.position};let P=this.atleta;if(P){P.applica({anche:f,petto:b,assB:m,assS:x,cav:d,ginocchia:C,gomiti:N,manine:ee,testa:this.testa.rotation}),this.testa.position.copy(P.cima).add(sx(0,.142,0).applyEuler(this.testa.rotation)).add(sx(0,0,-.012).applyEuler(this.testa.rotation));for(let e of[0,1])this.bastoni[e].position.copy(P.palmi[e])}}evidenzia(e,t,n=!1){let r=n?[.05,.75,.25]:[1,.06,.02],i={gambaS:[`gambaS`],gambaD:[`gambaD`],gambe:[`gambaS`,`gambaD`],busto:[`busto`,`spalle`],mani:[`mani`,`braccia`],tutto:Object.keys(this.mat)}[e]??[];for(let[e,n]of Object.entries(this.mat))n.emissive.setRGB(...r),n.emissiveIntensity=i.includes(e)?t:0;this.atleta?.evidenzia(e,t,n)}colloca(e,t,n,r,i=null){let a=n.normale(e,t),o=sx(Math.sin(r),0,-Math.cos(r));o.addScaledVector(a,-o.dot(a)).normalize();let s=sx().crossVectors(o,a),c=new W().makeBasis(s,a,o.clone().negate());this.gruppo.quaternion.setFromRotationMatrix(c),this.gruppo.position.set(e,i??n.altezza(e,t),t),this.gruppo.updateMatrixWorld()}};function Sx(){let e=[],t=[],n=[[],[],[],[]],r=[[1,0,2],[1,.16,1],[.985,.2,1],[.9,.86,0],[.84,1,0],[.45,1.1,0],[0,1.14,0],[-.45,1.1,0],[-.84,1,0],[-.9,.86,1],[-.985,.2,1],[-1,.16,2],[-1,0,2],[-.93,-.01,3],[.93,-.01,2]],i=r.length;for(let n=0;n<=90;n++){let i=n/90,a=-.95+i*1.72,o=Math.max(0,1-i/.085),s=Math.max(0,(i-.972)/.028),c=i<.55?.034+.025*((.55-i)/.47)**2:.034+.016*((i-.55)/.45)**2;c*=Math.sqrt(Math.max(.0016,1-o**2.2))*Math.sqrt(1-.55*s**2);let l=.092*Math.max(0,1-i/.15)**2.2+.016*Math.max(0,(i-.94)/.06)**2,u=.007+.009*Math.exp(-(((i-.55)/.26)**2));for(let[n,o]of r)e.push(n*c,l+o*u,a),t.push(n*.5+.5,1-i)}for(let e=0;e<90;e++)for(let t=0;t<i;t++){let a=e*i+t,o=e*i+(t+1)%i;n[r[t][2]].push(a,o,a+i,o,o+i,a+i)}for(let[e,t]of[[0,1],[90,0]])for(let r=1;r<i-1;r++){let a=e*i;n[1].push(...t?[a,a+r+1,a+r]:[a,a+r,a+r+1])}let a=new xs;a.setAttribute(`position`,new K(e,3)),a.setAttribute(`uv`,new K(t,2));let o=0;n.forEach((e,t)=>{a.addGroup(o,e.length,t),o+=e.length}),a.setIndex(n.flat());let s=a.toNonIndexed();return s.clearGroups(),o=0,n.forEach((e,t)=>{s.addGroup(o,e.length,t),o+=e.length}),s.computeVertexNormals(),s}var Cx=[0x9c2227,1918844,2056291,0xc4661c,2764600,7370624,7023203,3107642],wx=[0xe9edf2,1316636,9183012,1851246,5988456],Tx=(e,t)=>({sopraS:[-e[0],e[1],e[2]],sopraD:e,sottoS:[-t[0],t[1],t[2]],sottoD:t}),Ex={riposo:{piega:6,bustoAvanti:4,base:.9,braccia:Tx([.2,-.97,.02],[.06,-.96,.24])},parla:{piega:10,bustoAvanti:8,base:1.15,braccia:{sopraS:[-.22,-.96,.1],sottoS:[-.04,-.9,.3],sopraD:[.26,-.85,.42],sottoD:[-.3,.25,.9]}},seduto:{piega:100,bustoAvanti:8,base:.95,braccia:Tx([.24,-.82,.5],[-.22,-.06,.97])},sospeso:{piega:96,bustoAvanti:6,base:.95,grana:2.4,braccia:Tx([.2,-.86,.42],[-.18,-.2,.96])},curvo:{piega:100,bustoAvanti:26,base:1.1,braccia:Tx([.22,-.7,.68],[-.45,-.02,.89])}},e5=new ah({vertexColors:!0,roughness:.68,side:2});e5.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`outgoingLight+=diffuseColor.rgb*.13;
#include <opaque_fragment>`)};function t5(e){let t=e.image,n=document.createElement(`canvas`);n.width=256,n.height=256;let r=n.getContext(`2d`,{willReadFrequently:!0});r.drawImage(t,0,0,256,256);let i=r.getImageData(0,0,256,256).data;return(e,t,n)=>{let r=Math.min(255,Math.max(0,Math.floor((e-Math.floor(e))*256))),a=(Math.min(255,Math.max(0,Math.floor((t-Math.floor(t))*256)))*256+r)*4;return n.setRGB(i[a]/255,i[a+1]/255,i[a+2]/255,hn)}}function n5(e,t,n=2){let r=e.length/3,i=Array.from({length:r},()=>new Set);for(let e=0;e<t.length;e+=3)for(let n=0;n<3;n++){let r=t[e+n],a=t[e+(n+1)%3];i[r].add(a),i[a].add(r)}let a=new Float64Array(r*3);for(let t=0;t<n*2;t++){let n=t%2?-.53:.5;for(let t=0;t<r;t++){let r=0,o=0,s=0;for(let n of i[t])r+=e[n*3],o+=e[n*3+1],s+=e[n*3+2];let c=i[t].size||1;a[t*3]=e[t*3]+n*(r/c-e[t*3]),a[t*3+1]=e[t*3+1]+n*(o/c-e[t*3+1]),a[t*3+2]=e[t*3+2]+n*(s/c-e[t*3+2])}for(let t=0;t<r*3;t++)e[t]=a[t]}}function r5(e,t=1){e.gruppo.updateMatrixWorld(!0);let n=new Set;e.testa.traverse(e=>{e.isMesh&&Math.max(...[e.material].flat()[0].color.toArray())>.5&&n.add(e)});let r=new Map,i=[],a=[],o=[],s=[],c=[],l=[],u=new H,d=new G,f=new Map;e.gruppo.traverseVisible(e=>{if(!e.isMesh)return;let p=e.geometry,m=p.attributes.position,h=[e.material].flat()[0],g=e.userData.tuta,_=p.attributes.mano,v=p.attributes.disegno,y=p.attributes.uv;e.isSkinnedMesh&&e.skeleton.update();let b=null;!g&&h.map?.image&&(f.has(h.map)||f.set(h.map,t5(h.map)),b=f.get(h.map));let x=(e.isSkinnedMesh&&!g?.013:g?.03:.02)*t,S=new Int32Array(m.count);for(let t=0;t<m.count;t++){u.fromBufferAttribute(m,t);let l=_&&_.getX(t)<.5&&u.y<1.548;e.isSkinnedMesh&&e.applyBoneTransform(t,u),u.applyMatrix4(e.matrixWorld);let f=0;if(g){let e=v.getW(t);f=e<.5?2:e<2.5?1:3,d.set(f===2?1645862:f===3?1316635:0xffffff)}else _&&_.getX(t)>.5?(f=3,d.set(1316635)):b?(f=4,b(y.getX(t),y.getY(t),d)):n.has(e)?(f=6,d.set(0xffffff)):(f=5,d.copy(h.color));if(l){S[t]=-1;continue}let p=`${Math.round(u.x/x)},${Math.round(u.y/x)},${Math.round(u.z/x)},${f},${x}`,C=r.get(p);C===void 0&&(C=o.length,r.set(p,C),o.push(0),i.push(0,0,0),a.push(0,0,0),s.push(+(f===1)),c.push(+(f===6))),o[C]++,i[C*3]+=u.x,i[C*3+1]+=u.y,i[C*3+2]+=u.z,a[C*3]+=d.r,a[C*3+1]+=d.g,a[C*3+2]+=d.b,S[t]=C}let C=p.index,w=C?C.count:m.count;for(let e=0;e<w;e+=3){let t=S[C?C.getX(e):e],n=S[C?C.getX(e+1):e+1],r=S[C?C.getX(e+2):e+2];t>=0&&n>=0&&r>=0&&t!==n&&n!==r&&t!==r&&l.push(t,n,r)}});let p=1e9;for(let e=0;e<o.length;e++){for(let t=0;t<3;t++)i[e*3+t]/=o[e],a[e*3+t]/=o[e];p=Math.min(p,i[e*3+1])}n5(i,l);let m=new xs;return m.setAttribute(`position`,new K(i,3)),m.setAttribute(`color`,new K(a,3)),m.setIndex(l),m.translate(0,-p,0),m.rotateY(Math.PI),m.computeVertexNormals(),m.userData.giacca=s,m.userData.casco=c,m}var i5=null;function a5(){return i5??=(async()=>{let e=new xx(`tu`);await e.pronto;for(let t of e.bastoni)t.visible=!1;for(let t of e.piedi)t.children[0].visible=!1;let t=new Map,n=new Map,r=(n,r)=>{let i=n+r,a=t.get(i);if(!a){let o=Ex[n];if(e.applica({...bx(0),...o}),a=r5(e,r?1.15:o.grana??1.55),o.piega>60){a.computeBoundingBox();let e=a.boundingBox;a.translate(0,0,-(e.min.z+.14))}t.set(i,a)}return a};for(let e of Object.keys(Ex))r(e,!1);return{persona:(e,t,i=!1)=>{let a=`${e}:${t%Cx.length}:${i}`,o=n.get(a);if(!o){let s=r(e,i);o=s.clone();let c=o.attributes.color,l=s.userData.giacca,u=s.userData.casco,d=new G(Cx[t%Cx.length]),f=new G(wx[t%Cx.length%wx.length]);for(let e=0;e<l.length;e++)l[e]?c.setXYZ(e,d.r,d.g,d.b):u[e]&&c.setXYZ(e,f.r,f.g,f.b);n.set(a,o)}return o}}})()}function o5(e,t,n=!0){let r=new Cc,i=new ha;for(let r of t){let t=new bl(e.persona(r.posa,r.giacca,!0),e5);t.position.set(r.x,r.y,r.z),t.rotation.y=r.giro??0,t.scale.setScalar(r.scala??1),t.castShadow=t.receiveShadow=n,t.userData.condivisa=!0,i.add(t)}let a=new bl(s5(e,t),e5);return a.castShadow=a.receiveShadow=n,r.addLevel(i,0),r.addLevel(a,24),r.addLevel(new ha,550),r}function s5(e,t){let n=new W,r=new vr,i=new H(0,1,0);return t6(t.map(t=>e.persona(t.posa,t.giacca).clone().applyMatrix4(n.compose(new H(t.x,t.y,t.z),r.setFromAxisAngle(i,t.giro??0),new H(1,1,1).multiplyScalar(t.scala??1)))))}var c5=new Map;function l5(e,t=!1){if(Array.isArray(e)||e.transparent||!e.isMeshStandardMaterial)return e;let n=e.uuid+t,r=c5.get(n);return r||(r=e.clone(),r.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vNm, vPm;${t?`
attribute float ao; varying float vAO;`:``}`).replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
        { vec3 nn=objectNormal; vec4 pp=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            nn=mat3(instanceMatrix)*nn; pp=instanceMatrix*pp;
          #endif
          vNm=normalize(mat3(modelMatrix)*nn); vPm=(modelMatrix*pp).xyz; ${t?`vAO=ao;`:``} }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vNm, vPm;${t?` varying float vAO;`:``}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
        float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, grana=in3(vPm*6.), macchia=in3(vPm*.9);
        float posata=smoothstep(.8,.95, su+.22*(in3(vPm*2.4)-.5));
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.84,.88,.95)*(.95+.08*grana), posata);
        ${t?`diffuseColor.rgb*=vAO;`:``}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(clamp(roughnessFactor+.16*(macchia-.5),.04,1.),.93,posata);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
metalnessFactor*=1.-posata;`)},r.customProgramCacheKey=()=>`inverno`+t,c5.set(n,r),r)}function*u5(e,t){e=e.index?e.toNonIndexed():e;let n=Object.keys(e.attributes),r=n.map(t=>e.attributes[t]),i=r.map(e=>e.itemSize),a=n.map(()=>[]),o=n.indexOf(`position`),s=(e,t)=>Math.hypot(e[o][0]-t[o][0],e[o][1]-t[o][1],e[o][2]-t[o][2]),c=e=>{for(let t of e)t.forEach((e,t)=>a[t].push(...e))},l=(e,n,r,i)=>{let a=s(e,n),o=s(n,r),u=s(r,e),d=Math.max(a,o,u);if(d<=t||i>7)return c([e,n,r]);d!==a&&([e,n,r]=d===o?[n,r,e]:[r,e,n]);let f=e.map((e,t)=>e.map((e,r)=>(e+n[t][r])/2));l(e,f,r,i+1),l(f,n,r,i+1)},u=e=>r.map((t,n)=>Array.from({length:i[n]},(n,r)=>t.getComponent(e,r)));for(let t=0;t<e.attributes.position.count;t+=3)l(u(t),u(t+1),u(t+2),0),t%600==0&&(yield);let d=new xs;return n.forEach((e,t)=>d.setAttribute(e,new K(a[t],i[t]))),d}var d5=Array.from({length:11},(e,t)=>{let n=.18+.82*(t+.5)/11,r=Math.sqrt(1-n*n),i=t*2.39996;return[Math.cos(i)*r,n,Math.sin(i)*r]}),f5=[],p5=!1;function m5(){let e=performance.now();for(;f5.length&&performance.now()-e<6;)f5[0].next().done&&f5.shift();f5.length?setTimeout(m5,24):p5=!1}function h5(e,t=.05){let n=e.children.filter(e=>e.isMesh&&!e.isInstancedMesh&&!Array.isArray(e.material)&&!e.material.transparent&&e.material.isMeshStandardMaterial),r=n.map(e=>e.material);return n.forEach(e=>{e.material=l5(e.material)}),n.length&&(f5.push(g5(n,r,t)),p5||(p5=!0,setTimeout(m5,30))),e}function*g5(e,t,n){let r=new po,i=[];for(let t of e){t.updateMatrix();let e=yield*u5(t.geometry,.62);e.computeBoundingBox(),r.union(e.boundingBox.clone().applyMatrix4(t.matrix)),i.push(e)}r.expandByScalar(.6);let a=.24,o=Math.ceil((r.max.x-r.min.x)/a),s=Math.ceil((r.max.y-r.min.y)/a),c=Math.ceil((r.max.z-r.min.z)/a),l=new Uint8Array(o*s*c),u=r.min.x,d=r.min.y,f=r.min.z,p=(e,t,n)=>{let r=Math.floor((e-u)/a),i=Math.floor((t-d)/a),l=Math.floor((n-f)/a);return r<0||i<0||l<0||r>=o||i>=s||l>=c?-1:(l*s+i)*o+r},m=new H,h=new H,g=new H,_=new H,v=new U;for(let t=0;t<e.length;t++){let n=e[t],r=i[t].attributes.position;for(let e=0;e<r.count;e+=3){m.fromBufferAttribute(r,e).applyMatrix4(n.matrix),h.fromBufferAttribute(r,e+1).applyMatrix4(n.matrix).sub(m),g.fromBufferAttribute(r,e+2).applyMatrix4(n.matrix).sub(m);let t=Math.min(12,Math.ceil(Math.max(h.length(),g.length())/(a*.7))||1);for(let e=0;e<=t;e++)for(let n=0;n<=t-e;n++){let r=p(m.x+(h.x*e+g.x*n)/t,m.y+(h.y*e+g.y*n)/t,m.z+(h.z*e+g.z*n)/t);r>=0&&(l[r]=1)}e%900==0&&(yield)}}let y=new H,b=new H,x=new Map;for(let r=0;r<e.length;r++){let a=e[r],o=i[r],s=o.attributes.position,c=o.attributes.normal,u=new Float32Array(s.count);v.getNormalMatrix(a.matrix);for(let e=0;e<s.count;e++){e%120==0&&(yield),m.fromBufferAttribute(s,e).applyMatrix4(a.matrix),_.fromBufferAttribute(c,e).applyMatrix3(v).normalize();let t=`${Math.round(m.x*12)},${Math.round(m.y*12)},${Math.round(m.z*12)},${Math.round(_.x*1.5)},${Math.round(_.y*1.5)},${Math.round(_.z*1.5)}`,r=x.get(t);if(r===void 0){y.set(Math.abs(_.y)<.9?0:1,+(Math.abs(_.y)<.9),0).cross(_).normalize(),b.crossVectors(_,y);let e=0;for(let[t,r,i]of d5){let a=y.x*t+_.x*r+b.x*i,o=y.y*t+_.y*r+b.y*i,s=y.z*t+_.z*r+b.z*i;for(let t=.42;t<2.6;t+=.26){let r=m.x+_.x*.14+a*t,i=m.y+_.y*.14+o*t,c=p(r,i,m.z+_.z*.14+s*t);if(i<n||c>=0&&l[c]){e+=1-t/3.2;break}}}r=Math.max(.34,1-.9*e/d5.length),x.set(t,r)}u[e]=r}o.setAttribute(`ao`,new as(u,1)),a.geometry.dispose(),a.geometry=o,a.material=l5(t[r],!0)}}var _5=(e,t,n,r=12,i=!1)=>new tf(e,t,n,r,1,i);function v5(e,t,n,r,i=!0,a=t.crema,o=1.5){e.metti(_5(.04,.04,2.4,8),t.telaio,n,1.75,r),i?e.metti(new nf(o,.55,8,1,!0),a,n,3,r):(e.metti(new nf(.24,1.55,8),a,n,2.45,r),e.metti(new nf(.12,.3,8),a,n,1.6,r,Math.PI))}function y5(e,t,n,r,i,a,o,s,c=!1){e.scatola(a,.14,o,t.scuro,n,r,i+o/2);for(let t=n-a/2+.08;t<=n+a/2;t+=.19)e.scatola(.12,.84,.045,s,t,r+.49,i+o-.04);e.scatola(a,.09,.14,s,n,r+.95,i+o-.04);for(let t of[-1,1])e.scatola(.09,.95,o,s,n+t*a/2,r+.5,i+o/2);if(c)for(let s=n-a/2+.2;s<n+a/2;s+=.27)e.metti(new hm(.17,0),t.abete,s,r+.98,i+o+.04),n7(s*7+r)>.6&&e.metti(new hm(.055,0),t.rosso,s,r+1.02,i+o+.2)}function b5(e,t,n,r,i,a=0,o=t.vecchio){let s=Math.max(1,Math.round((r-n)/1.5));for(let t=0;t<=s;t++)e.scatola(.13,1.1,.13,o,n+(r-n)*t/s,a+.55,i);for(let t of[.55,.95])e.trave([n,a+t,i],[r,a+t+.03,i],.08,o)}function x5(e,t,n,r,i=7){e.metti(_5(.05,.07,i,10),t.telaio,n,i/2,r),e.scatola(1.3,.42,.025,t.bianco,n+.7,i-.3,r),e.scatola(1.3,.42,.025,t.rosso,n+.7,i-.72,r)}function S5(e,t,n,r,i=t,a=.3){let o=r;for(let[r,s]of n){p7(e,i,r,.57,s,o);for(let[n,i]of[[-.5,-.66],[.4,-.66],[-.2,.66],[.55,.66]])n7(o++*4.3)>a&&f7(e,t,r+n,.55,s+i,o,!0,i<0?0:Math.PI)}}var C5=(e,t,n,r)=>n.forEach(([n,i,a,o=-.1],s)=>f7(e,t,n,o,i,r+s,!1,a));function w5(e,t,n,r,i){e.scatola(.75,1.6,.75,t.pietra,n,r,i),e.scatola(1,.14,1,t.ferro,n,r+.86,i),e.scatola(.95,.2,.95,t.neve,n,r+1.02,i,0,0,0,.09)}function T5(e,t,n,r,i=1.15,a=2.15,o=t.vecchio){e.scatola(i+.24,a+.14,.1,t.scuro,n,.57+a/2,r),e.scatola(i,a,.14,o,n,.57+a/2-.04,r+.02),e.scatola(.06,.24,.08,t.ferro,n+i*.33,.57+a/2,r+.12)}function E5(e,t,n,r,i,a,o=t.vetro){e.metti(new ef(a+.1,20,0,Math.PI),t.telaio,n,r,i),e.metti(new ef(a,20,0,Math.PI),o,n,r,i+.012)}var e7={Flecknerhütte:function(e){let t=o7();t.manto=e.ardesia,t.scatola(10.8,3.6,7,e.pietra,0,-1.2,-.8),t.scatola(10,4.2,6.6,e.grigio,0,2.7,-.8),u7(t,e,{lungo:7.6,mezzo:5.6,alzata:2.2,y:4.8,z:-.8,giro:Math.PI/2,timpano:e.scandoleGrigie,seme:12});for(let n of[-3.2,-1.1,1.1,3.2])d7(t,e,n,3.95,2.52,.7,.75,!1);t.scatola(8.2,2.35,1.8,e.grigio,0,1.75,3.4),t.scatola(8.7,.12,2.4,e.ardesia,0,3.05,3.55,.14),t.scatola(8.6,.16,2.2,e.neve,0,3.19,3.52,.14,0,0,.07);for(let[n,r]of[[-2.7,2.2],[2.4,1.4],[3.55,.6]])d7(t,e,n,2,4.32,r,1.05,!1);t.scatola(1.2,2.15,.06,e.buio,0,1.65,4.31),t.scatola(.08,2.15,1.05,e.grigio,.68,1.65,4.85),t.scatola(.72,1.05,.07,e.ferro,1.35,1.12,5.05,-.14),t.scatola(.62,.16,.02,e.verde,1.35,1.5,5.04,-.14);for(let n=0;n<4;n++)t.scatola(.5-n%2*.06,.035,.02,e.bianco,1.35,1.27-n*.14,5.08+n*.02,-.14);t.scatola(.24,.32,.2,e.vetro,-.95,2.7,4.45),t.scatola(.32,.07,.26,e.ferro,-.95,2.9,4.45),w5(t,e,-2.8,6.4,-1.6),w5(t,e,2.4,6.6,-2.4),t.scatola(13.4,.3,4.2,e.pietra,0,.42,6.4),t.scatola(13.4,2.4,.4,e.pietra,0,-.9,8.3),b5(t,e,-6.6,6.6,8.35,.57),S5(t,e,[[-4.2,6.4],[4.2,6.2]],61),C5(t,e,[[-1.6,7.3,2.6,.55],[-1,7.6,-2.2,.55],[2.2,9.7,3]],71),x5(t,e,6.4,5.2,7.6),m7(t,e,-5.8,-.05,9.4,9,.38,131);let n=t.chiudi();return g7(n,`Flecknerhütte`,3.4,0,5.55,2.4,{fondo:`#8d7a62`,colore:`#1f140a`,tavola:!0,serif:!0}),n},"Ratschingser Stub'n":function(e){let t=o7();t.scatola(11,3,7.6,e.pietra,0,-.9,0),t.scatola(10.4,2.5,7,e.intonaco,0,1.85,0),t.scatola(10.4,2,7,e.legno,0,4.1,0),u7(t,e,{lungo:8.6,mezzo:6.2,alzata:2.5,y:5.1,giro:Math.PI/2,timpano:e.chiaro,seme:14}),y5(t,e,0,3.12,3.5,10.8,1,e.chiaro,!0);for(let n of[-3.6,-1.2,1.2,3.6])d7(t,e,n,4.2,3.52,.85,.95,!1);d7(t,e,0,5.85,3.6,.85,.65,!1);for(let n of[-3.7,-1.5,3.7])d7(t,e,n,1.75,3.52,1.2,1,!1),E5(t,e,n,2.3,3.6,.6);T5(t,e,1.2,3.52);for(let n of[-5.1,-2.6,2.6,5.1])t.trave([n,.57,4.42],[n,3.1,4.42],.22,e.scuro);v7(t,e,-6.6,6.6,3.6,9,e.chiaro);let n=81;for(let[r,i]of[[-4.6,5.8],[-1.6,7.4],[1.8,5.8],[4.8,7.4]]){t.metti(_5(.5,.5,.05,18),e.bianco,r,1.32,i),t.metti(_5(.05,.08,.75,8),e.ferro,r,.94,i);for(let a of[.4,2.5,4.6]){let o=r+Math.sin(a)*.82,s=i+Math.cos(a)*.82;t.scatola(.5,.42,.5,e.vimini,o,.79,s,0,a),t.scatola(.52,.52,.09,e.vimini,o+Math.sin(a)*.25,1.22,s+Math.cos(a)*.25,0,a),n7(n++*3.3)>.45&&f7(t,e,o,.55,s,n,!0,a+Math.PI)}}v5(t,e,-3.1,6.6),v5(t,e,3.4,6.6),v5(t,e,0,8.1,!1),C5(t,e,[[-5.8,9.9,2.8],[2.4,9.8,-2.9]],91),m7(t,e,-4.6,-.05,9.7,8,.38,141);let r=t.chiudi();return g7(r,`Ratschingser Stub'n`,4.8,0,3.62,4.53,{fondo:`#f4efe4`,colore:`#9d1f1a`,serif:!0}),r},Jaufenalm:function(e){let t=o7();t.manto=e.ardesia,t.scatola(9.6,3.2,7.4,e.pietra,0,-1,0),t.scatola(9,2.5,6.8,e.pietra,0,1.85,0),t.scatola(9,1.95,6.8,e.vecchio,0,4.05,0),u7(t,e,{lungo:9.2,mezzo:6.4,alzata:2,y:5,z:.3,giro:Math.PI/2,timpano:e.vecchio,seme:16}),y5(t,e,0,3.08,3.4,9.6,1.15,e.grigio);for(let n of[-2.9,2.9])d7(t,e,n,4.1,3.42,.75,.75,!1);for(let n of[-.7,.7])T5(t,{...e,scuro:e.vecchio},n,3.38,.95,.9);d7(t,{...e,rosso:e.vecchio},-2.7,1.85,3.42,.85,.85),d7(t,{...e,rosso:e.vecchio},3,1.85,3.42,.85,.85),d7(t,e,-.9,1.95,3.42,.7,.7,!1),T5(t,e,1,3.42);for(let n of[-4.6,0,4.6])t.trave([n,.57,4.45],[n,3.05,4.45],.2,e.vecchio);w5(t,e,2.4,6.5,-1.4),v7(t,e,-6.2,6.2,3.5,9,e.grigio),S5(t,e,[[-3.8,6],[-.6,7.3],[2.6,6],[4.4,7.6]],101);for(let n of[-4.9,1,5.2])v5(t,e,n,7,!1);for(let n of[-1,1]){t.scatola(.05,1.15,3.6,e.parapetto,n*6.18,1.6,7.1);for(let r of[5.3,7.1,8.9])t.scatola(.09,1.25,.09,e.scuro,n*6.18,1.2,r)}t.scatola(12.4,2.4,4.6,e.pietra,-14,-.8,-4),t.scatola(12,1.9,4.4,e.scuro,-14,1.3,-4),u7(t,e,{lungo:12.8,mezzo:2.8,alzata:1.05,y:2.25,x:-14,z:-4,timpano:e.scuro,seme:17}),b5(t,e,-20,-7.4,3,0),C5(t,e,[[-5,10,2.9],[3.4,10.1,-2.8]],111),m7(t,e,-3,-.05,9.7,10,.38,151);let n=t.chiudi();return g7(n,`JAUFENALM`,2.4,-2,2.75,3.47,{fondo:`#eae5da`,colore:`#2a2a2a`}),n},Enzianhütte:function(e){let t=o7();t.manto=e.ardesia,t.scatola(10,3.2,7.4,e.pietra,0,-1,0),t.scatola(9.4,5.1,6.8,e.intonaco,0,3.1,0),u7(t,e,{lungo:10.8,mezzo:4.15,alzata:1.7,y:5.6,timpano:e.intonaco,seme:18});for(let n of[-2.9,2.9])y5(t,e,n,3.32,3.4,3.1,.95,e.vecchio);for(let n of[-3.6,-2.2,0,2.2,3.6])d7(t,e,n,4.4,3.42,.72,.95,!1);for(let n of[-3.4,2.1,3.5])d7(t,e,n,1.85,3.42,.8,.85,!1);T5(t,e,-.3,3.42,1.2,2.15),t.scatola(2.9,.1,1.2,e.scuro,-3.5,2.95,3.98,.2),t.scatola(2.8,.16,1.1,e.neve,-3.5,3.08,3.96,.2,0,0,.07);for(let n of[-4.8,-2.2])t.trave([n,.57,4.45],[n,2.9,4.45],.16,e.scuro);w5(t,e,2,7.2,-.6),v7(t,e,-6,6,3.5,9,e.vecchio),S5(t,e,[[-3.6,6.4],[1,7.2],[4,5.4]],121);for(let[n,r]of[[-1.2,5.6],[-5.2,8.2],[5.2,8.2]])t.scatola(.9,.55,.9,e.vecchio,n,.85,r),t.metti(new nf(.34,.95,9),e.abete,n,1.58,r);b5(t,e,-10.5,-6.3,8.6,0),b5(t,e,6.3,10.5,8.6,0),C5(t,e,[[2.6,9.8,-2.8],[-2.4,9.9,3]],131),m7(t,e,-5.4,-.05,9.6,8,.38,161);let n=t.chiudi();return g7(n,`ENZIANHÜTTE`,2.5,-.25,3.12,3.43,{fondo:`rgba(0,0,0,0)`,colore:`#4d443a`,trasparente:!0,serif:!0}),n},"Wasserfaller Alm":function(e){let t=o7();t.scatola(10,3,7,e.pietra,0,-.9,0),t.scatola(9.6,3,6.6,e.scandole,0,2.1,0),u7(t,e,{lungo:8.4,mezzo:5.8,alzata:2.2,y:3.6,giro:Math.PI/2,timpano:e.scandole,seme:20});for(let n of[-3.1,-1.3,2.9]){d7(t,e,n,2.05,3.32,.8,.85,!1),t.scatola(1,.22,.3,e.vecchio,n,1.38,3.46);for(let r=0;r<4;r++)t.metti(new hm(.15,0),e.abete,n-.36+r*.24,1.55,3.48)}T5(t,e,.9,3.32),t.scatola(2.4,.1,.9,e.scuro,.9,3.05,3.7,.3),t.scatola(2.3,.14,.8,e.neve,.9,3.17,3.69,.3,0,0,.06),d7(t,e,0,4.4,3.45,.9,.7,!1),w5(t,e,-2.6,5.2,-1.4);let n=9.6,r=3.2;t.metti(_5(3.4,3.5,2.4,8),e.pietra,n,-.65,r),t.metti(_5(3.3,3.3,2.65,8),e.scandole,n,1.88,r);for(let i=0;i<8;i++){let a=Math.PI/8+i*Math.PI/4,o=Math.sin(a),s=Math.cos(a);t.scatola(1.85,.95,.07,e.telaio,n+o*3.06,2.25,r+s*3.06,0,a),t.scatola(1.7,.82,.07,e.vetro,n+o*3.09,2.25,r+s*3.09,0,a),t.scatola(.06,.82,.03,e.telaio,n+o*3.14,2.25,r+s*3.14,0,a)}t.metti(new nf(4.15,2,8),e.scuro,n,4.2,r),t.metti(new nf(3.85,1.98,8),e.neve,n,4.4,r),t.metti(new nf(.16,.8,8),e.ferro,n,5.75,r),v7(t,e,-8,6,3.4,9.4,e.vecchio),S5(t,e,[[-6,5.6],[-2.8,5.4],[.4,7.4],[-4.4,7.8],[3.6,5.6]],141,e,.35);for(let[n,r]of[[-6.8,7.2],[-1.2,6.4],[2.2,8.2]])v5(t,e,n,r,!1);v5(t,e,4.6,7.8),C5(t,e,[[7.6,7.4,-.6],[8.8,8,3],[-3,10.6,3.1]],171),m7(t,e,-7,-.05,10.2,12,.36,181);let i=t.chiudi();return g7(i,`Wasserfaller Alm`,3.3,0,3.42,3.36,{fondo:`#a5713f`,colore:`#2a1608`,tavola:!0,serif:!0}),i},Edelweisshütte:function(e){let t=o7(),n=-5.4;t.scatola(7,3,6.6,e.pietra,n,-.9,0),_7(t,e.legno,6.2,5.8,.6,3.4,n,0),u7(t,e,{lungo:7.6,mezzo:4.3,alzata:1.75,y:3.45,x:n,giro:Math.PI/2,timpano:e.legno,seme:22});for(let r of[-1.9,1.9])d7(t,e,n+r,2,3.08,.8,.8,!1);T5(t,e,n,3.08);for(let r=0;r<9;r++){let i=r/9*6.283;t.metti(new ym(.11,8,6).scale(.55,1.9,.3),e.bianco,n+Math.sin(i)*.2,4.45+Math.cos(i)*.2,3.2,0,0,-i)}t.metti(new ym(.09,10,8),e.giallone,n,4.45,3.26),t.scatola(4.2,3.1,4.6,e.intonaco,.6,2.1,-.4),t.scatola(2.7,2.25,.08,e.vetro,.6,1.7,1.93);for(let n of[-.3,.6,1.5])t.scatola(.07,2.25,.05,e.ferro,n,1.7,1.99);t.scatola(8.2,2.6,5.4,e.pietra,6.6,0,-.6),t.scatola(8.8,.4,6.8,e.lamiera,6.8,1.5,-.3),t.scatola(8.2,2.85,6.2,e.vetrata,6.8,3.12,-.3);for(let n=2.75;n<=10.9;n+=1.16)t.scatola(.09,2.85,.09,e.lamiera,n,3.12,2.82);for(let n=-3.35;n<=2.8;n+=1.23)t.scatola(.09,2.85,.09,e.lamiera,10.92,3.12,n);t.scatola(9.4,.34,7.2,e.lamiera,6.8,4.72,-.2),t.scatola(8.9,.24,6.7,e.neve,6.8,5,-.2,0,0,0,.11),t.scatola(9.3,.95,.05,e.parapetto,6.8,5.4,3.3),t.scatola(.05,.95,7,e.parapetto,11.42,5.4,-.2),t.scatola(9.4,.07,.09,e.ferro,6.8,5.9,3.3),v7(t,e,-9,3,3.1,8.4,e.vecchio),S5(t,e,[[-6.8,5.6],[-3.4,6.4],[0,5.4]],151),v5(t,e,-1.8,7,!1),C5(t,e,[[4.4,4.6,.4],[5.2,5,-.8],[-5,9.6,3]],191),m7(t,e,-8.4,-.05,9.2,9,.38,201),m7(t,e,3.6,-.05,6.4,10,.38,211),x5(t,e,12.4,2,7);let r=t.chiudi();return g7(r,`Edelweisshütte`,3.2,n,3.5,3.34,{fondo:`#c99a62`,colore:`#2a1608`,tavola:!0,serif:!0}),g7(r,`EDELWEISSHÜTTE`,3.9,.6,3.25,1.95,{fondo:`#f1ece0`,colore:`#3a2a1a`}),r},"Panorama-Hütte":function(e){let t=o7();t.scatola(6.4,2.6,4.6,e.pietra,0,-.7,0),t.scatola(6,2.45,4.2,e.chiaro,0,1.82,0),u7(t,e,{lungo:7,mezzo:2.7,alzata:1.05,y:3.05,timpano:e.chiaro,seme:24}),d7(t,e,-1.1,1.85,2.12,2.3,.9,!1),t.scatola(2.7,.1,.5,e.vecchio,-1.1,1.3,2.3),T5(t,e,1.9,2.12,1),t.scatola(6.4,.07,1.4,e.verde,0,2.72,2.72,.2),t.scatola(8,.3,3.8,e.vecchio,0,.42,4),S5(t,e,[[-2.4,3.6],[.4,4.8],[2.8,3.6]],161,e,.45),C5(t,e,[[-1.1,2.9,Math.PI,.55],[4.6,5,-1.3]],201);let n=-12.5;t.scatola(4.6,2.4,6,e.pietra,n,-.9,-1),t.scatola(4.1,3.5,5.6,e.crema,n,2.05,-1),u7(t,{...e,scuro:e.ardesia},{lungo:6.2,mezzo:2.45,alzata:2.5,y:3.75,x:n,z:-1,giro:Math.PI/2,timpano:e.crema,seme:25}),t.scatola(1.1,1.9,1.1,e.crema,n,6.6,.19999999999999996);for(let r of[0,1])t.scatola(r?1.14:.4,.55,r?.4:1.14,e.buio,n,6.95,.19999999999999996);t.metti(new nf(.95,1.9,4),e.coppo,n,8.5,.19999999999999996,0,Math.PI/4),t.scatola(.06,.75,.06,e.ferro,n,9.75,.19999999999999996),t.scatola(.4,.06,.06,e.ferro,n,9.85,.19999999999999996),T5(t,e,n,1.83,1.2,1.9),E5(t,e,n,2.45,1.8599999999999999,.6,e.vecchio),t.metti(new ef(.32,20),e.vetro,n,3.55,1.8199999999999998);for(let r of[-1,1])t.scatola(.24,3.5,.08,e.rosato,n+r*1.95,2.05,1.8199999999999998),d7(t,e,n+r*1.35,2,1.81,.45,.8,!1),E5(t,e,n+r*1.35,2.48,1.8900000000000001,.22);t.scatola(3,.25,1.2,e.pietra,n,.45,2.4),m7(t,e,-2.6,-.05,6.4,8,.38,221);let r=t.chiudi();return g7(r,`Panorama Hütte`,3,0,2.92,3.46,{fondo:`#f1ece0`,colore:`#14365e`}),r},"Bergrestaurant Rinneralm":function(e){let t=o7();t.scatola(11,3,7,e.pietra,0,-.9,0),t.scatola(10.4,2.85,6.4,e.grigio,0,2,0),u7(t,e,{lungo:11.6,mezzo:4.1,alzata:1.95,y:3.45,timpano:e.grigio,seme:26});for(let n of[-3.8,-2.2,.8])d7(t,e,n,2.05,3.22,.7,.75,!1);T5(t,e,2.9,3.22),w5(t,e,2.6,5.3,-1.2),t.scatola(3.6,2,4,e.scuro,-7.4,1.2,-.5),t.scatola(4.1,.14,4.6,e.coppo,-7.4,2.35,-.5,0,0,.14),t.scatola(3.9,.2,4.4,e.neve,-7.4,2.52,-.5,0,0,.14,.09);for(let n=.5;n<1.7;n+=.24)for(let r=-8.9;r<-6;r+=.25)t.metti(_5(.11,.11,.7,8),e.vecchio,r,n,1.65,Math.PI/2);v7(t,e,-5.4,6.4,3.3,8.2,e.grigio),S5(t,e,[[-3.2,5.4],[.2,6.6],[3.8,5.6]],171),b5(t,e,-10,-5.6,8,0,e.grigio),b5(t,e,6.8,11,8,0,e.grigio);let n=7.6,r=9.6;for(let i of[-.55,.55])t.scatola(.14,1.5,.14,e.grigio,n+i,.65,r);t.scatola(1.5,.55,.07,e.ruggine,n,1.55,r),t.metti(new ef(.62,24),e.ruggine,n,2.42,9.639999999999999);for(let r of[-1,1])t.metti(new ef(.14,12),e.ruggine,n+r*.66,2.4,9.635),t.scatola(.14,.17,.05,e.vetro,n+r*.22,2.58,9.68);t.metti(_5(.07,.07,.48,10),e.vetro,n,2.35,9.7),t.metti(_5(.03,.03,.16,8),e.giallone,n,2.66,9.7),t.scatola(.42,.05,.04,e.buio,n,2.02,9.68),C5(t,e,[[-4.6,9.4,2.9],[1.6,9.6,-2.6]],211),m7(t,e,-3.4,-.05,9.2,9,.38,231);let i=t.chiudi();return g7(i,`Rinneralm`,1.3,n,1.55,9.65,{fondo:`rgba(0,0,0,0)`,colore:`#f0e6d0`,trasparente:!0,serif:!0}),i},"Pizzeria zum Sepp":function(e){let t=o7();t.manto=e.ardesia,t.scatola(14.2,3,9,e.pietra,0,-.9,0),t.scatola(13.6,7.7,8.4,e.intonaco,0,4.45,0),u7(t,e,{lungo:15,mezzo:5.25,alzata:2.2,y:8.3,timpano:e.intonaco,seme:28}),u7(t,e,{lungo:3.4,mezzo:2.7,alzata:1.5,y:8.3,z:3.6,giro:Math.PI/2,timpano:e.intonaco,seme:29}),d7(t,e,0,9.05,4.62,.9,.7,!1);for(let n of[3.62,6.02])y5(t,e,0,n,4.2,13.8,1,e.vecchio,!0);for(let n of[4.7,7.1])for(let r of[-5.4,-3.2,-1.05,1.05,3.2,5.4])d7(t,e,r,n,4.22,.9,1.15,!1);for(let n of[-5,-2.6,2.6,5])d7(t,e,n,1.75,4.22,1.4,1.1,!1),E5(t,e,n,2.36,4.3,.7);T5(t,e,0,4.22,1.5,2.1),E5(t,e,0,2.75,4.34,.75,e.vecchio),w5(t,e,-4.6,10.4,-1.2),w5(t,e,4.2,10.4,-1.6),v7(t,e,-8,8,4.3,9.4,e.bianco),S5(t,e,[[-5.4,6.6],[4.6,7]],181,e,.45),v5(t,e,-3.4,7.4,!1),v5(t,e,2.6,7.4,!1),C5(t,e,[[-1.2,10.4,2.8],[1.6,10.6,-2.9]],221);let n=t.chiudi();return g7(n,`Pizzeria · zum Sepp`,4.2,0,3.2,4.42,{fondo:`#f1ece0`,colore:`#6a2a14`,serif:!0}),n},"Tenne Lodges":function(e){let t=o7();t.manto=e.ardesia,t.scatola(32.6,3.4,9,e.pietra,0,-.7,0),t.scatola(31,.7,.06,e.vetro,0,.45,4.52);for(let n=0;n<5;n++){let r=(n-2)*6.5;if(n===2){t.scatola(6.6,5.4,9.2,e.vetrata,r,4.9,.3);for(let n=-3.25;n<=3.3;n+=1.08)t.scatola(.12,5.4,.1,e.scuro,r+n,4.9,4.94);for(let n of[2.25,4,5.8,7.55])t.scatola(6.75,.14,.12,e.scuro,r,n,4.95);t.scatola(7.1,.34,9.8,e.lamiera,r,7.85,.3),t.scatola(6.7,.24,9.4,e.neve,r,8.12,.3,0,0,0,.11)}else{t.scatola(6.2,6.6,8,e.scandole,r,4.3,0),u7(t,e,{lungo:8.9,mezzo:3.35,alzata:2.8,y:7.6,x:r,giro:Math.PI/2,timpano:e.scandole,seme:30+n});for(let n of[2.15,4.45,6.6]){t.scatola(5.2,1.8,.08,e.vetrata,r,n,4.02);for(let i=-2.6;i<=2.65;i+=1.04)t.scatola(.11,1.85,.07,e.chiaro,r+i,n,4.09)}for(let n of[2.95,5.25])y5(t,e,r,n,4.05,5.6,.85,e.chiaro);d7(t,e,r,8.5,3.86,.9,.8,!1);for(let n of[-1,1])t.trave([r+n*3.05,1,4.95],[r+n*3.05,6.3,4.95],.17,e.vecchio)}}C5(t,e,[[-3,7,2.8],[2.2,7.6,-2.4],[3,7.4,2.4]],231);let n=t.chiudi();return g7(n,`TENNE LODGES`,3.6,0,1.45,4.98,{fondo:`#2a2420`,colore:`#e8dcc4`}),n}},t7={"Tenne Lodges":14,"Pizzeria zum Sepp":9},n7=e=>{let t=Math.sin(e*91.7+13.1)*43758.5453;return t-Math.floor(t)};function r7(e,{w:t=256,h:n=256,forza:r=2.5,ruvido:i=.82,metri:a=2}={}){let o=document.createElement(`canvas`),s=document.createElement(`canvas`);o.width=s.width=t,o.height=s.height=n;let c=o.getContext(`2d`),l=s.getContext(`2d`);e(c,l,t,n);let u=l.getImageData(0,0,t,n).data,d=new ImageData(t,n);for(let e=0;e<n;e++)for(let i=0;i<t;i++){let a=(e,r)=>u[((r+n)%n*t+(e+t)%t)*4]/255,o=(a(i-1,e)-a(i+1,e))*r,s=(a(i,e+1)-a(i,e-1))*r,c=Math.hypot(o,s,1),l=(e*t+i)*4;d.data[l]=127.5+127.5*o/c,d.data[l+1]=127.5+127.5*s/c,d.data[l+2]=127.5+127.5/c,d.data[l+3]=255}let f=document.createElement(`canvas`);f.width=t,f.height=n,f.getContext(`2d`).putImageData(d,0,0);let p=(e,t)=>{let n=new xd(e);return t&&(n.colorSpace=hn),n.wrapS=n.wrapT=k,n.anisotropy=8,n},m=p(o,!0),h=new ah({map:m,normalMap:p(f),roughness:i,emissiveMap:m,emissive:0xffffff,emissiveIntensity:.12});return h.userData.metri=a,h}function i7(e){return r7((t,n,r,i)=>{for(let a=0;a<9;a++){let o=a*i/9,s=i/9,c=.75+.4*n7(a+e.length),[l,u,d]=e.map(e=>e*c);t.fillStyle=`rgb(${l},${u},${d})`,t.fillRect(0,o,r,s),n.fillStyle=`#bbb`,n.fillRect(0,o,r,s);for(let e=0;e<26;e++){let n=o+n7(a*31+e)*s;t.strokeStyle=`rgba(25,12,4,${.12+.3*n7(e+a)})`,t.lineWidth=.6+n7(e)*1.4,t.beginPath(),t.moveTo(0,n);for(let i=0;i<=r;i+=32)t.lineTo(i,n+Math.sin(i*.04+e+a)*1.6);t.stroke()}for(let e=0;e<2;e++){let n=n7(a*7+e)*r,i=o+s*.5;t.fillStyle=`rgba(30,14,4,.6)`,t.beginPath(),t.ellipse(n,i,6,3,0,0,7),t.fill()}t.fillStyle=`#140a04`,t.fillRect(0,o,r,3),n.fillStyle=`#222`,n.fillRect(0,o,r,4);let f=n7(a*3.7)*r;t.fillRect(f,o,2,s),n.fillRect(f,o,3,s),t.fillStyle=`#2a2a2a`;for(let e of[-8,8])for(let n of[.25,.75])t.fillRect(f+e,o+s*n,2.5,2.5)}},{metri:1.7})}function a7(){return r7((e,t,n,r)=>{e.fillStyle=`#b9b2a6`,e.fillRect(0,0,n,r),t.fillStyle=`#333`,t.fillRect(0,0,n,r);for(let i=0,a=0;a<r;i++){let r=34+14*n7(i),o=-n7(i*3)*40;for(let s=0;o<n;s++){let n=38+44*n7(i*17+s),c=80+75*n7(i*5+s*2);for(let[i,s]of[[e,`rgb(${c+8},${c+2},${c-8})`],[t,`#ccc`]])i.fillStyle=s,i.beginPath(),i.roundRect(o+3,a+3,n-5,r-5,9),i.fill();for(let t=0;t<30;t++)e.fillStyle=`rgba(${n7(t)>.5?`255,255,255`:`0,0,0`},.14)`,e.fillRect(o+5+n7(t+s)*(n-10),a+5+n7(t*2+i)*(r-10),3,2);o+=n}a+=r}},{forza:3.5,metri:2.2})}function o7(){let e=new ha,t=new Map,n=(e,n,r=0,i=0,a=0,o=0,s=0,c=0)=>{(e=e.index?e.toNonIndexed():e).applyMatrix4(new W().compose(new H(r,i,a),new vr().setFromEuler(new Si(o,s,c)),new H(1,1,1))),t.has(n)||t.set(n,[]),t.get(n).push(e)},r=(e,t,r,i,a,o,s,c,l,u,d=.02)=>n(Math.min(e,t,r)<.2?new Td(e,t,r):new u6(e,t,r,1,Math.min(d,e/2.2,t/2.2,r/2.2)),i,a,o,s,c,l,u),i=(e,t,r,i)=>{let a=new H(...e),o=new H(...t),s=o.clone().sub(a),c=new Td(r,s.length(),r);c.applyQuaternion(new vr().setFromUnitVectors(new H(0,1,0),s.normalize()));let l=a.add(o).multiplyScalar(.5);n(c,i,l.x,l.y,l.z)},a=()=>{for(let[n,r]of t){let t=t6(r.map(e=>{for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);return e})),i=t.attributes.position,a=t.attributes.normal,o=new Float32Array(i.count*2),s=n.userData.metri??1;for(let e=0;e<i.count;e++){let t=Math.abs(a.getX(e)),n=Math.abs(a.getY(e)),r=Math.abs(a.getZ(e));o[e*2]=(t>r&&t>n?i.getZ(e):i.getX(e))/s,o[e*2+1]=(n>t&&n>r?i.getZ(e):i.getY(e))/s}if(n.userData.verticale)for(let e=0;e<i.count;e++)[o[e*2],o[e*2+1]]=[o[e*2+1],o[e*2]];t.setAttribute(`uv`,new as(o,2));let c=new bl(t,n);c.castShadow=c.receiveShadow=!0,e.add(c)}return h5(e),o.length&&a5().then(t=>e.add(o5(t,o))).catch(e=>console.warn(`[folla]`,e)),e},o=[];return{metti:n,scatola:r,trave:i,chiudi:a,gente:o,manto:null}}function s7(){return r7((e,t,n,r)=>{e.fillStyle=`#8f8a80`,e.fillRect(0,0,n,r),t.fillStyle=`#333`,t.fillRect(0,0,n,r);let i=r/7;for(let r=0;r<7;r++)for(let a=-1;a<4;a++){let o=n/3.5,s=a*o+r%2*o/2+2,c=186+30*n7(r*13+(a+4)%4);e.fillStyle=`rgb(${c},${c-5},${c-16})`,e.fillRect(s,r*i+2,o-4,i-4),t.fillStyle=`#ccc`,t.fillRect(s,r*i+2,o-4,i-4);for(let t=0;t<40;t++)e.fillStyle=`rgba(${n7(t)>.5?`255,255,255`:`40,30,20`},.13)`,e.fillRect(s+n7(t+a*7+r)*(o-7),r*i+2+n7(t*3+r)*(i-7),3,2)}},{metri:2})}function c7(e){return r7((t,n,r,i)=>{let a=i/10;for(let i=0;i<10;i++)for(let o=-1,s=-n7(i*7)*20;s<r;o++){let r=14+14*n7(i*31+o),c=.72+.5*n7(i*5+o*3+e[0]);t.fillStyle=`rgb(${e.map(e=>e*c)})`,t.fillRect(s,i*a,r-1.5,a);let l=n.createLinearGradient(0,i*a,0,i*a+a);l.addColorStop(0,`#666`),l.addColorStop(1,`#ddd`),n.fillStyle=l,n.fillRect(s,i*a,r-1.5,a),t.fillStyle=`rgba(20,10,4,.55)`,t.fillRect(s,i*a+a-2.5,r-1.5,2.5),t.fillRect(s+r-1.5,i*a,1.5,a),s+=r}},{metri:1.8})}function l7(){let e=(e,t={})=>new ah({color:e,roughness:.82,...t}),t=i7([162,136,106]);t.userData.verticale=!0;let n=i7([138,126,110]);return n.userData.verticale=!0,{grigio:n,scandole:c7([150,98,60]),scandoleGrigie:c7([128,116,100]),crema:e(0xeadfc4,{roughness:.9,side:2}),bianco:e(0xf4f2ec,{roughness:.7}),buio:e(722950,{roughness:1}),lamiera:e(2304046,{metalness:.6,roughness:.45}),vetrata:e(7312568,{metalness:.9,roughness:.05,emissive:2573150,emissiveIntensity:.55}),parapetto:e(0xbcd8ea,{roughness:.05,metalness:.4,transparent:!0,opacity:.32}),abete:e(2050608,{roughness:.9,flatShading:!0}),vimini:e(4863526,{roughness:.8}),rosato:e(0xc58a72,{roughness:.85}),ruggine:e(6109222,{roughness:.75,metalness:.4,side:2}),giallone:e(0xf2c21c,{roughness:.5}),spicchio:e(0xf2c21c,{roughness:.7,side:2}),arancio:e(0xe0611c,{roughness:.55}),roccia:e(7827818,{roughness:.95}),assi:t,blocco:s7(),coppo:e(6961710,{roughness:.6}),ardesia:e(5791075,{roughness:.6}),giallo:e(0xe8a21c,{roughness:.45}),ocra:e(0xc99324,{roughness:.65}),legno:i7([205,138,80]),vecchio:i7([156,108,72]),scuro:i7([98,66,42]),pietra:a7(),intonaco:e(0xf1ece0,{roughness:.9}),chiaro:i7([214,168,112]),neve:e(0xf2f6fc,{roughness:.93}),ghiaccio:e(0xd8ecff,{roughness:.08,transparent:!0,opacity:.7}),telaio:e(0xded8ca,{roughness:.6}),vetro:e(2240575,{roughness:.05,metalness:.9,emissive:0xffa552,emissiveIntensity:.07}),tenda:e(0xc9bfa8,{roughness:.9,emissive:6965792,emissiveIntensity:.25}),ferro:e(2830390,{metalness:.7,roughness:.4}),rosso:e(0xa8201c,{roughness:.6}),verde:e(3107653,{roughness:.6}),azzurro:e(2774405,{roughness:.6}),tela:e(0xf0eee6,{roughness:.85,side:2}),pelle:e(0xc8906a),pantaloni:e(1711913),casco:e(0xe9edf2,{roughness:.3}),occhiali:e(791064,{roughness:.1,metalness:.8}),giacche:[9183012,1851246,1922391,0xa5511f,2106412,5988456].map(t=>e(t,{roughness:.68})),sci:[0xd9201c,1464248,0xf2b705,1054238,1549224].map(t=>e(t,{roughness:.3,metalness:.3}))}}function u7(e,t,{lungo:n,mezzo:r,alzata:i,y:a,x:o=0,z:s=0,giro:c=0,timpano:l=t.legno,seme:u=0}){let d=Math.atan2(i,r),f=Math.hypot(i,r)+.35,p=(e,t,n)=>[o+e*Math.cos(c)+n*Math.sin(c),t,s-e*Math.sin(c)+n*Math.cos(c)];for(let l of[-1,1]){let m=l*(r+.25)/2,h=a+i/2-.05,g=new Td(n,.16,f);g.rotateX(l*d),g.translate(0,h,m),g.rotateY(c),e.metti(g,t.scuro,o,0,s);let _=new Td(n+.12,.07,f+.16);_.rotateX(l*d),_.translate(0,h+.1,m),_.rotateY(c),e.metti(_,e.manto??t.coppo,o,0,s);let v=.3,y=new Td(n-.06,v,f-.06,Math.ceil(n*4),4,Math.ceil(f*4));y.deleteAttribute(`uv`),y.deleteAttribute(`normal`),y=a6(y);let b=y.attributes.position,x=(n-.06)/2,S=(f-.06)/2,C=.22;for(let e=0;e<b.count;e++){let t=b.getX(e),n=b.getY(e),r=b.getZ(e),i=(e,t)=>{let n=Math.min(1,Math.max(0,(Math.abs(e)-(t-C))/C));return Math.sqrt(1-n*n)};n>0&&b.setY(e,-.15+(n+v/2)*(.25+.75*Math.min(i(t,x),i(r,S)))+n/v*2*(.028*Math.sin(t*.9+u)*Math.sin(r*1.3+l)+.012*Math.sin(t*2.6+r*1.9)))}y.computeVertexNormals(),y.rotateX(l*d),y.translate(0,h+.23,m),y.rotateY(c),e.metti(y,t.neve,o,0,s);for(let o=-n/2+.25;o<n/2;o+=.6)e.trave(p(o,a-.02,l*(r+.28)),p(o,a+i-.12,l*.05),.12,t.scuro);for(let i=-n/2+.3;i<n/2-.3;i+=.17){let n=.1+.34*n7(i*13+l+u)**2,[o,s,c]=p(i,a-.08-n/2,l*(r+.3));e.metti(new nf(.028,n,5),t.ghiaccio,o,s,c,Math.PI)}}let m=new fm(new tp([new V(-r+.55,0),new V(r-.55,0),new V(0,i-.2)]),{depth:n-1.4,bevelEnabled:!1});m.translate(0,a,-(n-1.4)/2),m.rotateY(Math.PI/2+c),e.metti(m,l,o,0,s),e.trave(p(-n/2+.05,a+i+.02,0),p(n/2-.05,a+i+.02,0),.26,t.scuro)}function d7(e,t,n,r,i,a=1,o=1,s=!0){e.scatola(a+.2,o+.2,.1,t.telaio,n,r,i),e.scatola(a,o,.1,t.vetro,n,r,i+.035),e.scatola(a,o*.13,.012,t.tenda,n,r+o*.43,i+.09);for(let s of[-1,1])e.scatola(a*.09,o*.8,.012,t.tenda,n+s*a*.45,r-o*.02,i+.09);if(e.scatola(.055,o,.04,t.telaio,n,r,i+.1),e.scatola(a,.055,.04,t.telaio,n,r,i+.1),e.scatola(a+.34,.1,.24,t.scuro,n,r-o/2-.13,i+.08),e.scatola(a+.3,.09,.2,t.neve,n,r-o/2-.04,i+.09,0,0,0,.04),s)for(let s of[-1,1]){let c=n+s*(a/2+.34);e.scatola(.42,o+.12,.07,t.rosso,c,r,i+.04);for(let n of[-.28,.28])e.scatola(.44,.06,.03,t.scuro,c,r+n*o,i+.09);e.metti(new ef(.06,12),t.vetro,c,r,i+.082)}}function f7(e,t,n,r,i,a,o,s=0){let c=n7(a*2.7);e.gente.push({x:n,y:r,z:i,giacca:a,giro:s+(c-.5)*.3,scala:.95+.09*n7(a*4.1),posa:o?c<.6?`seduto`:`curvo`:c<.5?`riposo`:`parla`})}function p7(e,t,n,r,i,a){e.scatola(1.8,.07,.8,t.legno,n,r+.76,i);for(let a of[-.66,.66]){e.scatola(1.8,.06,.3,t.legno,n,r+.45,i+a);for(let o of[-.7,.7])e.trave([n+o,r,i+a],[n+o*.75,r+.73,i],.08,t.scuro)}for(let a=0;a<3;a++){let o=n-.55+a*.55;e.metti(new tf(.055,.045,.14,10),a%2?t.telaio:t.rosso,o,r+.87,i+(a-1)*.2)}}function m7(e,t,n,r,i,a,o,s){for(let c=0;c<a;c++){let a=n+c*o+(n7(c+s)-.5)*.12,l=1.55+.3*n7(c*3+s),u=(n7(c*7+s)-.5)*.14,d=t.sci[Math.floor(n7(c*11+s)*5)];for(let t of[-.05,.05])e.scatola(.075,l,.02,d,a+t,r+l/2-.12,i,0,0,u),e.scatola(.075,.16,.02,d,a+t-Math.sin(u)*(l/2+.04),r+l-.07,i+.035,.45,0,u);if(c%3==1)for(let n of[-.17,.17])e.trave([a+n,r-.1,i+.05],[a+n*.8,r+1.25,i+.05],.022,t.ferro)}}function h7(e,t=!1){let n=o7(),r=t?e.intonaco:e.vecchio;n.manto=e.ardesia,n.scatola(13,4,7.4,e.pietra,0,-1.4,-.3),n.scatola(12.8,3,7.2,e.legno,0,2.1,-.3),u7(n,e,{lungo:14.4,mezzo:4.7,alzata:1.8,y:3.6,z:-.3}),n.scatola(4.6,3.6,3,r,-5.2,2.4,3.4),n.scatola(4.7,4,3.1,e.pietra,-5.2,-1.4,3.4),u7(n,e,{lungo:4.6,mezzo:2.8,alzata:1.5,y:4.15,x:-5.2,z:3,giro:Math.PI/2,timpano:t?e.intonaco:e.legno,seme:5});for(let r of[-6.2,-4.2])d7(n,e,r,2.2,4.93,.75,1,!t);d7(n,e,-5.2,3.75,4.93,.8,.5,!1);for(let r=0;r<3;r++)d7(n,e,-.6+r*2.2,2.2,3.34,1,1.1,!t);if(n.scatola(1.15,2.2,.14,e.scuro,-2.3,1.55,3.34),t){for(let t=-2.82;t<2.7;t+=.235)Math.abs(t+2.3)>.62&&n.scatola(.22,2.98,.05,e.assi,t,2.1,3.32);for(let t of[-2.55,-2.05])n.scatola(.46,2.1,.04,e.assi,t,1.55,3.43);n.scatola(.4,.45,.02,e.vetro,-2.3,2.1,3.47),n.scatola(.04,.45,.03,e.telaio,-2.3,2.1,3.49),n.scatola(3.7,3,.05,e.blocco,4.55,2.1,3.32)}let i=t?.14:0;n.scatola(8.6,.14,1.5,e.scuro,1.6,3.3+i,3.95,.22),n.scatola(8.5,.2,1.4,e.neve,1.6,3.48+i,3.9,.22,0,0,.09);for(let t of[-2,2,5.6])n.trave([t,2.5,3.35],[t,3.15,4.5],.12,e.scuro);n.scatola(3.8,.8,5.6,e.legno,8.3,.9,.6),n.scatola(3.9,4,5.7,e.pietra,8.3,-1.6,.6),n.scatola(3.6,1.7,5.4,e.vetro,8.3,2.1,.6);for(let t=0;t<=4;t++)n.scatola(3.72,1.75,.1,e.telaio,8.3,2.1,-2.1+t*1.35);n.scatola(4.2,.12,6,e.ferro,8.4,3.2,.6,0,0,-.16),n.scatola(4,.24,5.8,e.neve,8.4,3.4,.6,0,0,-.16,.11),n.scatola(.8,1.6,.8,e.pietra,3.2,5.4,-1.2),n.scatola(1.05,.26,1.05,e.neve,3.2,6.3,-1.2,0,0,0,.11),n.scatola(13,.3,4.4,e.vecchio,.5,.45,5.6),n.scatola(13,2.2,.4,e.pietra,.5,-.6,7.7);for(let t=-5.9;t<=6.9;t+=.24)n.scatola(.1,.8,.05,e.legno,t,1,7.8);n.scatola(13,.12,.16,e.scuro,.5,1.45,7.8);let a=2,o=t?{...e,legno:e.giallo,scuro:e.verde}:e;for(let t of[-1,2.4,5.4]){p7(n,o,t,.6,5.6,a);for(let[r,i]of[[-.5,-.66],[.4,-.66],[-.2,.66],[.55,.66]])n7(a++*5.3)>.3&&f7(n,e,t+r,.58,5.6+i,a,!0,i<0?0:Math.PI)}for(let[t,r,i]of[[-3.6,6.4,1],[-3,6.9,-2],[-5.2,9.7,3],[.6,8.9,2.7]])f7(n,e,t,r>7.8?-.1:.6,r,a++,!1,i);let s=t?8.6:3.6,c=t?e.chiaro:e.scuro;n.scatola(2.6,2.1,2.2,c,s,.7,10.6),n.scatola(2.6,2.2,2.2,e.pietra,s,-1.45,10.6),u7(n,e,{lungo:3.2,mezzo:1.5,alzata:.7,y:1.75,x:s,z:10.6,timpano:c,seme:2}),d7(n,e,s,.95,11.72,.6,.5,!1),n.scatola(3.8,.1,.1,e.scuro,-4.6,1,8.9);for(let t of[-6.4,-2.8])n.scatola(.12,1.1,.12,e.scuro,t,.5,8.9);if(m7(n,e,-6.2,-.05,9,10,.36,7),!t)return n.chiudi();m7(n,e,-1.2,-.05,11.3,9,.42,91),m7(n,e,-7.4,-.1,12.3,12,.38,133),m7(n,e,5.4,-.08,10.2,8,.4,57);let l=n.chiudi();return g7(l,`SAXNERHÜTTE`,2.9,-1.5,2.98,3.5,{fondo:`#b07a42`,colore:`#2a1608`,tavola:!0}),g7(l,`Saxner Hütte`,2.7,-5.2,4.52,4.66),l}function g7(e,t,n,r,i,a,{fondo:o=`#f1ece0`,colore:s=`#4a2d18`,abete:c=!1,tavola:l=!1,serif:u=!1,trasparente:d=!1}={}){let f=document.createElement(`canvas`);f.width=1024,f.height=220;let p=f.getContext(`2d`);if(p.fillStyle=o,l){p.beginPath();for(let e=0;e<=24;e++)p.lineTo(8+e*42,12+26*n7(e));for(let e=24;e>=0;e--)p.lineTo(8+e*42,208-26*n7(e+50));p.fill()}else p.fillRect(0,0,1024,220);if(p.fillStyle=s,p.textAlign=`center`,p.textBaseline=`middle`,p.font=u?`italic 700 124px Georgia, serif`:`italic 800 140px "Barlow Condensed", sans-serif`,p.fillText(t,c?580:512,116,c?800:960),c){p.fillStyle=`#1f5b3a`;for(let[e,t]of[[0,46],[42,64],[86,82]])p.beginPath(),p.moveTo(110,22+e),p.lineTo(110+t,100+e),p.lineTo(110-t,100+e),p.fill();p.fillStyle=`#4a2d18`,p.fillRect(100,186,20,24)}let m=new xd(f);m.colorSpace=hn,m.anisotropy=8;let h=new bl(new vm(n,n*220/1024),new ah({map:m,alphaTest:l||d?.4:0,roughness:.75,emissiveMap:m,emissive:0xffffff,emissiveIntensity:.1}));h.position.set(r,i,a),e.add(h)}function _7(e,t,n,r,i,a,o=0,s=0){for(let c=i+.15,l=0;c<a;c+=.29,l++)for(let i of[-1,1])e.metti(new tf(.155,.155,n+.55,10),t,o,c,s+i*r/2,0,0,Math.PI/2),e.metti(new tf(.155,.155,r+.55,10),t,o+i*n/2,c+.14,s,Math.PI/2);e.scatola(n-.1,a-i,r-.1,t,o,(i+a)/2,s)}function v7(e,t,n,r,i,a,o){let s=r-n,c=(n+r)/2;e.scatola(s,.3,a-i,t.vecchio,c,.42,(i+a)/2),e.scatola(s,2.4,.4,t.pietra,c,-.9,a-.2);for(let t=n+.1;t<=r-.1;t+=.2)e.scatola(.15,.82,.045,o,t,.98,a-.02);e.scatola(s,.1,.14,o,c,1.44,a-.02)}var y7={...e7,Kalcheralm:function(e){let t=o7(),n={...e,rosso:e.ocra};t.scatola(11,4,8,n.pietra,0,-1.3,-1),t.scatola(10.8,2.9,7.8,n.vecchio,0,2.15,-1),u7(t,n,{lungo:10.4,mezzo:6.3,alzata:2.7,y:3.55,z:-.2,giro:Math.PI/2,timpano:n.legno,seme:3});let r=4.75;t.trave([-5.9,3.7,r],[5.9,3.7,r],.28,n.scuro),t.trave([-5.9,3.65,r],[0,6.18,r],.26,n.scuro),t.trave([5.9,3.65,r],[0,6.18,r],.26,n.scuro),t.trave([0,3.7,r],[0,6.1,r],.24,n.scuro);for(let e of[-1,1])t.trave([e*2.8,3.7,r],[e*2.8,4.95,r],.2,n.scuro),t.trave([0,3.8,r],[e*2.8,4.9,r],.17,n.scuro),t.trave([e*4.9,.6,4.65],[e*4.9,3.7,4.65],.3,n.scuro),t.trave([e*4.9,2.7,4.65],[e*3.9,3.65,4.65],.18,n.scuro),t.trave([e*1.7,.6,4.65],[e*1.7,3.7,4.65],.26,n.scuro);for(let e of[-4.2,-2.4,2.4,4.2])d7(t,n,e,2.2,2.93,.85,1,Math.abs(e)>3);t.scatola(1.5,2.4,.1,n.telaio,0,1.75,2.91),t.scatola(1.3,2.28,.14,n.vecchio,0,1.72,2.94),d7(t,n,0,2.25,2.97,.7,.75,!1);for(let e of[.95,1.45])t.scatola(1.1,.09,.04,n.scuro,0,e,3.02);t.scatola(.07,.22,.09,n.ferro,.48,1.65,3.04);for(let e of[-1.6,0,1.6])d7(t,n,e,4.45,2.6,.75,.6,!1);t.scatola(3.2,.62,.1,n.scuro,0,3.32,4.9);for(let e of[-3.3,3.3])t.scatola(.2,.3,.2,n.vetro,e,2.9,4.6),t.scatola(.28,.06,.28,n.ferro,e,3.08,4.6);t.scatola(8,3,4.6,n.pietra,-10,-.9,-3),t.scatola(7.8,1.9,4.4,n.vecchio,-10,1.55,-3),u7(t,n,{lungo:8.6,mezzo:2.9,alzata:1.2,y:2.5,x:-10,z:-3,timpano:n.vecchio,seme:9});for(let e of[-12.4,-10,-7.6])d7(t,n,e,1.55,-.75,.7,.6,!1);t.scatola(.9,2.2,.9,n.pietra,3.2,5.6,-2.5),t.scatola(1.15,.2,1.15,n.ferro,3.2,6.8,-2.5),t.scatola(1.1,.2,1.1,n.neve,3.2,7,-2.5,0,0,0,.09),t.scatola(12.4,.3,5.4,n.vecchio,0,.42,5.6),t.scatola(12.4,2.4,.4,n.pietra,0,-.9,8.1);for(let e=-6.1;e<=6.1;e+=.24)t.scatola(.1,.8,.05,n.legno,e,.98,8.28);t.scatola(12.4,.12,.16,n.scuro,0,1.43,8.28);let i=0;for(let e of[4.4,6.6])for(let r of[-3.6,-.6,2.4,4.8])if(!(e<5&&r>4)){p7(t,n,r,.57,e,i);for(let[a,o]of[[-.5,-.66],[.35,-.66],[-.1,.66],[.6,.66]])n7(i++*3.1)>.22&&f7(t,n,r+a,.55,e+o,i,!0,o<0?0:Math.PI)}for(let[e,r,a]of[[-6.9,8.6,.6],[6.9,7.4,-1.2],[1.2,9.6,2.9],[2,9.5,-2.6],[-4.5,10,3.1]])f7(t,n,e,-.1,r,i++,!1,a);let a=9.2,o=2.6;t.metti(new nf(2.5,4.6,14,1,!0),n.tela,a,2.25,o);for(let e=0;e<7;e++){let r=e/7*6.283;t.trave([a+Math.cos(r)*2.45,0,o+Math.sin(r)*2.45],[a-Math.cos(r)*.62,5.6+.3*n7(e),o-Math.sin(r)*.62],.11,n.vecchio)}t.metti(new ef(.85,3),n.scuro,a,.75,4.62,-.49),m7(t,n,-6.4,-.05,10.2,13,.34,1),m7(t,n,3.4,-.05,10.4,11,.36,40),t.metti(new tf(.05,.07,7,12),n.telaio,-7.6,3.4,8),t.scatola(.95,1.5,.025,e.rosso,-7.08,6.1,8);let s=t.chiudi();return g7(s,`Kalcher Alm · 1850 m`,3.1,0,3.32,4.96,{colore:`#a8201c`}),s},Saxnerhütte:e=>h7(e,!0),Waldhütte:function(e){let t=o7();t.scatola(10.6,3.4,7.6,e.pietra,0,-1.1,0),_7(t,e.legno,9.8,6.8,.6,3.5),t.scatola(5.4,2.95,.16,e.intonaco,0,2.06,3.52),u7(t,e,{lungo:8.6,mezzo:5.5,alzata:2.5,y:3.6,giro:Math.PI/2,timpano:e.intonaco,seme:4}),t.metti(new bm(.42,.07,8,28),e.scuro,0,5.05,3.72),t.metti(new ef(.4,28),e.vetro,0,5.05,3.71),t.scatola(.05,.8,.03,e.telaio,0,5.05,3.74),t.scatola(.8,.05,.03,e.telaio,0,5.05,3.74);for(let n of[-1.75,0,1.75])d7(t,e,n,2.05,3.62,.68,.95);for(let n of[3.85])d7(t,e,n,2.2,3.6,.9,1);t.scatola(1.25,2.3,.12,e.scuro,-3.8,1.72,3.6),d7(t,e,-3.8,2.3,3.62,.6,.6,!1),t.trave([-2.78,.6,3.62],[-2.78,3.5,3.62],.2,e.scuro),t.trave([2.78,.6,3.62],[2.78,3.5,3.62],.2,e.scuro),t.scatola(.85,2,.85,e.pietra,2.6,5.6,-1.6),t.scatola(1.1,.24,1.1,e.neve,2.6,6.75,-1.6,0,0,0,.1),v7(t,e,-6,6,3.6,8.4,e.chiaro);let n=3;for(let[r,i]of[[-3,5],[.2,6.6],[3.4,5]]){p7(t,e,r,.57,i,n);for(let[a,o]of[[-.5,-.66],[.4,-.66],[-.2,.66],[.55,.66]])n7(n++*4.7)>.3&&f7(t,e,r+a,.55,i+o,n,!0,o<0?0:Math.PI)}for(let[r,i,a]of[[-5.2,9.6,2.8],[1.4,9.4,-2.7],[5.4,7.2,-1.1]])f7(t,e,r,i>8.4?-.1:.55,i,n++,!1,a);for(let n of[-9.3,-6.9])t.scatola(.12,1.9,.12,e.scuro,n,.85,7.6);t.scatola(2.7,1.25,.08,e.scuro,-8.1,1.45,7.6),t.scatola(2.5,.16,.2,e.neve,-8.1,2.15,7.6),m7(t,e,-5.6,-.05,9.3,7,.36,11),m7(t,e,2.8,-.05,9.4,6,.38,57);let r=9.4,i=5.6;t.metti(new tf(3.1,3.2,2.6,16),e.pietra,r,-.75,i);for(let n=0;n<16;n++){let a=n/16*6.2832,o=(n+.5)/16*6.2832;t.metti(new nf(3.35,1.55,2,1,!0,a,Math.PI/8),n%2?e.tela:e.spicchio,r,3.75,i),t.scatola(.09,2.45,.09,e.telaio,r+Math.sin(a)*2.95,1.75,i+Math.cos(a)*2.95),t.scatola(1.14,1.15,.03,e.parapetto,r+Math.sin(o)*2.92,1.15,i+Math.cos(o)*2.92,0,o)}t.metti(new ym(.18,10,8),e.giallone,r,4.6,i),t.metti(new tf(1.1,1.1,1.05,16),e.vecchio,r,1.05,i),t.metti(new tf(.62,.62,3.6,16),e.giallone,-11,1.7,4),t.metti(new tf(.22,.62,1.3,16),e.giallone,-11,4.15,4),t.metti(new tf(.22,.22,1.1,16),e.giallone,-11,5.35,4),t.metti(new tf(.27,.27,.3,16),e.bianco,-11,6.05,4);let a=t.chiudi();return g7(a,`Waldhütte`,3.7,0,3.35,3.66,{abete:!0}),g7(a,`Speck · Knödel · Apfelstrudel`,2.4,-8.1,1.45,7.65,{fondo:`#14365e`,colore:`#ffffff`}),a},"Midls Kostn":function(e){let t=o7(),n={...e,scuro:e.verde};t.scatola(8.8,3.6,7.2,e.pietra,0,-1.2,-.3),t.scatola(8.4,2.9,6.8,e.scuro,0,2.05,-.3);for(let n=.9;n<3.4;n+=.42)for(let r of[-1,1])t.scatola(.3,.2,.3,e.vecchio,r*4.2,n,3.1);u7(t,e,{lungo:8.8,mezzo:5,alzata:2.4,y:3.5,z:-.2,giro:Math.PI/2,timpano:e.vecchio,seme:8}),u7(t,e,{lungo:2.4,mezzo:1.55,alzata:.85,y:2.75,x:-1.2,z:4,giro:Math.PI/2,timpano:e.vecchio,seme:6});for(let n of[-2.4,0])t.trave([n,.5,4.95],[n,2.75,4.95],.18,e.vecchio);t.scatola(1.15,2.15,.12,e.vecchio,-1.2,1.65,3.13);for(let n of[1.4,3.1])d7(t,e,n,2.05,3.14,.7,.85);d7(t,e,-3.3,2.05,3.14,.65,.8),d7(t,e,2.5,3.95,3.58,.55,.55,!1),t.scatola(.8,2.2,.8,e.pietra,2.2,5.5,-1.8),t.scatola(1,.16,1,e.ferro,2.2,6.7,-1.8),t.scatola(.95,.22,.95,e.neve,2.2,6.88,-1.8,0,0,0,.1),t.scatola(3.8,3,3.6,e.pietra,-8.4,-.9,0),t.scatola(3.6,2,3.4,e.scuro,-8.4,1.55,0),u7(t,e,{lungo:4,mezzo:2.3,alzata:1.1,y:2.55,x:-8.4,giro:Math.PI/2,timpano:e.scuro,seme:1}),d7(t,e,-8.4,1.6,1.74,.7,.6,!1),v7(t,e,-5.2,5.8,3.2,8.2,e.vecchio);let r=5;for(let[i,a]of[[-3.4,6.6],[-.6,5.2],[1.4,6.8],[3.8,5]]){p7(t,n,i,.57,a,r);for(let[n,o]of[[-.55,-.66],[.1,-.66],[.6,-.66],[-.3,.66],[.45,.66]])n7(r++*2.9)>.22&&f7(t,e,i+n,.55,a+o,r,!0,o<0?0:Math.PI)}for(let[n,i,a]of[[-6,6.5,1.2],[4.8,9.2,-2.9],[-1.2,9.4,3]])f7(t,e,n,-.1,i,r++,!1,a);m7(t,e,-5.4,-.05,9.1,7,.36,23),m7(t,e,2.2,-.05,9.3,6,.38,71),t.metti(new tf(.5,.5,1.55,20),e.arancio,-3.4,.72,10.4);for(let n of[.35,1.1])t.metti(new tf(.515,.515,.07,20),e.ferro,-3.4,n,10.4);let i=new hm(1.5,14);i.deleteAttribute(`uv`),i.deleteAttribute(`normal`),i=a6(i);{let e=i.attributes.position;for(let t=0;t<e.count;t++){let[n,r,i]=[e.getX(t),e.getY(t),e.getZ(t)],a=.92+.14*Math.sin(n*3.1+i)*Math.sin(r*2.7-n)+.07*Math.sin(n*7.3+r*5.1)*Math.sin(i*6.7)+.025*Math.sin(n*17+i*13+r*11);e.setXYZ(t,e.getX(t)*a*1.25,e.getY(t)*a,e.getZ(t)*a*.85)}i.computeVertexNormals()}t.metti(i,e.roccia,1.2,.55,10.6),t.metti(new ym(1,24,12,0,6.2832,0,Math.PI/2).scale(1.15,.34,.8),e.neve,1.15,1.78,10.55,0,.4);let a=t.chiudi();return g7(a,`MIDLS KOSTN`,3,.3,4.6,3.66,{fondo:`rgba(0,0,0,0)`,colore:`#f4f1ea`,trasparente:!0}),a}},b7=null;function x7(e=null){let t=new ha,n=b7??=l7(),r={};return t.userData.scegli=e=>{let i=y7[e]?e:`saxner`;r[i]||t.add(r[i]=(y7[i]??h7)(n));for(let[e,t]of Object.entries(r))t.visible=e===i},t.userData.scegli(e),t}var Y=(e,t={})=>new ah({color:e,roughness:.55,...t});function S7(e){return t6(e.map(([e,t=0,n=0,r=0,i=0,a=0,o=0])=>{let s=e.index?e.toNonIndexed():e.clone();return s.applyMatrix4(new W().compose(new H(t,n,r),new vr().setFromEuler(new Si(i,a,o)),new H(1,1,1))),s}))}var X=(e,t,n,r=.02)=>Math.min(e,t,n)<.25?new Td(e,t,n):new u6(e,t,n,2,Math.min(r,e/2.2,t/2.2,n/2.2)),Z=(e,t,n,r=10)=>new tf(e,t,n,r),C7=12.6,w7=62,T7=2.5,E7=19;function e9(){let e=Math.PI,t=12.540999999999999,n=[],r=[],i=[],a=[];n.push([Z(.25,.46,12.049999999999999,24),0,6.0249999999999995],[Z(.62,.62,.22,24),0,.11],[Z(.3,.3,.42,20),0,12.049999999999999]);for(let t of[.3,C7*.34,C7*.66]){let r=.46-t/C7*.21;n.push([Z(r+.07,r+.07,.09,24),0,t]);for(let i=0;i<12;i++)n.push([Z(.022,.022,.16,6),Math.cos(i*e/6)*(r+.045),t,Math.sin(i*e/6)*(r+.045)])}let o=new Td(2*T7-.5,.44,.4,12,1,1),s=o.attributes.position;for(let e=0;e<s.count;e++)s.getY(e)<0&&s.setY(e,s.getY(e)*(1-1.1*Math.abs(s.getX(e))/(2*T7-.5)));o.computeVertexNormals(),n.push([o,0,12.049999999999999]),n.push([Z(.07,.09,1.95,10),0,13.219999999999999],[Z(.055,.055,5.2,10),0,14.16,0,0,0,e/2],[Z(.02,.02,.3,6),0,14.32]);for(let o of[-1,1]){let s=o*T7,c=s-o*.085;n.push([Z(.035,.035,1.5,8),o*.55,13.58,0,0,0,o*.82],[new bm(.07,.016,6,14),s,14.059999999999999,0]);for(let r=0;r<8;r++){let i=-1.47+r*.42;a.push([new bm(.13999999999999999,.035,5,14),s,t,i,0,e/2]),n.push([Z(.12,.12,.045,18),s,t,i,0,0,e/2],[Z(.032,.032,.17,8),s-o*.05,t,i,0,0,e/2])}for(let t of[-1.26,-.42,.42,1.26])r.push([X(.05,.085,.52),c,12.505999999999998,t],[Z(.045,.045,.1,10),c,12.440999999999999,t,0,0,e/2]);for(let t of[-.84,.84])r.push([X(.06,.1,.98),c-o*.05,12.380999999999998,t],[Z(.055,.055,.12,10),c-o*.05,12.310999999999998,t,0,0,e/2]);r.push([X(.09,.14,1.95),c-o*.1,12.230999999999998,0],[Z(.09,.09,.18,14),c-o*.1,12.210999999999999,0,0,0,e/2]),n.push([X(.55,.16,.22),c-o*.34,12.15,0]);for(let t of[-1.82,1.82])r.push([Z(.025,.025,.22,6),s,12.600999999999999,t,0,0,e/2],[X(.05,.25,.06),c,12.460999999999999,t*.96]);for(let e=-1.85;e<=1.86;e+=.185)i.push([X(.62,.035,.11),s+o*.55,12.139999999999999,e]);for(let e of[.25,.86])i.push([X(.05,.08,3.85),s+o*e,12.11,0]);for(let e=0;e<5;e++)i.push([Z(.022,.022,1.05,6),s+o*.88,12.65,-1.86+e*.93]);for(let t of[.12,.57])i.push([Z(.022,.022,3.76,6),s+o*.88,C7+t,0,e/2]);for(let e of[-1.2,1.2])n.push([X(2.9,.07,.09),s-o*2.05/2+o*.4,12.049999999999999,e*.16])}for(let t=2.4;t<12;t+=.32)i.push([Z(.018,.018,.42,6),0,t,.5-t/C7*.2,0,0,e/2]);for(let e of[-.22,.22])i.push([X(.035,9.7,.035),e,7.1499999999999995,.4,-.016]);for(let t=3.6;t<11.799999999999999;t+=.9)i.push([new bm(.34,.012,5,16,e),0,t,.52-t/C7*.2,e/2]);let c=[[Z(.6,.68,2.3,24),0,1.35]],l=[[Z(.25,.46,12.049999999999999,8),0,6.0249999999999995],[X(2*T7-.5,.3,.3),0,12.049999999999999],[X(.1,1.95,.1),0,13.219999999999999],[X(5.2,.09,.09),0,14.16]];for(let e of[-1,1])l.push([X(.14,.3,3.5),e*T7,12.45],[X(.62,.05,3.8),e*3.05,12.139999999999999],[X(.04,.06,3.8),e*3.38,13.15]);return{lontano:S7(l),acciaio:S7(n),nero:S7(r),passerella:S7(i),ruote:S7(a),materasso:S7(c)}}function t9(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`);t.fillStyle=`#8b949d`,t.fillRect(0,0,64,64),t.strokeStyle=`#3d444c`,t.lineWidth=5;for(let e=-64;e<128;e+=16)t.beginPath(),t.moveTo(e,0),t.lineTo(e+40,64),t.stroke();let n=new xd(e);return n.colorSpace=hn,n.wrapS=n.wrapT=k,n.anisotropy=8,n}function n9(e){let t=e*.56,n=[],r=[],i=Math.PI;n.push(...c9([[0,0,0],[0,-.24,.2],[0,-.8,.33],[0,-1.55,.31],[0,-2.08,.28]]),[Z(.05,.05,t+.16,12),0,-2.08,.28,0,0,i/2]);for(let e of[-t/2-.04,t/2+.04])n.push([Z(.04,.04,.95,6),e,-2.52,.3],[Z(.03,.03,.72,6),e,-2.62,-.02,i/2],[Z(.028,.028,.55,6),e,-2.83,-.36]);n.push([Z(.028,.028,t,6),0,-2.62,-.38,0,0,i/2],[Z(.024,.024,t,6),0,-3.1,-.36,0,0,i/2]);for(let i=0;i<e;i++){let e=-t/2+.28+i*.56;r.push([new u6(.49,.13,.46,1,.06),e,-2.95,.04],[new u6(.48,.58,.13,1,.064),e,-2.56,.29,-.1],[X(.3,.2,.12,.07),e,-2.2,.33,-.1]),n.push([X(.3,.035,.09),e,-3.12,-.37],[Z(.018,.018,.5,5),e,-2.86,-.375])}return{ferro:S7(n),sedili:S7(r)}}function r9(e){let t=e*.56+.2,n=new tf(.93,.93,t,24,1,!0,1.12,2.3).rotateZ(Math.PI/2).translate(0,-2.45,.14),r=[[X(t+.04,.16,.06),0,-2.9,-.71],[X(t+.04,.34,.08),0,-2.78,.38]];for(let e of[-t/2,t/2])r.push([new bm(.93,.022,6,24,2.3),e,-2.45,.14,0,-Math.PI/2,1.12-Math.PI/2+Math.PI/2]);return{vetro:n,bordo:S7(r)}}var i9=e=>Array.from({length:e},(e,t)=>t).filter(t=>e<=2||(t*5+e)%3!=0);function a9(e,t){let n=t*.56;return s5(e,i9(t).map(e=>({posa:`sospeso`,giacca:e*7+t,x:-n/2+.28+e*.56,y:-3.38,z:.1,giro:Math.PI+(e%3-1)*.08,scala:.97})))}var o9=e=>s5(e,[[-.44,-.62,0,1],[.44,-.62,0,3],[-.44,.62,Math.PI,4],[.44,.62,Math.PI,6]].map(([e,t,n,r])=>({posa:`sospeso`,giacca:r,x:e,y:-3.56,z:t,giro:n,scala:.93})));function s9(e){let t=e*.56,n=[[],[],[]],r=[],i=[],a=[],o=[],s=Math.PI,c=(e,t,n)=>{let r=new H(...e),i=new H(...t),a=i.clone().sub(r),o=new Ed(n,a.length(),3,8);o.applyQuaternion(new vr().setFromUnitVectors(new H(0,1,0),a.normalize()));let s=r.add(i).multiplyScalar(.5);return[o,s.x,s.y,s.z]};for(let l=0;l<e;l+=e>4?2:1){let u=-t/2+.28+l*.56,d=n[(l*7+e)%3],f=l%2*.04,p=new gm([[0,-.3],[.135,-.29],[.15,-.14],[.175,.06],[.185,.16],[.13,.25],[.06,.29],[0,.3]].map(([e,t])=>new V(e,t)),14).scale(1.08,1,.72);d.push([p,u,-2.56,.12-f,.1+f]);for(let e of[-1,1]){let t=[u+e*.17,-2.4,.11],n=[u+e*.225,-2.62,.02],a=[u+e*.13,-2.64,-.24];d.push(c(t,n,.052),c(n,a,.044)),r.push([new ym(.052,8,6),...a]);let o=[u+e*.09,-2.84,.1],s=[u+e*.11,-2.83,-.3],l=[u+e*.11,-3.18,-.4];r.push(c(o,s,.078),c(s,l,.064),c([u+e*.11,-3.17,-.37],[u+e*.11,-3.2,-.53],.062),c([u+e*.11,-3.05,-.38],[u+e*.11,-3.17,-.4],.066)),i.push([X(.085,.022,1.45),u+e*.11,-3.27,-.5,-.05],[X(.082,.02,.12),u+e*.11,-3.28,-1.27,.22],[X(.076,.018,.11),u+e*.11,-3.249,-1.375,.55],[X(.05,.05,.3),u+e*.11,-3.25,-.45])}o.push([new ym(.092,12,9),u,-2.14,.06-f]),a.push([new ym(.122,14,8,0,s*2,0,s*.56),u,-2.11,.07-f,.15]),r.push([new tf(.119,.119,.052,16,1,!0,s*.62,s*.76),u,-2.125,.065-f],[new bm(.119,.014,6,24),u,-2.13,.07-f,s/2])}return{giacche:n.map(e=>e.length?S7(e):new xs),scuro:S7(r),sci:S7(i).translate(0,-.1,0),casco:S7(a),viso:S7(o)}}function c9(e){let t=Math.PI,n=[[X(.2,.15,.62,.05),0,.02],[X(.26,.09,.3,.04),0,.13]];for(let e of[-.37,.37])n.push([Z(.085,.085,.08,16),0,.09,e,0,0,t/2],[Z(.03,.03,.2,8),0,.09,e,0,0,t/2]);return n.push([Z(.05,.05,.34,10),0,.23,0,t/2]),n.push([new xm(new mf(e.map(e=>new H(...e))),24,.062,10)]),n}var l9=[[-3.8,.72,.76,4],[-3.7,.92,.98,4],[-3.4,1.03,1.1,4.5],[-3,1.07,1.15,5],[-2.4,1.09,1.17,5],[-1.92,1.04,1.12,4.5],[-1.68,.95,1.02,4],[-1.53,.76,.82,3.4],[-1.46,.3,.34,2.4]];function u9(e,t,n=1){let r=0;for(;r<l9.length-2&&e>l9[r+1][0];)r++;let i=l9[r],a=l9[r+1],o=Math.min(1,Math.max(0,(e-i[0])/(a[0]-i[0]))),[,s,c,l]=i.map((e,t)=>e+(a[t]-e)*o);return[g9(Math.cos(t),2/l)*s*n,e,g9(Math.sin(t),2/l)*c*n]}function d9(e,t,n,r,i=1,a=8,o=48){let s=[],c=[],l=[];for(let l=0;l<=a;l++)for(let u=0;u<=o;u++)s.push(...u9(e+(t-e)*l/a,n+(r-n)*u/o,i)),c.push(u/o,l/a);for(let e=0;e<a;e++)for(let t=0;t<o;t++){let n=e*(o+1)+t,r=n+o+1;l.push(n,r,n+1,r,r+1,n+1)}let u=new xs;return u.setAttribute(`position`,new K(s,3)),u.setAttribute(`uv`,new K(c,2)),u.setIndex(l),u.computeVertexNormals(),u}function f9(){let e=Math.PI,t=2*e,n=c9([[0,0,0],[0,-.22,.2],[0,-.7,.34],[0,-1.16,.26],[0,-1.38,.05],[0,-1.48,0]]);n.push([X(.62,.09,.34,.04),0,-1.46],[Z(.03,.03,1.1,8),0,-3.84,0,0,0,e/2]);let r=[[d9(-3.8,-3.06,0,t)],[d9(-1.84,-1.46,0,t)],[new ef(.34,24),0,-1.462,0,-e/2],[new ef(.74,32),0,-3.8,0,e/2]];for(let t of[e/4,3*e/4,5*e/4,7*e/4])r.push([d9(-3.08,-1.82,t-.055,t+.055,1.012,8,3)]);let i=[[d9(-3.06,-1.84,0,t)]],a=[[d9(-3.11,-3.04,0,t,1.02,2)],[d9(-1.87,-1.8,0,t,1.02,2)],[d9(-3.56,-3.5,0,t,1.012,2)]];for(let t of[0,e]){a.push([d9(-3.66,-1.72,t-.008,t+.008,1.022,10,2)]);for(let e of[-.52,.52])a.push([d9(-3.66,-1.72,t+e-.008,t+e+.008,1.02,10,2)]);let e=Math.cos(t)*1.11;a.push([X(.035,.34,.05),e,-2.62,-.16],[X(.035,.34,.05),e,-2.62,.16])}for(let t of[e/2,3*e/2])a.push([d9(-3.04,-1.86,t-.006,t+.006,1.015,8,2)]);for(let e of[-.62,.62])a.push([X(1.6,.12,.42,.05),0,-3.12,e],[X(1.6,.46,.08,.03),0,-2.86,e*1.32]);return{ferro:S7(n),guscio:S7(r),vetro:S7(i),nero:S7(a)}}function p9(){let e=document.createElement(`canvas`);e.width=512,e.height=200;let t=e.getContext(`2d`);t.fillStyle=`#10233f`,t.fillRect(0,0,512,200),t.textBaseline=`middle`,t.fillStyle=`#d3222a`,t.font=`italic 800 150px "Barlow Condensed", sans-serif`,t.fillText(`R`,30,104),t.fillStyle=`#fff`,t.font=`700 62px "Barlow Condensed", sans-serif`,t.fillText(`RATSCHINGS`,140,70,350),t.fillText(`RACINES`,140,138,350);let n=new xd(e);n.colorSpace=hn,n.anisotropy=4;let r=Math.PI,i=(e,t)=>{let n=e.attributes.position,r=e.attributes.uv,i=0;for(let e=0;e<n.count;e++)i=Math.max(i,Math.abs(n.getX(e)));for(let e=0;e<n.count;e++)r.setX(e,.5+t*n.getX(e)/(2*i));return e};return{g:S7([[i(d9(-3.46,-3.14,r/2+.62,r/2-.62,1.008,2,24),1)],[i(d9(-3.46,-3.14,3*r/2+.62,3*r/2-.62,1.008,2,24),-1)]]),m:new ah({map:n,roughness:.4,side:2})}}function m9(e,t,n=!1){let r=document.createElement(`canvas`);r.width=1024,r.height=200;let i=r.getContext(`2d`);n||(i.fillStyle=`#0b2a52`,i.fillRect(0,0,1024,200)),i.fillStyle=n?`#14336b`:`#fff`,i.textAlign=`center`,i.textBaseline=`middle`,i.font=`italic 800 118px "Barlow Condensed", sans-serif`,i.fillText(e.toUpperCase(),512,76,980),i.font=`600 52px "Barlow Condensed", sans-serif`,i.fillStyle=n?`#3a5f9e`:`#9fd8ff`,i.fillText(t,512,160,980);let a=new xd(r);return a.colorSpace=hn,a.anisotropy=4,a}function h9(e,t,n){let r=[],i=[];for(let i of e)for(let e=0;e<=t;e++)r.push(...n(i,e/t));for(let n=0;n<e.length-1;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,a=r+t+1;i.push(r,a,r+1,a,a+1,r+1)}for(let n of[0,e.length-1]){let a=n*(t+1),o=r.length/3,s=0,c=0;for(let e=0;e<=t;e++){let t=(a+e)*3;r.push(r[t],r[t+1],r[t+2]),s+=r[t],c+=r[t+1]}let l=r.length/3;r.push(s/(t+1),c/(t+1),e[n][0]);for(let e=0;e<t;e++)n?i.push(l,o+e,o+e+1):i.push(l,o+e+1,o+e)}let a=new xs;return a.setAttribute(`position`,new K(r,3)),a.setIndex(i),a.computeVertexNormals(),a.setAttribute(`uv`,new K(new Float32Array(r.length/3*2),2)),a}var g9=(e,t)=>Math.sign(e)*Math.abs(e)**t;function _9(){let e=new ha,t=Math.PI,n={G:e,add(t,n,r=!0){if(!t.length)return null;let i=new bl(S7(t),n);return i.castShadow=r,i.receiveShadow=!0,e.add(i),i},bianco:new oh({color:0xe6eaef,metalness:.25,roughness:.3,clearcoat:.8,side:2}),vetro:new oh({color:659737,metalness:.85,roughness:.07,clearcoat:1,envMapIntensity:1.8,side:2}),blu:Y(1328271,{roughness:.3,metalness:.4}),turchese:Y(2072504,{roughness:.3,metalness:.35,side:2}),scuro:Y(1778217,{metalness:.55,roughness:.45}),grigio:Y(0x9aa3ab,{metalness:.6,roughness:.45}),fughe:Y(7042173,{roughness:.6}),cemento:Y(9408394,{roughness:.95}),neve:Y(0xf4f7fb,{roughness:.92}),legno:Y(9068344,{roughness:.85}),rosso:Y(0xd9201c,{roughness:.45}),giallo:Y(0xe0b21c,{roughness:.4,metalness:.4}),tubo(e,t){return[new xm(new mf(e.map(e=>new H(...e))),e.length*3,t,8)]},colonna(e,t=4.2){n.add([[Z(.5,.62,t,24),0,t/2,e],[Z(.95,.95,.3,24),0,t-.1,e]],n.grigio),n.add([[X(2.2,.8,2.2,.12),0,.15,e]],n.cemento)},scala(e,t,r=4.2){let i=[];for(let n=.7;n<r;n+=.3)i.push([X(.5,.035,.035),e,n,t]);for(let n of[-.26,.26])i.push([X(.035,r-.5,.035),e+n,r/2+.25,t]);n.add(i,n.scuro,!1)},meccanica(e=n.scuro){let r=[[new bm(2.5,.17,10,56),0,3.72,-3.4,t/2],[Z(.36,.36,.8,16),0,3.85,-3.4]];for(let e=0;e<8;e++)r.push([X(5,.08,.14),0,3.72,-3.4,0,e*t/8]);n.add(r,e);let i=[];for(let e of[-2.5,T7]){i.push([X(.14,.14,13,.04),e+.28,4,.8]);for(let n=-5.5;n<7.2;n+=.5)i.push([new bm(.135,.035,5,10),e,3.84,n,0,t/2])}n.add(i,n.scuro);let a=[],o=[],s=[];for(let e of[-2.5,T7]){for(let t of[-.3,.3])a.push([X(.09,.16,7.4),e+t,4.42,-9,.02]);for(let n=-5.6;n>-12.6;n-=.42)s.push([new bm(.15,.04,8,16),e,4.12+(n+5.5)*-.012,n,0,t/2]),a.push([Z(.03,.03,.62,8),e,4.2+(n+5.5)*-.012,n,0,0,t/2]);for(let t=-5.8;t>-12.4;t-=1.1)a.push([Z(.028,.028,.95,6),e+.34,4.95,t]);a.push([Z(.028,.028,6.7,6),e+.34,5.42,-9.1,t/2]);let n=e<0?-3.7:3.7;a.push([Z(.14,.19,4.7,20),n,2.35,-11]),o.push([Z(.36,.4,2,24),n,1.15,-11])}a.push([X(7.8,.28,.3),0,4.75,-11]),n.add(a,n.grigio),n.add(s,n.scuro,!1),n.add(o,Y(0xc9311f,{roughness:.85}))},imbarco(){let e=[];for(let n of[-3.1,-1.9,-.6,.6,1.9,3.1])e.push([Z(.05,.05,1.15,10),n,.58,7.6],[new bm(.2,.035,8,20,t),n+.2,1.12,7.6]);n.add(e,Y(0xd7dde3,{metalness:.95,roughness:.18}));let r=[];for(let e of[-3.7,-1.3,1.3,3.7]){r.push([X(.06,.06,5.6,.02),e,.95,10.6]);for(let t=8;t<13.5;t+=1.37)r.push([Z(.03,.03,1.02,8),e,.5,t])}n.add(r,n.rosso),n.add([[X(5.4,.07,7,.02),0,.07,3.2]],Y(2830390,{roughness:.8}));let i=[];for(let e of[-2.1,-1.3,-.5,.3,1.1,1.9])for(let t=0;t<6.4;t+=.42)i.push([X(.09,.015,.22,.005),e,.115,t]);n.add(i,Y(0xc4262e,{roughness:.6}),!1),n.add([[Z(.05,.05,2.6,8),-4.4,1.3,9.4]],n.scuro),n.add([[Z(.42,.42,.06,28),-4.4,2.75,9.4,t/2]],n.rosso),n.add([[Z(.3,.3,.07,28),-4.4,2.75,9.4,t/2]],Y(0xffffff))},cabina(e,t,r=n.blu){n.add([[X(2.3,1.05,3.4,.05),e,.52,t],[X(2.5,.16,3.65,.06),e,2.72,t]],n.bianco),n.add([[X(2.2,1.55,3.3,.03),e,1.85,t]],n.vetro);let i=[];for(let n of[-1.12,1.12])for(let r of[-1.68,-.55,.6,1.68])i.push([X(.08,1.6,.08),e+n,1.85,t+r]);n.add(i,n.bianco,!1),n.add([[X(2.52,.18,3.67),e,2.55,t]],r,!1),n.add([[X(2.55,.2,3.7,.1),e,2.9,t]],n.neve)},steccato(e,t=-5,r=8,i=2.1){let a=[];for(let n=t;n<=r+.01;n+=1.55)a.push([Z(.085,.1,1.3+.05*Math.sin(n*7),12),e,.63,n]);for(let n of[.55,1.05])a.push([Z(.055,.055,r-t+.4,10),e+.09,n,(t+r)/2,Math.PI/2+.004*Math.sin(n*9)]);n.add(a,n.legno)},scritta(t,n,r,i,a,o,s,c=!0){let l=new bl(new vm(r,r*200/1024),new ah({map:m9(t,n,c),roughness:.35,transparent:!0}));l.position.set(i,a,o),l.rotation.y=s,e.add(l)}};return n}function v9(e,t=7){let n=[];for(let r=0;r+1<e.length;r++)for(let i=0;i<t;i++){let a=i/t,o=e[Math.max(0,r-1)],s=e[r],c=e[r+1],l=e[Math.min(e.length-1,r+2)];n.push(s.map((e,t)=>.5*(2*e+(c[t]-o[t])*a+(2*o[t]-5*e+4*c[t]-l[t])*a*a+(3*e-o[t]-3*c[t]+l[t])*a*a*a)))}return n.push(e.at(-1)),n}function y9(e,t,{fondo:n=e.bianco,cima:r=e.vetro,tondo:i=[.6,.85],sotto:a=[.45,.7],filo:o=e.blu,centine:s=!0}={}){let c=Math.PI,l=(e,t)=>{let n=c+t*c;return[g9(Math.cos(n),a[0])*e[1],e[3]+g9(Math.sin(n),a[1])*(e[3]-e[2]),e[0]]},u=(e,t,n=1)=>{let r=t*c;return[g9(Math.cos(r),i[0])*e[1]*.97*n,e[3]+g9(Math.sin(r),i[1])*(e[4]-e[3])*n,e[0]]},d=v9(t);e.add([[h9(d,64,l)]],n),e.add([[h9(d,64,(e,t)=>u(e,t))]],r),o&&e.add([-1,1].map(t=>e.tubo(d.map(e=>[t*e[1]*1.005,e[3]+.02,e[0]]),.12)),o),s&&e.add(t.slice(1,-1).map(t=>e.tubo(Array.from({length:33},(e,n)=>u(t,n/32,1.008)),.03)),e.grigio,!1),e.add(t.slice(1,-1).map(t=>e.tubo(Array.from({length:33},(e,n)=>{let r=l(t,n/32);return[r[0]*1.004,r[1],r[2]]}),.016)),e.fughe,!1);let f=t.slice(2,-2);if(f.length>1){e.add([-1,1].map(t=>e.tubo(f.map(e=>{let n=l(e,t<0?.13:.87);return[n[0]*1.02,n[1],n[2]]}),.035)),new ah({color:0xfff3d6,emissive:0xffdf9e,emissiveIntensity:1.6}),!1);let t=[],n=f[0][0]*.55;for(let e of[-1,1])for(let r=0;r<9;r++){let i=l([n,f[1][1],f[1][2],f[1][3]],e<0?.06:.94);t.push([new Td(.05,.42,.07),i[0]*1.012,i[1],n+r*.17])}e.add(t,e.scuro,!1)}return{scafo:l,volta:u}}var b9={Enzian(e){let t=[[-9.6,1.5,4.85,5.55,5.95],[-9.1,2.6,4.45,5.65,6.75],[-7.6,3.55,4.15,5.75,7.6],[-4.5,4.05,4.05,5.8,8.25],[0,4.15,4.05,5.8,8.45],[4.5,4,4.05,5.78,8.2],[7.3,3.5,4.2,5.72,7.45],[8.7,2.7,4.5,5.64,6.6],[9.2,1.7,4.9,5.55,5.9]],{volta:n}=y9(e,t);e.add(v9(t).filter(e=>Math.abs(e[0])<8.8).filter((e,t)=>t%2==0).map(t=>e.tubo(Array.from({length:33},(e,r)=>n(t,r/32,1.012)),.035)),e.grigio,!1),e.meccanica(),e.imbarco(),e.cabina(6.2,-3),e.steccato(-5.4),e.add([[X(1.5,4.2,2.3,.55),0,2.2,3.4],[X(3.4,.45,1.6,.15),0,3.95,3.4],[X(1.1,4,1,.35),0,2.1,-6.4]],e.grigio),e.add([[X(2.6,.8,3.4,.12),0,.15,3.4],[X(2,.8,2,.12),0,.15,-6.4]],e.cemento),e.scala(.86,4.3);for(let[t,n]of[[4.2,Math.PI/2],[-4.2,-Math.PI/2]])e.scritta(`Enzian`,`Seggiovia 8 posti`,5.2,t,5.05,0,n)},Saxner(e){let t=[[-7.4,.5,5.15,5.6,5.9],[-6.6,2.2,4.6,5.7,7.2],[-4.8,3.5,4.15,5.85,8.5],[-2,3.95,3.95,5.9,9],[1.5,3.95,3.95,5.9,9],[4.2,3.5,4.15,5.85,8.4],[5.9,2.4,4.5,5.75,7.2],[6.5,.9,5,5.65,6.1]],{volta:n}=y9(e,t,{tondo:[.75,.78],sotto:[.5,.85],filo:e.turchese,centine:!1});for(let r of[.39,.61])e.add([[h9(t.slice(1,-1),5,(e,t)=>n(e,r+(t-.5)*.055,1.012))]],e.bianco,!1);e.meccanica(),e.imbarco(),e.cabina(6,-2),e.steccato(-5.4,-7,7),e.colonna(1.6),e.scala(0,2.35);for(let[t,n]of[[3.96,Math.PI/2],[-3.96,-Math.PI/2]])e.scritta(`Saxner`,`Seggiovia 6 posti`,4.6,t,5,-.2,n)},Wasserfalleralm(e){let t=[[-10.2,2,4.9,5.3,5.5],[-8.8,3.6,4.35,5.55,6.25],[-6,3.9,4.3,5.6,6.45],[0,3.9,4.3,5.6,6.45],[6,3.9,4.3,5.6,6.45],[8.6,3.6,4.35,5.55,6.25],[10,2,4.9,5.3,5.5]],{volta:n}=y9(e,t,{cima:e.bianco,tondo:[.22,.35],sotto:[.25,.4],filo:null,centine:!1});for(let n of[-1,1])e.add([[h9(t,4,(e,t)=>[n*e[1]*1.012,e[2]+(e[3]-e[2])*(.55+t*.55),e[0]])]],e.turchese);e.add([[h9(t.slice(1,-1),8,(e,t)=>n(e,.3+t*.4,1.02))]],e.vetro,!1),e.meccanica(e.giallo),e.imbarco(),e.cabina(6,-3,e.turchese),e.colonna(3.2,4.4),e.colonna(-6.6,4.4),e.scala(0,3.95,4.4);let r=[];for(let e=-9;e<=8;e+=.32)r.push([X(.04,1.5,.04),-5.4,.75,e]);for(let e of[.2,1.5])r.push([X(.06,.06,17.2),-5.4,e,-.5]);e.add(r,e.grigio,!1),e.add([[X(.1,1.5,4.6),-5.5,1.05,4]],e.blu),e.scritta(`Wasserfalleralm`,`Mountain hut`,4.3,-5.57,1.05,4,-Math.PI/2,!1);for(let[t,n]of[[3.97,Math.PI/2],[-3.97,-Math.PI/2]])e.scritta(`Wasserfalleralm`,`Seggiovia 4 posti`,4.2,t,4.82,0,n)},"Malga Calice"(e){let t=[9067058,8014890,0x9a6a3e].map(e=>Y(e,{roughness:.82})),n=[[],[],[]],r=0,i=(e,t,i,a,o,s)=>{let c=Math.hypot(i-e,a-t),l=Math.round(c/.2),u=Math.atan2(i-e,a-t);for(let d=0;d<l;d++){let f=(d+.5)/l;n[r++*7%3].push([X(.11,s-o,c/l-.02),e+(i-e)*f,(o+s)/2,t+(a-t)*f,0,u])}};for(let e of[-5.6,5.6])i(e,-9.5,e,2.5,0,6.2);i(-5.6,-9.5,5.6,-9.5,0,6.2),i(-5.6,2.5,5.6,2.5,4.6,6.2),i(-5.6,2.5,-4.2,2.5,0,4.6),i(4.2,2.5,5.6,2.5,0,4.6),n.forEach((n,r)=>e.add(n,t[r])),e.add([[X(12,.45,12.8,.1),0,6.42,-3.5]],e.scuro),e.add([[X(11.7,.3,12.5,.14),0,6.78,-3.5]],e.neve),e.add([[X(.35,4.6,.35),-4.2,2.3,2.5],[X(.35,4.6,.35),4.2,2.3,2.5],[X(8.8,.35,.4),0,4.55,2.5]],e.cemento),e.meccanica(e.giallo),e.imbarco(),e.cabina(7.4,4.5),e.scritta(`Jaufen Lift`,`1830 m`,7,0,5.4,2.62,0,!1)},"Racines-Giovo"(e){y9(e,[[-14,1.6,5,5.6,6],[-13,3.4,4.4,5.75,7.2],[-10,4.3,4.1,5.9,8.2],[-4,4.6,4,5.95,8.7],[4,4.6,4,5.95,8.7],[10,4.3,4.1,5.9,8.2],[12.6,3.4,4.4,5.75,7.2],[13.4,1.6,5,5.6,6]],{tondo:[.55,.8]}),e.meccanica(),e.cabina(6.6,-4),e.colonna(5),e.colonna(-9),e.scala(0,5.75);let t=[],n=[];for(let e of[-5.6,5.2])for(let r=-9;r<=16;r+=2.1)if(t.push([Z(.045,.045,2.3,8),e,1.15,r]),r<15)for(let t of[.5,.9,1.3,1.7])n.push([X(.02,.02,2.1),e,t,r+1.05]);e.add(t,e.rosso),e.add(n,e.rosso,!1);let r=[];for(let e of[-6.3,5.9]){for(let t=-9;t<=16;t+=2.5)r.push([Z(.085,.1,1.2,12),e,.55,t]);for(let t of[.55,.95])r.push([Z(.055,.055,25.2,10),e,t,3.5,Math.PI/2])}e.add(r,e.legno);for(let[t,n]of[[4.66,Math.PI/2],[-4.66,-Math.PI/2]])e.scritta(`Ratschings-Jaufen`,`Cabinovia 8 posti`,6,t,5,0,n)},Blosegg(e){e.meccanica(e.giallo);let t=[];for(let e of[-3.3,3.3])for(let n of[-5.6,-1.2])t.push([X(.3,4.6,.3),e,2.3,n]);for(let e of[-5.6,-1.2])t.push([X(6.9,.36,.3),0,4.5,e]);for(let e of[-3.3,3.3])t.push([X(.3,.36,4.7),e,4.5,-3.4]);t.push([X(.35,.4,4.7),0,4.42,-3.4]),e.add(t,e.grigio),e.add([[X(2.2,1.8,1.6,.1),0,1.2,-7.2],[X(7.6,.4,5.4,.1),0,0,-3.4]],e.cemento),e.add([[Z(.04,.04,2.6,6),0,3,-6.6,.45]],e.scuro,!1);let n=[];for(let e=-1.4;e<=1.4;e+=.2)n.push([X(.18,2.4,.08),5.8+e,1.2,-2.3],[X(.18,2.4,.08),5.8+e,1.2,-4.7]);for(let e=-4.6;e<=-2.3;e+=.2)n.push([X(.08,2.4,.18),4.35,1.2,e],[X(.08,2.4,.18),7.25,1.2,e]);e.add(n,e.legno),e.add([[X(3.6,.14,3.2),5.8,2.62,-3.5,0,0,.14]],e.scuro),e.add([[X(3.4,.22,3,.1),5.8,2.82,-3.5,0,0,.14]],e.neve),e.add([[X(.8,.8,.06),5.8,1.55,-2.24]],e.vetro,!1),e.scritta(`Blosegg`,`Seggiovia biposto`,4.4,0,5,-.95,0);let r=[];for(let e of[-3.7,3.7]){r.push([X(.06,.06,5.6),e,.95,5]);for(let t=2.4;t<8;t+=1.37)r.push([Z(.03,.03,1.02,8),e,.5,t])}e.add(r,e.rosso)}};function x9(e,t,n,r,i,a){let o=new vm(2*(n+10),i-r+20,36,48).rotateX(-Math.PI/2).translate(0,0,(r+i)/2),s=o.attributes.position,c=Math.cos(t.rotation.y),l=Math.sin(t.rotation.y),u=t.position;for(let t=0;t<s.count;t++){let a=s.getX(t),o=s.getZ(t),d=e(u.x+a*c+o*l,u.z-a*l+o*c)-u.y,f=Math.hypot(Math.max(0,Math.abs(a)-n),Math.max(0,r-o,o-i)),p=Math.min(1,f/10),m=p*p*(3-2*p),h=.14*Math.sin(a*.9+o*.4)*Math.sin(o*.7-a*.3)*Math.min(1,f/2);s.setY(t,d<0?-.05*(1-m)+(d-.5)*m+h:-.05-.6*m)}o.computeVertexNormals();let d=new bl(o,a);return d.receiveShadow=!0,d}var S9={"Racines-Giovo":[7,-13,17],Wasserfalleralm:[6.6,-11,14]},C9=Y(0xeef3fa,{roughness:.93});function w9(e){let t=_9();return(b9[e.nome]??b9.Enzian)(t),h5(t.G),eS(t.G,e),t.G}var T9={Enzian:{valle:{tipo:`deposito`,x:17,z:0,w:20,d:30,h:5.2}},"Racines-Giovo":{monte:{tipo:`deposito`,x:-18,z:0,w:22,d:28,h:5.6},valle:{tipo:`partenza`,x:0,z:26,w:46,d:14,h:9}},Saxner:{valle:{tipo:`deposito`,x:-12.5,z:2,w:9,d:38,h:3.6}}};function E9(e){let t=_9(),{w:n,d:r,h:i,x:a,z:o}=e,s=[[],[]],c=[],l=[],u=[],d=[[-n/2,-r/2,n/2,-r/2],[n/2,-r/2,n/2,r/2],[n/2,r/2,-n/2,r/2],[-n/2,r/2,-n/2,-r/2]],f=(e,t,n,r,i,s,c,l,u=.16)=>{let d=Math.hypot(n-e,r-t),f=Math.max(1,Math.round(d/c)),p=Math.atan2(n-e,r-t);for(let c=0;c<f;c++){let m=(c+.5)/f;l(c).push([X(u,s-i,d/f-.025),a+e+(n-e)*m,(i+s)/2,o+t+(r-t)*m,0,p])}};if(e.tipo===`deposito`){for(let[e,t,n,r]of d)f(e,t,n,r,.5,i,1.25,e=>s[e*3%5<2?0:1]),f(e,t,n,r,i*.66,i*.82,1.6,()=>u,.3);for(let e=-1;e<=1;e++)c.push([X(.22,3.2,3.4),a-Math.sign(a)*(n/2+.02),1.6,o+e*r/4]);t.add(s[0],Y(8225414,{roughness:.7,metalness:.35})),t.add(s[1],Y(9146516,{roughness:.7,metalness:.35}));let e=[],l=[],p=Math.max(2,Math.round(r/9));for(let t=0;t<p;t++){let s=o-r/2+(t+.5)*r/p;l.push([X(n*.55,.3,1.1,.12),a,i+.66,s]),e.push([Z(.28,.28,.75,16),a+n*.36*(t%2?1:-1),i+.95,s+1.6],[Z(.42,.42,.1,16),a+n*.36*(t%2?1:-1),i+1.36,s+1.6])}t.add(l,t.vetro,!1),t.add(e,t.grigio)}else{let e=[[],[],[]];for(let[t,n,r,a]of d)f(t,n,r,a,.3,i,.24,t=>e[t*7%3]);[0xa9713f,9396021,0xba8550].forEach((n,r)=>t.add(e[r],Y(n,{roughness:.82})));let s=Y(8364996,{metalness:.75,roughness:.08,emissive:2771046,emissiveIntensity:.5}),c=[],u=[];for(let e of[-1,1]){let s=o+e*(r/2+.14),d=a-n*.42,f=n*.56;u.push([X(f,i-2.4,.12),d+f/2,(i-2.4)/2+.7,s]),c.push([X(f+.2,1.5,.3),d+f/2,4.3,s]);for(let e=0;e<=f/1.5;e++)l.push([X(.09,i-2.2,.18),d+e*1.5,(i-2.4)/2+.7,s]);for(let e of[.7,3.5,i-1.7])l.push([X(f+.1,.12,.2),d+f/2,e,s]);t.scritta(`Ski School · Ratschings Racines`,e>0?`Cabinovia Racines-Giovo`:`Scuola sci e snowboard`,7.4,d+f/2,4.3,s+e*.17,e>0?0:Math.PI)}t.add(u,s,!1),t.add(c,t.bianco,!1);let p=[];for(let e=0;e<20;e++)p.push([X(8,.22,.36),a+n*.3,.11+e*.22,o+r/2+7.2-e*.36]);t.add(p,t.cemento),t.add([[Z(.04,.04,8.4,8),a+n*.3-4,3.2,o+r/2+3.8,2.02],[Z(.04,.04,8.4,8),a+n*.3+4,3.2,o+r/2+3.8,2.02]],t.grigio)}return t.add([[X(n+.1,.6,r+.1),a,.2,o]],t.cemento),t.add(u,t.vetro,!1),t.add(c,t.scuro),t.add(l,t.grigio,!1),t.add([[X(n+.7,.4,r+.7,.1),a,i+.2,o]],t.scuro),t.add([[X(n+.2,.26,r+.2,.12),a,i+.5,o]],t.neve),h5(t.G),t.G}function eS(e,t){let n=t.nome.length,r=[[-2.5,8.5],[-2.45,10.2],[.05,8.7],[2.55,8.4],[2.5,10.4],[0,11.3]].filter((e,t)=>(t+n)%5!=0),i=[];for(let[e,t]of r)for(let n of[-.11,.11])i.push([new Td(.085,.022,1.6),e+n,.16,t-.1],[new Td(.08,.02,.14),e+n,.185,t-.95,.35]);let a=new bl(S7(i),Y([0xd9201c,1464248,1054238][n%3],{roughness:.3,metalness:.3}));a.castShadow=!0,e.add(a),a5().then(t=>{let i=r.map(([e,t],r)=>({posa:`riposo`,giacca:r*3+n,x:e,y:.17,z:t,giro:Math.PI+((r*7+n)%5-2)*.07,scala:.96+(r+n)%3*.03}));i.push({posa:`parla`,giacca:5,x:4.4,y:.12,z:-.4,giro:-1.2});let a=new bl(s5(t,i),e5);a.castShadow=a.receiveShadow=!0,e.add(a)}).catch(e=>console.warn(`[folla]`,e))}var tS=class{constructor(e,t){this.centro=t,this.gruppo=new ha,e.add(this.gruppo),this.lista=[],this.G=e9(),this.m={acciaio:Y(0x9aa4ae,{metalness:.65,roughness:.42}),nero:Y(1514272),passerella:Y(7371135,{metalness:.6}),materasso:Y(0xc9311f,{roughness:.85}),arancio:Y(0xe8641a,{roughness:.8}),vetroBlu:Y(1922504,{roughness:.06,metalness:.5,transparent:!0,opacity:.68,side:2}),fune:Y(0xffffff,{map:t9(),metalness:.6,roughness:.38}),sedile:Y(1316893,{roughness:.6}),vetro:Y(2438207,{roughness:.06,metalness:.7,transparent:!0,opacity:.5,side:2}),cabina:Y(1451567,{roughness:.05,metalness:.75,transparent:!0,opacity:.72,side:2}),cassa:Y(0xdde2e8,{roughness:.24,metalness:.4,side:2}),azzurro:Y(3108014,{roughness:.55}),sci:Y(1791656,{metalness:.35,roughness:.25}),casco:Y(0xeef1f4,{roughness:.3}),giacche:[Y(9313058,{roughness:.75}),Y(1915487,{roughness:.75}),Y(0xb4761a,{roughness:.75})],viso:Y(0xc48d6e,{roughness:.8})},this.cache=new Map}forme(e,t){return this.cache.has(e)||this.cache.set(e,t()),this.cache.get(e)}l(e,t){let n=e.p,r=0;for(;r<n.length-2&&t>n[r+1][0];)r++;let i=n[r],a=n[r+1];return i[1]+(a[1]-i[1])*Math.min(1,Math.max(0,(t-i[0])/(a[0]-i[0]||1)))}x(e,t){return this.centro(t)+this.l(e,t)}y(e,t){let n=e.piloni,r=0;for(;r<n.length-2&&t>n[r+1][0];)r++;let i=n[r],a=n[r+1],o=Math.min(1,Math.max(0,(t-i[0])/(a[0]-i[0])));return i[1]+(a[1]-i[1])*o-Math.min(2.6,(a[0]-i[0])*.022)*4*o*(1-o)}occupato(e,t,n=7){return this.lista.some(r=>t>r.da-12&&t<r.a+12&&Math.abs(this.l(r,t)-e)<n)}prepara(e,t){for(let e of[...this.gruppo.children])this.gruppo.remove(e),e.traverse(e=>{e.userData.mio&&e.geometry&&e.geometry.dispose()});this.lista=[];let n=Math.PI,r=this.G,i=this.m;for(let a of e){let e=[...a.p].sort((e,t)=>e[0]-t[0]).filter((e,t,n)=>!t||e[0]-n[t-1][0]>2);if(e.length<2)continue;for(let[t,n]of[[0,a.monte],[e.length-1,a.valle]])n&&Math.abs(e[t][1])<=17&&(e[t]=[e[t][0],(e[t][1]<0?-1:1)*24]);let o={...a,p:e,da:e[0][0],a:e.at(-1)[0]},s=[o.da];for(let e=o.da+w7;e<o.a-w7*.4;e+=w7){let t=e;Math.abs(this.l(o,t))<20&&(t=[e-14,e+14,e-26,e+26].find(e=>Math.abs(this.l(o,e))>=20))===void 0||t-s.at(-1)>22&&s.push(t)}s.push(o.a);let c=[[o.da,a.monte,1],[o.a,a.valle,-1]].filter(([,e])=>e);for(let[e,,t]of c){for(let t=s.length-1;t>=0;t--)s[t]!==o.da&&s[t]!==o.a&&Math.abs(s[t]-e)<40&&s.splice(t,1);o.a-o.da>60&&s.push(e+t*24)}s.sort((e,t)=>e-t);let l=e=>c.some(([t])=>t===e);o.piloni=s.map(e=>[e,t(this.x(o,e),-e)+(l(e)?3.55:C7)]);let u=o.piloni.filter(([e])=>!l(e)),d=(e,t,n)=>{let r=new yu(e,t,Math.max(1,u.length));return r.count=0,r.castShadow=n,r.frustumCulled=!1,this.gruppo.add(r),r};o.vicini=[[r.acciaio,i.acciaio,!0],[r.nero,i.nero,!1],[r.passerella,i.passerella,!1],[r.ruote,i.nero,!1],[r.materasso,/Saxner|Rinneralm/.test(o.nome)?i.arancio:i.materasso,!0]].map(e=>d(...e)),o.lontani=d(r.lontano,i.acciaio,!1),o.basi=u.map(([e,t])=>[e,new W().makeTranslation(this.x(o,e),t-C7-.15,-e)]);let f=[];for(let[e,t,n]of[[-2.5,0,.034],[T7,0,.034],[0,1.72,.012]])for(let r=0;r<o.piloni.length-1;r++){let[i,a]=o.piloni[r],[s,c]=o.piloni[r+1],u=Math.max(2,Math.ceil((s-i)/4)),d=[];if(t&&(l(i)||l(s)))continue;for(let n=0;n<=u;n++){let r=i+(s-i)*n/u;d.push(new H(this.x(o,r)+e,(t?a+(c-a)*n/u-.01*(s-i)*4*(n/u)*(1-n/u):this.y(o,r))+t,-r))}let p=new xm(new mf(d),u*2,n,7),m=p.attributes.uv;for(let e=0;e<m.count;e++)m.setX(e,m.getX(e)*(s-i)/.22);f.push(p)}if(f.length){let e=new bl(t6(f),i.fune);e.userData.mio=!0,e.frustumCulled=!1,this.gruppo.add(e);for(let e of f)e.dispose()}for(let[e,,r]of c){let i=w9(o),a=this.x(o,e);i.position.set(a,t(a,-e)-.2,-e),i.rotation.y=r>0?0:n,i.traverse(e=>{e.userData.mio=!0}),this.gruppo.add(i);let s=x9(t,i,...S9[o.nome]??[6.6,-10.5,14],C9);s.position.copy(i.position),s.rotation.y=i.rotation.y,s.userData.mio=!0,this.gruppo.add(s)}let p=(e,t,n=!1)=>{let r=new yu(e,t,30);return r.frustumCulled=!1,r.castShadow=n,r.count=0,this.gruppo.add(r),r},m=Y(o.colore??1746612,{roughness:.3,metalness:.2});if(o.tipo===`cabinovia`){let e=this.forme(`cabina`,f9),t=this.forme(`targa`,p9);o.veicoli=[p(e.ferro,i.acciaio),p(e.guscio,i.cassa,!0),p(e.vetro,i.cabina,!0),p(e.nero,i.nero),p(t.g,t.m)],o.gente=[],a5().then(e=>o.gente.push(p(this.forme(`gc`,()=>({g:o9(e)})).g,e5))).catch(e=>console.warn(`[folla]`,e))}else{let e=this.forme(`s`+o.posti,()=>n9(o.posti));if(o.veicoli=[p(e.ferro,i.acciaio),p(e.sedili,o.nome===`Enzian`?i.azzurro:i.sedile,!0)],o.cupola){let e=this.forme(`c`+o.posti,()=>r9(o.posti));o.veicoli.push(p(e.vetro,o.nome===`Malga Calice`?i.vetroBlu:i.vetro),p(e.bordo,m))}o.gente=[p(this.forme(`p`+o.posti,()=>s9(o.posti)).sci,i.sci)],a5().then(e=>o.gente.push(p(this.forme(`g`+o.posti,()=>({g:a9(e,o.posti)})).g,e5))).catch(e=>console.warn(`[folla]`,e))}this.lista.push(o)}}muovi(e,t){let n=new W;for(let r of this.lista){let i=0,a=0;for(let[t,n]of r.basi)if(t>e-50&&t<e+130){for(let e of r.vicini)e.setMatrixAt(i,n);i++}else t>e-250&&t<e+600&&r.lontani.setMatrixAt(a++,n);for(let e of r.vicini)e.count=i,e.instanceMatrix.needsUpdate=!0;r.lontani.count=a,r.lontani.instanceMatrix.needsUpdate=!0;let o=0,s=0;for(let i of[1,-1]){let a=(t*2.3*-i%E7+E7)%E7;for(let t=Math.floor((e-40)/E7)*E7+a;t<e+240&&o<30;t+=E7)if(!(t<r.da+3||t>r.a-3)){n.makeRotationY(i>0?0:Math.PI),n.setPosition(this.x(r,t)+i*T7,this.y(r,t),-t);for(let e of r.veicoli)e.setMatrixAt(o,n);if(o++,i>0&&t<e+100&&Math.abs(Math.floor((t-a)/E7))%3!=0){for(let e of r.gente)e.setMatrixAt(s,n);s++}}}for(let e of r.veicoli)e.count=o,e.instanceMatrix.needsUpdate=!0;for(let e of r.gente)e.count=s,e.instanceMatrix.needsUpdate=!0}}},nS=4096,rS=Math.PI/180;function iS(e){let t=new Float32Array(nS),n=0;for(let[r,i]of e)for(let e=0;e<r&&n<4096;e++)t[n++]=i;for(;n<nS;)t[n++]=e.at(-1)[1];let r=new Float32Array(nS);for(let e=0;e<nS;e++){let n=0;for(let r=-14;r<=14;r++)n+=t[Math.min(4095,Math.max(0,e+r))];r[e]=n/29}let i=new Float32Array(nS);for(let e=1;e<nS;e++)i[e]=i[e-1]-Math.tan(r[e-1]*rS);return{quota:i,gradi:r,pendenza:e=>r[Math.min(4095,Math.max(0,Math.round(e)))],y(e){let t=Math.min(4094,Math.max(0,Math.floor(e)));return i[t]+(i[t+1]-i[t])*(e-t)}}}var aS=e=>iS([[1,e]]),oS={lunga:7,mezza:2.4};function sS(e,t,n){let r=0;for(let i of e){let e=n-i.s,a=Math.abs(t-i.l);if(e<-oS.lunga||e>.8||a>oS.mezza+1)continue;let o=e<=0?((e+oS.lunga)/oS.lunga)**2:1-e/.8;r+=i.h*o*(1-Math.min(1,Math.max(0,a-oS.mezza)))}return r}var cS=new H(-.74,.44,-.42).normalize(),lS=new G(.46,.66,1.02),uS=12,dS=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},fS=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},pS=e=>11*Math.sin(e*.0071)+5*Math.sin(e*.0163+1.3)-4.82,mS=`
uniform sampler2D uProf; uniform float uGobbe; uniform vec3 uSalti[${uS}]; uniform int uNSalti; uniform vec4 uPiano;
float centro(float s){ return 11.*sin(s*.0071)+5.*sin(s*.0163+1.3)-4.82; }
float profilo(float s){ float i=clamp(floor(s),0.,${nS-2}.); float a=texelFetch(uProf,ivec2(int(i),0),0).r, b=texelFetch(uProf,ivec2(int(i)+1,0),0).r; return a+(b-a)*(s-i); }
float rampe(float s,float l){ float h=0.; for(int k=0;k<uNSalti;k++){ float d=s-uSalti[k].x, q=abs(l-uSalti[k].y);
  if(d<-${oS.lunga}.||d>.8||q>${oS.mezza+1}) continue;
  float su=d<=0.?pow((d+${oS.lunga}.)/${oS.lunga}.,2.):1.-d/.8; h+=uSalti[k].z*su*(1.-clamp(q-${oS.mezza},0.,1.)); } return h; }
float altezza(vec2 p){
  float s=-p.y, l=p.x-centro(s), d=abs(l);
  float fuori=smoothstep(15.5,34.,d);
  float h=profilo(s)+.8*sin(s*.031)+.3*sin(s*.087+.6)+uGobbe*(.5-.5*cos(s*.2992));
  h+=fuori*(l<0.?7.5:-5.)+fuori*(1.9*sin(p.x*.09+s*.05)*sin(s*.071)+.8*sin(.23*p.x+1.7)*sin(.19*s));
  h+=smoothstep(34.,110.,d)*(l<0.?34.:-26.);
  h+=.32*exp(-pow((d-15.6)/.9,2.));
  float k=uPiano.w>0.?(1.-smoothstep(uPiano.w,uPiano.w+13.,length(p-uPiano.xy)))*smoothstep(13.,17.,d):0.; // lo spiazzo del rifugio
  return mix(h,uPiano.z,k)+rampe(s,l); }`;function hS(e,t,n,r){let i=[],a=[],o=[],s=[],c=(e,t,n,r,s)=>{i.push(e,t,n),a.push(r,s);let c=new H(e*4,.45,n*4).normalize();o.push(c.x,c.y,c.z)};for(let a=0;a<e;a++){let o=a/(e-1),l=.1+.86*o,u=.24*(1-o)**.85+.025;for(let e=0;e<t;e++){let o=(e+.6*fS(n+a*13+e))/t*6.283+a*2.4,d=u*(.8+.4*fS(n+a*7+e*3)),f=d*r,p=d*(.35+.25*fS(n+e+a)),m=Math.cos(o),h=Math.sin(o),g=i.length/3,_=.02*fS(n+e*5+a);for(let[e,t,n]of[[.006,.05,0],[d*.6,-p*.25,.6],[d,-p,1]])for(let r of[-1,1])c(m*e-h*r*f*.5,l+t+_-(r>0?f*.12:0),h*e+m*r*f*.5,+(r>0),n);s.push(g,g+1,g+2,g+2,g+1,g+3,g+2,g+3,g+4,g+4,g+3,g+5)}}for(let e=0;e<3;e++){let t=e/3*3.1416,n=Math.cos(t)*.022,r=Math.sin(t)*.022,a=i.length/3;c(-n,-.06,-r,.49,.02),c(n,-.06,r,.51,.02),c(-n*.2,1.02,-r*.2,.49,.12),c(n*.2,1.02,r*.2,.51,.12),s.push(a,a+1,a+2,a+2,a+1,a+3)}let l=new xs;return l.setAttribute(`position`,new K(i,3)),l.setAttribute(`uv`,new K(a,2)),l.setAttribute(`normal`,new K(o,3)),l.setIndex(s),l}var gS=null;function _S(){if(gS)return gS;let e=new _g().load(`./alberi/ramo.webp`);e.colorSpace=hn,e.anisotropy=8;let t=gS=new ah({map:e,roughness:.9,side:2,alphaTest:.3,alphaToCoverage:!0,envMapIntensity:.7});return t.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
normal=normalize(vNormal);`).replace(`#include <alphatest_fragment>`,`diffuseColor.a*=1.+.3*max(0.,log2(max(length(dFdx(vMapUv*768.)),length(dFdy(vMapUv*768.)))));
#include <alphatest_fragment>`)},t}var vS=class{constructor(e,t){this.scena=e,this.gobbe=0,this.profilo=aS(13),this.salti=[],this.oggetti=[],this.presi=new Set,this.quote=new su(new Float32Array(this.profilo.quota),nS,1,xe,le),this.quote.needsUpdate=!0,this.u={uProf:{value:this.quote},uGobbe:{value:0},uTempo:{value:0},uSole:{value:cS},uNSalti:{value:0},uPiano:{value:new ci},uSalti:{value:Array.from({length:uS},()=>new H)}},e.fog=new Ca(lS,.00155),this.luci(),this.cielo(t),this.neve(),this.bosco(),this.arredi(),this.gioco(),this.linea(),this.cella=null}altezza(e,t){let n=-t,r=e-pS(n),i=Math.abs(r),a=dS(15.5,34,i),o=this.profilo.y(n)+.8*Math.sin(n*.031)+.3*Math.sin(n*.087+.6)+this.gobbe*(.5-.5*Math.cos(n*.2992));o+=a*(r<0?7.5:-5)+a*(1.9*Math.sin(e*.09+n*.05)*Math.sin(n*.071)+.8*Math.sin(.23*e+1.7)*Math.sin(.19*n)),o+=dS(34,110,i)*(r<0?34:-26)+.32*Math.exp(-(((i-15.6)/.9)**2));let s=this.u.uPiano.value;if(s.w>0){let n=(1-dS(s.w,s.w+13,Math.hypot(e-s.x,t-s.y)))*dS(13,17,i);o+=(s.z-o)*n}return o+sS(this.salti,r,n)}normale(e,t,n=new H){let r=.35;return n.set(this.altezza(e-r,t)-this.altezza(e+r,t),2*r,this.altezza(e,t-r)-this.altezza(e,t+r)).normalize()}prepara({pendenza:e=13,profilo:t=null,salti:n=[],oggetti:r=[],fine:i=null,gobbe:a=0,linea:o=null,porte:s=!1,impianti:c=null}){this.profilo=t??aS(e),this.quote.image.data.set(this.profilo.quota),this.quote.needsUpdate=!0,this.rsScarpata=void 0,this.salti=n,this.u.uNSalti.value=n.length,n.forEach((e,t)=>this.u.uSalti.value[t].set(e.s,e.l,e.h)),this.oggetti=r,this.fine=i,this.rotta=null,this.presi.clear(),this.u.uPiano.value.set(0,0,0,0),this.gobbe=this.u.uGobbe.value=a,this.funzioneLinea=o,this.conPorte=s,this.cella=null,this.impianti.prepara(c??[{posti:4,nome:`Seggiovia`,p:[[-120,29],[(i??2600)+260,29]]}],(e,t)=>this.altezza(e,t))}luci(){this.sole=new d_(new G(1,.88,.71),4.4),this.sole.castShadow=!0,this.sole.shadow.mapSize.set(2048,2048),Object.assign(this.sole.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:220}),this.sole.shadow.bias=-6e-5,this.sole.shadow.normalBias=.015,this.sole.shadow.radius=2,this.scena.add(this.sole,this.sole.target,new yg(new G(.32,.54,1),new G(.6,.7,.92),.8))}cielo(e){let t=new su(new Uint8Array([120,165,225,255]),1,1);t.colorSpace=hn,t.needsUpdate=!0;let n=new rh({side:1,depthWrite:!1,depthTest:!1,fog:!1,uniforms:{mappa:{value:t},giro:{value:0},lontane:{value:1.45}},vertexShader:`varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
      varying vec3 d; uniform sampler2D mappa; uniform float giro, lontane;
      void main(){ vec3 r=normalize(d); float el=asin(clamp(r.y,-1.,1.)); el=clamp(el>0.?el*lontane:el,-1.57,1.57); // le cime un po' più lontane
        vec2 uv=vec2(fract(atan(r.x,-r.z)/6.2831853+.5+giro), el/3.14159265+.5);
        vec3 k=texture2D(mappa,uv).rgb*1.34; k=mix(k,vec3(dot(k,vec3(.25,.6,.15))),.18); k=mix(k,vec3(.66,.82,1.06),.2*(1.-smoothstep(.0,.6,el))); // aria fra te e le cime
        gl_FragColor=vec4(k,1.); }`});this.volta=new bl(new ym(50,64,48),n),this.volta.renderOrder=-10,this.volta.frustumCulled=!1,this.scena.add(this.volta),this.ambiente(e),this.cielo_=n,this.sfondi={},this.renderer=e,this.pronto=Promise.all([this.sfondo(`alpi`),this.sfondo(`racines`).catch(()=>{})]).then(()=>this.zona(this.zonaOra??`alpi`)).catch(e=>console.warn(`[cielo]`,e))}async sfondo(e){let t=await new _g().loadAsync(`./cielo/${e}.jpg`);t.colorSpace=hn,t.generateMipmaps=!1,t.minFilter=P,t.wrapS=k,this.sfondi[e]=t}zona(e){this.zonaOra=e;let t=this.sfondi[e]??this.sfondi.alpi;if(!t)return;let n=this.cielo_.uniforms;n.mappa.value=t,n.lontane.value=e===`racines`?1:1.45,n.giro.value=0,this.ambiente(this.renderer)}ambiente(e){let t=new wa,n=this.volta.clone();n.renderOrder=0;let r=new bl(new ef(45,32),new nl({color:new G(.75,.82,.93)}));r.rotation.x=-Math.PI/2,r.position.y=-2,t.add(n,r);let i=new l0(e);this.scena.environment?.dispose(),this.scena.environment=i.fromScene(t,.03).texture,this.scena.environmentIntensity=.42,i.dispose()}neve(){let e=[],t=[];for(let n=0;n<=230;n++)for(let r=0;r<=150;r++){let i=r/150*2-1,a=n/230;if(e.push(Math.sign(i)*(Math.abs(i)*26+Math.abs(i)**3.4*230),0,22-(a*90+a**2.8*560)),r<150&&n<230){let e=n*151+r,i=e+150+1;t.push(e,e+1,i,i,e+1,i+1)}}let n=new xs;n.setAttribute(`position`,new K(e,3)),n.setAttribute(`normal`,new K(e.map((e,t)=>+(t%3==1)),3)),n.setIndex(t);let r=new ah({color:new G(.86,.9,.955),roughness:.82,metalness:0,envMapIntensity:.55});r.onBeforeCompile=e=>{Object.assign(e.uniforms,this.u,{uFoschia:{value:lS}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vM;`+mS).replace(`#include <beginnormal_vertex>`,`vec2 pm=position.xz+modelMatrix[3].xz; float ee=.35;
          vec3 objectNormal=normalize(vec3(altezza(pm-vec2(ee,0.))-altezza(pm+vec2(ee,0.)),2.*ee,altezza(pm-vec2(0.,ee))-altezza(pm+vec2(0.,ee))));`).replace(`#include <begin_vertex>`,`vec3 transformed=vec3(position.x,altezza(pm),position.z); vM=vec3(pm.x,transformed.y,pm.y);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vM; uniform vec3 uSole,uFoschia;
        float centro(float s){ return 11.*sin(s*.0071)+5.*sin(s*.0163+1.3)-4.82; }
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float gb(vec2 p){ return nn(p)*.6+nn(p*2.3+7.)*.28+nn(p*5.1+3.)*.12; }
        float battuta(){ return 1.-smoothstep(14.4,15.4,abs(vM.x-centro(-vM.z))); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float bt=battuta(), lat=vM.x-centro(-vM.z), dst=length(vViewPosition);
          float corsia=abs(fract(lat/4.6+.5)-.5)*4.6; diffuseColor.rgb*=1.-bt*.055*exp(-corsia*corsia*60.);
          diffuseColor.rgb*=.955+.075*gb(vM.xz*vec2(.22,.07));`).replace(`#include <normal_fragment_maps>`,`
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smoothstep(.22,.6,fw));
            float riga=cos(lat/per*6.28318)*.24*k*(.65+.5*nn(vM.xz*vec2(1.2,.35)));
            float e=.06, l1=1.-smoothstep(12.,45.,dst); vec2 q=vM.xz*1.6; float g0=gb(q);
            vec2 gr=vec2(gb(q+vec2(e,0.))-g0,gb(q+vec2(0.,e))-g0)/e*mix(.42,.06,bt)*l1;
            vec2 q2=vM.xz*.3; float g2=gb(q2); gr+=vec2(gb(q2+vec2(e,0.))-g2,gb(q2+vec2(0.,e))-g2)/e*mix(.5,.05,bt);
            normal=normalize(normal-(viewMatrix*vec4(gr.x+riga,0.,gr.y,0.)).xyz); }`).replace(`#include <opaque_fragment>`,`
          { // cristalli che brillano verso il sole
            vec2 cel=floor(vM.xz*150.); float r1=hh(cel), r2=hh(cel+91.7); vec3 V=normalize(vViewPosition);
            vec3 gm=normalize(vec3(r1-.5,.62,r2-.5)); vec3 H=normalize(V+(viewMatrix*vec4(uSole,0.)).xyz);
            float br=pow(max(dot(normalize((viewMatrix*vec4(gm,0.)).xyz),H),0.),260.)*step(.8,hh(cel+13.1));
            outgoingLight+=vec3(1.,.95,.86)*br*9.*(1.-smoothstep(5.,16.,dst))*smoothstep(.12,.5,dot(reflectedLight.directDiffuse,vec3(.33)));
            outgoingLight+=vec3(.02,.045,.085)*(1.-smoothstep(.0,.45,dot(reflectedLight.directDiffuse,vec3(.33)))); }
          #include <opaque_fragment>`).replace(`#include <fog_fragment>`,`#include <fog_fragment>
          gl_FragColor.rgb=mix(gl_FragColor.rgb,uFoschia,smoothstep(330.,640.,length(vViewPosition))*.85);`)},this.manto=new bl(n,r),this.manto.receiveShadow=!0,this.manto.frustumCulled=!1,this.scena.add(this.manto)}bosco(){let e=_S();this.alberi=[[hS(30,9,1,.8),90],[hS(26,8,50,.9),90],[hS(13,6,9,1.2),900]].map(([t,n],r)=>{let i=new yu(t,e,n);i.castShadow=r<2,i.frustumCulled=!1;let a=new G;for(let e=0;e<n;e++){let t=.72+.42*fS(e*7.1+r);i.setColorAt(e,a.setRGB(t*(.92+.16*fS(e+3)),t,t*(.95+.12*fS(e+9))))}return i.count=0,this.scena.add(i),i})}arredi(){let e=(e,t={})=>new ah({color:e,roughness:.6,...t}),t=(e,t,n,r=!0)=>{let i=new yu(e,t,n);return i.castShadow=r,i.frustumCulled=!1,i.count=0,this.scena.add(i),i},n=(e,t,n=t/2,r=8)=>{let i=new tf(e,e,t,r);return i.translate(0,n,0),i};this.pali=t(n(.035,1.9),e(1920926),60),this.cime_pali=t(n(.04,.42,1.95),e(0xf2601d),60),this.dischi=t(new tf(.24,.24,.03,32).rotateX(Math.PI/2).translate(0,1.55,.06),e(0xffffff),60);let r=t6([n(.017,1.95),n(.017,1.95).translate(.72,0,0),new Td(.72,.5,.012).translate(.36,1.35,0)]);this.porteR=t(r,e(0xd9201c),14),this.porteB=t(r,e(1464248),14),this.impianti=new tS(this.scena,pS);let i=this.rifugio=x7();this.scena.add(i);let a=document.createElement(`canvas`);a.width=512,a.height=96;let o=new xd(a);o.colorSpace=hn,this.cartello=new yc(new ac({map:o,fog:!1,depthWrite:!1})),this.cartello.scale.set(10,1.9,1),this.cartello.position.set(0,9.5,0),this.cartello.visible=!1,i.add(this.cartello)}scrivi(e){let t=this.cartello.material.map,n=t.image.getContext(`2d`);n.clearRect(0,0,512,96),n.fillStyle=`rgba(11,42,82,.86)`,n.beginPath(),n.roundRect(4,6,504,84,18),n.fill(),n.fillStyle=`#fff`,n.font=`700 54px "Barlow Condensed", sans-serif`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(e,256,50,480),t.needsUpdate=!0}gioco(){let e=(e,t,n)=>{let r=new yu(e,t,n);return r.frustumCulled=!1,r.count=0,r.castShadow=!0,this.scena.add(r),r};this.gettoni=e(t6([new bm(.42,.085,12,32),new _m(.17).toNonIndexed().scale(1,1.5,.5)].map(e=>e.index?e.toNonIndexed():e)),new ah({color:0xffc21a,metalness:.85,roughness:.22,emissive:9064960,emissiveIntensity:.9}),48);let t=e=>new tf(.035,.035,2.2,8).translate(e,1.1,0),n=t6([t(-.45),t(.45),new Td(.9,.55,.02).translate(0,1.65,0)]);this.bandiere=[0xd9201c,1464248].map(t=>e(n,new ah({color:t,roughness:.6,emissive:t,emissiveIntensity:.18}),24)),this.segnali=e(t6([t(0),new nf(.22,.5,4).translate(0,2.4,0)]),new ah({color:0xff6a12,roughness:.6,emissive:8006656}),30);let r=document.createElement(`canvas`);r.width=1024,r.height=160;let i=r.getContext(`2d`);i.fillStyle=`#c4161c`,i.fillRect(0,0,1024,160),i.fillStyle=`#fff`,i.font=`700 120px "Barlow Condensed", sans-serif`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(`ARRIVO`,512,86);let a=new xd(r);a.colorSpace=hn;let o=new ah({color:0xc4161c,roughness:.5});this.arco=new ha;for(let e of[-1,1]){let t=new bl(new tf(.55,.6,6,16).translate(e*9,3,0),o);t.castShadow=!0,this.arco.add(t)}let s=new bl(new Td(19.2,1.6,.5).translate(0,6,0),[o,o,o,o,new ah({map:a,roughness:.6}),o]);s.castShadow=!0,this.arco.add(s),this.arco.visible=!1,this.scena.add(this.arco)}muoviGettoni(e,t){let n=new W,r=new vr,i=new H,a=new H(1,1,1),o=new H(0,1,0),s=0;this.oggetti.forEach((c,l)=>{if(c.tipo!==`gettone`||this.presi.has(l)||c.s<e-4||c.s>e+130||s>=48)return;let u=pS(c.s)+c.l;n.compose(i.set(u,this.altezza(u,-c.s)+c.alto,-c.s),r.setFromAxisAngle(o,t*3+l),a),this.gettoni.setMatrixAt(s++,n)}),this.gettoni.count=s,this.gettoni.instanceMatrix.needsUpdate=!0}linea(){let e=this.nLinea=220,t=new xs,n=[],r=[];for(let t=0;t<e;t++)r.push(0,t,1,t),t<e-1&&n.push(t*2,t*2+1,t*2+2,t*2+2,t*2+1,t*2+3);t.setAttribute(`position`,new as(new Float32Array(e*6),3)),t.setAttribute(`uv`,new K(r,2)),t.setIndex(n);let i=new rh({transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:`varying vec2 v; varying float d; void main(){ v=uv; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }`,fragmentShader:`varying vec2 v; varying float d; void main(){ float a=smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x); gl_FragColor=vec4(.02,.2,.62,a*.62*(1.-smoothstep(60.,130.,d))*smoothstep(2.,8.,d)); }`});this.striscia=new bl(t,i),this.striscia.frustumCulled=!1,this.striscia.renderOrder=1,this.scena.add(this.striscia)}riposiziona(e){let t=new W,n=new vr,r=new H,i=new H,a=new H(0,1,0),o=(e,o,s,c=0,l=1,u=0,d=l)=>{if(e.count>=e.instanceMatrix.count)return;let f=-s;t.compose(r.set(o,this.altezza(o,f)+c,f),n.setFromAxisAngle(a,u),i.set(d,l,d)),e.setMatrixAt(e.count++,t)},s=[...this.alberi,this.pali,this.cime_pali,this.dischi,this.porteR,this.porteB,...this.bandiere,this.segnali];for(let e of s)e.count=0;let c=Math.round((e+60)/420)*420+95,l=-1,u=null;if(this.rifugiVeri){let t=this.rifugiVeri.find(([t])=>t>e-25);c=t?t[0]:-1e3,l=t?.[1]??-1,u=t?.[2]??null}let d=[27,44,62].find(e=>!this.impianti.occupato(l*e,c,13))??62,f=pS(c)+l*d,p=this.u.uPiano.value;p.set(0,0,0,0);let m=this.altezza(f-l*8,-c);c>-500&&p.set(f,-c+2,m,13);let h=Math.floor((e-20)/9);for(let t=h;t<h+52;t++){let n=t*9<e+62;for(let e=0;e<14;e++){let r=t*17.3+e*3.7,i=e%2?1:-1;if(e>9&&!n&&t%2)continue;let a=(t+fS(r))*9,s=20.5+fS(r+.31)**1.5*(i<0?78:62);if(Math.sin(a*.013+i*2)>.72&&s<40||this.impianti.occupato(i*s,a)||c>-500&&i===l&&a>c-30&&a<c+14&&s<d+17)continue;let u=6.5+9.5*fS(r+.77),f=n&&s<48?fS(r+.5)>.5?0:1:2;o(this.alberi[f],pS(a)+i*s,a,-.25,u,fS(r+.9)*6.28,u*(.95+.4*fS(r+.2)))}}let g=Math.floor((e-15)/22);for(let e=g;e<g+15;e++)for(let t of[-1,1]){let n=e*22,r=pS(n)+t*14.7;o(this.pali,r,n),o(this.cime_pali,r,n),e%3==0&&o(this.dischi,r,n)}if(this.conPorte&&this.funzioneLinea){let t=this.passoPorte,n=Math.max(0,Math.floor((e-40)/(t/2)));for(let e=n;e<n+10;e++){let n=25+t/4+e*t/2,r=this.funzioneLinea(n);if(n<45)continue;let i=Math.sign(r);o(e%2?this.porteR:this.porteB,pS(n)+r-i*(i<0?.65:1.4),n)}}for(let t of this.oggetti)if(t.tipo===`porta`&&t.s>e-20&&t.s<e+200)for(let e of[-1,1])o(this.bandiere[t.colore],pS(t.s)+t.l+e*2.6,t.s);for(let t of this.salti)if(t.s>e-20&&t.s<e+220)for(let e of[-1,1])o(this.segnali,pS(t.s)+t.l+e*(oS.mezza+.5),t.s-.4);this.arco.visible=!!this.fine&&this.fine<e+500&&this.fine>e-40,this.arco.visible&&this.arco.position.set(pS(this.fine),this.altezza(pS(this.fine),-this.fine)-.3,-this.fine);for(let e of s)e.instanceMatrix.needsUpdate=!0;if(this.rifugio.visible=c>-500,this.rifugio.position.set(f,m-.15,-c),this.rifugio.rotation.y=-l*.7,c!==this.rsScarpata&&(this.rsScarpata=c,this.scarpata&&=(this.scena.remove(this.scarpata),this.scarpata.geometry.dispose(),null),c>-500)){let e=this.scarpata=x9((e,t)=>this.altezza(e,t),this.rifugio,10.5,-5,11,this.neveRifugio??=new ah({color:0xeef3fa,roughness:.93}));e.position.copy(this.rifugio.position),e.rotation.y=this.rifugio.rotation.y,this.scena.add(e)}if(u!==this.nomeRifugio&&(this.nomeRifugio=u,this.rifugio.userData.scegli(u),this.cartello.visible=!!u,u&&this.scrivi(u)),this.striscia.visible=!!this.funzioneLinea,this.funzioneLinea){let t=this.striscia.geometry.attributes.position;for(let n=0;n<this.nLinea;n++){let r=Math.max(0,e-10)+n*.7,i=pS(r)+this.funzioneLinea(r);for(let e of[0,1]){let a=i+(e?.17:-.17);t.setXYZ(n*2+e,a,this.altezza(a,-r)+.035,-r)}}t.needsUpdate=!0}}aggiorna(e,t,n){this.u.uTempo.value=n;let r=pS(t),i=this.altezza(r,-t),a=Math.tan(this.profilo.pendenza(t+20)*Math.PI/180);if(this.volta.position.copy(e.position),this.rotta){let e=Math.min(this.rotta.length-2,Math.max(0,t/25)),n=Math.floor(e),r=this.rotta[n]+(this.rotta[n+1]-this.rotta[n])*(e-n);this.cielo_.uniforms.giro.value=r/6.2831853}this.manto.position.set(r,0,-t),this.muoviGettoni(t,n);let o=Math.floor(t/9);o!==this.cella&&(this.cella=o,this.riposiziona(t));let s=.1640625,c=Math.round(r/s)*s,l=Math.round((-t-20)/s)*s,u=Math.round((i-20*a)/s)*s;this.sole.target.position.set(c,u,l),this.sole.position.copy(this.sole.target.position).addScaledVector(cS,110),new W,this.impianti.muovi(t,n)}},yS=class{constructor(e,t=1100){this.n=t,this.i=0,this.p=new Float32Array(t*3),this.v=new Float32Array(t*3),this.d=new Float32Array(t*2);let n=this.g=new xs;n.setAttribute(`position`,new as(this.p,3)),n.setAttribute(`dati`,new as(this.d,2));let r=new rh({transparent:!0,depthWrite:!1,uniforms:{px:{value:900}},vertexShader:`attribute vec2 dati; varying float a; uniform float px; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); a=dati.x; gl_PointSize=min(90.,dati.y*(1.6-.9*dati.x)*px/max(.5,-p.z)); gl_Position=projectionMatrix*p; }`,fragmentShader:`varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; float k=exp(-r*r*3.2)-.04; if(k*a<.01) discard; gl_FragColor=vec4(mix(vec3(.78,.87,1.),vec3(1.05,1.,.94),1.-gl_PointCoord.y),k*a*.55); }`});this.m=new vd(n,r),this.m.frustumCulled=!1,this.m.renderOrder=4,e.add(this.m)}lancia(e,t,n,r,i,a,o=.16){let s=this.i=(this.i+1)%this.n;this.p.set([e,t,n],s*3),this.v.set([r,i,a],s*3),this.d[s*2]=.75+Math.random()*.25,this.d[s*2+1]=o*(.5+Math.random())}aggiorna(e,t,n){this.m.material.uniforms.px.value=t/(2*Math.tan(n*Math.PI/360));let r=Math.exp(-e*2.2);for(let t=0;t<this.n;t++){if(this.d[t*2]<=0)continue;let n=t*3;this.v[n]*=r,this.v[n+2]*=r,this.v[n+1]=this.v[n+1]*r-4.2*e;for(let t=0;t<3;t++)this.p[n+t]+=this.v[n+t]*e;this.d[t*2]-=e*1.25}this.g.attributes.position.needsUpdate=this.g.attributes.dati.needsUpdate=!0}},bS=class{constructor(e,t,n=420){Object.assign(this,{mondo:t,n}),this.k=0,this.nastri=[0,1].map(()=>{let t=new xs,r=[],i=[];for(let e=0;e<n;e++)i.push(0,1),e<n-1&&r.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3);t.setAttribute(`position`,new as(new Float32Array(n*6),3)),t.setAttribute(`u`,new K(i,1)),t.setAttribute(`a`,new as(new Float32Array(n*2),1)),t.setIndex(r);let a=new bl(t,new rh({transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:`attribute float u,a; varying float U,A; void main(){ U=u; A=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`varying float U,A; void main(){ float o=smoothstep(0.,.25,U)*smoothstep(1.,.75,U); vec3 c=mix(vec3(.38,.52,.78),vec3(.98,.98,1.),smoothstep(.55,.95,U)); gl_FragColor=vec4(c,o*A); }`}));return a.frustumCulled=!1,a.renderOrder=2,e.add(a),a})}azzera(){this.k=0;for(let e of this.nastri)e.geometry.attributes.a.array.fill(0),e.geometry.attributes.a.needsUpdate=!0,e.geometry.attributes.position.array.fill(0)}aggiungi(e,t,n){if(this.ult&&this.k&&this.ult.distanceTo(e[0])<.28)return;this.ult=e[0].clone();let r=-t.z,i=t.x;this.nastri.forEach((t,a)=>{let o=t.geometry.attributes.position,s=t.geometry.attributes.a;this.k>=this.n&&(o.array.copyWithin(0,6),s.array.copyWithin(0,2));let c=Math.min(this.k,this.n-1),l=.05+n*.35,u=e[a];for(let e of[0,1]){let t=u.x+r*(e?l:-l),n=u.z+i*(e?l:-l);o.setXYZ(c*2+e,t,this.mondo.altezza(t,n)+.022,n),s.setX(c*2+e,.6)}o.needsUpdate=s.needsUpdate=!0,t.geometry.setDrawRange(0,Math.max(0,c)*6)}),this.k++}},xS={sopraS:[-.46,-.74,.5],sottoS:[-.04,.02,1],sopraD:[.46,-.74,.5],sottoD:[.04,.02,1]},SS=class{constructor(){this.molla=0,this.vm=0,this.vy=0,this.lato=0,this.punta=[0,0],this.t=0}passo(e,t,r){this.t+=r;let i=t.aria?t.vy:this.vy,a=t.aria?0:n((t.vy??0)-this.vy,-6,6);this.vy=t.vy??i,this.vm+=(a*55-this.molla*120-this.vm*14)*r,this.molla=n(this.molla+this.vm*r,-10,26);let o=n(Math.abs(t.spigolo)/45,0,1),s=n((t.v-6)/18,0,1),c=Math.abs(t.spigolo)>9?Math.sign(t.spigolo):this.lato;c!==this.lato&&(this.lato&&(this.punta[+(c>0)]=1),this.lato=c),this.punta=this.punta.map(e=>Math.max(0,e-r*2.6));let l=t.aria?0:s*(Math.sin(this.t*37)*.6+Math.sin(this.t*23.3)*.4),u={},d=t.raccolto===void 0||!this.gioco?0:.6,f=this.gioco?n(t.raccolto??0,0,1):0;for(let[t,n]of Object.entries(e.braccia))if(u[t]=n.map((e,n)=>e+(xS[t][n]-e)*d),f>0){let e=t.endsWith(`S`)?1:-1,n=t.startsWith(`sopra`)?[e*-.16,-.62,.76]:[e*.3,.3,.9];u[t]=u[t].map((e,t)=>e+(n[t]-e)*f)}for(let[e,n]of[`S`,`D`].entries()){let r=Math.sin(this.punta[e]*Math.PI),i=u[`sotto`+n],a=u[`sopra`+n];i[2]+=.25*r,i[1]-=.45*r,a[2]+=.3*r,a[0]+=(e?1:-1)*.1*o,i[1]+=.02*l,t.aria&&(a[0]+=(e?1:-1)*.35,a[1]+=.25)}return{...e,braccia:u,piega:n(e.piega+this.molla+l*1.2+o*s*6+Math.sin(this.t*2.1)*.6+(t.aria?8:0),4,105),bustoAvanti:Math.max(e.bustoAvanti,this.gioco?20+e.piega*.22:0)+this.molla*.5+s*4+(t.raccolto??0)*20}}},CS=(e=0,t=0,n=0)=>new H(e,t,n);q.tonemapping_pars_fragment=q.tonemapping_pars_fragment.replace(`vec3 CustomToneMapping( vec3 color ) { return color; }`,`vec3 CustomToneMapping( vec3 color ) {
  vec3 c=NeutralToneMapping(color); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,1.07)); c=mix(c,c*c*(3.-2.*c),.24);
  return c*mix(vec3(.965,.99,1.045),vec3(1.045,1.,.945),smoothstep(.12,.75,l)); }`);var wS=class{constructor(e){this.r=new p3({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.r.shadowMap.enabled=!0,this.r.shadowMap.type=1,this.r.toneMapping=5,this.r.toneMappingExposure=.72,this.s=new wa,this.c=new i_(52,1,.2,6e3),this.mondo=new vS(this.s,this.r),this.tu=new xx(`tu`),this.maestro=new xx(`maestro`),this.s.add(this.tu.gruppo,this.maestro.gruppo),this.polvere=new yS(this.s),this.trTu=new bS(this.s,this.mondo),this.trMa=new bS(this.s,this.mondo),this.modo=`casa`,this.t=0,this.scala=Math.min(devicePixelRatio,1.6),this.bagliore=!1,this.lenti=0,this.media=16,this.pos=CS(),this.mira=CS(),this.gradi=13,this.anima=new SS,this.salta=!0,this.casa=210,this.evid={parte:null,f:0},this.comp=new S3(this.r,new ui(4,4,{type:ue,samples:4})),this.comp.addPass(new C3(this.s,this.c)),this.bloom=new T3(new V(256,256),.16,.7,1),this.comp.addPass(this.bloom),this.comp.addPass(new e6),this.dimensiona(),addEventListener(`resize`,()=>this.dimensiona())}dimensiona(){let e=innerWidth,t=innerHeight;this.r.setPixelRatio(this.scala),this.r.setSize(e,t,!1),this.comp.setPixelRatio(this.scala),this.comp.setSize(e,t),this.bloom.setSize(e*this.scala/3,t*this.scala/3),this.c.aspect=e/t,this.verticale=t>e,this.c.fov=this.verticale?62:48,this.c.updateProjectionMatrix(),this.salta=!0}libero(e,t){this.modo=`libero`,this.salta=!0,this.ap=e,this.giro=t,this.d=t.d,this.anima.gioco=!0,this.maestro.gruppo.visible=!1,this.polvereAp?.scena!==e.scena&&(this.polvereAp=new yS(e.scena),this.polvereAp.scena=e.scena,this.trAp=new bS(e.scena,e)),e.scena.add(this.tu.gruppo),this.trAp.azzera(),this.c.near=.4,this.c.far=32e3,this.c.updateProjectionMatrix(),e.prepara(t.d.x,t.d.z),this.r.compile(e.scena,this.c)}lascia(){this.tu.gruppo.parent!==this.s&&(this.s.add(this.tu.gruppo),this.c.near=.2,this.c.far=6e3,this.c.updateProjectionMatrix())}pista(e,t){this.lascia(),this.d=t,this.modo=`sci`,this.salta=!0,this.lez=e,this.mondo.passoPorte=e.pista?.l,this.anima.gioco=!1,this.mondo.rifugiVeri=null,this.mondo.zona(`alpi`),this.mondo.prepara({pendenza:e.pendenza,gobbe:e.molla?.55:0,linea:e.pista?.a?e=>t.linea(e):null,porte:e.porte}),this.trTu.azzera(),this.trMa.azzera(),this.faseM=0,this.spM=0,this.maestro.gruppo.visible=!!e.pista}gara(e,t,n){this.lascia(),this.d=t,this.modo=`sci`,this.salta=!0,this.lez={pista:null},this.mondo.prepara({profilo:n,salti:e.salti,oggetti:e.oggetti,fine:e.lunga,impianti:e.impianti}),this.mondo.rifugiVeri=e.zona?e.rifugi:null,this.mondo.zona(e.zona??`alpi`),this.anima.gioco=!0,this.mondo.rotta=e.rotta??null,this.trTu.azzera(),this.trMa.azzera(),this.maestro.gruppo.visible=!1}vaiCasa(){this.lascia(),this.modo=`casa`,this.salta=!0,this.mondo.rifugiVeri=null,this.mondo.zona(`racines`),this.mondo.prepara({pendenza:13}),this.trTu.azzera(),this.trMa.azzera(),this.maestro.gruppo.visible=!1}vaiProfilo(){this.lascia(),this.modo=`profilo`,this.salta=!0,this.mondo.prepara({pendenza:13}),this.trTu.azzera(),this.trMa.azzera(),this.maestro.gruppo.visible=!0}vaiConfronto(e,t){this.lascia(),this.modo=`confronto`,this.salta=!0,this.mondo.prepara({pendenza:13}),this.trTu.azzera(),this.trMa.azzera(),this.tua=e,this.spC=t,this.maestro.gruppo.visible=!0}evidenzia(e,t){this.evid={parte:e,bene:t,f:1}}passo(e,t){if(this.t+=e,e=Math.min(e,.05),this.evid.f=Math.max(0,this.evid.f-e/2.6),this.tu.evidenzia(this.evid.parte,this.evid.f>0?this.evid.f*(.55+.35*Math.sin(this.t*9)):0,this.evid.bene),this.modo===`libero`)return this.scorri(e,t),this.polvereAp.aggiorna(e,innerHeight*this.scala,this.c.fov),this.ap.aggiorna(this.c,this.tu.gruppo.position,this.t),this.disegna(e);this.modo===`sci`?this.scia(e,t):this.fermo(e,t),this.polvere.aggiorna(e,innerHeight*this.scala,this.c.fov),this.mondo.aggiorna(this.c,this.sVista,this.t),this.disegna(e)}scorri(e,t){let r=this.d,i=this.ap,a=this.giro.salita;if(a){let t=a.imp,n=t.uz,r=-t.ux,[o,s]=i.puntoFune(t,a.s),c=i.quotaFune(t,a.s),l=o+n*2.5+n*.28,u=s+r*2.5+r*.28,d={...bx(0),piega:98,bustoAvanti:8,rotta:0,spigolo:0};this.tu.applica(d),this.tu.gruppo.position.set(l,c-3.42,u),this.tu.gruppo.rotation.set(0,Math.atan2(-t.ux,-t.uz),0),this.tu.gruppo.updateMatrixWorld(),this.inquadra(CS(l+t.ux*6.2+n*4.6,c-1.1,u+t.uz*6.2+r*4.6),CS(l-t.ux*1.5,c-2.6,u-t.uz*1.5),e,60,0),this.yaw=Math.atan2(t.ux,-t.uz),this.trAp.ult=null;return}let o=r.rotta,s=r.x,c=r.z,l=i.altezza(s,c),u=r.aria?r.y:l,d={...this.anima.passo(t,r,e),spigolo:n(r.spigolo*.55+(r.piega??0)*.45,-62,62),rotta:0};this.tu.applica(d),this.tu.colloca(s,c,i,o,u);let f=this.tu.piedi.map(e=>e.getWorldPosition(CS())),p=CS(Math.sin(o),0,-Math.cos(o));!r.aria&&!this.salta&&this.trAp.aggiungi(f,p,r.sbando);let m=r.aria?0:(Math.abs(r.spigolo)/60*.35+r.sbando+.04)*r.v/12,h=-Math.sign(r.spigolo);for(let t=0;t<60*e*7*m+Math.random()-.5;t++){let e=f[Math.random()<.7?r.spigolo>0?0:1:+(r.spigolo>0)],t=(Math.random()-.75)*.9;this.polvereAp.lancia(e.x+p.x*t,e.y+.05,e.z+p.z*t,p.x*r.v*.5-p.z*h*(1.5+3.4*Math.random())+(Math.random()-.5),.8+Math.random()*2.2,p.z*r.v*.5+p.x*h*(1.5+3*Math.random()),.15+.16*m)}this.salta&&(this.yaw=o),this.yaw+=Math.atan2(Math.sin(o-this.yaw),Math.cos(o-this.yaw))*(1-Math.exp(-e*3.4));let g=Math.sin(this.yaw),_=-Math.cos(this.yaw),v=this.verticale?5.6:4.9,y=this.verticale?2.3:1.9,b=(i.altezza(s+g*14,c+_*14)-l)/14;this.pendio=this.salta||this.pendio===void 0?b:this.pendio+(b-this.pendio)*(1-Math.exp(-e*2.2));let x=(this.verticale?60:46)+Math.max(0,r.v-8)*.8;Math.abs(x-this.c.fov)>.05&&(this.c.fov+=(x-this.c.fov)*(1-Math.exp(-e*3)),this.c.updateProjectionMatrix());let S=s-g*v,C=c-_*v,w=n(this.pendio,-.6,.35),T=CS(S,Math.max(u-v*w*.62+y,i.altezza(S,C)+1.2),C),E=CS(s+g*5,u+5*w+(this.verticale?.75:1.05),c+_*5);this.inquadra(T,E,e,9,r.spigolo*-.0016)}scia(e,t){let r=this.d,i=pS(r.s)+r.x,a=-r.s,o=(pS(r.s+1)-pS(r.s-1))/2,s=r.rotta+Math.atan(o);this.sVista=r.s;let c={...this.anima.passo(t,r,e),spigolo:n(r.spigolo*.55+(r.piega??0)*.45,-62,62),rotta:r.rotta/Math.PI*180};this.tu.applica(c);let l=this.mondo.altezza(i,a),u=r.aria?r.y:l;this.tu.colloca(i,a,this.mondo,s,u);let d=this.tu.piedi.map(e=>e.getWorldPosition(CS())),f=CS(Math.sin(s),0,-Math.cos(s));r.aria||this.trTu.aggiungi(d,f,r.sbando);let p=r.aria?0:(Math.abs(r.spigolo)/60*.35+r.sbando+.04)*r.v/12,m=-Math.sign(r.spigolo);for(let t=0;t<60*e*7*p+Math.random()-.5;t++){let e=d[Math.random()<.7?r.spigolo>0?0:1:+(r.spigolo>0)],t=(Math.random()-.75)*.9;this.polvere.lancia(e.x+f.x*t,e.y+.05,e.z+f.z*t,f.x*r.v*.5-f.z*m*(1.5+3.4*Math.random())+(Math.random()-.5),.8+Math.random()*2.2,f.z*r.v*.5+f.x*m*(1.5+3*Math.random()),.15+.16*p)}if(this.maestro.gruppo.visible){let t=r.s+9.5+r.v*.22,i=e=>pS(e)+r.linea(e),a=1.2,s=i(t),c=Math.atan2(i(t+a)-i(t-a),2*a),l=(Math.atan2(i(t+2*a)-i(t),2*a)-Math.atan2(i(t)-i(t-2*a),2*a))/(2*a),u=this.lez.pista?.a?n(Math.atan(r.v*r.v*l/9.81)*57.3*1.25,-56,56):0;this.spM+=(u-this.spM)*(1-Math.exp(-e*7));let d=this.lez.molla?16*Math.cos(t*.2992)*-1:-8*Math.exp(-((this.spM/12)**2));this.maestro.applica({...bx(this.spM,d),rotta:(c-Math.atan(o))*57.3}),this.maestro.colloca(s,-t,this.mondo,c);let f=this.maestro.piedi.map(e=>e.getWorldPosition(CS())),p=CS(Math.sin(c),0,-Math.cos(c));this.trMa.aggiungi(f,p,0);let m=Math.abs(this.spM)/60*r.v/13;for(let t=0;t<60*e*3*m+Math.random()-.5;t++){let e=f[this.spM>0?0:1];this.polvere.lancia(e.x,e.y+.05,e.z,p.x*r.v*.4+p.z*Math.sign(this.spM)*2*Math.random(),.6+Math.random()*1.4,p.z*r.v*.4-p.x*Math.sign(this.spM)*2*Math.random(),.13)}}this.gradi+=(r.gradi-this.gradi)*(1-Math.exp(-e*3));let h=Math.tan(this.gradi*Math.PI/180),g=this.verticale?5.4:4.7,_=this.verticale?2.35:1.95,v=s*.45,y=u,b=(this.verticale?60:46)+Math.max(0,r.v-8)*.8;Math.abs(b-this.c.fov)>.05&&(this.c.fov+=(b-this.c.fov)*(1-Math.exp(-e*3)),this.c.updateProjectionMatrix());let x=i-Math.sin(v)*g,S=a+Math.cos(v)*g,C=CS(x,Math.max(y+g*h*.62+_,this.mondo.altezza(x,S)+1),S),w=CS(i+Math.sin(v)*5,y-5*h+(this.verticale?.75:1.05),a-Math.cos(v)*5);this.inquadra(C,w,e,7,r.spigolo*-.0016)}fermo(e,t){let n=this.casa,r=pS(n),i=-n;this.sVista=n;let a=this.verticale;if(this.modo===`casa`){let t={...bx(26*Math.sin(this.t*.55)),rotta:0};t.piega+=3*Math.sin(this.t*1.3),this.tu.applica(t),this.tu.colloca(r,i,this.mondo,0);let n=-.62+.13*Math.sin(this.t*.11),o=a?4.6:4.3,s=this.mondo.altezza(r,i);this.inquadra(CS(r+Math.sin(n)*o,s+(a?1.45:1.55),i+Math.cos(n)*o),a?CS(r+.1,s-.55,i):CS(r-1.5,s+.62,i-.6),e,3,0)}else if(this.modo===`profilo`){this.tu.applica({...t,spigolo:0,rotta:0}),this.tu.colloca(r,i,this.mondo,0),this.maestro.applica(bx(0)),this.maestro.colloca(r,i-2.1,this.mondo,0);let n=this.mondo.altezza(r,i),o=a?6.6:5;this.inquadra(CS(r-o,n+1,i-1.05),CS(r,n+(a?.4:1.15),i-1.05),e,3,0)}else{this.tu.applica({...this.tua,spigolo:this.spC,rotta:0}),this.tu.colloca(r+.95,i,this.mondo,0),this.maestro.applica(bx(this.spC)),this.maestro.colloca(r-.95,i,this.mondo,0);let t=Math.PI+.5*Math.sin(this.t*.35),n=a?8.2:5.6,o=this.mondo.altezza(r,i);this.inquadra(CS(r+Math.sin(t)*n,o+.9,i+Math.cos(t)*n),CS(r,o+(a?-1.6:.6),i),e,3,0),a||this.c.setViewOffset(innerWidth,innerHeight,innerWidth*.17,0,innerWidth,innerHeight)}}inquadra(e,t,n,r,i){this.modo!==`confronto`&&this.c.view?.enabled&&this.c.clearViewOffset();let a=this.salta?1:1-Math.exp(-n*r);this.modo===`libero`&&!this.salta?(this.pos.lerp(e,Math.min(1,a*1.6)),this.mira.lerp(t,Math.min(1,a*2.2))):this.salta||this.modo!==`sci`?(this.pos.lerp(e,a),this.mira.lerp(t,a)):(this.pos.set(this.pos.x+(e.x-this.pos.x)*a,this.pos.y+(e.y-this.pos.y)*Math.min(1,a*1.8),e.z),this.mira.set(this.mira.x+(t.x-this.mira.x)*Math.min(1,a*1.5),this.mira.y+(t.y-this.mira.y)*Math.min(1,a*1.8),t.z)),this.salta=!1,this.c.position.copy(this.pos),this.c.up.set(Math.sin(-i),Math.cos(i),0),this.c.lookAt(this.mira)}disegna(e){this.bagliore&&this.modo!==`libero`?this.comp.render():this.r.render(this.modo===`libero`?this.ap.scena:this.s,this.c),this.media=this.media*.96+e*1e3*.04,this.bloccaQualita||(this.media>21?++this.lenti>70&&(this.lenti=-60,this.bagliore&&this.scala<=1.5?this.bagliore=!1:this.scala>.8&&(this.scala=Math.max(.8,this.scala*.85),this.dimensiona(),this.salta=!1)):this.lenti=Math.max(-60,this.lenti-1))}},TS=class{constructor(){if(this.accesa=!0,this.v=null,this.s=globalThis.speechSynthesis,this.s){let e=()=>this.scegli();e(),this.s.addEventListener?.(`voiceschanged`,e)}}scegli(){let e=this.s.getVoices().filter(e=>e.lang?.toLowerCase().startsWith(`it`)),t=e=>(/natural|neural|premium|enhanced/i.test(e.name)?4:0)+(/google/i.test(e.name)?2:0)+(e.localService?1.5:0);this.v=e.sort((e,n)=>t(n)-t(e))[0]??null}sblocca(){if(!this.s)return;let e=new SpeechSynthesisUtterance(` `);e.volume=0,this.s.speak(e)}di(e,{forza:t=!0,ritmo:n=1.06}={}){return!this.accesa||!this.s?Promise.resolve():(t&&this.s.cancel(),new Promise(t=>{let r=new SpeechSynthesisUtterance(e);r.lang=`it-IT`,this.v&&(r.voice=this.v),r.rate=n,r.pitch=.98;let i=()=>{clearTimeout(a),t()},a=setTimeout(i,1500+e.length*90);r.onend=r.onerror=i,this.ultima=r,this.s.speak(r)}))}zitto(){this.s?.cancel()}},ES=class{avvia(){if(this.c)return this.c.resume();let e=this.c=new AudioContext,t=e.sampleRate*3,n=e.createBuffer(1,t,e.sampleRate),r=n.getChannelData(0),i=0;for(let e=0;e<t;e++){let t=Math.random()*2-1;i=(i+.03*t)/1.03,r[e]=t*.35+i*5}this.g=e.createGain(),this.g.gain.value=1,this.g.connect(e.destination);let a=(t,r,i)=>{let a=e.createBufferSource();a.buffer=n,a.loop=!0,a.playbackRate.value=.8+Math.random()*.4;let o=e.createBiquadFilter();o.type=t,o.frequency.value=r,o.Q.value=i;let s=e.createGain();return s.gain.value=0,a.connect(o).connect(s).connect(this.g),a.start(),{k:o,g:s}};this.vento=a(`lowpass`,400,.6),this.neve=a(`bandpass`,2600,.7)}scia(e,t,n){if(!this.c)return;let r=this.c.currentTime,i=Math.min(1,e/18);this.vento.g.gain.setTargetAtTime(.015+i*i*.16,r,.2),this.vento.k.frequency.setTargetAtTime(260+i*900,r,.2),this.neve.g.gain.setTargetAtTime(i*(.012+Math.abs(t)/60*.05+n*.2),r,.06),this.neve.k.frequency.setTargetAtTime(3400-n*1900,r,.08)}ferma(){if(this.c)for(let e of[this.vento,this.neve])e.g.gain.setTargetAtTime(0,this.c.currentTime,.3)}nota(e=660,t=.16,n=.14,r=0){if(!this.c)return;let i=this.c.currentTime+r,a=this.c.createOscillator(),o=this.c.createGain();a.type=`sine`,a.frequency.value=e,o.gain.setValueAtTime(0,i),o.gain.linearRampToValueAtTime(n,i+.012),o.gain.exponentialRampToValueAtTime(8e-4,i+t),a.connect(o).connect(this.g),a.start(i),a.stop(i+t+.05)}bene(){this.nota(784),this.nota(1175,.24,.12,.09)}correggi(){this.nota(392,.2,.16)}},eC=[[`busto`,e.spallaS,e.spallaD],[`busto`,e.spallaS,e.ancaS],[`busto`,e.spallaD,e.ancaD],[`busto`,e.ancaS,e.ancaD],[`mani`,e.spallaS,e.gomitoS],[`mani`,e.gomitoS,e.polsoS],[`mani`,e.spallaD,e.gomitoD],[`mani`,e.gomitoD,e.polsoD],[`gambaS`,e.ancaS,e.ginocchioS],[`gambaS`,e.ginocchioS,e.cavigliaS],[`gambaD`,e.ancaD,e.ginocchioD],[`gambaD`,e.ginocchioD,e.cavigliaD],[`gambaS`,e.talloneS,e.puntaS],[`gambaD`,e.talloneD,e.puntaD]];function tC(t,n,r,{parte:i=null,bene:a=!1,video:o=!0,riempi:s=!1,specchia:c=!0}={}){let l=Math.min(devicePixelRatio,2),u=t.clientWidth,d=t.clientHeight;if(!u)return;t.width!==Math.round(u*l)&&(t.width=Math.round(u*l),t.height=Math.round(d*l));let f=t.getContext(`2d`);f.setTransform(l,0,0,l,0,0),f.clearRect(0,0,u,d);let p=r?.aspetto??(n?.videoWidth/n?.videoHeight||16/9),m=s?Math.min(u/p,d):d,h=u/2;!s&&r&&(h=u/2-(r.img[e.ancaS].x+r.img[e.ancaD].x)/2*m*(c?1:-1));let g=e=>h+e.x*m*(c?1:-1),_=e=>d/2-e.y*m;if(o&&n?.readyState>=2&&(f.save(),c&&(f.translate(h,0),f.scale(-1,1),f.translate(-h,0)),f.drawImage(n,h-m*p/2,d/2-m/2,m*p,m),f.restore(),f.fillStyle=`rgba(8,26,48,.34)`,f.fillRect(0,0,u,d)),!r)return;let v=r.img,y=Math.max(3,Math.min(u,d)*(s?.013:.03));f.lineCap=`round`;let b=e=>i&&(i===e||i===`gambe`&&e.startsWith(`gamba`)||i===`tutto`);for(let e of[0,1])for(let[t,n,r]of eC)Math.min(v[n].v,v[r].v)<.35||(f.strokeStyle=e?b(t)?a?`#2fd37a`:`#ff3b2f`:`#fff`:`rgba(6,20,38,.55)`,f.lineWidth=e?y*(b(t)?1.6:1):y*2,f.beginPath(),f.moveTo(g(v[n]),_(v[n])),f.lineTo(g(v[r]),_(v[r])),f.stroke());f.fillStyle=`#fff`,f.beginPath(),f.arc(g(v[e.naso]),_(v[e.naso]),y*2.6,0,7),f.fill()}function nC(){let e=0,t=1,r=0;return(i,a,o)=>{let s=7+i.v*.55,c=Math.atan2(i.linea(i.s+s)-i.x,s)-i.rotta;e+=(n(c*40,-15,15)-e)*(1-Math.exp(-o*6)),r+=o;let l=a<9?``:a<17?`gambe`:a<25?``:a<36?`moto`:a<43?``:a<51?`mani`:``;t+=(+!!l-t)*(1-Math.exp(-o*3));let u=Math.sign(e)||1,d=Math.min(1,Math.abs(e)/13),f=e=>l===e?t:0,p=(50+3*Math.sin(r*2))*(1-.78*f(`gambe`)),m=-u*d*14*(1-f(`moto`))+u*d*15*f(`moto`),h=p+13*d*(1-f(`gambe`)),g=p-5*d*(1-f(`gambe`)),_=.38-.5*f(`mani`),v=f(`mani`),y=(e,t)=>e.map((e,n)=>e+(t[n]-e)*v);return{t:a*1e3,piegaS:u>0?g:h,piegaD:u>0?h:g,gambe:e,busto:m,angolazione:e-m,spalle:-m,bustoAvanti:30,caricoD:.5+u*d*(f(`moto`)?.12:-.22),giroSpalle:0,base:.85,asseGinocchia:1,manoS:{alta:_,v:1},manoD:{alta:_,v:1},spostato:0,visto:1,polsiSu:!1,braccia:{sopraS:y(yx.sopraS,[-.2,-.97,-.15]),sopraD:y(yx.sopraD,[.2,-.97,-.15]),sottoS:y(yx.sottoS,[-.1,-.95,.2]),sottoD:y(yx.sottoD,[.1,-.95,.2])}}}}var rC=[{id:`r-kalcher`,nome:`7 · Kalcher Alm`,colore:`rossa`,lunga:1300,alto:2018,basso:1829,massima:17,tratti:[[30,2],[10,3],[10,4],[10,6],[10,8],[10,10],[10,12],[10,13],[30,15],[10,13],[10,12],[10,11],[10,9],[10,7],[10,6],[40,5],[10,6],[10,7],[20,8],[30,9],[40,10],[80,11],[20,12],[20,11],[10,10],[10,9],[10,8],[20,7],[40,6],[10,7],[10,8],[10,10],[10,12],[10,13],[10,15],[20,17],[10,16],[10,14],[10,12],[10,11],[10,9],[10,8],[20,7],[10,9],[20,10],[10,11],[10,13],[10,14],[10,15],[10,14],[20,13],[10,12],[10,11],[10,9],[10,8],[10,6],[10,5],[10,4],[10,3],[30,2],[10,4],[10,8],[10,10],[10,12],[20,13],[10,14],[10,13],[10,12],[10,10],[20,8],[10,7],[10,6],[10,5],[10,3],[30,2],[20,3],[20,4],[20,5],[10,6],[30,7],[10,6],[20,5],[10,4],[50,2]],rotta:[1.53,1.35,1.25,.95,.82,.69,.6,.6,.6,.6,.6,.6,.61,.62,.63,.64,.64,.61,.55,.48,.34,.24,.1,-.07,-.18,-.29,-.38,-.61,-.84,-1.05,-1.17,-1.11,-1.07,-1.03,-1.01,-1.01,-.97,-.93,-.88,-.84,-.82,-.8,-.77,-.73,-.7,-.59,-.29,.03,.31,.28,-.11,-.45,-1.12],rifugi:[[1100,1,`Kalcheralm`]],impianti:[{nome:`Malga Calice`,posti:4,cupola:!0,colore:1922488,monte:!1,valle:!0,p:[[991,-123],[1002,-113],[1013,-103],[1024,-93],[1034,-83],[1043,-73],[1054,-64],[1064,-55],[1075,-46],[1087,-38],[1099,-29],[1111,-21],[1124,-12],[1136,-4],[1149,5],[1174,8],[1188,0],[1201,-7],[1214,-15],[1228,-23],[1308,-7]]},{nome:`Malga Calice`,posti:4,cupola:!0,colore:1922488,monte:!1,valle:!0,p:[[-58,-30],[-45,-23],[-32,-16],[-18,-9],[-5,-2]]}]},{id:`r-saxner`,nome:`Saxner I`,colore:`rossa`,lunga:1570,alto:2139,basso:1811,massima:21,tratti:[[10,6],[20,7],[10,8],[10,9],[20,8],[10,9],[10,10],[30,12],[10,13],[50,14],[10,15],[10,14],[10,13],[10,12],[10,11],[10,10],[10,9],[10,8],[10,9],[10,10],[10,11],[20,12],[10,14],[10,15],[20,16],[20,17],[10,16],[10,15],[10,14],[10,13],[10,12],[10,11],[20,10],[20,9],[10,8],[10,7],[10,6],[40,5],[20,6],[10,7],[30,9],[10,10],[10,11],[10,12],[10,13],[10,12],[10,13],[10,14],[30,15],[10,14],[10,13],[10,11],[10,10],[10,8],[10,4],[20,2],[10,3],[10,6],[10,7],[10,9],[10,12],[10,14],[20,15],[20,16],[10,17],[10,19],[20,20],[10,19],[10,18],[10,17],[10,16],[10,15],[30,14],[10,15],[10,17],[10,19],[10,20],[10,21],[10,20],[20,21],[10,20],[10,18],[10,15],[10,12],[10,10],[10,6],[10,3],[20,2],[10,4],[10,7],[10,10],[10,13],[40,15],[10,14],[30,13],[20,14],[10,15],[40,14],[10,13],[20,12],[10,11],[20,10],[10,9],[50,8],[20,9],[10,10],[20,11],[10,12],[10,11],[10,9],[10,7]],rotta:[1.63,1.58,1.57,1.47,1.47,1.46,1.43,1.44,1.49,1.54,1.59,1.63,1.65,1.64,1.6,1.52,1.33,1.07,.8,.56,.4,.27,.16,.03,-.08,-.13,-.14,-.1,.05,.28,.5,.7,.79,.83,.89,1.04,1.19,1.39,1.5,1.43,1.21,.82,.52,.43,.52,.68,.7,.47,.2,-.05,-.15,-.12,-.12,-.12,-.09,-.05,-.01,.03,.07,.17,.28,.39,.47,.47],rifugi:[],impianti:[{nome:`Wasserfalleralm`,posti:4,cupola:!0,colore:1746612,monte:!0,valle:!1,p:[[1168,57],[1183,58],[1198,59],[1213,59],[1227,74],[1228,60],[1235,85],[1249,90],[1263,96],[1277,101],[1291,107],[1305,112],[1319,118],[1333,123],[1347,129]]},{nome:`Saxner`,posti:6,cupola:!0,colore:1746612,monte:!1,valle:!0,p:[[1429,-127],[1441,-118],[1453,-109],[1465,-100],[1470,-90],[1474,-80],[1488,-74],[1501,-67],[1508,-63],[1516,-60],[1528,-57],[1543,-54],[1558,-51],[1572,-48],[1587,-45],[1602,-42]]},{nome:`Saxner`,posti:6,cupola:!0,colore:1746612,monte:!0,valle:!1,p:[[8,-39],[37,-52],[50,-62],[57,-71],[68,-82],[74,-94],[80,-105],[94,-117],[116,-127]]}]},{id:`r-saxner2`,nome:`16 · Saxner II`,colore:`rossa`,lunga:1790,alto:2141,basso:1802,massima:22,tratti:[[10,3],[10,5],[10,6],[10,9],[10,13],[20,15],[40,16],[20,15],[10,14],[10,12],[10,11],[10,9],[10,7],[30,6],[10,7],[20,8],[30,9],[10,10],[10,11],[10,12],[40,13],[10,11],[10,9],[20,7],[50,8],[40,10],[20,11],[30,10],[10,11],[10,13],[10,15],[10,17],[10,19],[10,21],[20,22],[10,21],[10,20],[10,19],[10,18],[10,16],[10,12],[10,9],[20,7],[10,6],[20,4],[10,6],[10,9],[10,10],[50,11],[20,10],[20,9],[20,10],[10,12],[20,13],[30,12],[10,11],[10,9],[10,6],[40,4],[20,5],[60,7],[10,9],[10,11],[10,15],[10,18],[10,20],[10,21],[20,22],[10,21],[10,18],[10,16],[10,15],[30,14],[30,15],[20,16],[30,17],[10,18],[10,19],[20,20],[20,21],[10,20],[10,19],[10,17],[10,15],[10,13],[10,11],[10,9],[10,7],[10,5],[10,4],[10,3],[80,2],[30,3],[10,2],[10,3],[10,4],[10,5],[10,6],[10,8],[10,9],[10,11],[40,12],[10,11],[10,9],[10,7],[10,6],[10,4],[40,2]],rotta:[-.77,-.64,-.48,-.26,-.13,-.11,-.25,-.4,-.46,-.47,-.43,-.37,-.26,-.18,-.07,.02,.05,.12,.18,.23,.29,.33,.33,.34,.35,.35,.35,.35,.52,.86,1.31,1.7,1.84,1.83,1.81,1.79,1.82,1.85,1.83,1.79,1.68,1.56,1.44,1.22,1,.81,.63,.59,.61,.76,.92,1.14,1.34,1.41,1.47,1.48,1.48,1.47,1.4,1.34,1.21,1.08,1,.97,.85,.74,.62,.46,.38,.08,-.07,-.38],rifugi:[[1130,1,`Saxnerhütte`]],impianti:[{nome:`Saxner`,posti:6,cupola:!0,colore:1746612,monte:!1,valle:!1,p:[[1339,126],[1349,115],[1360,104],[1370,94],[1381,83],[1391,72],[1402,62],[1412,51],[1423,40],[1433,29],[1444,19],[1454,8],[1465,-3],[1477,-12],[1491,-20],[1504,-28],[1520,-35],[1540,-41],[1557,-44],[1572,-48],[1584,-51],[1595,-54],[1612,-60],[1659,-57],[1673,-54],[1688,-51],[1797,-2],[1810,-9],[1823,-16]]},{nome:`Saxner`,posti:6,cupola:!0,colore:1746612,monte:!0,valle:!1,p:[[10,39],[11,54],[12,69],[14,84],[15,99],[109,116],[109,109],[120,127]]}]},{id:`r-blosegg`,nome:`Blosegg`,colore:`rossa`,lunga:2540,alto:1836,basso:1292,massima:21,tratti:[[20,2],[10,3],[10,4],[20,5],[30,7],[10,6],[10,5],[10,4],[20,2],[10,3],[10,6],[10,8],[10,10],[10,12],[10,14],[20,15],[10,14],[10,13],[30,12],[10,11],[10,10],[20,9],[20,8],[10,7],[10,8],[10,10],[10,12],[10,13],[30,14],[10,12],[10,10],[10,8],[30,7],[10,9],[10,10],[10,11],[10,12],[10,13],[20,12],[10,10],[10,9],[10,8],[10,7],[30,6],[30,7],[10,8],[10,9],[10,11],[40,12],[20,11],[30,10],[20,9],[10,8],[10,7],[10,5],[20,4],[10,5],[10,6],[10,7],[10,8],[20,9],[40,10],[10,11],[20,12],[40,13],[10,12],[10,11],[20,10],[20,11],[10,13],[10,14],[10,15],[10,16],[10,18],[10,19],[100,20],[40,21],[10,20],[10,19],[10,18],[10,16],[10,15],[30,14],[30,13],[20,14],[10,15],[10,16],[10,17],[10,19],[30,20],[10,21],[10,19],[40,18],[20,17],[30,18],[20,17],[10,16],[10,15],[10,14],[10,13],[10,12],[10,11],[30,10],[20,9],[10,7],[20,6],[10,7],[10,8],[10,9],[10,10],[10,12],[10,13],[10,12],[10,10],[10,8],[10,6],[10,4],[20,3],[10,5],[10,8],[10,9],[10,12],[10,13],[10,15],[10,17],[20,18],[10,19],[10,20],[30,21],[20,20],[20,19],[30,18],[40,19],[20,18],[10,17],[20,16],[10,15],[20,14],[10,13],[20,12],[50,11],[150,12],[10,11],[10,10],[10,9],[10,8],[10,7],[10,6],[30,5],[10,4],[20,3]],rotta:[-2.17,-1.74,-1.51,-1.13,-1.05,-.91,-.63,-.36,-.19,-.2,-.3,-.34,-.29,-.2,-.14,-.1,-.12,-.23,-.34,-.47,-.58,-.65,-.79,-.98,-1.17,-1.41,-1.58,-1.61,-1.59,-1.39,-1.09,-.7,-.31,-.03,.16,.17,.14,.11,.08,.07,.1,.19,.33,.46,.56,.61,.59,.58,.63,.68,.71,.73,.68,.64,.63,.63,.63,.58,.49,.39,.22,.05,-.08,-.21,-.28,-.32,-.34,-.37,-.38,-.25,-.11,.03,.17,.19,.12,.05,0,-.01,.05,.15,.22,.27,.36,.42,.6,.81,1,1.22,1.31,1.32,1.29,1.22,1.15,1.15,1.15,1.15,1.21,1.33,1.44,1.47,1.49,1.42],rifugi:[[190,-1,`Waldhütte`],[1900,1,`Midls Kostn`]],impianti:[{nome:`Racines-Giovo`,posti:8,tipo:`cabinovia`,colore:0xc4161c,monte:!1,valle:!0,p:[[2516,92],[2516,106],[2521,118],[2523,79],[2529,65],[2535,52],[2542,38],[2548,24],[2555,11],[2561,-3]]},{nome:`Wasserfalleralm`,posti:4,cupola:!0,colore:1746612,monte:!1,valle:!0,p:[[1719,-125],[1721,-104],[1732,-116],[1735,-98],[1749,-92],[1763,-87],[1765,-84],[1778,-82],[1779,-80],[1793,-81],[1808,-80],[1823,-79],[1838,-79],[1853,-78],[1888,-75]]},{nome:`Wasserfalleralm`,posti:4,cupola:!0,colore:1746612,monte:!1,valle:!1,p:[[764,-113],[777,-106],[779,-129],[791,-99],[804,-92],[816,-81],[817,-84],[827,-78],[830,-77],[842,-77],[855,-75],[869,-74],[884,-74],[902,-73],[922,-71],[938,-68],[953,-65],[968,-63],[982,-60],[997,-57],[1012,-54],[1022,-51],[1033,-49],[1048,-48],[1059,-51],[1065,-54],[1076,-56],[1090,-61],[1099,-68],[1116,-73],[1130,-78],[1144,-83],[1159,-89],[1174,-94],[1191,-98],[1201,-102],[1208,-106],[1222,-112],[1236,-118],[1241,-126]]},{nome:`Enzian`,posti:8,cupola:!0,colore:1746612,monte:!1,valle:!0,p:[[107,-123],[113,-109],[120,-95],[126,-82],[133,-68],[137,-39],[139,-54],[146,-27]]},{nome:`Blosegg`,posti:2,cupola:!1,colore:1464248,monte:!1,valle:!0,p:[[2228,120],[2231,108],[2242,98],[2254,88],[2260,80],[2267,72],[2279,64],[2292,56],[2305,48],[2317,40],[2330,32],[2343,24],[2355,16],[2368,8],[2381,0],[2393,-9],[2406,-17],[2418,-25],[2426,-33],[2433,-42],[2443,-53]]},{nome:`Blosegg`,posti:2,cupola:!1,colore:1464248,monte:!0,valle:!1,p:[[1782,24],[1796,29],[1810,35],[1824,40],[1837,46],[1851,52],[1858,57],[1871,64],[1879,72],[1892,81],[1897,91],[1908,100],[1922,109],[1950,117],[1967,124]]}]},{id:`r-profi`,nome:`2a · Rinneralm Profi`,colore:`nera`,lunga:550,alto:1972,basso:1857,massima:22,tratti:[[10,14],[10,17],[10,19],[10,21],[10,19],[10,17],[20,15],[10,16],[10,17],[10,18],[10,19],[10,21],[10,22],[10,21],[10,20],[10,19],[10,17],[10,15],[10,12],[10,9],[10,6],[10,4],[10,3],[30,2],[10,3],[10,5],[10,8],[20,10],[10,9],[10,8],[20,9],[50,7],[20,6],[10,8],[10,9],[10,10],[10,13],[10,14],[10,16],[10,17],[10,16],[10,15],[10,13],[10,11],[10,8]],rotta:[-.91,-.91,-.91,-.89,-.86,-.84,-.82,-.83,-.86,-.89,-.94,-.98,-1,-1.04,-1.07,-1.1,-1.13,-1.14,-1.14,-1.14,-1.14,-1.14,-1.14],rifugi:[],impianti:[{nome:`Rinneralm`,posti:6,cupola:!0,colore:3949645,monte:!1,valle:!1,p:[[-50,82],[-36,87],[-22,92],[-8,98],[6,103],[21,108],[35,113],[49,118],[63,124],[78,129]]}]},{id:`r-bosco`,nome:`Waldabfahrt`,colore:`rossa`,lunga:1480,alto:1806,basso:1456,massima:20,tratti:[[10,6],[10,8],[10,9],[10,11],[70,10],[30,11],[50,12],[40,11],[50,12],[10,13],[60,12],[100,13],[20,12],[10,11],[20,10],[20,9],[70,8],[20,9],[20,10],[10,11],[20,12],[20,13],[30,14],[50,15],[40,16],[30,17],[10,18],[10,17],[20,18],[10,17],[30,16],[10,15],[10,16],[50,15],[10,16],[40,15],[10,14],[10,13],[20,11],[10,10],[10,12],[10,13],[10,14],[10,15],[10,16],[10,17],[30,18],[30,19],[40,20],[20,19],[20,18],[10,17],[30,18],[50,19],[10,18],[10,17],[10,14],[10,13],[10,10],[10,8],[10,5],[10,4],[10,3],[20,2]],rotta:[.74,.79,.74,.62,.48,.28,.13,.09,.07,.11,.18,.22,.28,.35,.42,.49,.52,.52,.52,.52,.44,.35,.24,.15,.12,.07,.03,-.02,-.04,.02,.09,.15,.11,.09,.11,.2,.41,.62,.75,.8,.65,.34,.03,-.18,-.16,-.03,.17,.31,.37,.41,.41,.42,.51,.52,.52,.57,.71,1.02,1.25,1.55],rifugi:[],impianti:[{nome:`Wasserfalleralm`,posti:4,cupola:!0,colore:1746612,monte:!1,valle:!1,p:[[61,124],[66,115],[80,108],[93,102],[94,93],[95,98],[109,91],[116,89],[122,90],[133,91],[142,91],[153,93],[168,95],[177,99],[189,103],[215,107],[233,108],[252,110],[276,110],[291,110],[306,110],[322,110],[365,107],[379,103],[394,99],[408,95],[422,91],[437,87],[451,83],[466,79],[480,75],[495,70],[506,66],[516,62],[527,61],[537,61],[549,61],[562,61],[575,63],[587,66],[602,68],[619,69],[633,71],[645,73],[654,77],[665,82],[679,86],[693,91],[707,95],[722,100],[751,104],[782,104],[796,104],[802,104],[807,104],[821,107],[836,110],[840,116],[969,112],[975,103],[983,94],[996,86],[1004,79],[1011,72],[1013,66],[1017,61],[1032,60],[1036,63],[1047,59],[1050,68],[1056,73],[1070,80],[1074,89],[1080,98],[1153,103],[1191,101],[1206,99],[1221,97],[1235,94],[1250,91],[1265,89],[1280,86],[1297,84],[1315,80],[1340,72],[1354,67],[1363,63],[1372,60],[1485,7],[1493,19],[1501,32],[1509,45]]},{nome:`Saxner`,posti:6,cupola:!0,colore:1746612,monte:!1,valle:!0,p:[[-46,-43],[-31,-44],[-16,-45],[-1,-46],[14,-47]]}]}],iC=(e,t,n)=>({s:e,l:t,h:n});function aC(e){let t=[],n=t=>e.a*Math.min(1,Math.max(0,(t-30)/30))*Math.sin(2*Math.PI*(t-30)/e.l),r=t=>e.salti.some(e=>t>e.s-14&&t<e.s+26);for(let i=45;i<e.lunga-30;i+=9)r(i)||t.push({tipo:`gettone`,s:i,l:n(i),alto:.9});for(let i=30+e.l/4;i<e.lunga-30;i+=e.l/2)i>50&&!r(i)&&t.push({tipo:`porta`,s:i,l:n(i),colore:t.length%2});for(let n of e.salti)for(let[e,r]of[[4,1.9],[7.5,2.4],[11,1.9]])t.push({tipo:`gettone`,s:n.s+e,l:n.l,alto:r,volo:!0});return t.sort((e,t)=>e.s-t.s)}var oC=[{id:`bosco`,nome:`Il Bosco`,colore:`blu`,lunga:850,a:6,l:70,sotto:`Dolce e larga, 2 salti`,tratti:[[90,10],[140,15],[90,7],[160,17],[110,9],[140,16],[120,11]],salti:[iC(300,0,.8),iC(620,-3,.9)]},{id:`parco`,nome:`Snowpark`,colore:`viola`,lunga:900,a:4,l:90,sotto:`Salti uno dietro l’altro`,tratti:[[60,14],[300,16],[60,9],[300,18],[200,14]],salti:[iC(110,0,.8),iC(190,-4,1),iC(270,4,1),iC(360,0,1.2),iC(470,-3,1),iC(550,3,1.3),iC(640,0,1.4),iC(730,-4,1.1),iC(810,2,1.5)]},{id:`muro`,nome:`Il Muro`,colore:`rossa`,lunga:1e3,a:7,l:64,sotto:`Due muri ripidi e un piano`,tratti:[[120,13],[170,27],[90,7],[130,18],[200,30],[100,9],[200,15]],salti:[iC(330,0,1),iC(760,3,1.1)]},{id:`nera`,nome:`Canalone Nero`,colore:`nera`,lunga:1300,a:6,l:52,sotto:`Fino a 34 gradi`,tratti:[[80,18],[160,31],[60,14],[220,34],[80,12],[180,28],[90,22],[200,33],[200,16]],salti:[iC(270,-2,.9),iC(640,2,1.1),iC(1050,0,1.3)]}],sC=[...rC.map(e=>({...e,zona:`racines`,a:6,l:66,sotto:`${e.alto} → ${e.basso} m · fino a ${e.massima}°`,salti:[iC(Math.round(e.lunga*.34),0,.7),iC(Math.round(e.lunga*.7),e.lunga%7-3,.9)]})),...oC].map(e=>({...e,oggetti:aC(e)})),cC=class{constructor(e){this.lunga=(e.gambaS+e.gambaD)/2,this.base=null,this.aria=!1}passo({yS:e,yD:t,anche:n},r){let i=this.lunga;if(!this.base)return this.base={s:e,d:t},this.prima={anche:n,t:r},null;let a=Math.min(.2,Math.max(.008,(r-this.prima.t)/1e3)),o=(n-this.prima.anche)/i/a;this.prima={anche:n,t:r};let s=Math.min(e-this.base.s,t-this.base.d)/i;if(!this.aria){if(s>.085&&o>.35)return this.aria=!0,this.da=r,this.cima=s,`stacco`;if(s<.05){let n=1-Math.exp(-a/.5);this.base.s+=(e-this.base.s)*n,this.base.d+=(t-this.base.d)*n}return null}return this.cima=Math.max(this.cima,s),s<.035||r-this.da>1100?(this.aria=!1,this.durata=(r-this.da)/1e3,this.durata>=1.1&&(this.base={s:e,d:t}),`atterra`):null}},lC=160,uC=12.6,dC=2.5,fC=19,pC=new H(-.56,.47,.68).normalize(),mC={blu:1138882,rossa:0xd3231f,nera:1448221},hC=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},gC=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function _C(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(gC(n,r)*(1-o)+gC(n+1,r)*o)*(1-s)+(gC(n,r+1)*(1-o)+gC(n+1,r+1)*o)*s}var vC=(e,t,n,r,i)=>t+.5*i*(n-e+i*(2*e-5*t+4*n-r+i*(3*(t-n)+r-e)));async function yC(){let e=`./racines/`,t=async t=>{let n=await fetch(e+t).then(e=>e.arrayBuffer()),r=new Uint8Array(n,0,2);return r[0]===31&&r[1]===139?new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer():n},[n,r,i]=await Promise.all([fetch(e+`mappa.json`).then(e=>e.json()),t(`rilievo.dat`),t(`bosco.dat`)]),a=new Uint16Array(r),o=(e,t,r)=>{let i=new Float32Array(t*r);for(let o=0;o<r;o++){let r=0;for(let s=0;s<t;s++)r=r+a[e+o*t+s]&65535,i[o*t+s]=r/10+500-n.h0}return i},s=n.w*n.h,c=n.anelli.map(e=>{let t=o(s,e.w,e.w);return s+=e.w*e.w,{...e,q:t}});return{M:n,vicino:o(0,n.w,n.h),anelli:c,bosco:new Uint8Array(i)}}var bC=class{constructor(e){this.lista=e,this.celle=new Map,e.forEach((e,t)=>{for(let n=0;n+1<e.p.length;n++){let[r,i]=e.p[n],[a,o]=e.p[n+1],s=Math.hypot(a-r,o-i);if(s<.2)continue;let c={ax:r,az:i,tx:(a-r)/s,tz:(o-i)/s,L:s,w:e.w,i:t},l=e.w/2+16;for(let e=Math.floor((Math.min(r,a)-l)/60);e<=Math.floor((Math.max(r,a)+l)/60);e++)for(let t=Math.floor((Math.min(i,o)-l)/60);t<=Math.floor((Math.max(i,o)+l)/60);t++){let n=e*4096+t,r=this.celle.get(n);r||this.celle.set(n,r=[]),r.push(c)}}}),this.vuoto={margine:-99,lat:99,i:-1,tx:0,tz:1}}vicina(e,t,n={}){Object.assign(n,this.vuoto);let r=this.celle.get(Math.floor(e/60)*4096+Math.floor(t/60));if(!r)return n;for(let i of r){let r=e-i.ax,a=t-i.az,o=Math.min(i.L,Math.max(0,r*i.tx+a*i.tz)),s=r-i.tx*o,c=a-i.tz*o,l=Math.hypot(s,c),u=i.w/2-l;u>n.margine&&(n.margine=u,n.lat=l*Math.sign(s*i.tz-c*i.tx||1),n.i=i.i,n.tx=i.tx,n.tz=i.tz,n.w=i.w)}return n}},xC=class{constructor(e,t){this.r=e,this.M=t.M,this.q=t.vicino,this.anelli=t.anelli,this.selva=t.bosco;let n=this.M;this.min=[n.x0,n.z0],this.max=[n.x0+(n.w-1)*n.passo,n.z0+(n.h-1)*n.passo],this.scena=new wa,this.scena.fog=new Ca(new G(.36,.53,.83),85e-6),this.piste=new bC(n.piste),this._p={},this.funi=new tS(new ha,()=>0),this.impianti=n.impianti.map(e=>{let t=e.monte[0]-e.valle[0],n=e.monte[1]-e.valle[1],r=Math.hypot(t,n);return{...e,L:r,ux:t/r,uz:n/r}}),this.piazzaAnnessi(),this.spiana(),this.luci(),this.cielo(),this.terreno(),this.montagne(),this.alberi(),this.risalite(),this.rifugi(),this.segnaletica(),this.ultimo=new H(1e9,0,0)}grezza(e,t){let n=this.M,r=n.w,i=this.q,a=(e-n.x0)/n.passo,o=(t-n.z0)/n.passo;a=Math.min(r-1.001,Math.max(0,a)),o=Math.min(n.h-1.001,Math.max(0,o));let s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=e=>{let t=Math.min(n.h-1,Math.max(0,c+e))*r;return vC(i[t+Math.max(0,s-1)],i[t+s],i[t+s+1],i[t+Math.min(r-1,s+2)],l)};return vC(d(-1),d(0),d(1),d(2),u)}altezza(e,t){let n=this.piste.vicina(e,t,this._p);return this.grezza(e,t)+this.cunette(e,t,n.margine)}cunette(e,t,n){let r=1-hC(-3,1,n),i=n>-5&&n<3?Math.exp(-(((n+1.2)/1.1)**2)):0;return r*.5*(_C(e/11,t/11)-.5)+.09*(_C(e/14,t/14)-.5)+i*(.16+.22*_C(e/6,t/6))}normale(e,t,n=new H){let r=.8;return n.set(this.altezza(e-r,t)-this.altezza(e+r,t),2*r,this.altezza(e,t-r)-this.altezza(e,t+r)).normalize()}accanto(e,t,n,r){let i=e[t],a=t===`valle`?-1:1,o=Math.atan2(e.ux*a,e.uz*a);return[i[0]+n*Math.cos(o)+r*Math.sin(o),i[1]-n*Math.sin(o)+r*Math.cos(o)]}piazzaAnnessi(){for(let e of this.impianti)e.annessi=Object.entries(T9[e.nome]??{}).flatMap(([t,n])=>{let r=(r,i)=>{for(let a=-n.w/2;a<=n.w/2;a+=3)for(let o=-n.d/2;o<=n.d/2;o+=3){let[n,s]=this.accanto(e,t,r+a,i+o);if(this.piste.vicina(n,s,this._p).margine>-.5)return!1}return!0},i=n.x?[Math.sign(n.x),-Math.sign(n.x)]:[0],a=Math.abs(n.x);for(let o of i)for(let i=0;i<=24;i+=3)for(let s of[0,8,-8,16,-16]){let c=o*(a+i),l=n.z+(n.x?s:Math.sign(n.z)*i);if(r(c,l)){let[r,i]=this.accanto(e,t,c,l);return[{capo:t,D:n,x:r,z:i}]}}return[]})}spiana(){let e=this.M,t=(t,n,r,i)=>{let a=this.grezza(t,n);for(let o=Math.floor((n-r-i-e.z0)/e.passo);o<=Math.ceil((n+r+i-e.z0)/e.passo);o++)for(let s=Math.floor((t-r-i-e.x0)/e.passo);s<=Math.ceil((t+r+i-e.x0)/e.passo);s++){if(s<0||o<0||s>=e.w||o>=e.h)continue;let c=1-hC(r,r+i,Math.hypot(e.x0+s*e.passo-t,e.z0+o*e.passo-n));this.q[o*e.w+s]+=(a-this.q[o*e.w+s])*c}};for(let e of this.impianti)t(e.valle[0],e.valle[1],12,16),t(e.monte[0],e.monte[1],12,16);for(let e of this.impianti)for(let{D:n,x:r,z:i}of e.annessi)t(r,i,Math.max(n.w,n.d)/2+2,10);for(let n of e.rifugi){let r=e.piste.reduce((e,t)=>t.p.reduce((e,[t,r])=>Math.min(e,Math.hypot(t-n.p[0],r-n.p[1])),e),1e9);t(n.p[0],n.p[1],Math.min(17,Math.max(11,r-4)),15)}}coperto(e,t){let n=this.M.bosco,r=(e-n.x0)/n.passo,i=(t-n.z0)/n.passo;if(r<0||i<0||r>=n.w-1||i>=n.w-1)return-1;let a=r|0,o=i|0,s=r-a,c=i-o,l=this.selva,u=o*n.w+a;return((l[u]*(1-s)+l[u+1]*s)*(1-c)+(l[u+n.w]*(1-s)+l[u+n.w+1]*s)*c)/255}bosco(e,t,n,r){if(r>-4)return 0;let i=this.coperto(e,t);for(let n of this.impianti){let r=e-n.valle[0],i=t-n.valle[1],a=r*n.ux+i*n.uz;if(a>-22&&a<n.L+22&&Math.abs(r*n.uz-i*n.ux)<10)return 0}for(let n of this.impianti)if(Math.hypot(e-n.valle[0],t-n.valle[1])<34||Math.hypot(e-n.monte[0],t-n.monte[1])<34)return 0;for(let n of this.M.rifugi)if(Math.abs(e-n.p[0])<30&&Math.abs(t-n.p[1])<30)return 0;let a=.72+.28*hC(.3,.55,_C(e/47,t/47+7)),o=n+this.M.h0<2100&&_C(e/90+3,t/90)>.68?.05:0;return Math.max(i*a*.95,o)*hC(-4,-11,r)}luci(){this.sole=new d_(new G(1,.86,.66),4.5),this.sole.castShadow=!0,this.sole.shadow.mapSize.set(2048,2048),Object.assign(this.sole.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:260}),this.sole.shadow.bias=-6e-5,this.sole.shadow.normalBias=.02,this.sole.shadow.radius=2,this.scena.add(this.sole,this.sole.target,new yg(new G(.36,.56,1),new G(.66,.68,.78),.85))}cielo(){let e=new rh({side:1,depthWrite:!1,depthTest:!1,fog:!1,uniforms:{uSole:{value:pC},uTempo:{value:0}},vertexShader:`varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`
      varying vec3 d; uniform vec3 uSole; uniform float uTempo;
      float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*nn(p); p=p*2.13+vec2(7.3,3.1); a*=.5; } return s; }
      void main(){ vec3 r=normalize(d); float y=max(r.y,0.), s=max(dot(r,uSole),0.);
        vec3 c=mix(vec3(.45,.63,.90),vec3(.028,.13,.44),pow(y,.5));
        c+=vec3(1.,.72,.42)*(pow(s,5.)*.16+pow(s,60.)*.4)+vec3(1.,.93,.8)*smoothstep(.9992,.99965,s)*9.;
        vec2 p=r.xz/(y+.13)*1.25+vec2(uTempo*.003,0.);
        float n=fbm(p*vec2(1.,1.35)), velo=fbm(p*vec2(.6,3.4)+21.);
        c=mix(c,vec3(.72,.82,.98),smoothstep(.5,.85,velo)*.38*smoothstep(.05,.3,y));
        float nube=smoothstep(.55,.8,n)*smoothstep(.015,.14,y);
        float ombra=smoothstep(.45,.8,fbm(p*vec2(1.,1.35)+uSole.xz*.16));
        c=mix(c,mix(vec3(1.06,1.02,.98),vec3(.40,.50,.70),ombra)*(1.+pow(s,4.)*.3),nube*.93);
        c=mix(vec3(.36,.53,.83),c,smoothstep(-.02,.09,r.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});this.volta=new bl(new ym(60,48,32),e),this.volta.renderOrder=-10,this.volta.frustumCulled=!1,this.scena.add(this.volta);let t=new wa,n=this.volta.clone();n.renderOrder=0;let r=new bl(new ef(55,32),new nl({color:new G(.7,.78,.92)}));r.rotation.x=-Math.PI/2,r.position.y=-2,t.add(n,r);let i=new l0(this.r);this.scena.environment=i.fromScene(t,.03).texture,this.scena.environmentIntensity=.4,i.dispose()}materialeNeve(){let e=new ah({color:new G(.86,.9,.955),roughness:.8,metalness:0,envMapIntensity:.55});return e.onBeforeCompile=e=>{e.uniforms.uSole={value:pC},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 dati; varying vec3 vM,vD,vN;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vM=position; vD=dati; vN=normal;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vM,vD,vN; uniform vec3 uSole;
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float gb(vec2 p){ return nn(p)*.6+nn(p*2.3+7.)*.28+nn(p*5.1+3.)*.12; }`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float lat=vD.x, bt=smoothstep(-.4,.7,vD.y), dst=length(vViewPosition);
          float ripido=1.-normalize(vN).y;
          float wx=vN.x*vN.x/(vN.x*vN.x+vN.z*vN.z+1e-5), canali=mix(gb(vM.xz*vec2(.16,.028)),gb(vM.zx*vec2(.16,.028)),wx), tx=mix(vM.x,vM.z,wx), vicina=1.-smoothstep(70.,260.,dst);
          float roccia=smoothstep(.25,.33,ripido+.3*(canali-.5)+.1*(nn(vM.xz*.6)-.5))*(1.-bt)*(1.-.75*mix(.2,smoothstep(.56,.7,gb(vec2(vM.y*.55,tx*.04))),vicina));
          vec3 pietra=mix(vec3(.065,.06,.058),vec3(.23,.20,.17),mix(.5,gb(vec2(tx*.3,vM.y*1.5)),vicina))*(1.+(.6*nn(vM.xz*2.3)-.3)*vicina);
          diffuseColor.rgb*=.95+.085*gb(vM.xz*vec2(.11,.08));
          diffuseColor.rgb*=1.-bt*.05*smoothstep(.45,.75,gb(vM.xz*.17+9.));               // neve piu' battuta e neve smossa
          diffuseColor.rgb=mix(diffuseColor.rgb,pietra,roccia);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.5,.56),vD.z*smoothstep(90.,420.,dst));  // da lontano il suolo del bosco e' scuro
          diffuseColor.rgb*=1.-.14*vD.z;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.95,roccia);`).replace(`#include <normal_fragment_maps>`,`
          { float per=.052, fw=fwidth(lat/per), k=bt*(1.-smoothstep(.12,.34,fw))*(1.-smoothstep(7.,19.,dst));
            float riga=cos(lat/per*6.28318)*.15*k*(.65+.5*nn(vM.xz*vec2(1.1,.9)));
            float e=.06, l1=1.-smoothstep(14.,60.,dst); vec2 q=vM.xz*1.5; float g0=gb(q);
            vec2 gr=vec2(gb(q+vec2(e,0.))-g0,gb(q+vec2(0.,e))-g0)/e*mix(.24,.06,bt)*l1;
            vec2 q2=vM.xz*.27; float g2=gb(q2); gr+=vec2(gb(q2+vec2(e,0.))-g2,gb(q2+vec2(0.,e))-g2)/e*mix(.15,.06,bt)*(1.-.6*smoothstep(90.,300.,dst));
            vec2 q3=vM.xz*.8; float g3=gb(q3); gr+=vec2(gb(q3+vec2(e,0.))-g3,gb(q3+vec2(0.,e))-g3)/e*roccia*1.4;
            vec2 q4=vM.xz*.045; float g4=gb(q4); gr+=vec2(gb(q4+vec2(e,0.))-g4,gb(q4+vec2(0.,e))-g4)/e*.2*(1.-bt)*smoothstep(60.,200.,dst);
            vec3 lato=normalize(vec3(vN.z,0.,-vN.x)+vec3(1e-4));
            normal=normalize(normal-(viewMatrix*vec4(gr.x,0.,gr.y,0.)).xyz-riga*normalize((viewMatrix*vec4(lato,0.)).xyz)); }`).replace(`#include <opaque_fragment>`,`
          { vec2 cel=floor(vM.xz*140.); float r1=hh(cel), r2=hh(cel+91.7); vec3 V=normalize(vViewPosition);
            vec3 gm=normalize(vec3(r1-.5,.62,r2-.5)); vec3 H=normalize(V+(viewMatrix*vec4(uSole,0.)).xyz);
            float br=pow(max(dot(normalize((viewMatrix*vec4(gm,0.)).xyz),H),0.),260.)*step(.8,hh(cel+13.1))*(1.-roccia);
            float diretta=dot(reflectedLight.directDiffuse,vec3(.33));
            outgoingLight+=vec3(1.,.95,.86)*br*9.*(1.-smoothstep(5.,18.,dst))*smoothstep(.12,.5,diretta);
            outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(.0,.45,diretta))*(1.-roccia); }
          #include <opaque_fragment>`)},e}terreno(){this.matNeve=this.materialeNeve(),this.tasselli=new Map,this.gruppoNeve=new ha,this.scena.add(this.gruppoNeve),this.nx=Math.ceil((this.max[0]-this.min[0])/lC),this.nz=Math.ceil((this.max[1]-this.min[1])/lC),this.coda=[]}tassello(e,t,n){let r=lC/n,i=this.min[0]+e*lC,a=this.min[1]+t*lC,o=n+1,s=n+3,c=new Float32Array(s*s),l=new Float32Array(s*s),u=new Float32Array(s*s),d={};for(let e=0;e<s;e++)for(let t=0;t<s;t++){let n=Math.min(this.max[0],i+(t-1)*r),o=Math.min(this.max[1],a+(e-1)*r),f=e*s+t;this.piste.vicina(n,o,d),l[f]=d.margine,u[f]=d.lat,c[f]=this.grezza(n,o)+this.cunette(n,o,d.margine)}let f=o*o+4*o,p=new Float32Array(f*3),m=new Float32Array(f*3),h=new Float32Array(f*3),g=[],_=n<32;for(let e=0;e<o;e++)for(let t=0;t<o;t++){let n=e*o+t,d=(e+1)*s+t+1,f=Math.min(this.max[0],i+t*r),g=Math.min(this.max[1],a+e*r);p.set([f,c[d],g],n*3);let v=c[d-1]-c[d+1],y=c[d-s]-c[d+s],b=2*r,x=Math.hypot(v,b,y);m.set([v/x,b/x,y/x],n*3),h.set([u[d],Math.max(-4,Math.min(4,l[d])),_||t%4==0&&e%4==0?this.bosco(f,g,c[d],l[d]):0],n*3)}if(!_)for(let e=0;e<o;e++)for(let t=0;t<o;t++){let r=t-t%4,i=e-e%4,a=Math.min(n,r+4),s=Math.min(n,i+4),c=(t-r)/4,l=(e-i)/4,u=(e,t)=>h[(t*o+e)*3+2];(t%4||e%4)&&(h[(e*o+t)*3+2]=(u(r,i)*(1-c)+u(a,i)*c)*(1-l)+(u(r,s)*(1-c)+u(a,s)*c)*l)}for(let e=0;e<n;e++)for(let t=0;t<n;t++){let n=e*o+t;g.push(n,n+o,n+1,n+1,n+o,n+o+1)}let v=o*o;for(let[e,t,i]of[[0,1,1],[n*o,1,0],[0,o,0],[n,o,1]]){let a=v;for(let n=0;n<o;n++){let i=e+n*t;p.set([p[i*3],p[i*3+1]-1-r*.5,p[i*3+2]],v*3),m.set(m.subarray(i*3,i*3+3),v*3),h.set(h.subarray(i*3,i*3+3),v*3),v++}for(let r=0;r<n;r++){let n=e+r*t,o=n+t,s=a+r,c=s+1;i?g.push(n,o,s,o,c,s):g.push(n,s,o,o,s,c)}}let y=new xs;y.setAttribute(`position`,new as(p,3)),y.setAttribute(`normal`,new as(m,3)),y.setAttribute(`dati`,new as(h,3)),y.setIndex(g),y.computeBoundingSphere();let b=new bl(y,this.matNeve);return b.receiveShadow=!0,b.userData.n=n,b}aggiornaNeve(e,t,n){if(n||!this.coda.length){this.coda.length=0;for(let n=0;n<this.nz;n++)for(let r=0;r<this.nx;r++){let i=Math.hypot(this.min[0]+(r+.5)*lC-e,this.min[1]+(n+.5)*lC-t),a=this.tasselli.get(n*100+r),o=i<185?64:i<420?32:i<900?16:8;a&&o<a.userData.n&&i<(a.userData.n===64?215:a.userData.n===32?470:980)&&(o=a.userData.n),a&&a.userData.n===o||this.coda.push([i,r,n,o])}this.coda.sort((e,t)=>t[0]-e[0])}let r=0;for(;this.coda.length&&(n||r<4200);){let[,e,t,n]=this.coda.pop(),i=t*100+e,a=this.tasselli.get(i),o=this.tassello(e,t,n);a&&(this.gruppoNeve.remove(a),a.geometry.dispose()),this.gruppoNeve.add(o),this.tasselli.set(i,o),r+=n*n+200}}montagne(){let e=new ah({color:0xffffff,roughness:.95,metalness:0,envMapIntensity:.55});e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float alberi; varying vec3 vM,vN; varying float vB;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vM=position; vN=normal; vB=alberi;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vM,vN; varying float vB;
        float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        float cr(vec2 p){ float s=0.,a=.5; for(int k=0;k<4;k++){ s+=a*(1.-abs(nn(p)*2.-1.)); p=p*2.17+11.3; a*=.55; } return s; }`).replace(`#include <color_fragment>`,`#include <color_fragment>
          vec3 n0=normalize(vN);
          float wx=n0.x*n0.x/(n0.x*n0.x+n0.z*n0.z+1e-5);
          float canali=mix(cr(vM.xz/vec2(38.,190.)), cr(vM.zx/vec2(38.,190.)), wx), grana=nn(vM.xz*.05)*.6+nn(vM.xz*.17)*.4;
          float ripido=1.-n0.y;
          float roccia=smoothstep(.20,.30, ripido+.30*(canali-.62)+.10*(cr(vM.xz/75.)-.6));    // le pareti, con la neve nei canali
          vec3 pietra=mix(vec3(.055,.05,.05),vec3(.20,.17,.15), cr(vM.xz/70.+vec2(vM.y/90.)));
          vec3 neve=vec3(.80,.85,.94)*(.95+.1*grana);
          diffuseColor.rgb=mix(neve,pietra,roccia);
          float chioma=smoothstep(.44,.62, nn(vM.xz/9.)*.55+nn(vM.xz/23.)*.45 + (vB-.5)*.9);
          chioma=mix(chioma, vB*.85, smoothstep(2500.,6000.,length(vViewPosition)));              // lontano si fondono in macchia
          diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(.018,.033,.028),vec3(.07,.095,.095),grana), chioma*step(.02,vB));`).replace(`#include <normal_fragment_maps>`,`
          { vec2 p=vM.xz/120.; float e=.09; float g0=cr(p); vec2 gr=vec2(cr(p+vec2(e,0.))-g0,cr(p+vec2(0.,e))-g0)/e;
            float c1=mix(cr((vM.xz+vec2(3.,0.))/vec2(38.,190.)), cr((vM.zx+vec2(3.,0.))/vec2(38.,190.)), wx)-canali;
            vec2 sc=mix(vec2(1.,0.),vec2(0.,1.),wx)*c1*(38./3.);
            normal=normalize(normal-(viewMatrix*vec4(gr.x*(.16+.5*roccia)+sc.x*roccia*.3,0.,gr.y*(.16+.5*roccia)+sc.y*roccia*.3,0.)).xyz); }`)};let t=this.M.h0,n=(e,t,n)=>e>this.min[0]+n&&e<this.max[0]-n&&t>this.min[1]+n&&t<this.max[1]-n;this.anelli.forEach((r,i)=>{let a=r.w,o=r.q,s=new Float32Array(a*a*3),c=new Float32Array(a*a),l=[],u=i?this.anelli[0]:null,d=(e,t,n)=>u&&Math.abs(e)<-u.x0-n&&Math.abs(t)<-u.z0-n;for(let e=0;e<a;e++)for(let i=0;i<a;i++){let l=r.x0+i*r.passo,u=r.z0+e*r.passo,f=e*a+i,p=o[f],m=p+t;s.set([l,p-(n(l,u,-30)?45:d(l,u,-1)?60:0),u],f*3);let h=_C(l/300+5,u/300)*.6+_C(l/90,u/90+2)*.4,g=this.coperto(l,u);c[f]=g>=0?g:hC(2150,1900,m+200*(_C(l/420,u/420)-.5))*hC(.3,.55,h)*hC(1180,1350,m)}for(let e=0;e+1<a;e++)for(let t=0;t+1<a;t++){let i=r.x0+t*r.passo,o=r.z0+e*r.passo;if(n(i,o,40)&&n(i+r.passo,o+r.passo,40)||d(i,o,0)&&d(i+r.passo,o+r.passo,0))continue;let s=e*a+t;l.push(s,s+a,s+1,s+1,s+a,s+a+1)}let f=new xs;f.setAttribute(`position`,new as(s,3)),f.setAttribute(`alberi`,new as(c,1)),f.setIndex(l);let p=new Float32Array(a*a*3),m=(e,t)=>o[Math.min(a-1,Math.max(0,t))*a+Math.min(a-1,Math.max(0,e))];for(let e=0;e<a;e++)for(let t=0;t<a;t++){let n=m(t-1,e)-m(t+1,e),i=m(t,e-1)-m(t,e+1),o=2*r.passo,s=Math.hypot(n,i,o);p.set([n/s,o/s,i/s],(e*a+t)*3)}f.setAttribute(`normal`,new as(p,3));let h=new bl(f,e);h.frustumCulled=!1,this.scena.add(h)})}alberi(){let e=_S(),t=(e,t,n,r)=>{let i=new yu(e,t,n);i.castShadow=r,i.frustumCulled=!1,i.count=0;let a=new G;for(let e=0;e<n;e++){let t=.7+.45*gC(e,3);i.setColorAt(e,a.setRGB(t*(.9+.2*gC(e,5)),t,t*(.93+.14*gC(e,9))))}return this.scena.add(i),i},n=new xs,r=[],i=[],a=[],o=[];for(let e=0;e<2;e++){let t=Math.cos(e*Math.PI/2+.4)*.29,n=Math.sin(e*Math.PI/2+.4)*.29,s=e*4;r.push(-t,-.07,-n,t,-.07,n,-t,1.07,-n,t,1.07,n),i.push(0,0,1,0,0,1,1,1);for(let e=0;e<4;e++)a.push(0,1,0);o.push(s,s+1,s+2,s+2,s+1,s+3)}n.setAttribute(`position`,new K(r,3)),n.setAttribute(`uv`,new K(i,2)),n.setAttribute(`normal`,new K(a,3)),n.setIndex(o);let s=hS(14,6,9,1.15);this.sagoma=new ui(128,256,{samples:4,generateMipmaps:!0,minFilter:ne}),this.sagoma.texture.colorSpace=hn;let c=new nl({map:this.sagoma.texture,color:0xe4ebf0,alphaTest:.34,side:2,alphaToCoverage:!0});this.tronchi=[t(hS(26,8,1,.85),e,110,!0),t(hS(9,5,9,1.5),e,1400,!1),t(n,c,26e3,!1)],this.codaBosco=[],this.nati=0,this.foreste=new Map,this.pronto=(async()=>{for(let t=0;t<200&&!e.map.image?.complete;t++)await new Promise(e=>setTimeout(e,50));let t=new wa,n=new l_(-.29,.29,1.07,-.07,0,4);n.position.set(0,0,2);let r=new d_(new G(1,.86,.66),2.6);r.position.set(-.7,.55,.45),t.add(new bl(s,e),r,new yg(new G(.36,.56,1),new G(.5,.54,.66),1.5));let i=this.r.getClearAlpha(),a=this.r.getClearColor(new G);this.r.setRenderTarget(this.sagoma),this.r.setClearColor(3822664,0),this.r.clear(),this.r.render(t,n),this.r.setRenderTarget(null),this.r.setClearColor(a,i)})()}foresta(e,t){let n=t*100+e,r=this.foreste.get(n);if(r)return r;let i=[],a=this.min[0]+e*lC,o=this.min[1]+t*lC,s=6.4,c={};for(let e=Math.floor(o/s);e*s<o+lC;e++)for(let t=Math.floor(a/s);t*s<a+lC;t++){let n=(t+gC(t,e))*s,r=(e+gC(e+17,t))*s;if(n<a||r<o||n>=a+lC||r>=o+lC||n>=this.max[0]||r>=this.max[1])continue;this.piste.vicina(n,r,c);let l=this.grezza(n,r),u=this.bosco(n,r,l,c.margine);if(gC(t+91,e+3)>=u||Math.hypot(this.grezza(n+3,r)-l,this.grezza(n,r+3)-l)>3.6)continue;let d=1-.45*hC(1870,2070,l+this.M.h0),f=(5.5+11*gC(t,e+41)**1.3)*d;i.push(n,l+this.cunette(n,r,c.margine)-.3,r,f,gC(t+5,e+5)*6.283)}return r=new Float32Array(i),this.foreste.set(n,r),r}boscoInCoda(){let e=this.codaBosco;if(!e.length)return;let[,t,n]=e.pop();this.foresta(t,n),e.length&&++this.nati%6!=0||(this.boscoDaRifare=!0)}aggiornaBosco(e,t,n){this.codaBosco.length=0;let r=new W,i=new vr,a=new H,o=new H,s=new H(0,1,0),c=[0,0,0];for(let l=Math.max(0,Math.floor((t-920-this.min[1])/lC));l<=Math.min(this.nz-1,Math.floor((t+920-this.min[1])/lC));l++)for(let u=Math.max(0,Math.floor((e-920-this.min[0])/lC));u<=Math.min(this.nx-1,Math.floor((e+920-this.min[0])/lC));u++){let d=Math.hypot(this.min[0]+(u+.5)*lC-e,this.min[1]+(l+.5)*lC-t);if(d>1030)continue;if(!n&&!this.foreste.has(l*100+u)){this.codaBosco.push([d,u,l]);continue}let f=this.foresta(u,l);for(let n=0;n<f.length;n+=5){let l=Math.hypot(f[n]-e,f[n+2]-t);if(l>920)continue;let u=l<34?0:l<110?1:2,d=this.tronchi[u];if(c[u]>=d.instanceMatrix.count)continue;let p=f[n+3];r.compose(a.set(f[n],f[n+1],f[n+2]),i.setFromAxisAngle(s,f[n+4]),o.set(p,p,p)),d.setMatrixAt(c[u]++,r)}}this.tronchi.forEach((e,t)=>{e.count=c[t],e.instanceMatrix.needsUpdate=!0}),this.codaBosco.sort((e,t)=>t[0]-e[0]),this.boscoDaRifare=!1}urto(e,t){let n=Math.floor((e-this.min[0])/lC),r=Math.floor((t-this.min[1])/lC),i=this.foreste.get(r*100+n);if(i){for(let n=0;n<i.length;n+=5)if(Math.abs(i[n]-e)<1.2&&Math.abs(i[n+2]-t)<1.2)return[i[n],i[n+2]]}for(let n of this.impianti)for(let r of n.piloni)if(Math.abs(r.x-e)<1.1&&Math.abs(r.z-t)<1.1)return[r.x,r.z];for(let n of this.M.rifugi)if(Math.hypot(n.p[0]-e,n.p[1]-t)<(t7[n.n]??7.5))return n.p;for(let n of this.impianti)for(let r of n.annessi)if(Math.hypot(r.x-e,r.z-t)<Math.min(r.D.w,r.D.d)/2+1)return[r.x,r.z];return null}puntoFune(e,t){return[e.valle[0]+e.ux*t,e.valle[1]+e.uz*t]}quotaFune(e,t){let n=e.sostegni,r=0;for(;r<n.length-2&&t>n[r+1][0];)r++;let i=n[r],a=n[r+1],o=Math.min(1,Math.max(0,(t-i[0])/(a[0]-i[0])));return i[1]+(a[1]-i[1])*o-Math.min(2.2,(a[0]-i[0])*.018)*4*o*(1-o)}risalite(){let e=this.funi,t=e.G,n=e.m;for(let r of this.impianti){let i=e=>this.altezza(...this.puntoFune(r,e)),a=[[0,i(0)+3.55],[12,i(12)+4.15]];for(let e=24;e<r.L-24;e+=68)a.push([e,i(e)+uC]);a.push([r.L-24,i(r.L-24)+uC],[r.L-12,i(r.L-12)+4.15],[r.L,i(r.L)+3.55]),r.sostegni=a;for(let e=0;e<30;e++){let e=0,t=null;for(let n=26;n<r.L-26;n+=4){let a=i(n)+6.5-this.quotaFune(r,n);a>e&&(e=a,t=n)}if(t===null)break;let n=0;for(;a[n+1][0]<t;)n++;a.splice(n+1,0,[t,i(t)+uC])}let o=Math.atan2(r.ux,r.uz),s=new vr().setFromAxisAngle(new H(0,1,0),o),c=r.uz,l=-r.ux;r.piloni=a.slice(2,-2).map(([e,t])=>{let[n,i]=this.puntoFune(r,e);return{s:e,x:n,y:t,z:i,m:new W().compose(new H(n,t-uC-.15,i),s,new H(1,1,1))}});let u=r.piloni.length,d=(e,t,n)=>{let r=new yu(e,t,Math.max(1,u));return r.count=0,r.castShadow=n,r.frustumCulled=!1,this.scena.add(r),r};r.vicini=[[t.acciaio,n.acciaio,!0],[t.nero,n.nero,!1],[t.passerella,n.passerella,!1],[t.ruote,n.nero,!1],[t.materasso,/Saxner|Rinneralm/.test(r.nome)?n.arancio:n.materasso,!0]].map(e=>d(...e)),r.lontani=d(t.lontano,n.acciaio,!1);for(let e of r.vicini)e.material=l5(e.material);let f=[];for(let e of[-1,1])for(let t=0;t+1<a.length;t++){let i=a[t][0],o=a[t+1][0],s=Math.max(2,Math.ceil((o-i)/7)),u=[];for(let t=0;t<=s;t++){let n=i+(o-i)*t/s,[a,d]=this.puntoFune(r,n);u.push(new H(a+c*dC*e,this.quotaFune(r,n),d+l*dC*e))}let d=new xm(new mf(u),s,.036,5),p=d.attributes.uv;for(let e=0;e<p.count;e++)p.setX(e,p.getX(e)*(o-i)/.22);let m=new bl(d,n.fune);m.matrixAutoUpdate=!1,this.scena.add(m),f.push(m)}for(let{capo:e,D:t,x:n,z:i}of r.annessi){let a=e===`valle`?-1:1,o=E9({...t,x:0,z:0});o.position.set(n,this.altezza(n,i)-.2,i),o.rotation.y=Math.atan2(r.ux*a,r.uz*a),this.scena.add(o)}for(let[e,t]of[[r.valle,-1],[r.monte,1]]){let n=w9(r);n.position.set(e[0],this.altezza(e[0],e[1])-.15,e[1]),n.rotation.y=Math.atan2(r.ux*t,r.uz*t),this.scena.add(n)}let p=(e,t,n=!1)=>{let r=new yu(e,t,34);return r.frustumCulled=!1,r.castShadow=n,r.count=0,this.scena.add(r),r},m=new ah({color:r.colore,roughness:.3,metalness:.2});if(r.tipo===`cabinovia`){let t=e.forme(`cabina`,f9),i=e.forme(`targa`,p9);r.veicoli=[p(t.ferro,n.acciaio),p(t.guscio,n.cassa,!0),p(t.vetro,n.cabina,!0),p(t.nero,n.nero),p(i.g,i.m)],r.gente=[],a5().then(t=>r.gente.push(p(e.forme(`gc`,()=>({g:o9(t)})).g,e5))).catch(e=>console.warn(`[folla]`,e))}else{let t=e.forme(`s`+r.posti,()=>n9(r.posti));if(r.veicoli=[p(t.ferro,n.acciaio),p(t.sedili,r.nome===`Enzian`?n.azzurro:n.sedile,!0)],r.cupola){let t=e.forme(`c`+r.posti,()=>r9(r.posti));r.veicoli.push(p(t.vetro,r.nome===`Malga Calice`?n.vetroBlu:n.vetro),p(t.bordo,m))}r.gente=[p(e.forme(`p`+r.posti,()=>s9(r.posti)).sci,n.sci)],a5().then(t=>r.gente.push(p(e.forme(`g`+r.posti,()=>({g:a9(t,r.posti)})).g,e5))).catch(e=>console.warn(`[folla]`,e))}}}muoviImpianti(e,t,n){let r=new W,i=new H(0,1,0),a=new vr,o=new H,s=new H(1,1,1);for(let c of this.impianti){let l=0,u=0;for(let n of c.piloni){let r=Math.hypot(n.x-e,n.z-t);if(r<140){for(let e of c.vicini)e.setMatrixAt(l,n.m);l++}else r<1100&&c.lontani.setMatrixAt(u++,n.m)}for(let e of c.vicini)e.count=l,e.instanceMatrix.needsUpdate=!0;c.lontani.count=u,c.lontani.instanceMatrix.needsUpdate=!0;let d=0,f=0,p=Math.min(c.L,Math.max(0,(e-c.valle[0])*c.ux+(t-c.valle[1])*c.uz)),m=c.uz,h=-c.ux;if(Math.hypot(c.valle[0]+c.ux*p-e,c.valle[1]+c.uz*p-t)<380)for(let e of[1,-1]){let t=(n*2.3*e%fC+fC)%fC;for(let n=Math.floor((p-280)/fC)*fC+t;n<p+280&&d<34;n+=fC){if(n<3||n>c.L-3)continue;let[l,u]=this.puntoFune(c,n);r.compose(o.set(l+m*dC*e,this.quotaFune(c,n),u+h*dC*e),a.setFromAxisAngle(i,Math.atan2(c.ux*e,c.uz*e)),s);for(let e of c.veicoli)e.setMatrixAt(d,r);if(d++,e>0&&Math.abs(n-p)<120&&Math.abs(Math.floor((n-t)/fC))%3!=0){for(let e of c.gente)e.setMatrixAt(f,r);f++}}}for(let e of c.veicoli)e.count=d,e.instanceMatrix.needsUpdate=!0;for(let e of c.gente)e.count=f,e.instanceMatrix.needsUpdate=!0}}rifugi(){this.case=this.M.rifugi.map(e=>{let t=null,n=1e9;for(let r of this.M.piste)for(let[i,a]of r.p){let r=Math.hypot(i-e.p[0],a-e.p[1]);r<n&&r>12&&(n=r,t=[i,a])}let r=t&&n<160?Math.atan2(t[0]-e.p[0],t[1]-e.p[1]):Math.atan2(this.grezza(e.p[0]-6,e.p[1])-this.grezza(e.p[0]+6,e.p[1]),this.grezza(e.p[0],e.p[1]-6)-this.grezza(e.p[0],e.p[1]+6));return{...e,rot:r,o:null}}),this.neveCase=new ah({color:0xeef3fa,roughness:.93})}aggiornaRifugi(e,t,n){let r=0;for(let i of this.case){let a=Math.hypot(i.p[0]-e,i.p[1]-t);if(!i.o&&(n||a<900&&!r)){r++;let e=x7(i.n);e.position.set(i.p[0],this.altezza(i.p[0],i.p[1])-.15,i.p[1]),e.rotation.y=i.rot;let t=x9((e,t)=>this.altezza(e,t),e,10.5,-5,11,this.neveCase);t.position.copy(e.position),t.rotation.y=i.rot;let n=this.scritta(i.n);n.position.set(0,9.5,0),n.scale.set(10,1.9,1),e.add(n),i.o=new ha,i.o.add(e,t),this.scena.add(i.o)}i.o&&(i.o.visible=a<1500)}}scritta(e,t=null){let n=document.createElement(`canvas`);n.width=512,n.height=96;let r=n.getContext(`2d`);r.fillStyle=`rgba(11,42,82,.88)`,r.beginPath(),r.roundRect(4,6,504,84,18),r.fill(),t!=null&&(r.fillStyle=`#`+t.toString(16).padStart(6,`0`),r.strokeStyle=`#fff`,r.lineWidth=5,r.beginPath(),r.arc(52,48,28,0,7),r.fill(),r.stroke()),r.fillStyle=`#fff`,r.font=`700 52px "Barlow Condensed", sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,t==null?256:288,50,t==null?480:400);let i=new xd(n);return i.colorSpace=hn,new yc(new ac({map:i,depthWrite:!1}))}segnaletica(){this.paline=[];for(let e of this.M.piste){let t=0;for(let n=0;n+1<e.p.length;n++){let[r,i]=e.p[n],[a,o]=e.p[n+1],s=Math.hypot(a-r,o-i),c=t;for(;c<s;c+=34)for(let t of[-1,1]){let n=r+(a-r)*c/s+(o-i)/s*t*(e.w/2+.6),l=i+(o-i)*c/s-(a-r)/s*t*(e.w/2+.6);this.piste.vicina(n,l).margine>.3||this.paline.push([n,l,mC[e.c],t])}t=c-s}}let e=(e,t,n)=>{let r=new yu(e,t,n);return r.count=0,r.frustumCulled=!1,r.castShadow=!0,this.scena.add(r),r};this.pali=e(new tf(.035,.035,1.9,8).translate(0,.95,0),new ah({roughness:.6}),260),this.punte=e(new tf(.042,.042,.42,8).translate(0,2.1,0),new ah({color:0xf2601d,roughness:.5}),260);for(let e=0;e<260;e++)this.pali.setColorAt(e,new G(1,1,1));this.cartelli=[];let t=[];for(let e of this.M.piste){if(!e.n||e.w<26)continue;let[n,r]=e.p[0];if(t.some(([t,i,a])=>t===e.n&&Math.hypot(i-n,a-r)<250))continue;t.push([e.n,n,r]);let i=this.scritta(e.r?`${e.r}  ${e.n}`:e.n,mC[e.c]);i.position.set(n,this.altezza(n,r)+6,r),i.scale.set(9,1.7,1),this.scena.add(i),this.cartelli.push(i)}}aggiornaSegnali(e,t){let n=new W,r=new G,i=0;for(let[a,o,s]of this.paline)i>=260||Math.abs(a-e)>190||Math.abs(o-t)>190||Math.hypot(a-e,o-t)>190||(n.makeTranslation(a,this.altezza(a,o),o),this.pali.setMatrixAt(i,n),this.punte.setMatrixAt(i,n),this.pali.setColorAt(i,r.set(s)),i++);this.pali.count=this.punte.count=i,this.pali.instanceMatrix.needsUpdate=this.punte.instanceMatrix.needsUpdate=!0,this.pali.instanceColor.needsUpdate=!0;for(let n of this.cartelli){let r=Math.hypot(n.position.x-e,n.position.z-t);n.visible=r<300&&r>9}}prepara(e,t){this.aggiornaNeve(e,t,!0),this.aggiornaBosco(e,t,!0),this.aggiornaRifugi(e,t,!0),this.aggiornaSegnali(e,t),this.ultimo.set(e,0,t)}aggiorna(e,t,n){let{x:r,y:i,z:a}=t;this.volta.position.copy(e.position),this.volta.material.uniforms.uTempo.value=n,this.aggiornaNeve(r,a),Math.hypot(r-this.ultimo.x,a-this.ultimo.z)>14?(this.ultimo.set(r,0,a),this.aggiornaBosco(r,a),this.aggiornaSegnali(r,a)):this.boscoDaRifare?this.aggiornaBosco(r,a):this.boscoInCoda(),this.aggiornaRifugi(r,a),this.muoviImpianti(r,a,n);let o=.1875;this.sole.target.position.set(Math.round(r/o)*o,Math.round(i/o)*o,Math.round(a/o)*o),this.sole.position.copy(this.sole.target.position).addScaledVector(pC,130)}},SC=9.81,CC=Math.PI/180,wC=e=>Math.atan2(Math.sin(e),Math.cos(e)),TC=class extends E{constructor(e){super({}),this.mondo=e,this.z=0,this.ripido=12,this.dove={},this.terreno=(t,n)=>e.altezza(t,-n)}get gradi(){return this.ripido}metti(e,t,n){Object.assign(this,{x:e,z:t,s:-t,rotta:n,v:3,y:null,vy:0,aria:0,spigolo:0,sbando:0,giro:0,spinta:0,daAtterrare:0,piega:0})}passo(e,t){t=Math.min(t,.05);let r=this.mondo,i=e?e.piegaS==null?e.piega??45:(e.piegaS+e.piegaD)/2:45;this.pieg=i,this.spigolo+=((e?T(e):0)-this.spigolo)*(1-Math.exp(-t*20));let a=Math.sign(this.spigolo)||1,o=Math.abs(this.spigolo)*CC,s=n(.45+((e?a>0?1-e.caricoD:e.caricoD:.6)-.3)*1.6,.4,1);this.sbando+=((1-s)*Math.min(1,o*1.8)-this.sbando)*(1-Math.exp(-t*5));let c=Math.max(7.5,22*Math.cos(Math.min(o,1.2))),l=Math.min(1,o/.55),u=1-l;this.giro=a*l*s*this.v/c*(this.aria?.15:1);let d=(r.altezza(this.x+1.2,this.z)-r.altezza(this.x-1.2,this.z))/2.4,f=(r.altezza(this.x,this.z+1.2)-r.altezza(this.x,this.z-1.2))/2.4,p=Math.hypot(d,f),m=Math.atan2(-d,f),h=-(d*Math.sin(this.rotta)-f*Math.cos(this.rotta));this.rotta+=this.giro*t,this.aria||(this.rotta+=Math.sin(m-this.rotta)*Math.min(1,p*4)*.4*u*t);let g=r.piste.vicina(this.x,this.z,this.dove);if(g.margine>-7&&u>.1&&!this.aria){let e=Math.atan2(g.tx,-g.tz),r=1;Math.cos(e-this.rotta)<-.25&&(e+=Math.PI,r=-1);let i=wC(e+n(g.lat*r/g.w*1.4,-.5,.5)-this.rotta);Math.abs(i)<2&&(this.rotta+=i*(g.margine>0?1.15:.65)*u*t)}h<-.05&&this.v<4.2&&(this.rotta+=(Math.sign(wC(m-this.rotta))||1)*1.7*t);let _=Math.max(r.min[0]+80-this.x,this.x-r.max[0]+80),v=Math.max(r.min[1]+80-this.z,this.z-r.max[1]+80),y=Math.max(_,v);y>0&&(this.rotta+=wC(Math.atan2((r.min[0]+r.max[0])/2-this.x,this.z-(r.min[1]+r.max[1])/2)-this.rotta)*Math.min(3,y/12)*t);let b=1/Math.hypot(1,h);this.raccolto=n((i-55)/25,0,1);let x=i>55?1-.45*this.raccolto:1+.35*n((30-i)/25,0,1),S=+(g.margine<-1.5),C=this.aria?.0045*this.v*this.v*x:SC/Math.hypot(1,p)*(.04+.32*this.sbando+S*.05)+(.0068+S*.004)*this.v*this.v*x+Math.abs(this.giro)*.55;this.v=n(this.v+((this.aria?0:SC*h*b)-C)*t,2.8,27),this.x+=Math.sin(this.rotta)*this.v*t,this.z-=Math.cos(this.rotta)*this.v*t;let w=!this.aria&&r.urto(this.x,this.z);if(w){let e=this.x-w[0],t=this.z-w[1],n=Math.hypot(e,t)||1,r=Math.hypot(w[0]-this.x,w[1]-this.z)<3?1.9:7.7;this.x=w[0]+e/n*r,this.z=w[1]+t/n*r,this.rotta+=(Math.sign(wC(m-this.rotta))||1)*.5,this.v>5&&this.eventi.push({tipo:`urto`}),this.v=2.8}this.s=-this.z,this.max=Math.max(this.max,this.v),this.ripido=Math.max(0,Math.atan(p)/CC),this.verticale(t,i),this.piega=Math.atan(this.v*Math.abs(this.giro)/SC)/CC*a}},EC=class{constructor(e){this.M=e,this.d=new TC(e),this.salita=null,this.riposo=0}uscita(e){let[t,n]=e.monte,r=this.M.grezza(t,n),i=null,a=1e9;for(let e of this.M.M.piste)for(let o=0;o+1<e.p.length;o++){let[s,c]=e.p[o],l=Math.hypot(s-t,c-n);if(l<20||l>260||this.M.grezza(s,c)>r+6)continue;let u=l-(e.w>26?40:0);if(u<a){a=u;let[t,n]=e.p[o+1];i=[s,c,Math.atan2(t-s,c-n)]}}return i??[t+e.ux*26,n+e.uz*26,Math.atan2(e.ux,-e.uz)]}parti(e){this.salita=null,this.d.metti(...this.uscita(e)),this.riposo=2,this.arrivato=e}passo(e,t){let n=this.salita;if(n)return n.s+=n.velocita*t,n.s>=n.imp.L-6?(this.parti(n.imp),`cima`):null;if(this.d.passo(e,t),this.riposo-=t,this.riposo<0&&!this.d.aria){for(let e of this.M.impianti)if(Math.hypot(this.d.x-e.valle[0],this.d.z-e.valle[1])<13)return this.salita={imp:e,s:8,velocita:Math.max(14,e.L/75)},`sali`}return null}pista(){let e=this.d.dove;return e.margine>-3&&e.i>=0?this.M.M.piste[e.i]:null}},ew=class{constructor(e){this.M=e;let t=e.M,r=t.w,i=t.h,a=this.base=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`),s=o.createImageData(r,i),c=e.q;for(let a=0;a<i;a++)for(let o=0;o<r;o++){let l=a*r+o,u=(c[a*r+Math.min(r-1,o+2)]-c[a*r+Math.max(0,o-2)])/20,d=(c[Math.min(i-1,a+2)*r+o]-c[Math.max(0,a-2)*r+o])/20,f=n(.82+(u*.55+d*.55)*.5,.45,1.05);c[l]+t.h0;let p=e.bosco(t.x0+o*t.passo,t.z0+a*t.passo,c[l],e.piste.vicina(t.x0+o*t.passo,t.z0+a*t.passo,this.p??={}).margine)>.45?[150,182,163]:[236,241,248];s.data.set([p[0]*f,p[1]*f,p[2]*f,255],l*4)}o.putImageData(s,0,0);let l=e=>[(e[0]-t.x0)/t.passo,(e[1]-t.z0)/t.passo];o.lineCap=o.lineJoin=`round`;for(let e of t.piste)o.strokeStyle=`#`+mC[e.c].toString(16).padStart(6,`0`),o.lineWidth=e.w>26?7:4,o.beginPath(),e.p.forEach((e,t)=>o[t?`lineTo`:`moveTo`](...l(e))),o.stroke();for(let t of e.impianti){o.strokeStyle=`#10233c`,o.lineWidth=2.5,o.beginPath(),o.moveTo(...l(t.valle)),o.lineTo(...l(t.monte)),o.stroke();for(let e of[t.valle,t.monte])o.fillStyle=`#10233c`,o.fillRect(l(e)[0]-5,l(e)[1]-5,10,10)}for(let e of t.rifugi){let[t,n]=l(e.p);o.fillStyle=`#8a4b22`,o.beginPath(),o.moveTo(t-6,n),o.lineTo(t,n-7),o.lineTo(t+6,n),o.lineTo(t+6,n+5),o.lineTo(t-6,n+5),o.fill()}this.P=l}piccola(e,t,n,r){let i=e.getContext(`2d`),a=e.width,[o,s]=this.P([t,n]);i.fillStyle=`#dfe6f0`,i.fillRect(0,0,a,a),i.drawImage(this.base,o-80,s-80,160,160,0,0,a,a),this.freccia(i,a/2,a/2,r,a/17)}grande(e,t,n,r){let i=this.M.M;e.width=i.w,e.height=i.h;let a=e.getContext(`2d`);a.drawImage(this.base,0,0),a.font=`700 34px "Barlow Condensed", sans-serif`,a.textAlign=`center`,a.lineJoin=`round`;for(let e of this.M.impianti){let[t,n]=this.P(e.monte);a.lineWidth=8,a.strokeStyle=`#fff`,a.strokeText(e.nome,t,n-13),a.fillStyle=`#10233c`,a.fillText(e.nome,t,n-13)}this.freccia(a,...this.P([t,n]),r,24)}freccia(e,t,n,r,i){e.save(),e.translate(t,n),e.rotate(r),e.beginPath(),e.moveTo(0,-i),e.lineTo(i*.72,i*.8),e.lineTo(0,i*.35),e.lineTo(-i*.72,i*.8),e.closePath(),e.fillStyle=`#f08a12`,e.strokeStyle=`#fff`,e.lineWidth=Math.max(2,i/5),e.stroke(),e.fill(),e.restore()}},Q=e=>document.getElementById(e),tw={leggi(){try{return JSON.parse(localStorage.getItem(`spigolo`))??{}}catch{return{}}},scrivi(e){try{localStorage.setItem(`spigolo`,JSON.stringify(e))}catch{}}},nw={livello:`medio`,voce:!0,lato:`user`,voti:{},storia:[],record:{},...tw.leggi()};nw.record??={};var rw=sC.map(e=>({id:e.id,tipo:`gara`,nome:e.nome,gara:e,intro:`${e.nome}. Raccogli i gettoni, passa fra le porte. Sulle rampe salta davvero, e atterra piegando le ginocchia.`,guarda:[`Accucciati per andare forte`,`Salta sulle rampe`]})),iw=new TS,aw=new ES;iw.accesa=nw.voce;var ow={id:`libero`,tipo:`libero`,nome:`Racines aperta`,intro:`Scia dove vuoi. In pista basta stare in posizione, piegati per curvare. In fondo a un impianto ti porta su lui. Tocca la cartina per cambiare zona.`,guarda:[`Tocca la cartina per spostarti`]},sw=null,cw=()=>sw??=yC().then(async e=>{let t=new xC(uw.r,e);return await t.pronto,{mondo:t,giro:new EC(t),mappa:new ew(t)}}).catch(e=>{throw sw=null,e}),lw=()=>(e,t)=>{let r=e.dove??{},i=0;if(r.margine>-40){let t=Math.atan2(r.tx,-r.tz),a=1;Math.cos(t-e.rotta)<-.25&&(t+=Math.PI,a=-1);let o=t+n(r.lat*a/r.w*2,-.8,.8)-e.rotta;i=Math.atan2(Math.sin(o),Math.cos(o))}let a=n(i*22,-11,11)+5.5*Math.sin(t*1.1),o=Math.sign(a)||1;return{t:t*1e3,piegaS:48,piegaD:48,gambe:a,busto:-o*4,angolazione:a+o*4,spalle:0,bustoAvanti:30,caricoD:.5-o*.22,giroSpalle:0,base:.85,asseGinocchia:1,manoS:{alta:.4,v:1},manoD:{alta:.4,v:1},spostato:0,visto:1,polsiSu:!1,braccia:yx}},uw,$=null,dw=e=>{document.body.dataset.schermo=e},fw=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,`0`)}`,pw=()=>S.find(e=>(nw.voti[e.id]??0)<75)??S.at(-1);function mw(){bw(),dw(`casa`),uw.vaiCasa();let e=pw();Q(`cTitolo`).textContent=e.nome,Q(`cSotto`).textContent=`Giorno ${e.giorno}. ${e.sotto}`,Q(`comincia`).onclick=()=>gw(e),Q(`livelli`).replaceChildren(...Object.entries(m).map(([e,t])=>{let n=document.createElement(`button`);return n.textContent=t.nome,n.role=`radio`,n.ariaChecked=nw.livello===e,n.onclick=()=>{nw.livello=e,tw.scrivi(nw),mw()},n}));let t=Q(`elenco`);t.replaceChildren();for(let[e,n]of[[`racines`,`Gioca a Racines-Giovo`],[void 0,`Altre piste`]]){let r=document.createElement(`h3`);r.textContent=n,t.append(r);for(let n of rw.filter(t=>t.gara.zona===e)){let e=document.createElement(`button`);e.className=`lez`,e.innerHTML=`<span class="disco ${n.gara.colore}">▲</span><span><b>${n.nome}</b><small>${n.gara.sotto} · ${n.gara.lunga} m</small></span><span class="voto">${nw.record[n.id]??``}</span>`,e.onclick=()=>gw(n),t.append(e)}}for(let e=1;e<=4;e++){let n=document.createElement(`h3`);n.textContent=`Giorno ${e}`,t.append(n);for(let n of S.filter(t=>t.giorno===e)){let e=document.createElement(`button`);e.className=`lez`,e.innerHTML=`<span class="disco ${n.colore}">${n.n}</span><span><b>${n.nome}</b><small>${n.sotto}</small></span><span class="voto">${nw.voti[n.id]??``}</span>`,e.onclick=()=>gw(n),t.append(e)}}Q(`aperta`).onclick=()=>gw(ow),Q(`giretto`).onclick=()=>gw(ow,!0),Q(`opzVoce`).ariaPressed=nw.voce,Q(`opzCam`).textContent=`Fotocamera: ${nw.lato===`user`?`davanti`:`dietro`}`}Q(`opzVoce`).onclick=()=>{nw.voce=iw.accesa=!nw.voce,tw.scrivi(nw),Q(`opzVoce`).ariaPressed=nw.voce,nw.voce&&iw.di(`Ti seguo io`)},Q(`opzCam`).onclick=()=>{nw.lato=nw.lato===`user`?`environment`:`user`,tw.scrivi(nw),Q(`opzCam`).textContent=`Fotocamera: ${nw.lato===`user`?`davanti`:`dietro`}`},Q(`demo`).onclick=()=>gw(S.find(e=>e.id===`spigolo`),!0);for(let e of document.querySelectorAll(`[data-esci]`))e.onclick=()=>{$?.fase===`scia`&&$.tempo>12?ST():mw()};Q(`riprendi`).onclick=()=>cT(),Q(`finisci`).onclick=()=>$?.tempo>8?ST():mw(),Q(`aCasa`).onclick=Q(`iCasa`).onclick=mw;var hw=new D({suPosa:function(e){if(!$)return;iT&&function(e){aT=aT?aT*.9+(performance.now()-e)*.1:performance.now()-e;let t=Math.round(hw.flusso?.getVideoTracks()[0]?.getSettings().frameRate??0);iT.textContent=`fotocamera ${t}/s · letture ${Math.round(hw.fps)}/s · corpo in ${Math.round(aT)} ms`}(e.t);let t=$.corpo.leggi(e.punti,e.mondo,e.aspetto,e.t),r=performance.now(),i=n((e.t-($.tPosa??e.t))/1e3,0,.25);if($.tPosa=e.t,$.c=t,$.fase===`prepara`)return ww(t,i);if($.fase!==`scia`&&$.fase!==`pausa`)return;let a=r<($.parteFino??0);if(tC(Q(`specchio`),hw.video,t,{parte:a?$.parte:null,bene:$.bene,specchia:nw.lato===`user`}),!t||$.giro?.salita)return;if($.salto&&$.fase===`scia`&&$.d){let n=$.corpo.grezze(t);n.visto>.35&&$.salto.passo(n,e.t)===`stacco`&&$.d.salta()}let o=$.lezione.tipo===`profilo`,s=o?$.corpo.profilo(t):$.corpo.misura(t);s&&(s.visto>.35?($.ultimaPosa=r,$.tornato=($.tornato??0)+i):$.tornato=0,$.mani=s.polsiSu?($.mani??0)+i:0,$.mani>1.1&&r>($.gestoDopo??0)?($.gestoDopo=r+2500,$.fase===`scia`?sT(`Alza di nuovo le mani sopra la testa per ripartire.`):cT()):$.fase===`pausa`?$.auto&&$.tornato>1.2&&cT():($.prec=$.m,$.m=s,$.lezione.tipo!==`gara`&&(o?($.stato=$.maestro.passo(s,i),oT($.stato)):(!$.d.aria&&!$.salto?.aria&&$.maestro.passo(s,$.d.spigolo,i),$.lezione.molla&&$.ritmo.push([(s.piegaS+s.piegaD)/2,.5-.5*Math.cos($.d.s*.2992)]),s.spostato>1.3?($.fuori=($.fuori??0)+i,$.fuori>2&&($.fuori=-8,iw.di(`Torna sul segno di partenza`),nT(`Torna sul segno di partenza`,`info`))):$.fuori=Math.min(0,($.fuori??0)+i)))))}});async function gw(e,t=!1){bw(),iw.sblocca(),aw.avvia(),document.documentElement.requestFullscreen?.({navigationUI:`hide`}).catch(()=>{}),yw(),$={lezione:e,demo:t,fase:`prepara`,tempo:0,corpo:new u,passo:`inquadra`,ok:0,campioni:[],detto:-9999,dettoCosa:null,m:null,fluida:null,ultimaPosa:0};let n=$;if(e.tipo===`libero`&&cw().catch(()=>{}),t)return $.pilota=e.tipo===`libero`?lw():nC(),eT();dw(`prepara`),xw(`Un attimo`,`Accendo la fotocamera e il riconoscimento del corpo.`,0);try{if(await hw.accendi(nw.lato),$!==n)return hw.spegni();if(await hw.prepara(),$!==n)return}catch(t){$===n&&_w(t,e);return}xw(e.tipo===`profilo`?`Mettiti di profilo`:`Fai qualche passo indietro`,`Appoggia il telefono in piedi, all’altezza del bacino. Ti devo vedere dalla testa ai piedi.`,0),iw.di(e.tipo===`profilo`?`Appoggia il telefono, allontanati, e mettiti di profilo`:`Appoggia il telefono e fai qualche passo indietro. Devo vederti dalla testa ai piedi`),$.detto=performance.now()+2500}function _w(e,t){hw.spegni(),dw(`intoppo`);let n=e?.name??``,r=n===`NotAllowedError`?[`La fotocamera è bloccata`,`Per correggerti devo vederti. Tocca il lucchetto accanto all’indirizzo, consenti la fotocamera e riprova.`]:n===`NotFoundError`||n===`OverconstrainedError`?[`Non trovo la fotocamera`,`Controlla che il dispositivo ne abbia una e che non la stia usando un’altra app.`]:n===`NotReadableError`?[`La fotocamera è occupata`,`Chiudi le altre app che la stanno usando e riprova.`]:e?.message===`insicuro`?[`Serve un indirizzo sicuro`,`Il browser concede la fotocamera solo alle pagine che iniziano con https.`]:[`Il riconoscimento del corpo non parte`,`Chiudi le altre schede, aggiorna Chrome e riprova.`];console.warn(`[spigolo]`,e),Q(`iTitolo`).textContent=r[0],Q(`iTesto`).textContent=r[1],Q(`iRiprova`).onclick=()=>gw(t)}var vw=null;async function yw(){try{vw=await navigator.wakeLock?.request(`screen`)}catch{}}document.addEventListener(`visibilitychange`,()=>{document.hidden?$?.fase===`scia`&&sT(`Hai lasciato l’app.`):$&&yw()});function bw(){iT?.remove(),iT=null,document.body.classList.remove(`libero`,`seggiovia`,`cartina`),$=null,hw.spegni(),iw.zitto(),aw.ferma(),document.body.classList.remove(`inPausa`,`profilo`,`gara`),Q(`avviso`).className=``,vw?.release?.().catch(()=>{}),vw=null}function xw(e,t,n,r=``){Q(`gTitolo`).textContent=e,Q(`gTesto`).textContent=t,Q(`anello`).style.setProperty(`--p`,n),Q(`anelloN`).textContent=r}var Sw={assente:[`Non ti vedo`,`Mettiti davanti alla fotocamera.`],indietro:[`Vai più indietro`,`Mi servono anche i piedi.`],inclina_giu:[`Inclina il telefono in basso`,`Non vedo i piedi.`],inclina_su:[`Inclina il telefono in alto`,`Non vedo la testa.`],vicino:[`Vieni più vicino`,`Sei troppo piccolo per misurarti bene.`],a_sinistra:[`Spostati a sinistra`,`Mettiti al centro.`],a_destra:[`Spostati a destra`,`Mettiti al centro.`],coperto:[`Ti vedo a metà`,`Togli gli ostacoli e accendi una luce davanti a te.`]};function Cw(e,t,n=5e3){let r=performance.now();r<$.detto||$.dettoCosa===e&&r<$.detto+n||($.dettoCosa=e,$.detto=r+2600,iw.di(t))}function ww(e,t){let n=$.lezione.tipo===`profilo`,r=$.corpo.inquadratura(e,n);if(tC(Q(`grandeSpecchio`),hw.video,e,{riempi:!0,specchia:nw.lato===`user`}),Q(`sagoma`).classList.toggle(`ok`,!r),r){$.ok=Math.max(0,$.ok-t*2),$.campioni=[],$.passo!==`inquadra`&&$.ok<=0&&($.passo=`inquadra`),xw(...Sw[r],0),Cw(r,Sw[r][0]);return}if($.passo===`inquadra`){if(n&&!$.corpo.profilo(e).diProfilo){xw(`Girati di lato`,`Spalla verso lo schermo, sguardo dritto davanti a te.`,0),Cw(`lato`,`Girati di lato`),$.ok=0;return}if(!n&&Math.abs($.corpo.grezze(e).giroSpalle)>38){xw(`Guarda lo schermo`,`Mettiti di fronte.`,0),Cw(`fronte`,`Mettiti di fronte allo schermo`),$.ok=0;return}if($.ok+=t,xw(`Perfetto, fermo lì`,`Ti vedo tutto.`,$.ok/.9*100),$.ok>.9){if($.ok=.5,n)return Ew();$.passo=`dritto`,$.campioni=[],$.attendi=performance.now()+2600,aw.bene(),iw.di(`Ti vedo. Stai dritto, gambe tese, braccia lungo i fianchi`)}return}let i=$.corpo.grezze(e),a=performance.now()>$.attendi;if($.passo===`dritto`){if(xw(`Stai dritto`,`Gambe tese, piedi larghi quanto le anche, braccia lungo i fianchi.`,$.campioni.length/26*100),!a)return;Tw(i)&&(i.ginS+i.ginD)/2<48?$.campioni.push(i):($.campioni=[],Cw(`dritto`,`Stai dritto e fermo`,6e3)),$.campioni.length>=26&&($.corpo.calibraDritto($.campioni),$.passo=`sci`,$.campioni=[],$.attendi=performance.now()+2800,aw.bene(),iw.di(`Bene. Ora mettiti in posizione da sci, ginocchia piegate e mani davanti`));return}let o=$.corpo.misura(e),s=(o.piegaS+o.piegaD)/2;xw(`Posizione da sci`,`Ginocchia piegate, mani davanti, peso al centro del piede.`,$.campioni.length/26*100),a&&(s<20?($.campioni=[],Cw(`piega`,`Piega di più le ginocchia`)):s>88?($.campioni=[],Cw(`su`,`Risali un poco`)):(Tw(i)?$.campioni.push(i):$.campioni=[],$.campioni.length>=26&&($.corpo.calibraSci($.campioni),$.salto=new cC($.corpo.dritto),Ew())))}function Tw(e){let t=$.campioni[Math.max(0,$.campioni.length-12)];return!t||Math.abs(t.gambaS-e.gambaS)<t.gambaS*.05&&Math.abs(t.cx-e.cx)<.05&&Math.abs(t.gambe-e.gambe)<5}async function Ew(){let e=$;if($.fase=`conto`,aw.bene(),xw($.lezione.nome,$.lezione.intro,100),await iw.di($.lezione.intro,{ritmo:1.02}),$===e){iw.accesa||await new Promise(e=>setTimeout(e,2500));for(let t of[3,2,1]){if($!==e)return;xw($.lezione.nome,$.lezione.intro,t*33.3,t),aw.nota(523,.15),await new Promise(e=>setTimeout(e,750))}$===e&&eT()}}async function eT(){let e=$.lezione,t=null;if(e.tipo===`libero`){let n=$;$.fase=`carica`,Q(`attesaT`).textContent=`Preparo Racines`,dw(`carica`);try{t=await cw()}catch(t){$===n&&_w(t,e);return}if(await new Promise(e=>setTimeout(e,30)),$!==n)return}aw.nota(1046,.35),dw(`sci`),Q(`lezN`).textContent=$.demo?`Dimostrazione`:e.nome,document.body.classList.toggle(`profilo`,e.tipo===`profilo`),document.body.classList.toggle(`gara`,e.tipo===`gara`),Q(`specchio`).style.display=$.demo?`none`:``,$.prec=$.m=$.fluida=null,Q(`punti`).textContent=`0`;let n={livello:nw.livello,parla:e=>iw.di(e),suCorrezione:rT},r=(e,t)=>uw.mondo.altezza(pS(t)+e,-t);if(t)$.R=t,$.giro=t.giro,$.d=t.giro.d,$.km=0,$.risalite=0,$.ogni=0,$.maestro=new b(n),$.d.eventi.length=0,$.d.max=0,t.giro.parti(t.mondo.impianti.find(e=>e.nome===nw.partenza)??t.mondo.impianti.find(e=>e.nome===`Saxner`)),uw.libero(t.mondo,t.giro),document.body.classList.add(`libero`);else if(e.tipo===`gara`){let t=e.gara,n=iS(t.tratti);$.d=new E({pendenza:13}),$.d.profilo=n,$.d.terreno=r,uw.gara(t,$.d,n),$.punti=0,$.combo=1,$.io=0,$.gettoni=0,$.porte=0,$.voli=0}else e.tipo===`profilo`?($.maestro=new x(n),uw.vaiProfilo()):($.maestro=new b({...n,fuoco:$.demo?null:e.fuoco}),$.d=new E({pendenza:e.pendenza,pista:e.pista}),$.d.terreno=r,uw.pista(e,$.d),$.ritmo=[],$.girate=0,$.lato=0);$.durata=e.tipo===`libero`?1/0:e.tipo===`gara`?600:$.demo?62:e.durata,$.ultimaPosa=performance.now(),$.fase=`scia`,nT(e.guarda[0],`info`,3500)}var tT=0;function nT(e,t=``,n=2600){let r=Q(`avviso`);r.textContent=e,r.className=`su ${t}`,clearTimeout(tT),tT=setTimeout(()=>r.classList.remove(`su`),n)}function rT({testo:e,parte:t,bene:n}){$.parte=t??$.parte,$.bene=!!n,$.parteFino=performance.now()+2600,nT(e,n?`bene`:``),uw.evidenzia(n?$.parte??`tutto`:t,n),n?aw.bene():aw.correggi()}var iT=null,aT=0;Q(`specchio`).onclick=()=>{if(iT){iT.remove(),iT=null;return}let e=Q(`specchio`).getBoundingClientRect();iT=Object.assign(document.createElement(`p`),{id:`conti`,textContent:`Misuro…`}),iT.style.cssText=`left:${e.left}px;top:${e.bottom+6}px`,document.body.append(iT)};function oT(e){let t=Q(`controlli`);t.children.length!==e.length&&(t.innerHTML=e.map(()=>`<li><b></b><span></span></li>`).join(``)),e.forEach((e,n)=>{let r=t.children[n];r.className=e.ok?`ok`:``,r.firstChild.textContent=e.val,r.lastChild.textContent=e.nome})}function sT(e,t=!1){$&&$.fase===`scia`&&($.fase=`pausa`,$.auto=t,$.tornato=0,Q(`pausaT`).textContent=e,document.body.classList.add(`inPausa`),aw.ferma(),iw.di(t?`Non ti vedo più. Torna davanti alla fotocamera`:`Pausa`))}function cT(){$?.fase===`pausa`&&($.fase=`scia`,$.ultimaPosa=performance.now(),document.body.classList.remove(`inPausa`,`cartina`),aw.nota(784,.2),iw.di(`Si riparte`))}var lT=e=>({piega:(e.piegaS+e.piegaD)/2,angolazione:e.angolazione,bustoAvanti:e.bustoAvanti,giroSpalle:e.giroSpalle,avanti:0,base:n(e.base/.85,.6,1.4),braccia:e.braccia??yx}),uT=e=>({piega:e.ginocchio,angolazione:0,bustoAvanti:e.busto,giroSpalle:0,avanti:(e.appoggio-.55)*28,base:1,braccia:e.mano>.3?yx:{...yx,sopraS:[-.15,-.98,-.1],sopraD:[.15,-.98,-.1],sottoS:[0,-.9,.4],sottoD:[0,-.9,.4]}});function dT(e,t,n){if(!e)return structuredClone(t);for(let r in t)if(typeof t[r]==`number`&&typeof e[r]==`number`)e[r]+=(t[r]-e[r])*n;else if(r===`braccia`)for(let r in t.braccia)for(let i=0;i<3;i++)e.braccia[r][i]+=(t.braccia[r][i]-e.braccia[r][i])*n;else e[r]=t[r];return e}var fT=[`piegaS`,`piegaD`,`gambe`,`angolazione`,`busto`,`bustoAvanti`,`giroSpalle`,`caricoD`,`base`];function pT(e){let t=$.prec,r=$.m;if(!t||!r||!(r.t>t.t)||r.t-t.t>150)return r;let i=n(Math.min(e-r.t,110)/(r.t-t.t),0,3),a={...r},o=(e,t,r)=>n(e*Math.min(1,Math.abs(e)/t)*i,-r,r);for(let e of fT)if(typeof r[e]==`number`){let n=e===`caricoD`||e===`base`;a[e]=r[e]+o(r[e]-t[e],n?.04:2,n?.2:16)}if(t.braccia&&r.braccia){a.braccia={};for(let e in r.braccia){let n=r.braccia[e].map((n,r)=>n+o(n-t.braccia[e][r],.06,.35)),i=Math.hypot(...n)||1;a.braccia[e]=n.map(e=>e/i)}}return a.caricoD=n(a.caricoD,0,1),a.piegaS=Math.max(0,a.piegaS),a.piegaD=Math.max(0,a.piegaD),a}function mT(){let e=$.d,t=$.lezione.gara,n=t.oggetti,r=e.aria?e.y-e.terreno(e.x,e.s):0;for(;$.io<n.length&&n[$.io].s<=e.s;){let t=n[$.io],i=Math.abs(e.x-t.l);t.tipo===`gettone`?i<1.6&&(t.volo?r>.35:r<1.2)&&(uw.mondo.presi.add($.io),$.punti+=50*$.combo,$.gettoni++,aw.nota(1320+60*$.combo,.09)):i<2.6?($.punti+=100*$.combo,$.porte++,$.combo=Math.min(5,$.combo+1),aw.nota(880,.12)):($.combo=1,nT(`Porta saltata`,`info`,1200)),$.io++}Q(`punti`).textContent=$.punti,Q(`combo`).textContent=$.combo>1?`×${$.combo}`:``,e.s>=t.lunga&&ST()}function hT(){for(let e of $.d.eventi.splice(0))e.tipo===`stacco`?aw.nota(660,.12):e.tipo===`atterra`&&e.durata>.35?($.lezione.tipo===`gara`&&($.punti+=Math.round(e.durata*200),$.voli++),nT(`Volo ${e.durata.toFixed(1).replace(`.`,`,`)} s`,`info`,1400)):e.tipo===`morbido`?($.lezione.tipo===`gara`&&($.punti+=100),aw.bene(),nT(`Atterraggio morbido`,`bene`,1400)):e.tipo===`urto`?(aw.correggi(),nT(`Attento agli ostacoli`,``,1500)):e.tipo===`duro`&&($.combo=1,aw.correggi(),nT(`Ammortizza con le ginocchia`,``,2e3),iw.di(`Atterra piegando le ginocchia`))}var gT=0;function _T(e){if(requestAnimationFrame(_T),e-gT<10)return;let t=n((e-gT)/1e3,.001,.1);if(gT=e,uw&&document.body.dataset.schermo!==`prepara`){if($?.fase===`scia`){if($.tempo+=t,$.demo?($.m=$.pilota($.d,$.tempo,t),$.m.t=performance.now(),$.maestro.passo($.m,$.d.spigolo,t)):performance.now()-$.ultimaPosa>1800&&sT(`Non ti vedo. Torna davanti alla fotocamera e riparto da solo.`,!0),$.m&&($.fluida=dT($.fluida,pT(performance.now()),1-Math.exp(-t*90))),$.d){if($.giro){let e=$.giro.passo($.fluida,t);e&&vT(e),$.giro.salita||($.km+=$.d.v*t/1e3),yT(t)}else $.d.passo($.fluida,t);let e=!!$.giro?.salita;if(aw.scia(e?0:$.d.v,$.d.aria||e?0:$.d.spigolo,$.d.aria||e?0:$.d.sbando),hT(),$.lezione.tipo!==`gara`&&!$.giro&&bT(),Q(`pendenza`).textContent=Math.round($.d.gradi),$.fluida){let e=Math.round(($.fluida.piegaS+$.fluida.piegaD)/2);Q(`piegaN`).textContent=e,Q(`piegaI`).style.height=`${n(e,0,100)}%`,Q(`piegaBox`).classList.toggle(`uovo`,e>70)}if($.lezione.tipo===`gara`&&(mT(),$.fase!==`scia`))return;Q(`vel`).textContent=$.giro?.salita?0:Math.round($.d.v*3.6);let r=$.fluida?.caricoD??.5,i=Math.abs($.d.spigolo);Q(`pesoI`).style.left=`${8+r*84}%`,Q(`pesoE`).style.left=$.d.spigolo>0?`6%`:`60%`,Q(`pesoE`).style.opacity=n((i-12)/12,0,1)}if(!$.demo&&hw.ms>28&&uw.scala>.8&&$.tempo>($.alleggerito??3)&&($.alleggerito=$.tempo+4,uw.scala=Math.max(.8,uw.scala*.82),uw.dimensiona(),uw.salta=!1),Q(`tempo`).textContent=fw($.lezione.tipo===`gara`||$.giro?$.tempo:Math.max(0,$.durata-$.tempo)),$.tempo>=$.durata){ST();return}}$?.fase!==`pausa`&&uw.passo(t,$?.fluida?$.lezione.tipo===`profilo`?uT($.fluida):lT($.fluida):bx(0))}}function vT(e){let t=$.giro.salita?.imp??$.giro.arrivato;e===`sali`?($.risalite++,document.body.classList.add(`seggiovia`),nT(`${t.tipo===`cabinovia`?`Cabinovia`:`Seggiovia`} ${t.nome}`,`info`,2600),iw.di(`Si sale`)):(document.body.classList.remove(`seggiovia`),uw.salta=!0,uw.trAp.azzera(),uw.ap.prepara($.d.x,$.d.z),nT(`In cima: ${t.nome}`,`info`,2200))}Q(`salta`).onclick=()=>{$?.giro?.salita&&($.giro.salita.s=$.giro.salita.imp.L)};function yT(e){if(($.ogni-=e)>0)return;$.ogni=.2;let t=$.giro.salita,n=!t&&$.giro.pista(),r=Q(`nomePista`),i=uw.ap,a=t?i.puntoFune(t.imp,t.s):[$.d.x,$.d.z],o=Math.round((t?i.quotaFune(t.imp,t.s):i.altezza($.d.x,$.d.z))+i.M.h0);r.firstChild.style.background=n?`#`+mC[n.c].toString(16).padStart(6,`0`):`transparent`,r.lastChild.textContent=`${t?t.imp.nome:n?[n.r,n.n||`Pista`].filter(Boolean).join(` `):`Fuori pista`} · ${o} m`,$.R.mappa.piccola(Q(`minimappa`),a[0],a[1],t?Math.atan2(t.imp.ux,-t.imp.uz):$.d.rotta)}Q(`minimappa`).onclick=()=>{if($?.fase!==`scia`||!$.giro)return;$.fase=`pausa`,$.auto=!1,aw.ferma(),document.body.classList.add(`cartina`);let e=uw.ap;$.R.mappa.grande(Q(`cartina`).firstElementChild,$.d.x,$.d.z,$.d.rotta),Q(`partenze`).replaceChildren(...e.impianti.map(t=>{let n=document.createElement(`button`);return n.innerHTML=`${t.nome}<small>${Math.round(e.grezza(...t.monte)+e.M.h0)} m</small>`,n.onclick=()=>{$.giro.parti(t),nw.partenza=t.nome,tw.scrivi(nw),document.body.classList.remove(`seggiovia`),uw.salta=!0,uw.trAp.azzera(),e.prepara($.d.x,$.d.z),cT()},n}))},Q(`chiudiCartina`).onclick=()=>cT();function bT(){let e=$.lezione,t=$.d;if(e.molla){let e=Math.sin((t.s+t.v*.55)*.2992)>0?1:-1;e!==$.lato&&$.girate<8&&($.lato=e,$.girate++,$.tempo>3&&$.maestro.tempo-$.maestro.ultimaVoce>1.6&&iw.di(e>0?`Giù`:`Su`));return}if(!e.pista?.a||$.demo)return;let n=t.s+t.v*.9,r=t.linea(n+3)+t.linea(n-3)-2*t.linea(n),i=Math.abs(r)>.05?Math.sign(r):$.lato;i!==$.lato&&($.lato=i,$.girate++<7&&$.maestro.tempo-$.maestro.ultimaVoce>1.8&&iw.di(i>0?`Destra`:`Sinistra`))}function xT(e){let t=e.length;if(t<60)return null;let n=e.reduce((e,[t])=>e+t,0)/t,r=e.reduce((e,[,t])=>e+t,0)/t,i=0,a=0,o=0;for(let[t,s]of e)i+=(t-n)*(s-r),a+=(t-n)**2,o+=(s-r)**2;return Math.sqrt(a/t)<4?0:i/Math.sqrt(a*o||1)}function ST(){let e=$;e.fase=`fine`,hw.spegni(),aw.ferma(),document.body.classList.remove(`inPausa`);let t=e.lezione,r=Q(`esito`),i,a,o=``,s=(e,t)=>`<div class="barra ${t<50?`male`:t<75?`medio`:``}"><span>${e}</span><div><i style="width:${t}%"></i></div><b>${t}</b></div>`;if(t.tipo===`gara`){let n=t.gara,i=e.d.s>=n.lunga,a=i?Math.max(0,Math.round((n.lunga/11-e.tempo)*20)):0,o=e.punti+a,s=nw.record[t.id]??0;o>s&&(nw.record[t.id]=o,tw.scrivi(nw));let c=(e,t)=>`<tr><td>${e}</td><td>${t}</td></tr>`,l=n.oggetti.filter(e=>e.tipo===`gettone`).length,u=n.oggetti.length-l;r.innerHTML=`<div class="voto1"><b>${o}</b><div><h2>${i?`Arrivo!`:`Discesa interrotta`}</h2><p>${o>s?`Nuovo record.`:`Record: ${s}.`}</p></div></div><table class="lati">${c(`Tempo`,fw(e.tempo))}${c(`Velocità massima`,`${Math.round(e.d.max*3.6)} km/h`)}${c(`Porte`,`${e.porte} su ${u}`)}${c(`Gettoni`,`${e.gettoni} su ${l}`)}${c(`Salti`,e.voli)}${c(`Premio tempo`,a)}</table>`,uw.vaiConfronto(e.fluida?lT(e.fluida):bx(0),0),Q(`avanti`).textContent=`Ancora`,Q(`avanti`).onclick=()=>gw(t),Q(`rifai`).style.display=`none`,document.body.classList.add(`gara`),dw(`fine`),iw.di(i?`Arrivo. ${o} punti`:`${o} punti`);return}if(document.body.classList.remove(`gara`),t.tipo===`profilo`){let t=e.maestro;i=Math.round(n(t.bene/Math.max(1,t.tempo)*130,0,100));let r=t.record>=20;a=r?`Posizione solida. Puoi passare alla pista.`:`Hai tenuto la posizione giusta per ${Math.round(t.record)} secondi di fila. Il traguardo è venti.`,o=`<div class="primo ${r?`ok`:``}"><h3>${r?`Memorizza questa sensazione`:`Ripeti questa lezione`}</h3><p>${r?`Tibie contro la linguetta, peso al centro del piede, mani davanti. In pista torna qui ogni volta che ti senti in ritardo.`:`Piega caviglie e ginocchia insieme. Se senti il peso sui talloni, porta avanti il bacino, non le spalle.`}</p></div>`,uw.vaiConfronto(e.fluida?uT(e.fluida):bx(0),0)}else{let r=e.maestro.riepilogo();if(document.body.classList.remove(`libero`,`seggiovia`,`cartina`),t.tipo===`libero`&&(o+=`<table class="lati"><tr><td>Chilometri sciati</td><td>${e.km.toFixed(1).replace(`.`,`,`)}</td></tr><tr><td>Velocità massima</td><td>${Math.round(e.d.max*3.6)} km/h</td></tr><tr><td>Risalite</td><td>${e.risalite}</td></tr><tr><td>Tempo</td><td>${fw(e.tempo)}</td></tr></table>`),t.molla){let t=xT(e.ritmo);t!==null&&(r.voti.ritmo=Math.round(n(35+t*75,0,100)),r.voto=Math.round((r.voto+r.voti.ritmo*2)/3))}i=r.voto??0;let c=r.difetti[0],l=c&&v[c.id],[u,d]=r.lati;if(a=r.voto===null?`Troppo breve per giudicare. Riprova una discesa intera.`:l?`Da migliorare per prima cosa: ${l.titolo.toLowerCase()}.`:`Discesa pulita. Nessun difetto da correggere.`,l?o+=`<div class="primo"><h3>${l.titolo}</h3><p>${l.perche}</p><dl><dt>Come si fa</dt><dd>${l.come}</dd><dt>Esercizio</dt><dd>${l.esercizio}</dd></dl></div>`:r.voto!==null&&(o+=`<div class="primo ok"><h3>Tutto a posto</h3><p>Passa alla lezione dopo, oppure alza il livello per avere un maestro più severo.</p></div>`),o+=`<h3 class="t">Come hai sciato</h3>`+Object.entries(r.voti).map(([e,t])=>s(h[e]??`Ritmo sulle gobbe`,t)).join(``),u.n&&d.n){let e=(e,t,n,r)=>`<tr><td>${e}</td><td>${n(u[t])}${r}</td><td>${n(d[t])}${r}</td></tr>`,t=Math.round,n=e=>t(e*100),i=Math.abs(u.angolazione-d.angolazione);o+=`<h3 class="t">Sinistra e destra</h3><table class="lati"><tr><th>${r.curve.length} curve</th><th>A sinistra</th><th>A destra</th></tr>${e(`Angolazione del corpo`,`angolazione`,t,`°`)}${e(`Peso sullo sci esterno`,`carico`,n,`%`)}${e(`Piega gamba interna`,`interna`,t,`°`)}${e(`Piega gamba esterna`,`esterna`,t,`°`)}</table>`,i>5&&(o+=`<p style="margin-top:8px">La curva a ${u.angolazione<d.angolazione?`sinistra`:`destra`} è la tua più debole. Allena quel lato per primo.</p>`)}r.difetti.length>1&&(o+=`<h3 class="t">Dopo, lavora su</h3><ul class="altri">${r.difetti.slice(1,4).map(e=>`<li><b>${v[e.id].titolo}.</b> ${v[e.id].come}</li>`).join(``)}</ul>`);let f=r.peggio;if(uw.vaiConfronto(f?lT(f.m):e.fluida?lT(e.fluida):bx(0),f?f.spigolo:0),f){let e=v[f.id].parte;uw.evidenzia(typeof e==`function`?e(f.lato):e),uw.evid.f=4}}let c=nw.voti[t.id];!e.demo&&i&&(nw.voti[t.id]=Math.max(c??0,i),nw.storia=[...nw.storia,{l:t.id,v:i,t:Date.now()}].slice(-60),tw.scrivi(nw)),r.innerHTML=`<div class="voto1"><b>${i}</b><div><h2>${e.demo?`Dimostrazione`:t.nome}</h2><p>${a}${!e.demo&&c?` Il tuo migliore: ${Math.max(c,i)}.`:``}</p></div></div>${o}`;let l=S[S.indexOf(t)+1],u=i>=75&&l&&!e.demo&&t.tipo!==`libero`;Q(`avanti`).textContent=t.tipo===`libero`?e.demo?`Ora tocca a te`:`Scia ancora`:e.demo?`Ora tocca a te`:u?`Avanti: ${l.nome}`:`Rifai questa`,Q(`avanti`).onclick=()=>gw(t.tipo===`libero`?t:e.demo?pw():u?l:t),Q(`rifai`).style.display=u?``:`none`,t.tipo===`libero`&&(Q(`rifai`).style.display=`none`),Q(`rifai`).onclick=()=>gw(t),dw(`fine`),Q(`fine`).querySelector(`.foglio`).scrollTop=0,iw.di(e.demo?`Così funziona. Ora tocca a te`:`Voto ${i}. ${a}`)}await Promise.race([document.fonts.load(`700 40px "Barlow Condensed"`),new Promise(e=>setTimeout(e,1500))]),await new Promise(e=>setTimeout(e,30));try{uw=new wS(Q(`pista`)),mw(),await uw.mondo.pronto,requestAnimationFrame(_T)}catch(e){console.error(e),Q(`attesaT`).textContent=`Questo browser non riesce a mostrare la grafica 3D. Prova con Chrome aggiornato.`}`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`).catch(e=>console.warn(e));