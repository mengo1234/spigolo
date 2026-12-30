// Il lusso rubato del villone del re: oro, marmi, specchio e finestre, che il materiale comune delle case non sa fare. È lo stesso materiale delle case con qualche riga in più, solo per il villone:
// non aggiunge disegni. Chi costruisce (krampus-villone.js, nel lavoratore) segna i triangoli nelle coordinate del disegno, che per queste cose non servono ad altro; qui si legge il segno.
import * as THREE from 'three'

/** Il segno sta nella prima coordinata: oro e marmi portano nella seconda quanto il punto è in una piega (0–1); specchio e finestre portano i metri dal centro; la lacca del portone porta lo sporco nella prima (× 8) e nella seconda quanto è dorata; il lustro sono i cristalli del lampadario, accesi dalle fiamme. */
export const SEGNO = { oro: 64, marmo: 128, finto: 192, specchio: 256, lacca: 320, lustro: 384, stanza: 512 }
/** Le finestre: x + STANZA, y + 16 × (seme + 1). */
export const posto = (x, y, seme = 0) => [SEGNO.stanza + x, y + 16 * (seme + 1)]

const MONDO = /* glsl */`
#ifdef USE_FOG
	/** Che cosa si vede guardando verso r da davanti a casa: cielo di quest'ora, creste innevate, bosco, neve. Per specchio, vetri e oro. */
	vec3 rgMondo( vec3 r, vec3 p ) {
		vec3 o = normalize( r ), neve = uRimbalzo * .55; float az = atan( o.x, o.z ) * 3.0;
		float cresta = .10 + .13 * in3( vec3( az * .9 + 7., 1.5, 4.5 ) ) + .05 * in3( vec3( az * 3.7, 2.5, 7.5 ) ), punte = .015 + .05 * in3( vec3( az * 2.1, 9.5, 1.5 ) ) + .045 * in3( vec3( az * 17., 5.5, 1.5 ) );
		vec3 c = cieloVerso( vec3( o.x, max( o.y, .02 ), o.z ) );
		vec3 monte = mix( neve * .72, uCubo[ 2 ] * .06 + neve * .08, smoothstep( .44, .60, in3( vec3( az * 4.5, o.y * 26., 3.5 ) ) * .7 + in3( vec3( az * 13., o.y * 60., 8.5 ) ) * .3 ) );
		c = mix( c, mix( monte, c, .22 ), smoothstep( cresta + .006, cresta - .006, o.y ) );
		c = mix( c, uCubo[ 2 ] * vec3( .020, .032, .024 ) + neve * .03, smoothstep( punte + .008, punte - .008, o.y ) );
		vec2 q = p.xz + o.xz / max( - o.y, .03 ) * 2.4;
		return mix( c, neve * ( .72 + .42 * in3( vec3( q * .8, 2.5 ) ) ), smoothstep( .004, - .012, o.y ) );
	}
#endif
`
/** Una stanza vera dietro il vetro: si segue lo sguardo fino a pareti, pavimento e soffitto. Di giorno è più scura di fuori e si intravede; di notte la scalda la lampada. */
const STANZA = /* glsl */`
#ifdef USE_FOG
	vec3 rgStanza( vec2 q, float seme, vec3 v, vec3 calda ) {
		float a = fract( seme * .377 ), b = fract( seme * .713 ); vec3 o = vec3( q, 0. ), lo = vec3( - 1.35 - .5 * a, - 1.20, - .01 ), hi = vec3( 1.35 + .5 * b, 1.30, 2.5 + .9 * a );
		v = normalize( v ); v = mix( v, vec3( .0011 ), lessThan( abs( v ), vec3( .001 ) ) ); vec3 tt = max( ( lo - o ) / v, ( hi - o ) / v ); float t = min( tt.x, min( tt.y, tt.z ) ); vec3 h = o + v * t, n, col;
		if ( t == tt.z ) { // il fondo: tronchi coricati, una porta buia, un trofeo di corna, il camino
			float f = fract( h.y * 3.6 ); col = vec3( .34, .20, .105 ) * ( .30 + .70 * sin( f * 3.1416 ) ) * ( .7 + .6 * in3( vec3( h.x * 2., floor( h.y * 3.6 ) + .5, seme ) ) ); n = vec3( 0., 0., - 1. );
			float porta = mix( - .8, .75, b ); col *= 1. - .86 * step( abs( h.x - porta ), .36 ) * step( h.y, .62 );
			vec2 c = vec2( abs( h.x + porta * .6 ), h.y - .52 ); float corna = 1. - smoothstep( .025, .05, abs( length( c - vec2( .17, .10 ) ) - .17 ) ); col = mix( col, vec3( .50, .42, .30 ), corna * step( - .08, c.y ) * .9 ); col = mix( col, vec3( .55, .47, .34 ), 1. - smoothstep( .05, .07, length( c * vec2( 1., .6 ) ) ) );
		} else if ( t == tt.x ) { float f = fract( h.z * 4.2 ); col = vec3( .27, .16, .085 ) * ( .45 + .55 * smoothstep( .0, .10, f ) ) * ( .7 + .6 * in3( vec3( floor( h.z * 4.2 ) + .5, h.y * .7, seme + 4. ) ) ); n = vec3( - sign( v.x ), 0., 0. ); float quadro = step( abs( h.z - 1.5 ), .34 ) * step( abs( h.y - .25 ), .42 ); col = mix( col, vec3( .52, .34, .09 ), quadro ); col = mix( col, vec3( .07, .05, .04 ), quadro * step( abs( h.z - 1.5 ), .27 ) * step( abs( h.y - .25 ), .35 ) ); }
		else if ( v.y < 0. ) { col = vec3( .25, .15, .08 ) * ( .5 + .5 * smoothstep( .0, .08, fract( h.x * 5. ) ) ); col = mix( col, vec3( .30, .025, .03 ), step( abs( h.x ), .72 ) * step( abs( h.z - 1.5 ), .75 ) ); n = vec3( 0., 1., 0. ); }
		else { col = vec3( .16, .095, .05 ) * ( .35 + .65 * smoothstep( .16, .24, abs( fract( h.z * 1.5 ) - .5 ) ) ); n = vec3( 0., - 1., 0. ); }
		vec3 L = vec3( mix( - .55, .55, a ), .34, 1.55 ), w = L - h; float d2 = dot( w, w ), lam = ( .28 + .72 * max( 0., dot( n, w ) / sqrt( d2 + .01 ) ) ) / ( .35 + d2 ), notte = uGiorno.w, forza = mix( .62, 2.3 * uGiorno.y, notte );
		// davanti: il tavolo con una sedia dallo schienale cornuto, contro la luce
		float tz = 1.0 / v.z, davanti = 1.; if ( v.z > .05 && tz < t ) { vec3 k = o + v * tz; float sx = ( k.x + L.x * .8 ) , sed = step( abs( sx ), .20 - .05 * smoothstep( - .5, .1, k.y ) ) * step( k.y, .06 ), cor = 1. - smoothstep( .018, .034, abs( length( vec2( abs( sx ) - .15, k.y - .13 ) ) - .10 ) ); davanti = 1. - .88 * max( max( sed, cor * step( .06, abs( sx ) ) ), step( k.y, - .52 ) * step( abs( k.x - .2 ), 1.05 ) ); }
		vec3 giorno = ( uCubo[ 2 ] * .32 + uRimbalzo * .30 ) * exp( - h.z * .75 ) * ( .10 + .25 * max( 0., n.y ) ); // quello che entra dalla finestra
		vec3 c = col * ( vec3( 1., .56, .22 ) * lam * forza + giorno ) * davanti;
		float s = dot( L - o, v ), dl = length( L - o - v * s ); if ( s > 0. ) c += vec3( 1., .62, .25 ) * ( exp( - dl * dl * 900. ) * mix( 1.1, 2.6, notte ) + exp( - dl * 7.5 ) * mix( .030, .34, notte ) ) * ( .4 + .6 * davanti );
		return c * ( .35 + .65 * calda.g / .55 ) + calda * notte * uGiorno.y * .62 * ( .55 + .45 * davanti ); // di notte tutto il vetro è caldo, come prima
	}
	/** Il vetro con la sua stanza: riflesso di fuori, sporco, orli bui. V: da chi guarda al punto; N: fuori. */
	vec3 rgFinestra( vec2 u, vec3 V, vec3 N, vec3 P, vec3 calda ) {
		float seme = floor( ( u.y + 8. ) / 16. ) - 1.; vec2 q = vec2( u.x - ${SEGNO.stanza}., u.y - 16. * ( seme + 1. ) ); vec3 T = normalize( cross( vec3( 0., 1., 0. ), N ) ), S = cross( N, T );
		vec3 c = rgStanza( q, seme, vec3( dot( V, T ), dot( V, S ), max( .02, - dot( V, N ) ) ), calda ); float nv = max( 0., - dot( V, N ) ), fr = .045 + .9 * pow( 1. - nv, 5. );
		vec3 r = reflect( V, normalize( N + .035 * ( vec3( in3( P * 2.3 ), in3( P * 2.3 + 9. ), in3( P * 2.3 + 21. ) ) - .5 ) ) ); float sporco = smoothstep( .35, .75, in3( P * 3.1 ) * .6 + in3( P * vec3( 23., 5., 23. ) ) * .4 );
		return c * ( 1. - fr ) * ( 1. - .28 * sporco ) + rgMondo( r, P ) * fr + ( uCubo[ 2 ] * .3 + uRimbalzo ) * .3183 * ( .012 + .035 * sporco );
	}
#endif
`
const RILIEVO = /* glsl */`
	vec3 rgRilievo( vec3 n, float h, float k ) { vec3 q0 = dFdx( - vViewPosition ), q1 = dFdy( - vViewPosition ), a = cross( q1, n ), b = cross( n, q0 ); float d = dot( q0, a ); vec3 g = sign( d ) * ( dFdx( h ) * a + dFdy( h ) * b ); float l = abs( d ) * k, m = length( g ); if ( m > l ) g *= l / m; return normalize( abs( d ) * n - g ); }
`
/** I pezzi da infilare: [dove, che cosa]. */
const PEZZI = [
  ['#include <fog_pars_fragment>', 'uniform vec3 uReLampa;\n#include <fog_pars_fragment>\n' + MONDO + STANZA + RILIEVO],
  ['float roughnessFactor=RUV[st];', /* glsl */`float roughnessFactor=RUV[st]; float rgQ=floor(vUvM.x/64.+.5), rgF=vUvM.y, rgAlto=0.; bool rgLacca=st==6&&rgQ==5., rgOro=rgLacca||st==6&&rgQ==1., rgMarmo=st==5&&rgQ==2., rgFinto=st==5&&rgQ==3., rgSpecchio=st==14&&rgQ==4., rgVetro=st==9&&rgQ==8.; float rgSp=0., rgO=rgOro?1.:0.; if(rgLacca){ rgF=(vUvM.x-320.)/8.; rgO=smoothstep(.42,.56,vUvM.y+.16*(in3(vPm*29.)-.5)); }
	if(rgOro){ // metallo pieno: lo sporco sta solo nelle pieghe, sulle creste è lucidato dalle mani
		rgSp=smoothstep(.34,.80,rgF+.30*(in3(vPm*46.)-.5)); vec3 rgC=diffuseColor.rgb; diffuseColor.rgb=mix(rgC,vec3(.050,.027,.012),rgSp); roughnessFactor=.17+.10*in3(vPm*13.)+.45*rgSp;
		if(rgLacca){ float us=smoothstep(.60,.70,in3(vPm*vec3(5.,3.,5.))*.6+in3(vPm*19.)*.4); vec3 la=mix(vec3(.205,.016,.013)*(.75+.5*in3(vPm*vec3(7.,1.6,7.))),vec3(.115,.060,.034),us)*(1.-.6*rgSp); diffuseColor.rgb=mix(la,diffuseColor.rgb,rgO); roughnessFactor=mix(mix(.36,.8,us),roughnessFactor,rgO); } }
	if(rgMarmo){ // vene, scheggiature opache, grigio nelle pieghe
		vec3 p=vPm*1.6; float w=in3(p*.8)*1.9+in3(p*2.3)*.7, v1=abs(in3(p*1.2+w)-.5), v2=abs(in3(p*3.4+w*1.6+5.)-.5), vena=(1.-smoothstep(.004,.050,v1))*.60+(1.-smoothstep(.0,.035,v2))*.22, sch=smoothstep(.655,.685,in3(vPm*6.7)*.62+in3(vPm*17.)*.38);
		vec3 m=diffuseColor.rgb*(1.-vena*vec3(.50,.45,.38))*(.90+.18*in3(p*.6)); m=mix(m,m*vec3(.80,.77,.71),sch); m*=mix(vec3(1.),vec3(.50,.46,.40),smoothstep(.40,.95,rgF+.22*(in3(vPm*21.)-.5))); m*=1.-.16*smoothstep(.5,.8,in3(vPm*vec3(9.,.9,9.)))*(1.-abs(vNm.y));
		diffuseColor.rgb=mix(m,diffuseColor.rgb,posata); roughnessFactor=mix(.36,.88,sch); rgAlto=-.004*sch-.0012*sch*in3(vPm*60.); }
	if(rgFinto){ // marmo finto: gesso dipinto di rosa sopra una colonna di legno; dove si scrosta si vede prima il gesso, poi il legno
		vec3 p=vPm*1.9; float w=in3(p*.9)*2.1, v1=abs(in3(p*1.1+w)-.5), v2=abs(in3(p*2.9+w*1.4+3.)-.5); vec3 m=diffuseColor.rgb*(.84+.32*in3(p*1.7+w)); m=mix(m,vec3(.80,.72,.66),(1.-smoothstep(.0,.045,v1))*.8); m=mix(m,vec3(.26,.075,.06),(1.-smoothstep(.0,.03,v2))*.6);
		float sc=in3(vPm*vec3(3.1,1.9,3.1))*.58+in3(vPm*8.3)*.26+in3(vPm*24.)*.16+.10*rgF, gesso=smoothstep(.545,.555,sc), legno=smoothstep(.578,.590,sc), crepa=1.-smoothstep(.0,.016,abs(in3(vPm*vec3(5.3,3.1,5.3)+7.)-.5)); m*=1.-.55*crepa*smoothstep(.40,.54,sc);
		vec3 lg=vec3(.235,.135,.072)*(.45+1.1*in3(vPm*vec3(44.,1.7,44.)))*(.75+.5*in3(vPm*vec3(9.,.6,9.))); m=mix(m,vec3(.66,.62,.55)*(.85+.3*in3(vPm*31.)),gesso); m=mix(m,lg,legno); m*=1.-.4*smoothstep(.3,.9,rgF);
		diffuseColor.rgb=mix(m,diffuseColor.rgb,posata); roughnessFactor=mix(mix(.38,.92,gesso),.80,legno); rgAlto=-.004*gesso-.010*legno-.0015*legno*in3(vPm*vec3(44.,1.7,44.)); }
	if(rgSpecchio||rgVetro) diffuseColor.rgb=vec3(.012);
	`],
  ['float metalnessFactor=MET[st];', 'float metalnessFactor=rgOro?rgO*(1.-.9*rgSp):MET[st];'],
  ['if(st==9) totalEmissiveRadiance+=vColor.rgb*1.15;', /* glsl */`if(st==9&&!rgVetro) totalEmissiveRadiance+=vColor.rgb*1.15;
	if(lungi<16.&&(rgMarmo||rgFinto)) normal=rgRilievo(normal,rgAlto*(1.-smoothstep(9.,16.,lungi)),.8);
	if(rgOro&&lungi<16.) normal=normalize(normal+(viewMatrix*vec4(vec3(in3(vPm*27.),in3(vPm*27.+9.),in3(vPm*27.+21.))-.5,0.)).xyz*.16*(1.-smoothstep(6.,16.,lungi)));`],
  ['#include <aomap_fragment>', /* glsl */`#include <aomap_fragment>
	#ifdef USE_FOG
	{ vec3 rgN=inverseTransformDirection(normal,viewMatrix), rgV=normalize(vPm-cameraPosition);
		if(rgOro){ // fra neve e cielo c'è la fascia scura del bosco: è quella che fa leggere il metallo
			vec3 r=reflect(rgV,rgN); float buio=smoothstep(-.34,-.06,r.y)*(1.-smoothstep(.10,.30,r.y+.10*(in3(vPm*5.)-.5))); reflectedLight.indirectSpecular*=mix(1.,mix(1.35,.20,buio),rgO);
			if(uGiorno.w>.01||uLumi[0].w>0.) reflectedLight.indirectSpecular+=diffuseColor.rgb*(luceLumi(vPm,normalize(rgN+r*.6))+luceCase(vPm,rgN)*uGiorno.w)*.40*(1.-rgSp)*rgO; }
		{ vec3 q=uReLampa-vPm; float d2=dot(q,q); if(d2<14.&&uGiorno.w<.99){ float k=(max(0.,dot(rgN,q)/sqrt(d2))*.8+.2)/(.30+d2)*smoothstep(14.,5.,d2)*(1.-uGiorno.w)*(1.-posata); vec3 c=vec3(1.,.55,.22)*k; reflectedLight.indirectDiffuse+=diffuseColor.rgb*c*2.1*(1.-.8*rgO); reflectedLight.indirectSpecular+=diffuseColor.rgb*c*1.5*rgO*(1.-rgSp); } } // il lampadario sta acceso anche di giorno: sotto il balcone scalda legno e oro; di notte ci pensano i lumi
		if(st!=7) reflectedLight.indirectDiffuse+=uRimbalzo*diffuseColor.rgb*.3183*(.42+.85*(.5-.5*rgN.y))*(1.-uGiorno.w)*(1.-posata)*(1.-.9*rgO); } // la neve della piazza illumina la facciata in ombra: tronchi e portone si leggono
	#endif`],
  ['#include <opaque_fragment>', /* glsl */`
	#ifdef USE_FOG
	if(st==14&&rgQ==6.){ vec3 V=normalize(vPm-cameraPosition); float g=abs(dot(normalize(vNm),V)), f=in3(vPm*31.+V*9.); outgoingLight=outgoingLight*.75+vec3(1.,.56,.20)*(.12+1.5*pow(g,4.)*smoothstep(.40,.72,f)+.30*(1.-g))*mix(.85,uGiorno.y,uGiorno.w); } // i cristalli del lampadario: qualche faccia brucia, le altre tengono un filo di fiamma
	if(rgVetro) outgoingLight=rgFinestra(vUvM,normalize(vPm-cameraPosition),normalize(vNm),vPm,vColor.rgb);
	if(rgSpecchio){ vec3 V=normalize(vPm-cameraPosition), N0=normalize(vNm), r=reflect(V,normalize(N0+.030*(vec3(in3(vPm*2.7),in3(vPm*2.7+9.),in3(vPm*2.7+21.))-.5))); vec2 m=vec2(vUvM.x-${SEGNO.specchio}.,vUvM.y); float orlo=length(m/vec2(.42,.68));
		vec3 c=rgMondo(r,vPm)*vec3(.86,.90,.88); float fuori=max(dot(r,N0),.04); c=mix(c,uRimbalzo*vec3(.055,.040,.026)*(.6+.8*in3(vec3(floor(dot(vPm,cross(vec3(0.,1.,0.),N0))*4.+r.x*9.),3.5,2.5))),smoothstep(.80,.88,r.y/fuori)); // sopra c'è il balcone: tavole scure
		float via=smoothstep(.60,.72,in3(vPm*8.3)*.5+in3(vPm*27.)*.22+.40*smoothstep(.45,1.,orlo)); c=mix(c,c*.16+uRimbalzo*vec3(.030,.024,.016),via); // l'argento che se ne va dagli orli
		vec2 k=m-vec2(.12,.20); float an=atan(k.y,k.x), ra=length(k), raggi=abs(fract(an*1.114+.13*sin(ra*21.)*ra)-.5)*ra*2.2, tagli=max(1.-smoothstep(.0,.0045,abs(raggi)),(1.-smoothstep(.0,.003,abs(ra-.055-.012*sin(an*5.))))); c=mix(c,c*.30,tagli*.85); c+=uRimbalzo*.10*(1.-smoothstep(.0,.004,abs(raggi-.006))); // la crepa di quando l'hanno staccato
		outgoingLight=c+(uCubo[2]*.3+uRimbalzo)*.3183*(.010+.030*in3(vPm*vec3(6.,2.,6.))); }
	#endif
	#include <opaque_fragment>`],
]
/** Il lampadario, nel mondo. */
const LAMPA = { value: new THREE.Vector3(0, -1e4, 0) }
/** Dove stanno le fiamme, nelle coordinate del villone (krampus-villone.js lo appende lì). */
export const LAMPADARIO = [1.72, 4.42, 5.75]
const fatti = new Map()
/** Il materiale delle case col lusso in più. */
export function reggia(m) {
  let q = fatti.get(m); if (q) return q; q = m.clone(); q.name = 'krampus-reggia'
  q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.uReLampa = LAMPA; let f = s.fragmentShader; for (const [a, b] of PEZZI) { if (f.split(a).length !== 2) { console.warn('[krampus] il materiale delle case è cambiato: il villone resta senza lusso', a.slice(0, 40)); return } f = f.replace(a, () => b) } s.fragmentShader = f }
  q.customProgramCacheKey = () => m.customProgramCacheKey() + 'reggia'; fatti.set(m, q); return q
}
/** Prima di `snellisci`: tutte le maglie del villone `R` prendono il materiale col lusso. */
export function vesti(R) { R.updateMatrixWorld(true); LAMPA.value.set(...LAMPADARIO).applyMatrix4(R.matrixWorld); for (const o of R.children) if (o.isMesh && o.userData.tipo === 'muratura' && !o.material.transparent) o.material = reggia(o.material) }

/** Gli stessi numeri senza segni, per chi disegna il villone col materiale comune (la copia da lontano): i disegni si ripetono a ogni metro, i segni no. Così i conti del file restano fini. */
export const senzaSegno = (u, v) => (u < 60 ? [u, v] : u < 252 ? [u % 64, v] : [0, 0])

/** La stessa stanza, per la finestra della tenda che si muove (krampus-tenda.js). Il disegno si trova dove lo sguardo attraversa il vetro (il piano z = `piano` di `uFin`, il mondo visto dalla finestra), non dove sta la maglia:
 *  una lastra e una nicchia profonda danno la stessa immagine, ma nella nicchia ci sta dentro qualcuno. `larga`, `alta`: la finestra. */
export const conStanza = (uFin, piano, larga, alta, seme, uLampa = { value: 0 }) => (s) => {
  s.uniforms.uFin = uFin; s.uniforms.uLampa = uLampa; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;').replace('#include <project_vertex>', '#include <project_vertex>\nvPm=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform mat4 uFin; uniform float uLampa; varying vec3 vPm; float rgi(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); } float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(rgi(i),rgi(i+vec3(1,0,0)),f.x),mix(rgi(i+vec3(0,1,0)),rgi(i+vec3(1,1,0)),f.x),f.y),mix(mix(rgi(i+vec3(0,0,1)),rgi(i+vec3(1,0,1)),f.x),mix(rgi(i+vec3(0,1,1)),rgi(i+vec3(1,1,1)),f.x),f.y),f.z); }')
    .replace('#include <fog_pars_fragment>', () => '#include <fog_pars_fragment>\n' + MONDO + STANZA).replace('#include <emissivemap_fragment>', '').replace('#include <opaque_fragment>', `
	#ifdef USE_FOG
	{ vec3 a=(uFin*vec4(cameraPosition,1.)).xyz, b=(uFin*vec4(vPm,1.)).xyz; vec3 q=mix(a,b,(${piano.toFixed(4)}-a.z)/min(-1e-4,b.z-a.z)); vec2 e=vec2((q.x/${larga.toFixed(3)}-.02)/.36,(q.y/${alta.toFixed(3)}-.60)/.5); float l=exp(-dot(e,e)); // come salotto in krampus-tenda.js
	vec3 N=normalize(vec3(uFin[0].z,uFin[1].z,uFin[2].z)), P=mix(cameraPosition,vPm,(${piano.toFixed(4)}-a.z)/min(-1e-4,b.z-a.z));
	outgoingLight=rgFinestra(vec2(${SEGNO.stanza}.+q.x,q.y-${(alta/2).toFixed(3)}+${16 * (seme + 1)}.),normalize(vPm-cameraPosition),N,P,vec3(mix(.82,.96,l),mix(.27,.60,l),mix(.03,.13,l)));
	outgoingLight=outgoingLight*(1.+.9*uLampa*(1.-uGiorno.w))+vec3(1.,.52,.18)*(.05+.20*l)*uLampa*(1.-uGiorno.w); } // la lampada accesa anche di giorno, debole: è solo il muro che si illumina da sé
	#endif
	#include <opaque_fragment>`)
}
