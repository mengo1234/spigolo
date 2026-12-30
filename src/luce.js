// La luce che tiene insieme tutto. Un gancio solo, comune a ogni materiale del gioco (anche a quelli che verranno): stesso sole,
// stesso cielo, stessa luce rimbalzata dalla neve, stesse ombre lontane, stessa aria in mezzo, colori da cose vere e il piede
// di ogni oggetto dentro la neve. Vale nel mondo aperto (uInsieme = 1); le piste della Scuola restano com'erano.
// Chi scrive un materiale non deve fare niente. Se vuole starne fuori: materiale.userData.insieme = [colori, piede] (0–1 ciascuno).
import * as THREE from 'three'
import { ASPETTO, seCambia } from './aspetto.js'
import { luceDentro } from './luce-stoffa.js'

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w)
const vuota = (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t })()
/** I numeri della luce, gli stessi oggetti per tutti i materiali: li muove src/cielo.js. */
export const LUCE = {
  uInsieme: { value: 0 },
  uSoleV: { value: V3(-0.56, 0.47, 0.68).normalize() }, // verso il sole (o la luna, di notte)
  uSoleA: { value: new THREE.Vector2(-0.636, 0.772) }, // il sole in pianta: anche di notte la carta del cielo si legge da lui
  uCubo: { value: Array.from({ length: 6 }, () => V3()) }, // la luce del cielo su +x −x +y −y +z −z
  uRimbalzo: { value: V3() }, // quella che torna su dalla neve al sole
  uCieloT: { value: vuota }, uRay: { value: V3() }, uAria: { value: V4(0, 0, 200, 0) }, // foschia: ovunque, di fondovalle, spessore, quota
  uPiani: { value: V4(0, 11, 0.032, 0.6) }, // chi guarda sta in mezzo al bosco (0–1): da che distanza i piani si staccano, quanto in fretta, quanto al massimo (src/boschetto.js)
  uMonti: { value: vuota }, uMontiDove: { value: V4(0, 1, 0, 1) }, // da, lato, quanta, margine
  uNubi: { value: vuota }, uNubiDove: { value: V4(0, 0, 2600, 0) }, uNubiQ: { value: V4(0.6, 0.8, 0, 0) }, // vento x z, quota, scala · soglia, piena, ombra
  uSuolo: { value: vuota }, uSuoloDove: { value: V4(0, 0, 0, 0) }, // x, z, quota di riferimento, lato (0 = spenta)
  uPolvere: { value: vuota },
  uPixel: { value: 1 }, // quanto è grande un punto dello schermo rispetto a una vista normale: più piccolo su PC e col teleobiettivo, e i disegni lontani si infittiscono
  uFine: { value: 1 }, // finezza dei disegni: 0 telefono debole, 1 telefono forte, 2 PC (src/qualita.js, `finezza`)
  uGiorno: { value: V4(1, 1, 1, 0) }, // luce sulla neve rispetto al giorno pieno, finestre, tinta delle insegne non illuminate, notte 0–1
  uEspo: { value: 1 }, // l'esposizione di adesso, per chi scrive colori già da schermo
  uNeveLuce: { value: V3(1, 1, 1) }, // la tinta della neve in aria (spruzzi, fiocchi) rispetto al giorno pieno
  uCase: { value: Array.from({ length: 4 }, () => V4(0, 0, 0, 0)) }, // di notte: x, y, z, raggio del chiarore attorno ai rifugi
  uLumi: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, 0)) }, uLumiC: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, 0)) }, // fuochi, lanterne e faretti più vicini, di notte: x, y, z, raggio (0 = finiti) · colore, solo in giù (src/lumi.js)
  uPresa: { value: V4(0, 0, 0, 0) }, // 1 = mondo aperto, vignetta, grana, saturazione
  uSchermo: { value: new THREE.Vector2(1, 1) },
  uPassoStampa: { value: 0 }, // riduzione della zona letta da textureGrad su sci e stoffe
  uScarto: { value: 0 }, // con l'ingrandimento (src/nitidezza.js) trame e disegni si leggono fini come l'immagine finale, non come quella di partenza: 0 = pari
  uFresca: { value: V4(0, 0, 0, 0) }, // la nevicata (src/nevicata.js): posata sulle cose, fresca in pista, quanta ne cade, fresca fuori pista
  uGrigio: { value: 0 }, // quanto è coperto il cielo: 1 = niente sole, ombre senza azzurro
  uSpoglie: { value: Array.from({ length: 6 }, () => V4(0, 0, 0, 0)) }, // dove la neve è appena stata scrollata via: x, quota del piede, z, raggio (src/scrollata.js)
  uOrme: { value: vuota }, uOrmeDove: { value: V4(0, 0, 1, 0) }, // impronte e scie sul legno innevato: centro x z, lato, accese (src/orme-legno.js)
  uAddosso: { value: 0 }, // e quella su spalle, cappelli e veicoli
  uSpecchia: { value: 0 }, // 1 = nel quarto canale va quanto ogni punto specchia: lo legge src/finitura.js, che ci manda i raggi
  uLineare: { value: 0 }, // 1 = si disegna in alta gamma, lo sviluppo lo fa src/finitura.js alla fine
}

seCambia(() => { LUCE.uFine.value = ASPETTO.finezza })

// ───────── I pezzi di shader
const C = THREE.ShaderChunk
const stretto = (t) => t.replace(/^\s*\n/gm, '') // three.js pubblicato non ha righe vuote né commenti; i sorgenti sì
for (const n of ['lights_fragment_begin', 'shadowmap_pars_fragment', 'lights_fragment_maps']) C[n] = stretto(C[n])
const cambia = (nome, da, a) => { da = stretto(da); if (!C[nome].includes(da)) console.warn('luce: manca un pezzo in', nome, da.slice(0, 60)); C[nome] = C[nome].replace(da, a) }

export const GLSL_CIELO = /* glsl */`
	uniform sampler2D uCieloT; uniform vec3 uSoleV; uniform vec2 uSoleA;
	// il cielo senza nuvole nel verso r: una carta piccola, calcolata da src/aria.js (di qua quanto si è lontani dal sole, di là quanto si è alti)
	vec3 cieloVerso( vec3 r ) {
		float c = dot( r.xz, uSoleA ) / max( length( r.xz ), 1e-4 );
		vec3 t = textureLod( uCieloT, vec2( sqrt( max( 0.0, .5 - .5 * c ) ) * .96875 + .015625, sqrt( max( r.y, 0.0 ) ) * .96875 + .015625 ), 0.0 ).rgb;
		float su = smoothstep( .04, .55, r.y ); return max( vec3( 0.0 ), mix( vec3( dot( t, vec3( .2126, .7152, .0722 ) ) ), t, 1.0 + .62 * su ) ) * ( 1.0 + .24 * su ); // il blu fondo di duemila metri, che il passaggio allo schermo spegnerebbe
	}`
/** La finezza dei disegni, dichiarata una volta sola chiunque la chieda per primo. */
export const GLSL_FINE = '\n#ifndef FINE_DETTA\n#define FINE_DETTA\nuniform float uFine, uPixel;\n#endif\n'
export const GLSL_NUBI = /* glsl */`
	${GLSL_FINE}
	uniform sampler2D uNubi; uniform vec4 uNubiDove, uNubiQ;
	// quanta nuvola c'è sopra il punto q (metri): due disegni che scorrono uno sull'altro, così non si ripete mai uguale
	float nubeSopra( vec2 q ) {
		vec2 u = ( q + uNubiDove.xy ) * uNubiDove.w;
		float a = textureLod( uNubi, u, 1.5 ).r; return a * .68 + ( uFine > 1.5 ? textureLod( uNubi, mat2( .37, .93, -.93, .37 ) * u * .43 + .37, 1. ).g : a ) * .32; // un'ombra è morbida: niente filtro fine
	}`

cambia('fog_pars_vertex', 'varying float vFogDepth;', `varying float vFogDepth; varying vec3 vFoschiaDir;
#ifdef MOSSO
	varying vec3 vPosa;
#endif`)
cambia('fog_vertex', 'vFogDepth = - mvPosition.z;', `vFogDepth = - mvPosition.z; vFoschiaDir = mvPosition.xyz * mat3( viewMatrix );
#ifdef MOSSO
	vPosa = position * length( modelMatrix[ 0 ].xyz );
#endif`) // MOSSO: chi si muove tiene la neve ferma addosso, non nel mondo
cambia('fog_pars_fragment', 'varying float vFogDepth;', /* glsl */`varying float vFogDepth; varying vec3 vFoschiaDir;
	uniform float uInsieme; uniform vec3 uRay, uRimbalzo, uCubo[ 6 ]; uniform vec4 uAria, uPiani, uMontiDove, uSuoloDove, uGiorno, uCase[ 4 ], uLumi[ 8 ], uLumiC[ 8 ]; uniform sampler2D uMonti, uSuolo, uPolvere; uniform vec4 uMateria; uniform float uSpecchia; uniform vec4 uFresca, uSpoglie[ 6 ], uOrmeDove; uniform sampler2D uOrme; uniform float uAddosso;
#ifdef MOSSO
	varying vec3 vPosa;
#endif
	float insAO = 1.0, insGrande = 1.0; vec3 insBase = vec3( 0.0 );
	${GLSL_CIELO}
	${GLSL_NUBI}
	/** L'aria in mezzo: quella pulita di montagna (azzurra solo su molti chilometri) e il velo del fondovalle, più denso in basso. */
	vec3 aria_( vec3 c ) {
		float d = length( vFoschiaDir );
		if ( uPiani.x > .01 && d > uPiani.y && d < 240.0 ) c = mix( c, ( uCubo[ 2 ] * .62 + uRimbalzo * .38 ) * .3183, uPiani.x * uPiani.w * ( 1.0 - exp( ( uPiani.y - d ) * uPiani.z ) ) * ( 1.0 - smoothstep( 90.0, 240.0, d ) ) ); // sotto le chiome i tronchi vicini restano scuri e quelli dietro schiariscono, un piano dopo l'altro
		if ( d * ( uRay.b + uAria.x + uAria.y * 3.0 ) < .004 ) return c; // così vicino l'aria non si vede: meno di mezzo tono
		vec3 r = vFoschiaDir / max( d, 1e-3 );
		float dy = vFoschiaDir.y / uAria.z, e0 = exp( - max( cameraPosition.y - uAria.w, - uAria.z ) / uAria.z ), k = abs( dy ) < 1e-3 ? e0 : e0 * ( 1.0 - exp( - clamp( dy, -30.0, 30.0 ) ) ) / dy;
		float goccia = uAria.x + uAria.y * min( k, 3.0 );
		vec3 T = exp( - d * ( uRay + goccia ) ), f = cieloVerso( vec3( r.x, max( r.y, .035 ), r.z ) );
		f = mix( f, dot( f, vec3( .2126, .7152, .0722 ) ) * vec3( .985, 1.0, 1.025 ), min( .85, goccia * 700.0 ) ); // le gocce della nebbia sono bianche: solo l'aria pulita è azzurra. Col sereno non cambia niente
		return c * T + f * ( 1.0 - T );
	}
	/** Ombre grandi: le montagne (la carta dice fin dove arriva l'ombra in altezza) e le nuvole. 1 = sole pieno. */
	float ombraGrande( vec3 P ) {
		float s = 1.0;
		vec2 m = ( P.xz - uMontiDove.x ) / uMontiDove.y;
		if ( uMontiDove.z > 0.0 && max( abs( m.x - .5 ), abs( m.y - .5 ) ) < .498 ) { float t = textureLod( uMonti, m, 0.0 ).r - P.y; s -= uMontiDove.z * smoothstep( uMontiDove.w, uMontiDove.w * 4.2, t ); }
		if ( uNubiQ.z > 0.0 ) { vec2 q = P.xz + uSoleV.xz / max( uSoleV.y, .12 ) * ( uNubiDove.z - P.y ); s *= 1.0 - uNubiQ.z * smoothstep( uNubiQ.x, uNubiQ.y, nubeSopra( q ) ); }
		return s;
	}
	/** La luce del cielo su una faccia girata verso n, più quella che la neve al sole manda in su. */
	vec3 luceCielo( vec3 n, float aperta ) {
		vec3 q = n * n;
		vec3 s = q.x * ( n.x > 0.0 ? uCubo[ 0 ] : uCubo[ 1 ] ) + q.y * ( n.y > 0.0 ? uCubo[ 2 ] : uCubo[ 3 ] ) + q.z * ( n.z > 0.0 ? uCubo[ 4 ] : uCubo[ 5 ] );
		return s + uRimbalzo * ( .5 - .5 * n.y ) * ( .3 + .7 * aperta );
	}
	vec3 luceCase( vec3 P, vec3 n ) { vec3 t = vec3( 0.0 ); for ( int i = 0; i < 4; i ++ ) { vec3 v = uCase[ i ].xyz - P; float d2 = dot( v, v ), r = max( uCase[ i ].w, .01 ), q = d2 / ( r * r ); t += vec3( 1.0, .60, .26 ) * ( .35 + .65 * max( 0.0, dot( n, v ) / sqrt( d2 + 1.0 ) ) ) * step( .02, uCase[ i ].w ) / ( 1.0 + q * ( 1.0 + q * ( .4 + q ) ) ); } return t; }
	vec3 luceLumi( vec3 P, vec3 n ) {
		vec3 t = vec3( 0.0 );
		for ( int i = 0; i < 8; i ++ ) {
			vec4 l = uLumi[ i ]; if ( l.w <= 0.0 ) break;
			vec3 v = l.xyz - P; float d2 = dot( v, v ), q = d2 / ( l.w * l.w ); if ( q > 30.0 ) continue;
			vec4 c = uLumiC[ i ]; v /= sqrt( d2 + .004 ); float fin = 1.0 - q / 30.0;
			t += c.rgb * ( ( .10 + .90 * max( 0.0, dot( n, v ) ) ) * mix( 1.0, smoothstep( -.05, .45, v.y ), c.w ) * fin * fin / ( 1.0 + q * ( 1.0 + q * .35 ) ) );
		}
		return t;
	}
	/** Colori da cose vere e piede nella neve. c: colore, ru: ruvidezza, me: metallo, n: faccia (nello spazio della camera). */
	float insCoperto = 0.0; // quanto la neve nasconde una scritta o un adesivo
	void insieme_( inout vec3 c, inout float ru, inout float me, inout vec3 n ) {
		vec3 P = cameraPosition + vFoschiaDir; insGrande = ombraGrande( P );
		#ifndef MANTO // alberi, manto e monti hanno già i colori giusti: niente conti e due trame in meno (il tetto è sedici)
		if ( uMateria.x + uMateria.y <= 0.0 ) return;
		vec3 N = normalize( n * mat3( viewMatrix ) );
		float vicino = 1.0 - smoothstep( 60.0, 140.0, vFogDepth );
		if ( uMateria.x > 0.0 ) { // niente tinte pure, niente nero assoluto, niente bianco più bianco della neve
			float k = uMateria.x, mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) ), sa = ( mx - mn ) / max( mx, 1e-3 ), l = dot( c, vec3( .2126, .7152, .0722 ) );
			vec3 v = mix( c, vec3( l ), .03 + .11 * smoothstep( .62, 1.0, sa ) * smoothstep( .05, .4, mx ) ); v = min( v, vec3( 1.0 ) ) * .86 + .014;
			#ifndef CHIOMA
			if ( vicino > 0.0 && uFine > .5 ) { // la polvere, le colature e il sole di anni: niente superfici uguali da un capo all'altro
				#ifdef MOSSO
					// La patina si muove col pezzo. Proiezione obliqua della posa di riposo:
					// un metro lungo ciascuno dei tre assi resta un metro sulla trama.
					vec2 q = vPosa.xy + vPosa.z * vec2( .70710678, -.70710678 );
				#else
					vec2 q = abs( N.y ) > .7 ? P.xz : vec2( abs( N.x ) > abs( N.z ) ? P.z : P.x, P.y );
				#endif
				vec4 g = texture2D( uPolvere, q * .37 ), h = texture2D( uPolvere, q * vec2( 1.9, .16 ) + .31 );
				float verticale = 1.0 - smoothstep( .3, .6, abs( N.y ) );
				v *= 1.0 + vicino * ( ( g.r - .5 ) * .10 + ( g.b - .5 ) * .07 - verticale * smoothstep( .56, .80, h.g ) * .02 );
				ru = clamp( ru + vicino * ( g.a - .5 ) * .16 * step( .12, ru ), .04, 1.0 );
			}
			#endif
			c = mix( c, v, k ); if ( me < .5 && ru > .12 ) ru = mix( ru, max( ru, .34 ), k );
		}
		float nv_ = 0.0, preme_ = 0.0, porta_ = 0.0; vec2 orlo_ = vec2( 0.0 );
		#if ! defined( MOSSO ) && ! defined( SENZA_ORME )
		if ( uOrmeDove.w > 0.0 && N.y > .6 && max( abs( P.x - uOrmeDove.x ), abs( P.z - uOrmeDove.y ) ) < uOrmeDove.z * .5 - .5 ) { // chi è passato sul legno: neve pestata, e quella lasciata dalle suole
			vec2 u = P.xz / uOrmeDove.z; vec4 o = textureLod( uOrme, u, 0.0 );
			if ( o.r + o.b > .01 && abs( fract( o.g - P.y / 16.0 + .5 ) - .5 ) < .009 ) { float e = .018 / uOrmeDove.z; preme_ = o.r; porta_ = o.b; orlo_ = vec2( textureLod( uOrme, u + vec2( e, 0.0 ), 0.0 ).r, textureLod( uOrme, u + vec2( 0.0, e ), 0.0 ).r ) - o.r; }
		}
		#endif
		if ( preme_ > 0.0 ) { c *= 1.0 - .24 * preme_; ru *= 1.0 - .3 * preme_; n = normalize( mix( n, ( viewMatrix * vec4( normalize( N + vec3( orlo_.x, 0.0, orlo_.y ) * 1.6 ), 0.0 ) ).xyz, .8 ) ); }   // il legno bagnato, o la conca nella neve già pestata
		// la neve appena caduta: prima qualche fiocco sulle facce in su, poi una coperta che si sfrangia ai bordi; sul lato del vento si attacca anche ai muri
		#ifdef MOSSO
			float nevica_ = uAddosso * abs( uMateria.z ); vec3 Q = vPosa;
		#else
			float nevica_ = uFresca.x * abs( uMateria.z ); vec3 Q = P;
		#endif
		if ( nevica_ > .004 && N.y > - .35 ) {
			vec4 g = texture2D( uPolvere, Q.xz * .83 + Q.y * vec2( .64, -.61 ) ), f = texture2D( uPolvere, Q.xz * 4.7 + Q.y * vec2( 3.7, -3.5 ) );
			float su = N.y + .30 * max( 0.0, dot( N.xz, vec2( - .8, .6 ) ) ) * ( 1.0 - max( 0.0, N.y ) ) + ( g.g - .5 ) * .34 + ( f.r - .5 ) * .30 + ( f.b - .5 ) * .16, soglia = mix( 1.24, .44, sqrt( nevica_ ) ), orlo = .07;
			#ifndef MOSSO
				if ( uSpoglie[ 0 ].w > 0.0 ) { float via_ = 0.0; for ( int i = 0; i < 6; i ++ ) if ( uSpoglie[ i ].w > 0.0 ) via_ = max( via_, ( 1.0 - smoothstep( .60, 1.0, length( P.xz - uSpoglie[ i ].xz ) / uSpoglie[ i ].w + ( g.b - .5 ) * .5 + ( f.g - .5 ) * .25 ) ) * smoothstep( .10, .22, P.y - uSpoglie[ i ].y ) * ( 1.0 - smoothstep( 2.0, 2.8, ( P.y - uSpoglie[ i ].y ) / uSpoglie[ i ].w ) ) ); soglia += via_ * .85; }   // un colpo l'ha fatta cadere: ne resta solo negli angoli
			#endif
			#ifdef MOSSO
				soglia = mix( 1.24, .66, sqrt( nevica_ ) ); orlo = .15;   // sulla stoffa tiene meno, e ai bordi è una spolverata
			#endif
			float nv = smoothstep( soglia - orlo, soglia + orlo, su );
			if ( nv > 0.0 && uSuoloDove.w != 0.0 ) { vec2 u = ( P.xz - uSuoloDove.xy ) / abs( uSuoloDove.w ); if ( max( abs( u.x ), abs( u.y ) ) < .49 ) { vec4 t = textureLod( uSuolo, vec2( u.x * .5 + .75, u.y + .5 ), 0.0 ); nv *= 1.0 - t.a * smoothstep( .35, .9, t.r + uSuoloDove.z - P.y ); } }   // al coperto non nevica
			#ifndef MOSSO
				if ( preme_ > 0.0 ) nv *= 1.0 - smoothstep( .18, .62, preme_ + ( f.g - .5 ) * .35 ) * ( .98 - .16 * nevica_ * f.a );   // sotto il piede torna il legno, bagnato, con qualche briciola
			#endif
			if ( uMateria.z < 0.0 ) { insCoperto = nv; return; }   // scritte, adesivi, macchie: la neve ci va sopra, e si vede quella della cosa che sta dietro
			c = mix( c, vec3( .80, .83, .88 ) * ( .93 + .14 * f.g ), nv * .97 ); insCoperto = - nv; nv_ = nv; ru = mix( ru, .93, nv ); me *= 1.0 - nv;
			n = normalize( mix( n, ( viewMatrix * vec4( normalize( N + vec3( f.r - .5 + orlo_.x * 2.2, .9, f.b - .5 + orlo_.y * 2.2 ) ), 0.0 ) ).xyz, nv * .55 ) );
		}
		if ( porta_ > .01 && uMateria.z >= 0.0 ) { vec4 f = texture2D( uPolvere, P.xz * 5.3 ); float l = smoothstep( .30, .60, porta_ + ( f.g - .5 ) * .7 ) * .9; c = mix( c * ( 1.0 - .2 * porta_ ), vec3( .78, .81, .86 ), l ); ru = mix( ru, .9, l ); }
		if ( uMateria.y > 0.0 && uSuoloDove.w > 0.0 ) {
			vec2 u = ( P.xz - uSuoloDove.xy ) / uSuoloDove.w; float b = 1.0 - smoothstep( .42, .49, max( abs( u.x ), abs( u.y ) ) );
			if ( b > 0.0 ) {
				vec4 t = textureLod( uSuolo, vec2( u.x * .5 + .25, u.y + .5 ), 0.0 ); float h = P.y - uSuoloDove.z - t.r;
				if ( h < 2.2 && h > - 3.0 ) {
					vec3 S = normalize( vec3( t.g, 1.0, t.b ) ); float steso = smoothstep( .70, .90, abs( N.y ) ); vec2 q = steso > .5 ? P.xz * .6 : vec2( P.x + P.z, P.y * 1.7 + P.x * .4 ); vec4 g = texture2D( uPolvere, q * .43 ), f = texture2D( uPolvere, q * 2.7 );
					float contro = max( 0.0, dot( N.xz, vec2( - .8, .6 ) ) );                                    // la faccia che prende il vento ne tiene di più
					float su = ( .035 + .15 * g.r * g.r + .20 * contro * g.b ) * ( 1.0 + .6 * ( f.g - .5 ) ) * ( 1.0 - .72 * steso );      // su un piano la neve arriva appena, a velo
					float neve = ( 1.0 - preme_ ) * b * uMateria.y * ( 1.0 - smoothstep( su * mix( .30, .72, steso ), su * mix( 1.25, 1.12, steso ), h + ( f.r - .5 ) * mix( .10, .06, steso ) ) );   // sul muro è brina che si dirada, non una fascia
					float schizzi = b * uMateria.y * ( 1.0 - steso ) * smoothstep( .66, .80, f.b + .12 * contro ) * ( 1.0 - smoothstep( su, su + .20, h ) ) * .6;
					float bagnato = b * uMateria.y * ( 1.0 - smoothstep( su, su + .30 + .3 * g.g, h ) ) * .22;
					insAO = 1.0 - b * .42 * exp( - max( h, 0.0 ) / .32 ) * ( 1.0 - .5 * max( 0.0, N.y ) );
					float bianca = smoothstep( .40, .55, min( c.r, min( c.g, c.b ) ) ) * smoothstep( .66, .84, c.r / max( c.b, .01 ) ) * ( 1.0 - smoothstep( .985, 1.0, c.r / max( c.b, .01 ) ) );      // è già neve: si raccorda al manto piano, senza schizzi né bagnato
					neve = max( neve, schizzi ) * ( 1.0 - bianca ); bagnato *= 1.0 - bianca; c *= 1.0 - bagnato; c = mix( c, mix( vec3( .80, .81, .83 ), vec3( .80, .83, .88 ), steso ), neve ); ru = mix( ru, .92, neve ); me *= 1.0 - neve;
					float gia = smoothstep( .50, .66, min( c.r, min( c.g, c.b ) ) ) * smoothstep( .12, .3, c.r / max( c.b, .01 ) - .62 ) * smoothstep( - .1, .4, N.y );      // cumuli e berretti di neve si sciolgono nel manto: stessa tinta, stessa pendenza
					float fonde = max( neve * ( .35 + .5 * ( 1.0 - smoothstep( .0, .10, h ) ) ), b * uMateria.y * max( gia * ( 1.0 - smoothstep( .03, .55, h ) ), bianca * .95 * ( 1.0 - smoothstep( .0, .42, h ) ) ) );
					n = normalize( mix( n, ( viewMatrix * vec4( S, 0.0 ) ).xyz, fonde ) ); c = mix( c, vec3( .762, .788, .834 ), max( 0.0, fonde - neve ) ); insAO = mix( insAO, mix( .80, 1.0, steso ), max( fonde, nv_ * step( .3, N.y ) ) );   // la neve al piede è la stessa del prato: niente anello scuro
				}
			}
		}
		#endif
	}`)
cambia('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', 'if ( uInsieme < .5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );')
// l'aria si mette sulla luce vera, prima che diventi colore dello schermo
C.opaque_fragment += `
#ifdef USE_FOG
	#if defined( STANDARD ) && defined( OPAQUE )
		if ( uSpecchia > .5 && uInsieme > .5 && vFogDepth < 260.0 ) { // ghiaccio, acqua, vernici, metalli, plastiche lucide: ognuno col suo riflesso, più forte di striscio
			float sV = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), s5 = sV * sV; s5 *= s5 * sV; float sF = mix( .04, .85, material.metalness ), sK = ( sF + ( 1.0 - sF ) * s5 ) * ( 1.0 - smoothstep( .10, .46, material.roughness ) );
			#ifdef USE_CLEARCOAT
				sK = max( sK, ( .04 + .96 * s5 ) * material.clearcoat * ( 1.0 - smoothstep( .10, .46, material.clearcoatRoughness ) ) );
			#endif
			gl_FragColor.a = 1.0 - min( .96, sK ) * step( .03, sK );
		}
	#endif
	if ( uInsieme > .5 ) {
		#ifdef PIATTO
			gl_FragColor.rgb *= uGiorno.z * mix( vec3( 1.0 ), uCubo[ 2 ] / max( .001, dot( uCubo[ 2 ], vec3( .3333 ) ) ), .25 );
		#endif
		gl_FragColor.rgb = aria_( gl_FragColor.rgb );
	}
#endif`
const prima = (ru, me) => /* glsl */`
#ifdef USE_FOG
	if ( uInsieme > .5 ) {
		insieme_( diffuseColor.rgb, ${ru}, ${me}, normal );
		#ifndef MANTO
			if ( insCoperto > 0.0 ) diffuseColor.a *= 1.0 - insCoperto; else if ( insCoperto < 0.0 ) diffuseColor.a = max( diffuseColor.a, - insCoperto * .94 * ( 1.0 - smoothstep( 20.0, 50.0, vFogDepth ) ) );   // sul vetro la neve non è trasparente; lontano le funi sottili restano sottili
		#endif
		#ifdef LUCE_SUA // i vetri: di giorno come il resto, senza bruciare; di notte sanno loro quanto
			totalEmissiveRadiance *= mix( uGiorno.x * min( 1.0, .9 / max( .001, max( totalEmissiveRadiance.r, totalEmissiveRadiance.g ) ) ), 1.0, uGiorno.w );
		#elif defined( USE_EMISSIVEMAP )
			totalEmissiveRadiance *= uGiorno.y;
		#else
			totalEmissiveRadiance *= max( totalEmissiveRadiance.r, totalEmissiveRadiance.g ) > .9 ? uGiorno.y : uGiorno.x;
		#endif
		#ifdef SCHERMO // un pannello a led: di notte fa luce sua, qualunque sia la neve attorno
			totalEmissiveRadiance += SCHERMO * uGiorno.w;
		#endif
	}
#endif
`
C.lights_physical_fragment = prima('roughnessFactor', 'metalnessFactor') + C.lights_physical_fragment
C.lights_lambert_fragment = 'float insRu = 1.0, insMe = 0.0;' + prima('insRu', 'insMe') + C.lights_lambert_fragment

// ───── Il sole: ombra vicina nitida, ombra lontana di bosco ed edifici, e quelle grandi di monti e nuvole
cambia('lights_fragment_begin', `		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct(`, `		#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
		if ( receiveShadow ) {
			vec2 dalCentro = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float bordo = max( dalCentro.x, dalCentro.y ), c1 = directionalLightShadows[ 1 ].shadowIntensity, fuori = c1 > 0.0 ? smoothstep( .27, .37, bordo ) : smoothstep( .43, .495, bordo ), om = 1.0;
			if ( fuori < 1.0 ) om = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, 1.0, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
			if ( fuori > 0.0 && c1 <= 0.0 ) om = mix( om, 1.0, fuori );
			else if ( fuori > 0.0 ) { vec2 dalBordo = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ); float dentro = 1.0 - smoothstep( .42, .49, max( dalBordo.x, dalBordo.y ) );
				if ( dentro > 0.0 ) om = mix( om, 1.0, fuori ) * mix( 1.0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, 1.0, vDirectionalShadowCoord[ 1 ] ), fuori * dentro ); }
			directLight.color *= om;
		}
		#elif NUM_DIR_LIGHT_SHADOWS < 2
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		#endif
		#ifdef USE_FOG
		if ( uInsieme > .5 ) directLight.color *= insGrande;
		#endif

		#if !defined( LUCE_DUE ) || UNROLLED_LOOP_INDEX == 0
		RE_Direct(`)
// chiudo l'#if aperto qui sopra, dopo la chiamata
C.lights_fragment_begin = C.lights_fragment_begin.replace(/(#if !defined\( LUCE_DUE \) \|\| UNROLLED_LOOP_INDEX == 0\s*RE_Direct\([^;]*;)/, '$1\n\t\t#endif')
cambia('lights_fragment_begin', 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', `vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#ifdef USE_FOG
	if ( uInsieme > .5 ) { vec3 insN = normalize( geometryNormal * mat3( viewMatrix ) ); irradiance = luceCielo( insN, insGrande ) * insAO; if ( uGiorno.w > .01 || uLumi[ 0 ].w > 0.0 ) { vec3 insP = cameraPosition + vFoschiaDir; irradiance += luceCase( insP, insN ) * uGiorno.w + luceLumi( insP, insN ); } }
	#endif`)
cambia('lights_fragment_maps', 'irradiance += getIBLIrradiance( geometryNormal );', `
			#ifdef USE_FOG
			if ( uInsieme < .5 )
			#endif
			irradiance += getIBLIrradiance( geometryNormal );`)
// sulle cose ruvide (neve, legno, intonaco) il riflesso è solo il colore medio del cielo da quella parte: è già pronto, non serve la carta grande
cambia('lights_fragment_maps', 'vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', `
			vec3 iblRadiance;
			#ifdef USE_FOG
			if ( uInsieme > .5 && material.roughness > .62 ) iblRadiance = luceCielo( normalize( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, material.roughness * material.roughness ) * mat3( viewMatrix ) ), insGrande ) * RECIPROCAL_PI * envMapIntensity;
			else
			#endif
			iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`)
cambia('lights_fragment_maps', 'radiance += iblRadiance;', `
	#ifdef USE_FOG
	if ( uInsieme > .5 ) iblRadiance *= insAO * ( .45 + .55 * insGrande );
	#endif
	radiance += iblRadiance;`)

// Le carte senza versioni rimpicciolite si leggono sempre con textureLod: con texture() dentro un «se», il compilatore di Windows esegue il ramo anche quando è spento.
// ───── L'ombra filtrata senza sorteggi: quattro letture ai posti giusti fanno una sfumatura liscia. Quelle a caso di three.js lasciavano righe sottili.
// I quattro posti e i loro pesi vanno insieme: allargati col raggio (era 1,3 in Ultra) l'ombra faceva un salto a ogni punto della carta, e col sole in faccia sulla fronte si vedevano lastre chiare e scure. Il raggio qui non si usa.
const inizio = C.shadowmap_pars_fragment.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'), fine = C.shadowmap_pars_fragment.indexOf(') * 0.2;', inizio)
if (inizio < 0 || fine < 0) console.warn('luce: il filtro delle ombre di three.js è cambiato')
else C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, inizio) + /* glsl */`
				vec2 insM = shadowMapSize, insU = shadowCoord.xy * insM, insB = floor( insU + .5 ), insS = insU + .5 - insB; insB = ( insB - .5 ) / insM;
				vec2 w0 = 3. - 2. * insS, w1 = 1. + 2. * insS, p0 = ( ( 2. - insS ) / w0 - 1. ) / insM, p1 = ( insS / w1 + 1. ) / insM;
				shadow = ( w0.x * w0.y * textureLod( shadowMap, vec3( insB + p0, shadowCoord.z ), 0.0 ) + w1.x * w0.y * textureLod( shadowMap, vec3( insB + vec2( p1.x, p0.y ), shadowCoord.z ), 0.0 )
					+ w0.x * w1.y * textureLod( shadowMap, vec3( insB + vec2( p0.x, p1.y ), shadowCoord.z ), 0.0 ) + w1.x * w1.y * textureLod( shadowMap, vec3( insB + p1, shadowCoord.z ), 0.0 ) ) / 16.;` + C.shadowmap_pars_fragment.slice(fine + ') * 0.2;'.length)

// Chi sta dentro un autobus o una cabina prende la luce delle plafoniere, dal casco agli sci (sciatore.js, interno). uMateria c'è solo con la foschia.
C.aomap_fragment += '\n#if defined( MOSSO ) && defined( USE_FOG ) && ! defined( PIATTO )' + luceDentro('uMateria.w') + '\n#endif\n'

// ───── Dalla luce allo schermo. La neve al sole tiene il disegno (spalla morbida), le ombre restano aperte e appena azzurre.
cambia('tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', /* glsl */`
uniform vec4 uPresa; uniform vec2 uSchermo; uniform float uScarto;
#undef texture2D
vec4 texture2D( sampler2D t, vec2 p ) { return texture( t, p, uScarto ); }
vec4 texture2D( sampler2D t, vec2 p, float b ) { return texture( t, p, b + uScarto ); }
#define fwidth( x ) ( fwidth( x ) * exp2( uScarto ) )
vec3 curva_( vec3 x ) { // dritta in mezzo, piede corto, spalla lunga (Uchimura)
	const float m=.20, l=.42, c=1.16; const float l0=l*(1.-m), S0=m+l0, S1=m+l0, C2=1./(1.-S1);
	vec3 w0=1.-smoothstep(0.,m,x), w2=step(m+l0,x), w1=1.-w0-w2;
	return m*pow(max(x,0.)/m,vec3(c))*w0+x*w1+(1.-(1.-S1)*exp(-C2*(x-S0)))*w2; }
vec3 CustomToneMapping( vec3 color ) {
	if ( uPresa.x < .5 ) { // Scuola e piste di partenza
		vec3 c=NeutralToneMapping(color); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,1.09)); c=mix(c,c*c*(3.-2.*c),.27);
		return c*mix(vec3(.955,.99,1.055),vec3(1.072,1.008,.918),smoothstep(.14,.72,l)); }
	vec3 x=color*toneMappingExposure; vec2 q=gl_FragCoord.xy/uSchermo-.5;
	x*=1.-uPresa.y*smoothstep(.10,.60,dot(q,q)*1.15)*.62;                                          // vignetta: meno luce ai bordi, come in un obiettivo
	float l=dot(x,vec3(.2126,.7152,.0722)), L=curva_(vec3(l)).x; vec3 c=mix(curva_(x), min(vec3(1.),x*(L/max(l,1e-4))), .35);   // un po' per canale, un po' tenendo la tinta
	float g=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(g),c,uPresa.w));
	c*=mix(vec3(.985,.997,1.02),vec3(1.012,1.002,.982),smoothstep(.12,.7,g));                                  // un soffio: ombre fredde, luci calde
	float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(fract(uPresa.z*64.)*64.)*5.588,vec2(.06711056,.00583715))))-.5;
	return max(vec3(0.),c+n*floor(uPresa.z)*.0011*(1.2-g)); }`)

// un numero, non un altro programma: con l'alta gamma la curva e i colori dello schermo si saltano qui e si applicano una volta sola alla fine
C.colorspace_pars_fragment = 'uniform float uLineare;\n' + C.colorspace_pars_fragment
cambia('colorspace_fragment', 'gl_FragColor = linearToOutputTexel( gl_FragColor );', 'if ( uLineare < .5 ) gl_FragColor = linearToOutputTexel( gl_FragColor );')
cambia('tonemapping_fragment', 'gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );', 'if ( uLineare < .5 ) gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );')

/** Neve in aria (spruzzi, fiati, fiocchi): colori già da schermo, che di sera e di notte si spengono con la neve a terra. `ariaNeve(c)` dentro lo shader. */
export const GLSL_ARIA = /* glsl */`uniform vec3 uNeveLuce; uniform float uInsieme, uEspo;
  vec3 ariaNeve(vec3 c){ c*=mix(vec3(1.),min(vec3(1.),uNeveLuce),uInsieme); return uLineare>.5 ? pow(max(c,vec3(0.)),vec3(2.2))/max(.05,uEspo) : c; }`

// ───────── Il gancio: ogni materiale, mentre si prepara, riceve i numeri della luce
const PRO = THREE.Material.prototype, propri = new WeakMap(), chiavi = new WeakMap()
/** Da chiamare a mano solo da chi si definisce un `onBeforeCompile` tutto suo sull'oggetto (src/disegni.js): gli altri lo ricevono da soli. */
export function aggancia(m, s) {
  if (s.skinning && !m.userData.insieme) { m.userData.insieme = [1, 0] } // chi si muove non si porta dietro la neve del posto
  if (s.insieme_) return; s.insieme_ = true // un materiale che chiama il gancio di un altro non lo riceve due volte
  s.uniforms.uMateria = materia(m); for (const k in LUCE) s.uniforms[k] ??= LUCE[k] // chi ne ha già uno suo (le catene lontane, le loro ombre) se lo tiene
  if (m.isMeshBasicMaterial || m.isSpriteMaterial && m.toneMapped) s.fragmentShader = '#define PIATTO\n' + s.fragmentShader
  if (nudo(m)) s.fragmentShader = '#define MANTO\n' + s.fragmentShader
  else if (mosso(m)) { s.vertexShader = '#define MOSSO\n' + s.vertexShader; s.fragmentShader = '#define MOSSO\n' + s.fragmentShader }
  if (m.isMeshLambertMaterial) s.fragmentShader = '#define CHIOMA\n' + s.fragmentShader // alberi e fronde: hanno già le loro macchie
  if (m.isMeshStandardMaterial || m.isMeshLambertMaterial) s.fragmentShader = '#if NUM_DIR_LIGHT_SHADOWS > 1\n#define LUCE_DUE\n#endif\n' + s.fragmentShader
}
const nudo = (m) => { const v = m.userData?.insieme; return !!v && !v[0] && !v[1] }
const mosso = (m) => { const v = m.userData?.insieme; return !!v && v[0] > 0 && !v[1] }
/** Da aggiungere al nome proprio di un programma (customProgramCacheKey) di cose che stanno in vetrina e anche addosso a qualcuno. Senza, three.js riusava quello della copertina: casco, testa e sci in montagna restavano senza la neve addosso e senza la luce dell'autobus. */
export const seMosso = (m) => (nudo(m) ? ':manto' : mosso(m) ? ':mosso' : '')
const numeri = new WeakMap()
const sopra = (m) => (m.map || m.alphaMap || m.polygonOffset ? -1 : 1) // trasparenti: −1 un disegno appoggiato su qualcosa, che la neve nasconde; 1 un vetro, una fune, un telo
/** Quanto un materiale segue i colori comuni, quanto si sporca di neve al piede e quanta neve ci si posa quando nevica (terzo numero, 1 se manca). Il quarto è per chi si muove: le plafoniere del mezzo in cui sta (0 all'aperto). */
export function materia(m) {
  let u = numeri.get(m); if (!u) numeri.set(m, (u = { value: new THREE.Vector4(1, 1, 1, 0) }))
  const v = m.userData?.insieme, w = u.value.w; if (v) u.value.set(v[0], v[1], v[2] ?? (m.transparent ? (v[1] || m.map ? sopra(m) : 0) : 1), w); else if (m.isShaderMaterial || m.transparent) u.value.set(m.transparent ? 0.6 : 0, 0, m.isShaderMaterial ? 0 : sopra(m), w)
  return u
}
/** Fuori dall'attacco a terra (chi si muove: sciatori, sci, veicoli). Si può chiamare quando si vuole, anche a scena avviata. */
export function senzaPiede(o, colori = 1) {
  o.traverse?.((q) => { for (const m of Array.isArray(q.material) ? q.material : q.material ? [q.material] : []) { if (!m.userData.insieme) { m.userData.insieme = [colori, 0]; materia(m); m.needsUpdate = true } } })
  if (o.isMaterial) { o.userData.insieme = [colori, 0]; materia(o) }
  return o
}
Object.defineProperty(PRO, 'onBeforeCompile', {
  configurable: true,
  set(f) { propri.set(this, f); chiavi.delete(this) },
  get() {
    let g = chiavi.get(this); if (g) return g
    const m = this, suo = propri.get(m)
    g = function (s, r) { suo?.call(m, s, r); aggancia(m, s) }; g.toString = () => 'insieme:' + (nudo(m) ? 'manto:' : mosso(m) ? 'mosso:' : '') + (suo ? suo.toString() : '') // three.js riconosce i materiali uguali da qui
    chiavi.set(m, g); return g
  },
})
