#version 300 es

#define attribute in
#define varying out
#define texture2D texture
precision highp float;
	precision highp int;
	precision highp sampler2D;
	precision highp samplerCube;
	precision highp sampler3D;
	precision highp sampler2DArray;
	precision highp sampler2DShadow;
	precision highp samplerCubeShadow;
	precision highp sampler2DArrayShadow;
	precision highp isampler2D;
	precision highp isampler3D;
	precision highp isamplerCube;
	precision highp isampler2DArray;
	precision highp usampler2D;
	precision highp usampler3D;
	precision highp usamplerCube;
	precision highp usampler2DArray;
	
#define HIGH_PRECISION
#define SHADER_TYPE MeshStandardMaterial
#define SHADER_NAME 
#define STANDARD 
#define CON_FERITE 
#define USE_FOG
#define FOG_EXP2
#define USE_ENVMAP
#define ENVMAP_MODE_REFLECTION
#define HAS_NORMAL
#define DOUBLE_SIDED
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF
uniform mat4 modelMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 normalMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;
#ifdef USE_INSTANCING
	attribute mat4 instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
	attribute vec3 instanceColor;
#endif
#ifdef USE_INSTANCING_MORPH
	uniform sampler2D morphTexture;
#endif
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
#ifdef USE_UV1
	attribute vec2 uv1;
#endif
#ifdef USE_UV2
	attribute vec2 uv2;
#endif
#ifdef USE_UV3
	attribute vec2 uv3;
#endif
#ifdef USE_TANGENT
	attribute vec4 tangent;
#endif
#if defined( USE_COLOR_ALPHA )
	attribute vec4 color;
#elif defined( USE_COLOR )
	attribute vec3 color;
#endif
#ifdef USE_SKINNING
	attribute vec4 skinIndex;
	attribute vec4 skinWeight;
#endif

#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#define PI 3.141592653589793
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
} // validated
flat varying vec4 vFer;
#ifdef RIPIEGO
#define SNELLA
#endif

float cresta(float x){ float c = .5 - .5 * cos(6.28318 * (x + .055 * sin(6.28318 * x))); return c * c * (1.45 - .45 * c) - .36; } // tela: crinali stretti, stoffa distesa fra l'uno e l'altro (il contrario è l'imbottitura)
float storto(vec3 p){ return .5 * sin(p.x * 31. + p.y * 19. + 1.) + .5 * sin(p.y * 43. - p.z * 37. + p.x * 11.); } // nessuna piega è uguale all'altra
// Gomito o ginocchio: le pieghe partono a stella dal punto dove la stoffa si chiude e muoiono girando verso la punta, che invece si tira
float pSnodo(vec3 p, vec3 c, vec3 asse, vec3 dentro, float b, float raggio, float mor){
  vec3 q = p - c; float t = dot(q, asse); if (b < .06 || abs(t) > raggio * 3.2) return 0.;
  float in_ = dot(normalize(q - asse * t + 1e-5), dentro), k = smoothstep(.10, 1.5, b), giro = (1. - in_) * raggio, rag = length(vec2(t, giro)) / raggio, st = storto(p);
  // Ginocchio. Le pieghe di coscia e polpaccio terminano su lati diversi.
  // Il rilievo ampio nel cavo raccorda i due lembi senza incidere un solco
  // sulla tela già compressa. Il verso di x resta quello della stoffa.
  if (raggio > .07) {
    float x = q.x / raggio, u = t / (raggio * mor);
    float sopra = 1. - smoothstep(0., .72, abs(u + .67 + .29*x + .13*st));
    float sotto = 1. - smoothstep(0., .78, abs(u - .50 - .18*x + .12*st));
    float cavo = 1. - smoothstep(0., .92, abs(u + .19*x - .13*st));
    float piega = .046*sopra*(1. - smoothstep(-.36, .74, x))
                + .066*sotto*smoothstep(-.67, .43, x) + .046*cavo;
    // Rilascia più gradualmente il lembo interno verso la rotula.
    // La sfumatura segue il perno e si annulla prima del cavo.
    float interno = smoothstep(.32, .90, -x * sign(c.x));
    float fianco = interno * smoothstep(-.40, -.20, q.z / raggio);
    return k * raggio * smoothstep(.08 - .40*fianco, .85, in_) * piega;
  }
  float a = atan(t, giro + raggio * .62) / 3.14159, f = cresta(a * 5.4 / mor + .30 + .34 * st + .12 * rag), e = smoothstep(-.95, .45, in_) * exp(-rag * rag * .30) * (.72 + .55 * st);
  return k * smoothstep(3.2, 2.3, abs(t) / raggio) * raggio * (.30 * e * f + .035 * smoothstep(.2, 1., in_) * exp(-rag * rag * 1.4)); }
// La spalla: col braccio in alto la stoffa si ammucchia fra collo e braccio e tira a raggi dal fianco
float pSpalla(vec3 p, vec4 s, float mor){
  float u = smoothstep(-.45, .75, s.w); if (u < .02) return 0.; float l = p.x < 0. ? -1. : 1.; vec3 q = p - s.xyz; q.x *= l; float st = storto(p);
  float sopra = exp(-dot(q - vec3(-.045, .060, 0.), q - vec3(-.045, .060, 0.)) / .0060);
  float h = .0150 * sopra * cresta((q.x + .22 * abs(q.z) + .012 * st) / (.046 * mor));
  // i tiranti: tre o quattro, larghi, dall'ascella verso il petto e il fianco; uno lungo e uno corto, mai a raggiera piena
  vec2 g = vec2(-q.x - .015, -q.y - .035); float r = length(g), an = atan(g.y, g.x), lungo = .10 + .07 * st; h += .0120 * smoothstep(.035, .10, r) * exp(-r * r / (lungo * lungo + .012)) * smoothstep(-.9, -.1, an) * smoothstep(1.9, 1.2, an) * cresta(an * 1.55 / mor + r * 2.2 + .45 * st + .2);
  return u * h; }
// La vita: chinandosi la pancia fa pieghe di traverso, di lato le fa il fianco che si chiude; girandosi vanno in diagonale
float pVita(vec3 p, vec4 v, float mor){
  float an = atan(p.x, p.z + .01), y = p.y - v.w, st = storto(p * vec3(.6, .8, .6)), z = exp(-y * y / .017); if (z < .03) return 0.;
  float av = v.x * cos(an), la = -v.y * sin(an), chiuso = smoothstep(.10, .85, av + la), d = y + .022 * cos(an * 2.) + .012 * st;
  return z * (.0230 * chiuso * cresta(d / (.047 * mor) + .4) + .0075 * smoothstep(.12, .7, abs(v.z)) * cresta((y + sign(v.z) * an * .10) / (.052 * mor) + .3 * st)); }
// L'inguine: alzando la coscia le pieghe partono dall'anca e scendono verso l'interno
float pAnca(vec3 p, vec4 a, float mor){
  float k = smoothstep(.25, 1.5, a.w);
  vec2 q = vec2(abs(p.x) - abs(a.x), p.y - a.y);
  float d = q.y + .092 - .48 * q.x;
  float h = .009 * (1. - smoothstep(.0,.054 * mor,abs(d)))
          - .003 * (1. - smoothstep(.0,.033 * mor,abs(d + .054)));
  return k * h * smoothstep(-.03,.05,p.z) * (1. - smoothstep(.04,.12,abs(q.x))); }

// la forma: il quadricipite davanti, il polpaccio dietro, la stretta sopra e sotto la rotula. u = quota dal ginocchio
float formaGamba(float u, float av, float di){
  float a = (u - .175) / .105, b = (u + .125) / .062, d = (u + .052) / .034, e = (u - .078) / .032, o = u / .036;
  return .0080 * av * av * exp(-a * a) + .0100 * di * di * exp(-b * b) - .0060 * (.35 + .65 * di) * exp(-d * d) - .0045 * av * exp(-e * e) + .0075 * av * av * av * exp(-o * o); }
// Da lontano la maglia è rada: solo la forma, più l'orlo raccolto sullo scarpone e la stoffa che ci si gonfia sopra, com'è da vicino. Le pieghe le fa il pixel.
float pGambaLontana(vec3 p, vec4 g){
  if (p.y > .82) return 0.; vec2 q = vec2(abs(p.x) - .109, p.z - .004); vec2 c = q / max(length(q), .01); float f = (p.y - .205) / .060;
  return formaGamba(p.y - g.y, max(c.y, 0.), max(-c.y, 0.)) - .010 * smoothstep(.165, .105, p.y) + .009 * exp(-f * f); }
float pGamba(vec3 p, vec4 g, float mor){
  if (p.y > .82 || p.y < .13) return 0.;
  float s = p.x < 0. ? -1. : 1., u = p.y - g.y, k = smoothstep(.15, 1.35, g.w), st = storto(p * vec3(1., .7, 1.)), h = 0.;
  vec2 q = vec2(abs(p.x) - .109, p.z - .004); float r = length(q); vec2 c = q / max(r, .01); float av = max(c.y, 0.), di = max(-c.y, 0.); // davanti, dietro
  if (r < .02) return 0.;
  h += formaGamba(u, av, di);
  // il fondo: la stoffa in più si posa sullo scarpone in tre pieghe, mai un anello intero; davanti si schiacciano quando la tibia va avanti
  float fondo = smoothstep(.150, .190, p.y) * smoothstep(.435, .285, p.y);
  if (fondo > .01) { float f = (p.y + .013 * sin(c.x * 1.7 + s * 1.3) * c.y + .011 * st) / (.054 * mor), giro = .58 + .42 * sin(c.x * 2.3 + c.y * 1.6 * s + p.y * 41.);
    h += .0150 * fondo * giro * (.80 + .45 * k * av) * cresta(f); }
  // dietro il ginocchio: a gamba dritta la tela è liscia, piegando si chiude in due o tre pieghe che muoiono sui fianchi
  if (k > .01 && abs(u) < .15) { float cavo = smoothstep(.10, .85, di) * smoothstep(.145, .055, abs(u)); h += k * .0110 * cavo * cresta((u + .020 * c.x * s + .008 * st) / (.050 * mor) + .5);
    // e dalla rotula partono due tiranti che scendono di lato verso il cavo
    float la = abs(c.x) * smoothstep(.02, .40, c.y) * smoothstep(.90, .55, c.y); h += k * .0035 * la * smoothstep(.13, .04, abs(u)) * cresta((abs(u) - .034 * c.y + .006 * st) / (.044 * mor) + .3); }
  return h; }

attribute vec4 chi; vec4 chiV; attribute vec2 uvp; attribute vec4 ossa4; vec4 ossa4V; attribute vec4 pesi4; uniform highp sampler2D ossaT; uniform float ora; uniform vec3 vento;
varying vec2 vUvp; varying vec3 vRest; varying float vCav; flat varying vec4 vChi; flat varying float vDis; flat varying float vVia; varying float vAlt;
vec3 osso(int o, int y, vec3 p){ vec4 q = vec4(p, 1.); return vec3(dot(texelFetch(ossaT, ivec2(o * 3, y), 0), q), dot(texelFetch(ossaT, ivec2(o * 3 + 1, y), 0), q), dot(texelFetch(ossaT, ivec2(o * 3 + 2, y), 0), q)); }
// Il bacino serve a gonna, orli, giacca e cosce: le sue tre righe si leggono una volta per punto. Rilette a ogni conto (decine di volte) gonfiavano il programma, e Windows ci metteva secondi in più a prepararlo
vec4 bA, bB, bC; vec3 dalBacino(vec3 p){ return vec3(dot(bA.xyz, p) + bA.w, dot(bB.xyz, p) + bB.w, dot(bC.xyz, p) + bC.w); }
void riga3(int o, int y, float w, inout vec4 a, inout vec4 b, inout vec4 c){ a += w * texelFetch(ossaT, ivec2(o, y), 0); b += w * texelFetch(ossaT, ivec2(o + 1, y), 0); c += w * texelFetch(ossaT, ivec2(o + 2, y), 0); }
vec3 nostro(vec3 v){ return v * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
bool aMollo(); // definita sotto, dopo la tabella delle tinte
// le ciocche: il vento del luogo più quello che si fa muovendosi (casella 207 della riga), di più in punta e dove i capelli sono lunghi
vec3 soffia(){ if (abs(mod(chiV.w + .1, 32.) - 20.1) > .5) return vec3(0.); float s = uvp.y * 16., m = floor(s) / 15., v = fract(s), k = m * v * sqrt(v) * .17 * (1. - floor(chiV.z / 16.) / 15.); if (k < .0004) return vec3(0.); vec4 q = texelFetch(ossaT, ivec2(207, int(chiV.y + .5)), 0); vec3 a = nostro(vento) + q.xyz; if (aMollo()) a *= .25; /* bagnati pesano */ float f = length(a) + .001, se = dot(position, vec3(34., 9., 27.)) + floor(uvp.x * 32.) * .16 + chiV.y * 1.7; // i ciuffi vicini vanno insieme
  float o = ora * (2.2 + min(f, 14.) * .9), on = sin(o + se - v * 5.) * .6 + sin(o * 1.73 + se * 1.9 - v * 8.) * .4; vec3 d = a / f, tr = normalize(vec3(-d.z, .35, d.x) + .001); vec3 sp = (d + vec3(0., .25, 0.)) * k * (1. - exp(-f * .10)) * (1. + .22 * on) + tr * k * on * min(.32, .05 + f * .03); if (chiV.x > 9.5 && chiV.x < 14.5) sp += vec3(sin(ora * 1.3 + se), 0., cos(ora * 1.1 + se)) * k * .035; vec3 fu = normalize(position - vec3(0., clamp(position.y, 1.3, 1.70), .015)); /* la stessa per i due lembi del pelo, se no col vento si allarga */ return sp - fu * min(0., dot(sp, fu)) * .72; } // contro la pelle non ci entrano: ci scorrono sopra
vec4 cella(int x){ return texelFetch(ossaT, ivec2(x, int(chiV.y + .5)), 0); }
// Lo strato 13 descrive la finitura di zip, tasche e ghette. Usiamo il
// posto della tinta per muovere i dettagli dei calzoni insieme alle gambe.
float capoBase(float strato) {
  return strato == 13. && chiV.x > 24.5 && chiV.x < 28.5 ? 3. : strato; // tutte e quattro le tinte: toppe e ghette hanno la seconda e la terza, e restavano ferme mentre la tela si muoveva
}

vec3 giro(vec3 v, vec3 h, float a) { float c = cos(a); return v * c + cross(h, v) * sin(a) + h * dot(h, v) * (1. - c); }
float pesoOsso(float o) { return dot(vec4(lessThan(abs(ossa4V - vec4(o)), vec4(.5))), pesi4); }
void giraSpalla(vec4 a, vec4 b, vec4 c, vec3 n, inout vec3 t, inout vec3 nn) {
  if (position.y < 1.1 || position.y > 1.62) return; float s = position.x < 0. ? 1. : 0., o = 15. + 19. * s, w = pesoOsso(o);
  if (w < .006 || w > .994 && (position.y < 1.30 || abs(position.x) > .40) || pesoOsso(o + 1.) > .002) return; // più giù comanda il gomito
  vec4 g = cella(196 + int(s)); if (w > .994 && g.w < .1) return; // braccia giù: dove comanda solo il braccio non c'è niente da appiattire
  int y = int(chiV.y + .5), i = int(o) * 3; vec4 b0 = texelFetch(ossaT, ivec2(i, y), 0), b1 = texelFetch(ossaT, ivec2(i + 1, y), 0), b2 = texelFetch(ossaT, ivec2(i + 2, y), 0);
  // A braccio alto il lato di sopra si accorcia: il deltoide si appiattisce contro il collo, e lo fa anche dove comanda solo il braccio, se no lì resta un labbro con la tacca sotto.
  vec3 q = position - g.xyz, asse = normalize(cella(192 + int(s)).xyz - g.xyz); float l = dot(q, asse); q -= asse * l;
  vec3 su3 = normalize(vec3(0., 1., 0.) - asse * asse.y); float quota = dot(q, su3), sopra = smoothstep(-.01, .05, quota); su3 *= .40 * quota * smoothstep(.02, .06, quota) * smoothstep(.1, .95, g.w) * smoothstep(.125, .04, l) * smoothstep(-.05, .02, l);
  if (w > .994) { t -= vec3(dot(b0.xyz, su3), dot(b1.xyz, su3), dot(b2.xyz, su3)); return; }
  float r = 1. / (1. - w), k2 = dot(b0.xyz, b0.xyz); vec4 a0 = (a - w * b0) * r, a1 = (b - w * b1) * r, a2 = (c - w * b2) * r, pc = vec4(g.xyz, 1.);
  vec3 h = vec3(dot(b2.xyz, a1.xyz) - dot(b1.xyz, a2.xyz), dot(b0.xyz, a2.xyz) - dot(b2.xyz, a0.xyz), dot(b1.xyz, a0.xyz) - dot(b0.xyz, a1.xyz)) / k2; float sn = length(h); if (sn < .02) return; h /= sn;
  // La parte lungo il braccio gira presto (l'osso è diritto, la spalla non è un tubo che si curva), quella attorno gira piano: la massa resta tonda e non fa la gobba.
  float an = atan(.5 * sn, .5 * ((dot(b0.xyz, a0.xyz) + dot(b1.xyz, a1.xyz) + dot(b2.xyz, a2.xyz)) / k2 - 1.)); float fuo = .5 * (l + sqrt(l * l + .0008)), den = l - fuo;
  // La conca fra deltoide e trapezio si riempie.
  float su = sopra * smoothstep(.45, 1.9, an); q -= su3;
  vec3 x = vec3(dot(a0.xyz, asse), dot(a1.xyz, asse), dot(a2.xyz, asse)), d = vec3(dot(a0.xyz, q), dot(a1.xyz, q), dot(a2.xyz, q)), e = vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n));
  t = vec3(dot(a, pc), dot(b, pc), dot(c, pc)) + giro(d, h, an * mix(w, smoothstep(.05, .85, w), su)) + fuo * giro(x, h, an * smoothstep(0., .8, w)) + den * giro(x, h, an * smoothstep(.5, 1., w)) + vec3(0., .09, 0.) * su * w * (1. - w); nn = giro(e, h, an * mix(w, smoothstep(0., .6, w), smoothstep(.02, -.06, q.y))); // sotto la stoffa si tende e la luce segue la tela tesa
}// Con le braccia in alto il capo di sopra sale: l'orlo di quattro centimetri, e la manica scopre un po' il polso.
void saleCapo(vec4 a, vec4 b, vec4 c, float strato, inout vec3 t) {
  if ((chiV.x < 14.5 || chiV.x > 19.5) && (chiV.x < 63.5 || chiV.x > 68.5) || strato == 3. || strato == 5. || position.y < .6) return;
  float s = position.x < 0. ? 1. : 0., su = cella(196 + int(s)).w, giu = cella(197 - int(s)).w; if (max(su, giu) < .05) return; float al = smoothstep(.05, .95, su), av = pesoOsso(16. + 19. * s);
  if (av > .5) { vec3 v = vec3(.60 - 1.2 * s, -.645, .35) * -.018 * al * smoothstep(.5, .95, av); t += vec3(dot(a.xyz, v), dot(b.xyz, v), dot(c.xyz, v)); return; }
  float altra = smoothstep(.05, .95, giu), k = mix(altra, al, smoothstep(-.12, .12, abs(position.x))) * .040 * smoothstep(1.40, 1.06, position.y) * (1. - smoothstep(0., .5, pesoOsso(15. + 19. * s)));
  t += vec3(a.y, b.y, c.y) * k;
}

// distanza dal busto o dal braccio, quello più vicino, col raccordo; g è la direzione in cui cresce
float tCampo(vec3 p, vec3 s, vec3 e, float largo, out vec3 g){
  vec2 r = vec2(largo, 0.1280), q = vec2(p.x, p.z - .005); float m = length(q / r) + 1e-5; vec2 n = normalize(q / (r * r) + 1e-6); float a = (m - 1.) * min(largo, dot(abs(n), r));
  vec3 u = e - s; float t = clamp(dot(p - s, u) / dot(u, u), 0., 1.1); vec3 d = p - s - u * t; float b = length(d) + 1e-5, k = 0.0850; vec3 gb = d / b; b -= mix(0.0660, 0.0560, min(t, 1.));
  float h = max(k - abs(a - b), 0.) / k, w = a < b ? 1. - .5 * h : .5 * h; g = normalize(vec3(n.x, 0., n.y) * w + gb * (1. - w)); return min(a, b) - h * h * k * .25; }
void tesi(int is, inout vec3 t, inout vec3 nn){
  if (abs(position.x) > .44 || position.y < .95) return; vec4 sp = cella(196 + is); if (sp.w < -.92) return; int y = int(chiV.y + .5), o = (15 + 19 * is) * 3; vec3 s0 = sp.xyz, e0 = cella(192 + is).xyz;
  vec4 b0 = texelFetch(ossaT, ivec2(33, y), 0), b1 = texelFetch(ossaT, ivec2(34, y), 0), b2 = texelFetch(ossaT, ivec2(35, y), 0); mat3 B = mat3(b0.xyz, b1.xyz, b2.xyz); vec3 bt = vec3(b0.w, b1.w, b2.w); float k2 = max(dot(b0.xyz, b0.xyz), 1e-6);
  // tutto nello spazio del petto: B ha le righe dell'osso come colonne, quindi B * v torna indietro e v * B va avanti
  vec3 s = B * (osso(o / 3, y, s0) - bt) / k2, e = B * (osso(o / 3, y, e0) - bt) / k2, q = B * (t - bt) / k2, g; float largo = abs(sp.x) + -0.0260, ris = max(-.045, tCampo(position, s0, e0, largo, g));
  float u = smoothstep(-.92, -.45, sp.w) * smoothstep(.98, 1.10, position.y) * smoothstep(.05, .13, abs(position.x)) * (1. - smoothstep(.36, .44, abs(position.x))) * (1. - smoothstep(-.01, .05, q.y - max(s.y, e.y))); if (u < .01) return; float mosso = 0.;
  for (int k = 0; k < 3; k++) { float v = max(0., tCampo(q, s, e, largo, g) - ris) * u * .9; q -= g * v; mosso += v; }
  if (mosso > .0005) { t = q * B + bt; float l = length(nn); nn = normalize(mix(nn / max(l, 1e-6), normalize(g * B), .55 * smoothstep(.0, .05, mosso))) * l; } }

// Fuori: dietro il braccio e sotto l'avambraccio i due profili restano dritti fino alla punta, che è d'osso. Senza, il gomito usciva tondo come un pollice, col collo sopra.
void dritti(vec3 a0, vec3 a1, vec3 a2, vec3 b0, vec3 b1, vec3 b2, float quanto, vec3 de, vec3 asse, vec3 q, float fuori, float mezzo, inout vec3 d){
  float k = smoothstep(.05, .35, fuori) * smoothstep(.45, 1.1, quanto) * smoothstep(0., .35, mezzo); if (k < .001) return; float gr = length(a0), molle = .003 * smoothstep(.35, 1.3, quanto);
  vec3 xa = normalize(vec3(dot(a0, asse), dot(a1, asse), dot(a2, asse))), xd = normalize(vec3(dot(a0, de), dot(a1, de), dot(a2, de))), o = -xd; float x = dot(d, o) + dot(q, de) * gr; d -= o * (k * .5 * (x + sqrt(x * x + molle * molle)));
  o = xa * sin(quanto) - xd * cos(quanto); x = dot(d, o) - dot(q, b0 * o.x + b1 * o.y + b2 * o.z); d -= o * (k * .5 * (x + sqrt(x * x + molle * molle))); }
vec3 appoggiaPiano(vec3 y, vec3 lungo, vec3 piano, float s, float molle){ float D = dot(piano, y) * s; return y + lungo * (s * (.5 * (D - sqrt(D * D + molle * molle)) - D) / max(dot(lungo, piano), .1)); }
void incavo(int ia, int ib, vec4 g, vec3 de, vec3 q, vec3 asse, vec3 n, float suo, inout vec3 t, inout vec3 nn){
  float l = dot(q, asse), dentro = dot(normalize(q - asse * l + 1e-5), de), k = smoothstep(-.15, .45, dentro) * smoothstep(.45, 1.1, g.w) * suo; if (k < .001) return;
  int y = int(chiV.y + .5); vec4 a0 = texelFetch(ossaT, ivec2(ia, y), 0), a1 = texelFetch(ossaT, ivec2(ia + 1, y), 0), a2 = texelFetch(ossaT, ivec2(ia + 2, y), 0), b0 = texelFetch(ossaT, ivec2(ib, y), 0), b1 = texelFetch(ossaT, ivec2(ib + 1, y), 0), b2 = texelFetch(ossaT, ivec2(ib + 2, y), 0);
  vec3 xa = normalize(vec3(dot(a0.xyz, asse), dot(a1.xyz, asse), dot(a2.xyz, asse))), xd = normalize(vec3(dot(a0.xyz, de), dot(a1.xyz, de), dot(a2.xyz, de))), xb = xa * cos(g.w) + xd * sin(g.w), piano = normalize(xa + xb);
  vec3 lb = normalize(b0.xyz * xb.x + b1.xyz * xb.y + b2.xyz * xb.z); float d0 = dot(normalize(asse + lb), q), v = smoothstep(-.010, .010, d0), molle = .008 * smoothstep(.35, 1.3, g.w);
  vec4 pc = vec4(g.xyz, 1.); vec3 ya = appoggiaPiano(vec3(dot(a0.xyz, q), dot(a1.xyz, q), dot(a2.xyz, q)), xa, piano, 1., molle), yb = appoggiaPiano(vec3(dot(b0.xyz, q), dot(b1.xyz, q), dot(b2.xyz, q)), xb, piano, -1., molle);
  t = mix(t, vec3(dot(a0, pc), dot(a1, pc), dot(a2, pc)) + mix(ya, yb, v), k); nn = mix(nn, mix(vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n)), vec3(dot(b0.xyz, n), dot(b1.xyz, n), dot(b2.xyz, n)), v), k); }
// gomiti e ginocchia (ossa 15-16, 34-35, 2-3, 6-7): il punto gira attorno al perno tenendo la sua distanza; la punta sporge. Poi la stoffa fa le sue pieghe (pieghe.js)
void snoda(vec4 a, vec4 b, vec4 c, vec3 n, inout vec3 t, inout vec3 nn){
  if (chiV.w > 63.5 || dot(a, a) < 1e-9) return; /* figura nascosta: tutta in un punto, e lì resta, se no fa le strisce */ float tipo = mod(chiV.w + .1, 32.) - .1, z = floor(chiV.z + .5), strato = z > 254.5 ? 9. : capoBase(mod(z, 16.)); if (tipo > 7.5 && tipo < 8.5 || tipo > 19.5 || tipo > 5.5 && tipo < 6.5) return;
#if !defined(SNELLA) || defined(RIPIEGO) // lo svelto tiene spalla e fianco: a braccio alzato, da vicino, la manica si gonfiava. L'ombra ne fa a meno
  giraSpalla(a, b, c, n, t, nn);
#endif
  bool capo = strato < 5.5 || strato > 12.5 && strato < 13.5, da = chiV.w < 31.5 && capo && tipo != 7. && tipo != 9. && (strato != 3. || z > 15.5); float s = position.x < 0. ? 1. : 0., wa = 0., wb = 0.; bool br = true; vec4 A = vec4(15. + 19. * s), B = vec4(16. + 19. * s);
  wa = dot(vec4(lessThan(abs(ossa4V - A), vec4(.5))), pesi4); wb = dot(vec4(lessThan(abs(ossa4V - B), vec4(.5))), pesi4);
  if (wa + wb < .5) { br = false; A = vec4(2. + 4. * s); B = vec4(3. + 4. * s); wa = dot(vec4(lessThan(abs(ossa4V - A), vec4(.5))), pesi4); wb = dot(vec4(lessThan(abs(ossa4V - B), vec4(.5))), pesi4); }
  float mor = tipo > 14.5 && tipo < 15.5 ? 1.8 : tipo > .5 && tipo < 3.5 ? 1.4 : 1.; int is = int(s);
  if (wa + wb > .5) { vec4 g = cella((br ? 192 : 194) + is), de = cella((br ? 208 : 210) + is); float ra = br ? .058 : .080; vec3 q = position - g.xyz, asse = normalize(g.xyz - cella((br ? 196 : 212) + is).xyz + vec3(0., 1e-6, 0.));
    if (wa > .004 && wb > .004 && g.w > .02) { int y = int(chiV.y + .5), ia = int(A.x) * 3, ib = int(B.x) * 3; vec4 a0 = texelFetch(ossaT, ivec2(ia, y), 0), a1 = texelFetch(ossaT, ivec2(ia + 1, y), 0), a2 = texelFetch(ossaT, ivec2(ia + 2, y), 0), b0 = texelFetch(ossaT, ivec2(ib, y), 0), b1 = texelFetch(ossaT, ivec2(ib + 1, y), 0), b2 = texelFetch(ossaT, ivec2(ib + 2, y), 0);
      float w = wb / (wa + wb), k2 = dot(a0.xyz, a0.xyz); w = mix(w, smoothstep(.16, .84, w), .8); vec4 m0 = mix(a0, b0, w), m1 = mix(a1, b1, w), m2 = mix(a2, b2, w);
      vec3 h = vec3(dot(b2.xyz, a1.xyz) - dot(b1.xyz, a2.xyz), dot(b0.xyz, a2.xyz) - dot(b2.xyz, a0.xyz), dot(b1.xyz, a0.xyz) - dot(b0.xyz, a1.xyz)) / k2; float sn = length(h), co = .5 * ((dot(b0.xyz, a0.xyz) + dot(b1.xyz, a1.xyz) + dot(b2.xyz, a2.xyz)) / k2 - 1.); h /= max(sn, 1e-4);
      float st = 1. / max(.22, sqrt(max(0., (1. - w) * (1. - w) + w * w + 2. * w * (1. - w) * co))), entra = smoothstep(.55, .95, wa + wb) * smoothstep(.01, .06, sn); st = mix(min(st, 1.05), st, smoothstep(.55, -.35, dot(normalize(q - asse * dot(q, asse) + 1e-5), de.xyz))); // nell'incavo la stoffa rientra: a gonfiarla la manica si rovescia fuori
      vec3 d = vec3(dot(m0.xyz, q), dot(m1.xyz, q), dot(m2.xyz, q)), e = vec3(dot(m0.xyz, n), dot(m1.xyz, n), dot(m2.xyz, n)); d = mix(d, h * dot(h, d) + (d - h * dot(h, d)) * st, step(.01, sn)); e = mix(e, h * dot(h, e) + (e - h * dot(h, e)) * st, step(.01, sn));
      vec4 pc = vec4(g.xyz, 1.); float l = dot(q, asse), fuori = max(0., -dot(normalize(q - asse * l + 1e-5), de.xyz)); vec3 f = -vec3(dot(m0.xyz, de.xyz), dot(m1.xyz, de.xyz), dot(m2.xyz, de.xyz)) * st;
      d += f * (br ? length(q - asse * l) * .22 * smoothstep(.3, 2., g.w) * pow(4. * w * (1. - w), 1.5) : smoothstep(.3, 1.7, g.w) * exp(-l * l / (ra * ra * .45)) * ra * (strato == 6. ? .04 : .28 /* il ginocchio nudo è osso, non stoffa che sporge */)) * fuori * fuori; if (br) dritti(a0.xyz, a1.xyz, a2.xyz, b0.xyz, b1.xyz, b2.xyz, g.w, de.xyz, asse, q, fuori, 4. * w * (1. - w), d); t = mix(t, vec3(dot(m0, pc), dot(m1, pc), dot(m2, pc)) + d, entra); nn = mix(nn, e, entra); }
#ifndef SNELLA
    if (br) incavo(int(A.x) * 3, int(B.x) * 3, g, de.xyz, q, asse, n, smoothstep(.55, .95, wa + wb), t, nn);
    if (da) t += normalize(nn) * length(a.xyz) * pSnodo(position, g.xyz, asse, de.xyz, g.w, ra, mor);
#endif
  }
#ifdef SNELLA
  if (strato == 3. && chiV.x > 24.5 && chiV.x < 29.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGambaLontana(position, cella(194 + is)); }
#ifdef RIPIEGO
  if (strato < 2.5 && chiV.w < 95.5) tesi(is, t, nn);
#endif
#else
  // l'ala: a braccio alzato il fianco del busto non lo segue (osso 11 = petto, 10 = schiena). Sotto la vita non vale più: l'orlo è del bacino e delle cosce
  if (strato < 2.5 && chiV.w < 95.5) tesi(is, t, nn); // giacche, piumini e maglioni: src/vestiti-tesi.js
  else if (capo && strato != 3. && abs(position.x) < .27 && !(strato > 4.5 && strato < 5.5 && position.y < 1.06)) { /* la gonna non è il fianco: col braccio in alto resta alle gambe */ vec4 sp = cella(196 + is); float u = smoothstep(-.35, .6, sp.w); if (u > .01) { vec2 q = vec2(abs(position.x) - abs(sp.x), position.y - sp.y); float k = u * .85 * smoothstep(.88, 1.08, position.y) * smoothstep(-.05, -.13, q.y) * smoothstep(.045, -.02, q.x + .12 * min(0., q.y + .13)) * (1. - smoothstep(0., .8, pesoOsso(15. + 19. * s))); int y = int(chiV.y + .5);
    vec4 p1 = vec4(position, 1.), b0 = mix(texelFetch(ossaT, ivec2(30, y), 0), texelFetch(ossaT, ivec2(33, y), 0), smoothstep(1.10, 1.30, position.y)), b1 = mix(texelFetch(ossaT, ivec2(31, y), 0), texelFetch(ossaT, ivec2(34, y), 0), smoothstep(1.10, 1.30, position.y)), b2 = mix(texelFetch(ossaT, ivec2(32, y), 0), texelFetch(ossaT, ivec2(35, y), 0), smoothstep(1.10, 1.30, position.y));
    t = mix(t, vec3(dot(b0, p1), dot(b1, p1), dot(b2, p1)), k); nn = mix(nn, vec3(dot(b0.xyz, n), dot(b1.xyz, n), dot(b2.xyz, n)), k); } }
  saleCapo(a, b, c, strato, t);
  if (da) { float h = 0.; if (strato > 2.5 && strato < 3.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); if (chiV.x > 24.5 && chiV.x < 29.5) t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGamba(position, cella(194 + is), mor); h = pAnca(position, cella(212 + is), mor) * smoothstep(.86, .80, position.y); } else if (abs(position.x) < .34) h = pSpalla(position, cella(196 + is), mor) * smoothstep(.34, .29, abs(position.x)) + pVita(position, cella(214), mor) * smoothstep(.24, .20, abs(position.x)); t += normalize(nn) * length(a.xyz) * h; }
  else if (chiV.w > 31.5 && strato == 3. && chiV.x > 24.5 && chiV.x < 29.5) { vec3 ra = vec3(position.x - (position.x < 0. ? -1. : 1.) * .109, 0., position.z - .004); ra /= max(length(ra), .01); t += vec3(dot(a.xyz, ra), dot(b.xyz, ra), dot(c.xyz, ra)) * pGambaLontana(position, cella(194 + is)); }
#endif
}

float gMimica = 0.;
void battito(inout vec4 a, inout vec4 b, inout vec4 c) {
  // Livello vicino della sola testa. Gli indici sono quelli di persone.bin.
  if (chiV.w != 8. || position.z < .040 || position.y < 1.63) return;
  bool bulbo = uvp.x > .2 && uvp.y > .87;
  float pal = dot(pesi4, vec4(lessThan(abs(ossa4V - 55.5), vec4(.6))));
  int lato = position.x < 0. ? 3 : 0;
  if (bulbo || pal > 0.) {
    // Colonna Z della testa, colonna Y della palpebra. La misura
    // è locale anche a testa inclinata o con un personaggio piccolo.
    vec3 avanti = vec3(cella(39).z, cella(40).z, cella(41).z);
    vec3 su = vec3(cella(165+lato).y, cella(166+lato).y, cella(167+lato).y);
    float ang = dot(avanti, su) / max(.0001, dot(avanti, avanti));
    float chiudi = smoothstep(.19, .55, ang);
    if (bulbo) gMimica = ang;
    // Alla chiusura il bulbo rientra sotto il bordo. I due lembi
    // si incontrano senza la seconda apertura del cranio maestro.
    vec3 asse = bulbo ? avanti * .0016 : vec3(cella(39).y, cella(40).y, cella(41).y) * (.0024 * pal);
    a.w -= asse.x * chiudi;
    b.w -= asse.y * chiudi;
    c.w -= asse.z * chiudi;
  } else {
    float fronte = dot(pesi4, vec4(lessThan(abs(ossa4V - 58.5), vec4(.6))));
    float sorriso = dot(pesi4, vec4(lessThan(abs(ossa4V - 60.5), vec4(.6))));
    if (fronte + sorriso > .01) {
      int n = (fronte > sorriso ? 174 : 180) + lato;
      vec3 su = vec3(cella(39).y, cella(40).y, cella(41).y);
      vec3 sp = vec3(cella(n).w, cella(n+1).w, cella(n+2).w) - vec3(cella(39).w, cella(40).w, cella(41).w);
      gMimica = clamp(1000. * dot(sp, su) / max(.0001, dot(su, su)), -6., 8.) * max(fronte, sorriso);
    }
  }
}


float gradino(float a, float b, float x, out float s){ float t = clamp((x - a) / (b - a), 0., 1.); s = 6. * t * (1. - t) / (b - a); return t * t * (3. - 2. * t); }
// Lo spostamento e quanto cambia lungo x, y e z (metri per metro), in una passata: prima per la normale si rifaceva tutto tre volte
vec3 spinta(vec3 p, vec4 e, vec3 m, out vec3 px, out vec3 py, out vec3 pz){ px = py = pz = vec3(0.); p *= vec3(m.x, 1., m.y); p.y = 1.619 + (p.y - m.z) * m.y;
  float sz, s1, s2, kz = gradino(.045, .085, p.z, sz), k1 = gradino(1.572, 1.590, p.y, s1), k2 = 1. - gradino(1.735, 1.755, p.y, s2), k = kz * k1 * k2; if (k <= 0.) return vec3(0.); p = vec3(p.x, p.y - 1.6, p.z) * 1000.; vec3 d = vec3(0.);
  { vec3 w, v = e.x * vec3(5., 5.2, -3.2) + e.y * vec3(2., 0.4, -1.2) + e.z * vec3(2.6, -1.8, -1.4) + e.w * vec3(-0.6, -1.4, 0.); float dy = (p.y - 18.) * 0.1, dx; dx = (p.x - 25.) * 0.09091; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.09091); py -= w * (2. * dy * 0.1); dx = (p.x + 25.) * 0.09091; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.09091); py -= w * (2. * dy * 0.1); }
  { vec3 w, v = e.x * vec3(2.2, 1., -1.) + e.z * vec3(1., 0., -0.5); float dy = (p.y - 17.) * 0.11111, dx; dx = (p.x - 13.) * 0.11111; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.11111); py -= w * (2. * dy * 0.11111); dx = (p.x + 13.) * 0.11111; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.11111); py -= w * (2. * dy * 0.11111); }
  { vec3 w, v = e.x * vec3(0., -0.7, -0.8); float dy = (p.y - 17.) * 0.11111, dx; dx = (p.x - 0.) * 0.1; w = v * vec3(0., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.1); py -= w * (2. * dy * 0.11111); }
  { vec3 w, v = e.y * vec3(0., 3.4, -1.4) + e.w * vec3(0., -1.2, -0.7); float dy = (p.y - 23.) * 0.16667, dx; dx = (p.x - 0.) * 0.07143; w = v * vec3(0., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.07143); py -= w * (2. * dy * 0.16667); }
  { vec3 w, v = e.y * vec3(0., 0.9, -1.2) + e.w * vec3(0., 1.4, -0.8); float dy = (p.y - 9.) * 0.14286, dx; dx = (p.x - 0.) * 0.07143; w = v * vec3(0., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.07143); py -= w * (2. * dy * 0.14286); }
  { vec3 w, v = e.x * vec3(1.2, 4.2, 3.6) + e.y * vec3(0., 1.2, 1.); float dy = (p.y - 50.) * 0.07143, dx; dx = (p.x - 42.) * 0.06667; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.06667); py -= w * (2. * dy * 0.07143); dx = (p.x + 42.) * 0.06667; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.06667); py -= w * (2. * dy * 0.07143); }
  { vec3 w, v = e.x * vec3(0., 0., -1.3) + e.y * vec3(0., 0., -0.4); float dy = (p.y - 33.) * 0.09091, dx; dx = (p.x - 31.) * 0.22222; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.22222); py -= w * (2. * dy * 0.09091); dx = (p.x + 31.) * 0.22222; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.22222); py -= w * (2. * dy * 0.09091); }
  { vec3 w, v = e.x * vec3(1.2, 0.8, 0.) + e.y * vec3(0.4, 0.5, 0.); float dy = (p.y - 42.) * 0.14286, dx; dx = (p.x - 15.) * 0.16667; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.16667); py -= w * (2. * dy * 0.14286); dx = (p.x + 15.) * 0.16667; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.16667); py -= w * (2. * dy * 0.14286); }
  { vec3 w, v = e.x * vec3(0., 1.9, 0.7) + e.y * vec3(0., 0.8, 0.3) + e.w * vec3(0., 1.1, 0.3); float dy = (p.y - 74.) * 0.16667, dx; dx = (p.x - 33.) * 0.07692; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.07692); py -= w * (2. * dy * 0.16667); dx = (p.x + 33.) * 0.07692; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.07692); py -= w * (2. * dy * 0.16667); }
  { vec3 w, v = e.z * vec3(-0.8, 1.6, 0.6) + e.w * vec3(-1.8, -1.6, 1.); float dy = (p.y - 98.) * 0.11111, dx; dx = (p.x - 7.) * 0.14286; w = v * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.14286); py -= w * (2. * dy * 0.11111); dx = (p.x + 7.) * 0.14286; w = v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.14286); py -= w * (2. * dy * 0.11111); }
  { vec3 w, v = e.x * vec3(0., 0.8, 0.3) + e.w * vec3(0., 1., 0.8); float dy = (p.y - -2.) * 0.11111, dx; dx = (p.x - 0.) * 0.07143; w = v * vec3(0., 1., 1.) * exp(-dx * dx - dy * dy); d += w; px -= w * (2. * dx * 0.07143); py -= w * (2. * dy * 0.11111); }
  d *= .001; px *= k * m.x; py = (py * k + d * (kz * (s1 * k2 - k1 * s2))) * m.y; pz = d * (sz * k1 * k2 * m.y); return d * k; }
void mimica(inout vec3 p, inout vec3 n){
  if (chiV.w > 63.5 || p.y < 1.5 || p.z < .03) return; float tipo = mod(chiV.w + .1, 32.); if (tipo > 8. && tipo < 9. && uvp.x < .36 && uvp.y > .6) { if (p.y < 1.65) p.z -= .0025; return; } /* denti un filo più indietro: quelli di sotto bucavano il labbro */ if (!(tipo > 8. && tipo < 9. || tipo > 20. && tipo < 21.)) return;
  int y = int(chiV.y + .5); vec4 e = texelFetch(ossaT, ivec2(222, y), 0); if (dot(e, e) < 1e-4) return; vec3 m = texelFetch(ossaT, ivec2(223, y), 0).xyz, px, py, pz, d = spinta(p, e, m, px, py, pz); if (dot(d, d) < 1e-11) return;
  if (chiV.w < 31.5) { vec3 t = normalize(abs(n.y) < .9 ? vec3(n.z, 0., -n.x) : vec3(1., 0., 0.)), b = cross(n, t); vec3 q = cross(t + px * t.x + py * t.y + pz * t.z, b + px * b.x + py * b.y + pz * b.z); n = normalize(q); }
  p += d; }

struct Gambe { vec3 h0, h1, d0, d1, X; float l0, l1, D, terra, sc, orlo; };
vec3 filoGonna(vec3 h, vec3 d, float l, float s, out vec3 T){ // lungo la coscia, poi giù: lo spigolo del ginocchio è smussato
  vec3 giu = normalize(vec3(0., -1., 0.) + d * .10); float x = s - l, o = .5 * (x + sqrt(x * x + .0009)); T = normalize(mix(d, giu, smoothstep(-.05, .05, x))); return h + d * (s - o) + giu * o; }
vec3 stendi(Gambe G, float an, float s){
  float si = sin(an), co = cos(an), k = clamp(s / .40, 0., 1.2), r = mix(.108, .090, min(k, 1.)) * G.sc + .032 * G.sc * exp(-pow((s - .40 * G.sc) / .07, 2.)), w = G.D + r, x = w * sign(si) * pow(abs(si) + 1e-5, .85), m = clamp(.5 + .5 * x / G.D, 0., 1.);
  vec3 T0, T1, p0 = filoGonna(G.h0, G.d0, G.l0, s, T0), p1 = filoGonna(G.h1, G.d1, G.l1, s, T1), T = normalize(mix(T0, T1, m)), U = normalize(cross(T, G.X));
  float su = sign(co) * pow(abs(co) + 1e-5, .70), fra = 1. - min(1., x * x / (G.D * G.D)), lato = smoothstep(.80, 1., abs(si));
  float piega = (.004 + .013 * k) * (.55 + .7 * sin(an * 13. + 1.3) + .35 * sin(an * 21. + s * 5.)) * (1. - .45 * lato) * smoothstep(0., .14, s) + G.orlo * (1. - .6 * lato);
  vec3 p = mix(p0, p1, m) + G.X * (x - clamp(x, -G.D, G.D)) + U * (su * r + step(0., co) * -.30 * max(0., G.D - r * .8) * fra * min(k, 1.)) + (U * su + G.X * si) * piega;
  p.y -= (.035 + .055 * k) * G.sc * lato * lato * k * (1. - smoothstep(.3, .9, -T.y)); p.y = max(p.y, G.terra + .012 + .4 * abs(piega)); return p; }
void drappeggia(vec4 a, vec3 n0, inout vec3 nn, inout vec3 t){
  if (chiV.w > 63.5 || dot(a, a) < 1e-9 || position.y > .985 || abs(position.x) > .40) return; float z = floor(chiV.z + .5); if (z > 254.5 || abs(mod(z, 16.) - 5.) > .5) return;
  int y = int(chiV.y + .5); Gambe G; G.h0 = osso(6, y, vec3(-.091, .895, 0.)); G.h1 = osso(2, y, vec3(.091, .895, 0.)); vec3 k0 = osso(6, y, vec3(-.109, .497, .015)), k1 = osso(2, y, vec3(.109, .497, .015)), su = normalize(vec3(bA.y, bB.y, bC.y));
  G.d0 = k0 - G.h0; G.d1 = k1 - G.h1; G.l0 = length(G.d0); G.l1 = length(G.d1); G.d0 /= G.l0; G.d1 /= G.l1; float f = smoothstep(.88, .50, min(dot(G.d0, -su), dot(G.d1, -su))); if (f < .004) return;
  G.X = G.h1 - G.h0; G.sc = length(G.X) / .182; G.X = normalize(G.X); float s = (.895 - position.y) * 1.16 * G.sc, an = atan(position.x, (position.z + .012) * 1.08), k = f * smoothstep(.985, .84, position.y);
  G.D = .5 * mix(length(G.h1 - G.h0), max(.11 * G.sc, dot(k1 - k0, G.X)), clamp(s / .4, 0., 1.)); G.terra = min(osso(7, y, vec3(-.117, .102, -.015)).y, osso(3, y, vec3(.117, .102, -.015)).y) - .10 * G.sc;
  { float g = clamp((.90 - position.y) / .45, 0., 1.), o = length(position.xz); G.orlo = clamp(o - 1. / length(vec2(sin(an) / mix(.25, .34, g), cos(an) / mix(.205, .30, g))), -.012, .016); } // le pieghe cucite e lo spessore dell'orlo restano
  vec3 p = stendi(G, an, s), da = stendi(G, an + .02, s) - p, ds = stendi(G, an, s + .008) - p, q = normalize(cross(ds, da)), fi = vec3(cos(an), 0., -sin(an));
  q = normalize(q + normalize(da) * dot(n0, fi) * .55); t = mix(t, p, k); nn = normalize(mix(normalize(nn), q, k)); }

void orla(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chiV.w > 63.5 || dot(a, a) < 1e-9) return; float tipo = mod(chiV.w + .1, 32.) - .1, z = floor(chiV.z + .5), strato = z > 254.5 ? 9. : capoBase(mod(z, 16.)), w = 0., dentro = .004, giro = 0., onda = 1.; bool testa = false; vec4 m; float x = abs(position.x), y = position.y;
#ifndef SNELLA

  if (chiV.w < 31.5 && chiV.x == 15. && (strato == 2. || strato == 5.)) {
    vec3 dp = vec3(0.);
    if (strato == 2. && y < .99 && x < .24 && position.z < -.049) {
      // La costa posteriore rientra sul bacino. Lascia libero il davanti.
      float anca = mix(cella(213).w, cella(212).w, smoothstep(-.075,.075,position.x));
      float dietro = position.z;
      float presa = smoothstep(.36,1.22,anca) * (1. - smoothstep(.85,.99,y))
                  * (1. - smoothstep(-.134,-.049,dietro)) * (1. - smoothstep(.21,.24,x));
      dp = vec3(-.059 * position.x, .004, -.082 * dietro) * presa;
    } else if (x > .035 && x < .24 && y > 1.045 && y < 1.285) {
      // Sopra la cintura. Non attraversare l'allacciatura né tirare la gonna.
      int lato = position.x < 0. ? 1 : 0;
      float flessione = cella(212 + lato).w;
      float gomito = cella(192 + lato).w;
      float davanti = position.z;
      float seduta = smoothstep(.34,1.22,flessione);
      float presa = smoothstep(.38,1.55,gomito);
      float latoLibero = smoothstep(.035,.106,x) * (1. - smoothstep(.204,.24,x));
      float fascia = latoLibero * smoothstep(1.045,1.095,y) * (1. - smoothstep(1.205,1.285,y));
      // La lana si raccoglie più in basso e in pieghe larghe. Il corpetto
      // più rigido segue la trazione obliqua del braccio che regge il peso.
      float lana = strato == 2. && (tipo == 1. || tipo == 3.) ? 1. : 0.;
      float rigido = strato == 5. ? .62 : 1.;
      float fronte = smoothstep(-.095,.082,davanti);
      float quota = 1.109 + .27 * (x - .10) - .012 * lana + .024 * presa
                  - .021 * seduta * fronte + .12 * davanti;
      float scarto = y - quota;
      float costa = 1. - smoothstep(.0,.034 + .012 * lana,abs(scarto));
      float ritorno = 1. - smoothstep(.0,.034,abs(scarto - .066 + .12 * davanti));
      float spinta = seduta * (.22 + .78 * fronte);
      float tiro = presa * (.82 - .37 * fronte) * (1. - .44 * seduta);
      float volume = fascia * rigido * ((.0052 * spinta + .0044 * tiro) * costa
                   + (.0025 * spinta + .0034 * tiro) * ritorno);
      float risalita = fascia * rigido * (.003 * spinta + .002 * tiro) * costa;
      dp = vec3(position.x * 5. * volume, risalita, davanti * 5. * volume);
    } else if (x > .25 && y > 1.04 && y < 1.46) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 gomito = cella(192 + lato);
      vec3 asse = normalize(gomito.xyz - cella(196 + lato).xyz + vec3(0.,1e-6,0.));
      vec3 q = position - gomito.xyz;
      float lungo = dot(q,asse);
      vec3 raggio = q - lungo * asse;
      vec3 verso = raggio / max(length(raggio),.001);
      float angolo = gomito.w;
      float seno = dot(verso,cella(208 + lato).xyz);
      // Maglia lunga raccolta ai lati della piega. Nel dirndl risale
      // invece il bordo corto e si gonfia appena la stoffa sopra il bordo.
      float piega = smoothstep(.28,1.40,angolo) * smoothstep(.25,.30,x)
                  * smoothstep(1.04,1.09,y) * (1. - smoothstep(1.41,1.46,y));
      float interno = smoothstep(-.18,.85,seno);
      float valle = 1. - smoothstep(.0,.085,abs(lungo));
      float cresta = 1. - smoothstep(.0,.056,abs(abs(lungo) - .093));
      float lana = interno * (.002 * cresta - .0025 * valle) + (1. - interno) * .0018 * valle;
      float sbuffo = 1. - smoothstep(.0,.062,abs(lungo + .123));
      float ritiro = smoothstep(-.17,-.075,lungo) * (.002 + .004 * interno);
      dp = piega * (strato == 2. ? verso * lana : verso * (.003 * sbuffo) - asse * ritiro);
    }
    t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
  }
#endif
  // Zip, linguette e tasche condividono il movimento del pannello.
  if (strato == 13. && ((chiV.x >= 15. && chiV.x < 20.) || chiV.x >= 64.)) strato = 0.;
  bool guscio = strato < .5 && ((chiV.x >= 15. && chiV.x < 20.) || chiV.x >= 64.);
#ifndef SNELLA

  if (guscio && chiV.x == 15. && (chiV.w == 0. || chiV.w == 15. || chiV.w == 16.)
      && vVia < 5. && x > .27 && x < .57 && y > 1.035 && y < 1.38 && cella(215).y >= 0.) {
    vec4 perno = cella(position.x < 0. ? 193 : 192);
    // Braccio e avambraccio condividono il perno. Riusa la matrice di
    // pelle per ritrovarlo in posa, senza rileggere le due ossa.
    vec4 punto = vec4(perno.xyz,1.);
    vec3 centro = vec3(dot(a,punto),dot(b,punto),dot(c,punto));
    float raggio = distance(t,centro);
    float quota = perno.y;
    float angolo = perno.w;
    float distanza = vVia;
    // Nella taglia piccola la piega molto chiusa perde volume.
    // Sul taglio adulto si raccoglie la stoffa verso il perno.
    float adulto = smoothstep(1.18,1.23,quota);
    float piega = smoothstep(.55,1.55,angolo) * (1. - smoothstep(2.5,5.,distanza));
    float zona = smoothstep(.27,.30,x) * (1. - smoothstep(.54,.57,x))
               * smoothstep(1.035,1.06,y) * (1. - smoothstep(1.35,1.38,y));
    float presa = mix(-.09 * (1. - smoothstep(.029,.068,raggio)),
                       .055 * (1. - smoothstep(.015,.112,raggio)), adulto);
    float raccolta = piega * zona * presa;
    t = mix(t,centro,raccolta);
  }
#endif
  bool calzone = strato == 3. && chiV.x >= 25. && chiV.x < 30.;
  if (strato < 2.5) {
#ifndef SNELLA

    if (guscio && chiV.x == 15. && chiV.w < 31.5 && vVia < 8. && y > 1.07 && y < 1.54
        && (position.z < -.02 || x > .245 || (x > .105 && position.z < .058 && y < 1.38)) && cella(215).y == -5.) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 sp = cella(196+lato);
      vec4 go = cella(192+lato);
      float sx = abs(sp.x);
      float sy = sp.y;
      float gy = go.y;
      float alza = sp.w;
      float angolo = go.w;
      float retro = position.z;
      float distanza = vVia;
      float pieno = chiV.w;
      float tiro = smoothstep(-.68,.37,alza);
      float piega = smoothstep(.18,1.58,angolo);
      float fine = (1. - smoothstep(4.,8.,distanza)) * (pieno == 15. ? .62 : 1.)
                 * smoothstep(1.07,1.13,y) * (1. - smoothstep(1.46,1.54,y));
      float ala = smoothstep(.0,.085,x) * (1. - smoothstep(.16,.245,x))
                * (1. - smoothstep(-.105,-.02,retro));
      float linea = y - sy + .113 + .52*(sx-x) - .052*tiro
                  + .72*(x-.11)*(x-.11) + .019*(piega-.5);
      float presa = fine * ala * (.0016 + .0032*tiro + .0013*piega);
      float dorso = presa * (1. - smoothstep(.0,.072,abs(linea)) - .64*(1. - smoothstep(.0,.063,abs(linea+.074))));
      float braccio = smoothstep(.245,.31,x) * (1. - smoothstep(.49,.545,x));
      float asse = y - gy - .91*(abs(go.x)-x);
      vec3 dp = vec3(0.,0.,-dorso);
      if (x < .245) {
        // Derivata di cresta e gola del dorso. La pendenza segue la
        // curva del taglio e sfuma con la stessa presa del tessuto.
        float r = linea/.072;
        float s = (linea+.074)/.063;
        float pendenza = 6.*presa*(.64*s*max(0.,1.-abs(s))/.063
                                  - r*max(0.,1.-abs(r))/.072);
        // Il pannello cede in diagonale sotto il braccio basso.
        // Un solo profilo a S con estremi piatti, chiuso prima del petto.
        float fianco = fine * smoothstep(.105,.157,x) * (1.-smoothstep(.19,.235,x))
                     * smoothstep(-.152,-.065,retro) * (1.-smoothstep(.003,.058,retro));
        float centro = 1.164 + .061*tiro - .025*piega - .46*retro - .84*retro*retro;
        float q = (y-centro)/.092;
        float arco = max(0.,1.-q*q);
        float forzaLato = fianco*(1.-.56*tiro+.22*piega);
        float piegaLato = .0011-.0068*q;
        float fiancoX = forzaLato*arco*arco*piegaLato;
        float salita = forzaLato*arco*(-.0068*arco-4.*q*piegaLato)/.092;
        float verso = sign(position.x);
        dp.x += verso*fiancoX;
        // La fodera e la faccia esterna hanno normali opposte.
        vec3 grad = vec3(verso*(-.52+1.44*(x-.11)),1.,0.) * (-normal.z*pendenza)
                  + vec3(0.,1.,.46+1.68*retro) * (normal.x*verso*salita);
        grad -= normal*dot(normal,grad);
        nn -= vec3(dot(a.xyz,grad),dot(b.xyz,grad),dot(c.xyz,grad));
      }
      if (braccio > 0.) {
        vec3 u = normalize(go.xyz-sp.xyz+vec3(0.,1e-6,0.));
        vec3 q = position-go.xyz;
        float lungo = dot(q,u);
        vec3 raggio = q-lungo*u;
        float diagonale = lungo + .20*retro;
        float colmo = 1. - smoothstep(.0,.084,abs(diagonale+.152-.035*tiro));
        float coste = 1. - smoothstep(.0,.051,abs(abs(diagonale)-.077));
        float forza = fine * braccio * (1. - smoothstep(.085,.15,abs(asse)))
                    * (.032*tiro*colmo + .032*piega*coste);
        dp += raggio*forza;
      }
      t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
    }
    // Solo il pannello posteriore del guscio da pista. La vita ruota
    // con le due anche. La presa si allenta in seduta e in allaccio.
    if (guscio && chiV.x == 15. && chiV.w < 31.5 && vVia < 8. && y < 1.35
        && position.z < -.02 && x < .215 && cella(215).y == -5.) {
      vec4 anca = cella(212);
      float altra = cella(213).w;
      float carico = clamp(3.1*(anca.w-altra),-1.,1.);
      float attiva = 1.-smoothstep(1.78,1.92,max(anca.w,altra));
      float forza = attiva * (1.-smoothstep(4.,8.,vVia)) * (chiV.w == 15. ? .58 : 1.)
                  * (1.-smoothstep(.15,.215,x));
      float latoCorto = position.x*carico;
      float raccolta = (y-1.063-.37*latoCorto-.086*abs(carico))/.112;
      float ruga = max(0.,1.-raccolta*raccolta);
      float tensione = forza*smoothstep(.02,.14,-position.z)*(.0085+.0009*abs(carico));
      float profondita = tensione*ruga*ruga;
      float derivata = -4.*tensione*raccolta*ruga/.112;
      // Il centro segue il bacino. All'esterno la tela risale prima
      // del giro coscia. Lascia libero il taglio stretto della tavola.
      float coda = forza * smoothstep(.080,.133,-position.z) * smoothstep(.086,.096,anca.x)
                 * (1.-smoothstep(.705,1.15,y));
      float angoloCoda = smoothstep(.070,.168,x);
      float dy = coda*(-.030+.032*angoloCoda-.003*smoothstep(.807,.883,y)+.035*latoCorto);
      float dz = coda*.043*(1.-angoloCoda)*(1.-smoothstep(.88,1.055,y))-profondita;
      vec3 scarto = vec3(0.,dy,dz);
      t += vec3(dot(a.xyz,scarto),dot(b.xyz,scarto),dot(c.xyz,scarto));
      vec3 gradiente = vec3(-.37*carico,1.,0.)*(-normal.z*derivata);
      gradiente -= normal*dot(normal,gradiente);
      nn -= vec3(dot(a.xyz,gradiente),dot(b.xyz,gradiente),dot(c.xyz,gradiente));
    }
#endif
    if (x > .34 || y > 1.06) return;
    w = 1. - smoothstep(.80, 1.06, y);
    w *= w * (strato < .5 ? 1. : strato < 1.5 ? .6 : .55);
    m = cella(216); giro = m.w;
    if (guscio) {
      // Il bordo abbraccia il bacino. Davanti risale con la coscia,
      // dietro il lembo è più lungo. Al centro della zip pesa ogni anca.
      float lato = smoothstep(-.072,.072,position.x);
      float angolo = mix(cella(213).w,cella(212).w,lato);
      float piega = smoothstep(.16,1.56,angolo);
      float fronte = smoothstep(-.038,.106,position.z);
      float bordo = 1. - smoothstep(.795,1.045,y);
      float alza = piega * fronte;
      float coda = 1. - smoothstep(-.116,.035,position.z);
      vec3 p = position;
      p.x *= 1. + bordo * (.021 + .033 * piega);
      p.y += bordo * (.077 * alza - .014 * coda - .007);
      p.z += bordo * (.039 * alza + .008 * fronte + .002 * coda);
      // Il bacino porta l'elastico. Verso il petto si torna alla posa
      // originale, così la cerniera e gli inserti seguono la stessa curva.
      vec3 bacino = dalBacino(p);
      t = mix(t,bacino,bordo * (.29 + .31 * piega + .32 * fronte));
#ifndef SNELLA

      if (chiV.x == 15. && (chiV.w == 0. || chiV.w == 15. || chiV.w == 16.)
          && position.z < 0. && y < 1.01 && cella(215).y >= 0.) {
        vec4 sinistra = cella(212), destra = cella(213);
        float comuneAnche = min(sinistra.w, destra.w);
        float scala = length(cella(1).xyz);
        float quota = sinistra.y;
        float retro = position.z;
        // La taglia piccola appoggia i piedi diversamente. La costa
        // parte più in basso nel modello e ha meno corsa disponibile.
        float piccolo = 1. - smoothstep(.85,.89,quota);
        float seduta = smoothstep(.43,.99,comuneAnche + .32 * piccolo);
        float lembo = (1. - smoothstep(-.123,.0,retro))
                    * (1. - smoothstep(quota - .076,quota + .11,y));
        // La coda del guscio vicino scende già di 14 mm nel taglio (fondo() in
        // abiti-npc-giacca.js). Qui basta la metà di prima: coi due cali interi
        // il bordo entrava fino a 2 mm nella pelle della panca.
        float calo = scala * seduta * lembo * (.007 - .002 * piccolo);
        t.y -= calo;
      }
#endif
      w *= .40; giro *= .52; onda = .58; dentro = .002;
    }
  }
  else if (strato < 3.5) {
    if (y > .46) {
      // Tenere la cintura sul bacino quando la coscia sale. Il pannello
      // scorre sotto la giacca senza trascinare il ginocchio o il sedere.
      if (calzone && y > .57 && position.z > -.06) {
        float piega = smoothstep(.18,1.35,cella(position.x < 0. ? 213 : 212).w);
        float k = piega * smoothstep(.57,.85,y) * smoothstep(-.06,.105,position.z);
        vec3 cintura = position;
        cintura.xz *= .94;
        t = mix(t,dalBacino(cintura),.54*k);
      }
      return;
    }
    w = 1. - smoothstep(.10,.36,y);
    w *= w; m = cella(position.x < 0. ? 219 : 218);
    if (calzone) {
      // Le ghette restano serrate sullo scarpone. Il tessuto libero
      // sopra al gambetto segue l'inerzia di ciascuna gamba.
      w = .52 * smoothstep(.142,.224,y) * (1. - smoothstep(.245,.46,y));
      dentro = .002; onda = .57;
    }
  }
  else if (strato > 4.5 && strato < 5.5) { if (y > .96 || x > .5) return; w = smoothstep(.96, .46, y); w *= w * 2.3; m = cella(216); giro = m.w * .7; dentro = .03; onda = 1.8; }
  else if (strato > 6.5 && strato < 7.5 && chiV.x > 44.5 && chiV.x < 49.5) { float su = cella(221).x, s = clamp((uvp.x - 0.2) / 0.52, 0., 1.), q = clamp((uvp.y - 0.036) / 0.21, 0., 1.); m = cella(217); // alzato: il bordo sbatte, la nuca si gonfia, al colletto è cucito
    w = mix(smoothstep(-.03, -.17, position.z), (.16 + .60 * smoothstep(.34, 0., q) + .42 * smoothstep(.22, .55, q)) * smoothstep(1., .72, q) * sin(3.14159 * s), su); if (su > .5) giro = m.w * smoothstep(1., .6, q); onda = mix(.35, 1.05, su); dentro = mix(.008, .0035, su); testa = su > .5; }
  else return;
  // la fodera del cappuccio guarda dall'altra parte, ma al vento va dove va il fuori: coi versi opposti lo attraversava
  float verso = strato > 6.5 && strato < 7.5 && chiV.x > 44.5 && chiV.x < 49.5 && mod(floor(chiV.x + .5), 5.) > .5 ? -1. : 1.;
  if (w < .002) return; vec3 n = normalize(nn) * verso, aria = nostro(vento) + cella(207).xyz, r = t - (testa ? osso(13, int(chiV.y + .5), vec3(0., 1.6, 0.)) : dalBacino(vec3(0., .9, 0.))); float f = min(length(aria), 16.), an = strato > 2.5 && strato < 3.5 ? atan(x - .11, position.z) : atan(position.x, position.z);
  vec3 d = m.xyz * w * vec3(1., .5, 1.) + giro * min(w, 1.) * vec3(r.z, 0., -r.x) + aria * w * .0007;
  // al vento l'orlo sbatte: due onde che corrono intorno
  float e = w * onda * min(.0095, .0004 + f * .00085), p1 = an * 4. + ora * (3. + f * .75) + chiV.y * 1.7, p2 = an * 7. - ora * (4.5 + f * 1.1) + chiV.y, h = e * (sin(p1) + .55 * sin(p2)), dh = e * (4. * cos(p1) + 3.85 * cos(p2));
  if (guscio || calzone) {
    // Componente radiale comune a fodera e faccia esterna. Usare le
    // normali opposte dei due strati qui aprirebbe la cucitura.
    vec3 locale = vec3(position.x - (calzone ? sign(position.x)*.11 : 0.),0.,position.z);
    vec3 radiale = normalize(vec3(dot(a.xyz,locale),dot(b.xyz,locale),dot(c.xyz,locale)) + 1e-7);
    d *= min(1., (calzone ? .009 : .014) / max(length(d),.00001));
    t += d + radiale * max(h, -dentro - dot(d,radiale));
    vec3 tang = vec3(cos(an),0.,-sin(an));
    nn = normalize(n - vec3(dot(a.xyz,tang),dot(b.xyz,tang),dot(c.xyz,tang)) * dh / (calzone ? .09 : .18));
    return;
  }
  float dn = dot(d, n); t += d - n * dn + n * max(dn + h, -dentro); vec3 g = vec3(cos(an), 0., -sin(an)); nn = verso * normalize(n - vec3(dot(a.xyz, g), dot(b.xyz, g), dot(c.xyz, g)) * dh / (strato > 2.5 && strato < 3.5 ? .09 : .18)); }

// Il punto o del calzone attorno all'anca J: sopra sta col bacino, sotto con la coscia (osso), in mezzo ruota un po' alla volta restando alla stessa distanza dall'anca.
// sopra: 0 il calzone; se no quanto sta staccato chiV lo copre (la giacca). n: la normale a riposo; m: quella girata, tenendo conto di quanto la tela si tende.
vec3 girAnca(int coscia, vec3 J, vec3 o, vec3 n, float sopra, out vec3 m){
  // a riposo fra le due metà c'è una valle di 2-5 cm: piegati la tela si tende e la scavalca. Resta un avvallamento dolce, che si apre solo verso il cavallo
  if (sopra <= 0.) { float ponte = smoothstep(.3, 1.2, max(cella(212).w, cella(213).w)) * smoothstep(.095, .070, abs(o.x)) * smoothstep(.600, .720, o.y) * smoothstep(.90, .84, o.y) * smoothstep(-.005, -.035, o.z);
    float fuori = -.099 + .006 * exp(-o.x * o.x / .0016); n = normalize(mix(n, vec3(o.x * 2., 0., -1.), ponte)); o.z = mix(o.z, min(o.z, fuori), ponte); }
  int y = int(chiV.y + .5); int k3 = coscia * 3; vec4 c0 = texelFetch(ossaT, ivec2(k3, y), 0), c1 = texelFetch(ossaT, ivec2(k3 + 1, y), 0), c2 = texelFetch(ossaT, ivec2(k3 + 2, y), 0);
  mat3 B = transpose(mat3(bA.xyz, bB.xyz, bC.xyz)), C = transpose(mat3(c0.xyz, c1.xyz, c2.xyz));
  mat3 R = transpose(B) * C / max(length(B[1]) * length(C[1]), 1e-6); // la coscia vista dal bacino
  vec4 q = vec4(R[1][2] - R[2][1], R[2][0] - R[0][2], R[0][1] - R[1][0], 0.); q.w = .5 * sqrt(max(1. + R[0][0] + R[1][1] + R[2][2], 1e-4)); q.xyz /= 4. * q.w;
  float seno = max(length(q.xyz), 1e-5), th = 2. * atan(seno, q.w); vec3 asse = q.xyz / seno, r = o - J;
  const float SU = .855, GIU = .60; float u = clamp((SU - o.y) / (SU - GIU), 0., 1.), k = th * u * u * (3. - 2. * u), dk = -th * 6. * u * (1. - u) / (SU - GIU);
  // la tela tesa stringe; il volume sta in mezzo alla natica e gira verso il fianco: se no è un tubo piegato
  // a riposo il dietro è una scatola (piatto fino a 10 cm, poi uno spigolo): teso diventa una natica, un ovale col colmo a 8 cm dal centro. Profilo e luce vengono dallo stesso ovale
  float ax = abs(o.x), pieno = (1. - step(1e-4, sopra)) * smoothstep(.2, 1.6, th) * smoothstep(.22, .55, u) * smoothstep(1., .60, u) * smoothstep(.02, -.095, o.z), v = (ax - .080) / (ax < .080 ? .300 : .135) /* in mezzo la stoffa imbottita fa ponte: il solco è appena accennato */, E = sqrt(max(1. - v * v, .25)), solco = .003 * exp(-ax * ax / .0004);
  vec3 lungo = asse * dot(asse, r), giro = r - lungo; float raggio = max(length(giro), .05), tondo = length(vec2(o.y - J.y, .100)) * E - solco;
  r = lungo + giro * ((sopra > 0. ? 1. + sopra / raggio : 1. - .13 * smoothstep(.2, 1.3, k)) * mix(1., tondo / raggio, pieno)); r.x -= sign(o.x) * .13 * (ax - .080) * pieno;
  vec3 ar = cross(asse, r), sp = ar * dk; float co = cos(k), si = sin(k);
  n = normalize(mix(n, normalize(vec3(sign(o.x) * (v / E * raggio / (ax < .080 ? .300 : .135) - solco * ax / .0002), 0., -1.)), .85 * pieno));
  n -= vec3(0., dot(sp, n) / max(1. + sp.y, .25), 0.);
  m = normalize(B * (n * co + cross(asse, n) * si + asse * dot(asse, n) * (1. - co)));
  return dalBacino(J + r * co + ar * si + asse * dot(asse, r) * (1. - co));
}
// Le due anche insieme: in mezzo si passa da una all'altra
vec3 curvaAnca(vec3 o, vec3 n, float sopra, out vec3 m){
  vec3 n1, n2, q1, q2; float lato = smoothstep(-.05, .05, o.x);
  if (lato > .001) q1 = girAnca(2, vec3(.0905, .895, 0.), o, n, sopra, n1); if (lato < .999) q2 = girAnca(6, vec3(-.0905, .895, 0.), o, n, sopra, n2);
  if (lato <= .001) { m = n2; return q2; } if (lato >= .999) { m = n1; return q1; }
  m = normalize(mix(n2, n1, lato)); return mix(q2, q1, lato);
}
bool daBagno(); // definita in persone-corpo.js, dopo la tabella delle tinte
void accoscia(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chiV.w > 63.5 || dot(a, a) < 1e-9) return;
  float z8 = floor(chiV.z + .5), strato = z8 > 254.5 ? 9. : capoBase(mod(z8, 16.));
  if (strato == 13. && ((chiV.x >= 15. && chiV.x < 20.) || chiV.x >= 64.)) strato = 0.;
  bool giacca = strato < 2.5 && ((chiV.x >= 15. && chiV.x < 20.) || chiV.x >= 64.), calzone = strato == 3. && chiV.x >= 25. && chiV.x < 30.;
  if (!giacca && !calzone) return;
  bool bagno = calzone && daBagno(); // i pantaloncini da bagno: sopra c'è la pelle, non la giacca, quindi la cintola non rientra
  vec3 p = position, d = vec3(0.), g = vec3(0.), cO, cN, oT, oN, oM; float is = p.x < 0. ? 1. : 0., cS = 0., cW = 0., oF = 0., oW = 0.; bool curva = false, orlo = false; // la curva dell'anca, che è il conto più lungo, si scrive una volta sola in fondo: giacca (orlo) e calzoni le passano i loro numeri. Scritta due volte, Windows ci metteva il doppio
  if (giacca) {
    if (p.y > 1.02 || abs(p.x) > .30) return;
    float g0 = cella(212).w, g1 = cella(213).w, anca = smoothstep(.35, 1.45, mix(.5 * (g0 + g1), max(g0, g1), .6)), tanto = smoothstep(1.0, 1.55, .5 * (g0 + g1)), fondo = smoothstep(.93, .79, p.y);
    d.y = tanto * fondo * .064 * smoothstep(-.03, .06, p.z); // davanti l'orlo si ammucchia in grembo: se no pende fra le gambe
    // L'orlo gira tutto sul bacino, non un po' qua e un po' sulle cosce: dove il peso cambiava faceva le punte. Davanti sale a posarsi sulla coscia, calcolando dove passa, e di lato scende morbido.
    float th = max(mix(g1, g0, smoothstep(-.10, .10, p.x)), .8 * min(g0, g1)); th = mix(th, max(g0, g1), .85 * smoothstep(1.95, 2.4, max(g0, g1))); /* seduti a terra sale tutto il davanti: se no spunta sotto la coscia distesa */ float tiene = smoothstep(.45, 1.15, max(g0, g1)) * smoothstep(1.08, .90, p.y);
    if (tiene > .001) {
      float fr = smoothstep(-.01, .15, p.z), sopra = .915 + (.095 - .13 * cos(th)) / max(sin(min(th, 2.2)), .62), cima = .165 + .06 * smoothstep(1.95, 2.5, th), su = cima * tanh(max(sopra - .80, 0.) / cima) * fr * smoothstep(.45, 1.15, th);
      float s = clamp((p.y - .80) / .32, 0., 1.), ramo = (1. - s) * (1. - s) * (1. + s);
      // ogni giacca ha il suo orlo: piegati si raccoglie per tutte attorno a quota .80, sui fianchi un po' di più, se no ci pende una punta
      float corsa = .050 - .024 * smoothstep(.10, .17, abs(p.x)) * smoothstep(-.09, -.03, p.z), alto = mix(p.y, p.y < .85 ? .85 - corsa * tanh((.85 - p.y) / corsa) : p.y, smoothstep(.75, 1.45, max(g0, g1)));
      vec3 q = p; q.y = mix(alto, p.y, smoothstep(.04, .12, p.z)); q.x *= 1. + .05 * fondo * fr; q.y += su * ramo; q.z -= su * .10 * ramo; q.y += .075 * smoothstep(2.45, 2.85, max(g0, g1)) * smoothstep(-.02, .05, p.z) * smoothstep(.93, .80, p.y); // gamba tutta al petto: la punta davanti usciva dietro la coscia
      float solo = max(smoothstep(.4, 1.1, p.x > 0. ? g1 - g0 : g0 - g1), .7 * smoothstep(.8, 1.4, .5 * (g0 + g1))) * smoothstep(1.06, .86, p.y) * smoothstep(.05, .13, abs(p.x)); // una gamba al petto e l'altra distesa: dal lato della distesa il fianco sporgeva oltre la coscia e pendeva a punta, qui si accosta e sale. Con tutte e due piegate (uovo) lo stesso, un po' meno
      float entra = sign(p.x) * max(abs(p.x) - .10, 0.) * .50 * solo * smoothstep(-.12, -.04, p.z); q.x -= entra; q.y += .045 * solo * smoothstep(.93, .80, p.y);
      vec3 qo = dalBacino(q), nr = normalize(normal.xyz), nq = vec3(dot(bA.xyz, nr), dot(bB.xyz, nr), dot(bC.xyz, nr)), mo = cella(216).xyz * .4;
      if (fr < .999) { curva = true; cO = vec3(p.x - entra, alto + .045 * solo * smoothstep(.93, .80, p.y) * smoothstep(-.10, -.01, p.z), p.z); cN = nr; cS = .007 * tanto * fondo + 2e-4; } // dietro e di fianco l'orlo segue la stessa curva dei calzoni: a riposo li copre senza toccarli, quindi li copre anche piegati
      orlo = true; oT = qo; oN = nq; oF = fr; oW = tiene; oM = mo * min(1., .012 / max(length(mo), 1e-5)) * ramo;
    }
  } else {
    vec4 gi = cella(is > .5 ? 195 : 194); float anca = smoothstep(.35, 1.45, cella(is > .5 ? 213 : 212).w), k = bagno ? 0. : smoothstep(.40, 1.45, gi.w);
    if (max(anca, k) < .01) return;
    vec3 n0 = normalize(vec3(p.x - (p.x < 0. ? -.109 : .109), 0., p.z - .006) + 1e-6); /* a raggio dal centro della gamba, non dalla normale: tela, filetti, tasche e toppe si spostano insieme */ float l = p.y - gi.y, av = smoothstep(-.15, .65, n0.z), di = smoothstep(.15, -.65, n0.z);
    // rotula: la sporgenza si spiana e sotto la tela resta piena, se no il ginocchio è una palla infilata su un tubo
    float u = l / .060, v = (l + .115) / .055, eu = exp(-u * u), ev = exp(-v * v);
    d.z -= k * av * (.017 * eu - .010 * ev); g.y -= k * av * (-.017 * eu * u * 2. / .060 + .010 * ev * v * 2. / .055);
    d.x -= k * n0.x * .013 * eu; d.z += k * (1. - n0.z * n0.z) * .030 * exp(-l * l / .0070); // sul fianco la stoffa gira larga: la cucitura fa una curva, non uno spigolo
    // polpaccio: la tela in eccesso si tende. Poco e solo sopra il gambale: più giù c'è lo scarpone e ci entrerebbe
    float q = (p.y - .372) / .052; d.z += k * di * .013 * exp(-q * q);
    // sedere: due glutei tondi col solco in mezzo, e il cavallo che sale fra le cosce invece di fare un ponte piatto
    float ax = abs(p.x), s = (p.y - .775) / .095, es = exp(-s * s), dietro = smoothstep(.0, -.06, p.z), lobo = (ax - .090) / .052, el = exp(-lobo * lobo), solco = exp(-ax * ax / .0011);
    d.z += anca * dietro * es * (.004 * solco - .006 * el); g.x += anca * dietro * es * sign(p.x) * (.004 * solco * 2. * ax / .0011 - .005 * el * 2. * lobo / .052);
    if (!bagno) d.z += anca * smoothstep(.04, -.04, p.z) * (.022 * smoothstep(.855, .90, p.y) + .026 * smoothstep(.785, .855, p.y)); // la cintola sotto la giacca rientra: non deve toccarla da dentro
  }
  if (!orlo) {
  t += vec3(dot(a.xyz, d), dot(b.xyz, d), dot(c.xyz, d));
  if (calzone && !bagno && p.y > .84) { // la cintola resta tutta sul bacino e rientra: a coscia alzata una parte la seguiva e sbucava a scheggia fra giacca e gamba
    float su = smoothstep(.75, 1.25, max(cella(212).w, cella(213).w)) * smoothstep(.86, .93, p.y); if (su > .001) { vec3 q = p; q.xz *= .84 - .22 * smoothstep(.90, 1., p.y); q.y -= .85 * max(p.y - .91, 0.); q.z -= .035 * smoothstep(.90, .98, p.y); t = mix(t, dalBacino(q), su); }
  }
  if (calzone && p.y > .46) { // coscia al petto: la piega viva all'interno, davanti, si arrotonda
    float viva = smoothstep(1.95, 2.35, cella(is > .5 ? 213 : 212).w) * exp(-pow((abs(p.x) - .025) / .035, 2.)) * smoothstep(-.01, .06, p.z) * smoothstep(.46, .60, p.y) * smoothstep(.73, .65, p.y);
    vec3 e = vec3(sign(p.x) * .020, 0., -.034) * viva; t += vec3(dot(a.xyz, e), dot(b.xyz, e), dot(c.xyz, e));
  }
  if (calzone && p.y > .62) { // coscia al petto (chiV è finito a terra): il sedere resta sul bacino, se no gira via con la gamba e da dietro si vede dentro la giacca
    float su = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * mix(smoothstep(.76, .90, p.y), smoothstep(.66, .80, p.y), smoothstep(.075, -.02, p.z));
    if (su > .001) { vec3 q = p; q.xz *= 1. - .22 * smoothstep(.80, .90, p.y); q.z -= .012 * smoothstep(.95, .80, p.y); t = mix(t, dalBacino(q), su); }
    float cav = smoothstep(1.95, 2.45, max(cella(212).w, cella(213).w)) * smoothstep(-.06, .08, p.z) * smoothstep(.24, .05, abs(p.x)) * smoothstep(.66, .84, p.y); // il cavallo davanti rientra fra le cosce: se no pende sotto a grinze
    if (cav > .001) t = mix(t, dalBacino(vec3(p.x * .95, p.y + .03, p.z * .55)), .7 * cav);
  }
  if (abs(g.y) + abs(g.x) > 1e-4) nn = normalize(normalize(nn) - normalize(vec3(a.y, b.y, c.y)) * g.y * .8 - normalize(vec3(a.x, b.x, c.x)) * g.x * .8);
  if (calzone && p.y > .46) { // il sedere: una curva vera attorno all'anca, non la media fra bacino e coscia, che lo schiacciava e faceva punte
    float th = max(cella(212).w, cella(213).w), w = smoothstep(.30, .85, th) * smoothstep(.46, .58, p.y) * smoothstep(.055, -.015, p.z);
    if (w > .001) { curva = true; cO = p + d; cN = normalize(normalize(normal.xyz) - vec3(g.x, g.y, 0.) * .8); cW = w; }
  }
  }
  if (curva) { vec3 m, q = curvaAnca(cO, cN, cS, m); if (orlo) { oT = mix(q, oT, oF); oN = mix(m, normalize(oN), oF); } else { t = mix(t, q, cW); nn = normalize(mix(normalize(nn), m, cW)); } }
  if (orlo) { t = mix(t, oT + oM, oW); nn = normalize(mix(normalize(nn), oN, oW)); }
}
void posa(out vec4 a, out vec4 b, out vec4 c){ a = b = c = vec4(0.); int y = int(chiV.y + .5); for (int k = 0; k < 4; k++) if (pesi4[k] > .003) riga3(int(ossa4V[k] + .5) * 3, y, pesi4[k], a, b, c);
#ifndef SNELLA
  battito(a,b,c);
#endif
  // il livello di dettaglio mostrato sta nell'ultima casella della riga: [adesso, prima, quanto e' entrato, 1]
  vec4 li = texelFetch(ossaT, ivec2(215, y), 0); float L = floor(chiV.w / 32. + .01); vDis = 2.; if (li.w > .5) { if (abs(L - li.x) < .5) vDis = li.z >= .99 ? 2. : li.z; else if (abs(L - li.y) < .5 && li.z < .99) vDis = -max(li.z, .02); else a = b = c = vec4(0.); }
  { if (chiV.x > 63.5 || chiV.x > 44.5 && chiV.x < 49.5) { vec4 K = texelFetch(ossaT, ivec2(221, y), 0); if (chiV.x > 63.5 ? K.y < .005 : K.w > .5 && K.y < .52) a = b = c = vec4(0.); } }
  // chiV finisce addosso alla camera svanisce tutto insieme (distanza dall'asse bacino-testa): a pezzi si vedrebbe dentro la testa. La camera si porta nello spazio della persona.
  vec3 pa = osso(0, y, vec3(0., .95, 0.)), pb = osso(13, y, vec3(0., 1.70, .02)), u = pb - pa, q = nostro(cameraPosition - modelMatrix[3].xyz) - pa; vVia = distance(q, u * clamp(dot(q, u) / dot(u, u), 0., 1.)); }

uniform sampler2D tinteT; flat varying vec4 vCopre; flat varying float vPortato, vBianca;

float coperto(vec3 p, float g) {
  float ax = abs(p.x), lm = (ax - .21) * .695 - (p.y - 1.428) * .703, pd = (ax - .21) * .703 + (p.y - 1.428) * .695;
  bool braccio = lm > .015 && pd > -.115;
  if (braccio && p.x < 0.) return lm - .60 * (1. - smoothstep(.03, .30, g));
  if (braccio) return .62 * smoothstep(.46, .74, g) - lm - .02;
  float an = atan(p.x, -p.z), r = max(.10, length(p.xz)), zip = smoothstep(.86, 1., g), su = (p.y - .80) / .72;
  // davanti resta aperto finché la mano non porta su la cerniera
  float lembo = mix(.62, 0., smoothstep(su - .10, su + .22, zip * 1.25)) , fine = 3.1416 - lembo;
  if (an < 0.) return (an + mix(1.35, fine, smoothstep(.20, .42, g))) * r;
  return (mix(-.4, fine, smoothstep(.30, .84, g)) - an) * r;
}
// la forma del cappuccio alzato: la stoffa simulata sulla testa nuda, sulla papalina e sul casco. testa 0 … 1 … 2 passa dall'una all'altra
// xyz = la tela, una fila della griglia dopo l'altra; w, dall'inizio = quanto è lontana la stoffa dal centro della testa. Sedici bit l'uno, centesimi di millimetro, sotto l'ultima persona di tinteT
varying float vEsce;
vec4 alzata(int k) { ivec2 z = textureSize(tinteT, 0); k *= 2; int da = z.y - (22572 + z.x - 1) / z.x; vec4 a = floor(texelFetch(tinteT, ivec2(k % z.x, da + k / z.x), 0) * 255. + .5), b = floor(texelFetch(tinteT, ivec2((k + 1) % z.x, da + (k + 1) / z.x), 0) * 255. + .5);
  vec4 v = vec4(a.xz + a.yw * 256., b.xz + b.yw * 256.); return vec4((v.xyz - 32768.) * 1e-5 + vec3(0., 1.60, -.10), v.w > 65534.5 ? 9. : v.w * 1e-5); }
float esce(vec3 p, float alto) { // di quanto un capello esce dalla tela alzata, in metri
  vec3 d = p - vec3(0., 1.66, -.01); float l = length(d) + 1e-5, fr = alto / .08; int k = int(clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr) + .5);
  ivec2 q = ivec2(int(clamp((atan(d.x, d.z) / 6.28318 + .5) * 40., 0., 39.)), int(clamp(acos(clamp(d.y / l, -1., 1.)) / 3.14159 * 28., 0., 27.)) + k * 28); return l - alzata(q.y * 40 + q.x).w + .008; }
vec3 alzato(ivec2 q, int forma, float testa) {
  q = clamp(q, ivec2(0), ivec2(56, 32)); int k = int(testa), r = ((forma * 3 + k) * 33 + q.y) * 57 + q.x; vec3 a = alzata(r).xyz; float f = testa - float(k);
  return f < .01 ? a : mix(a, alzata(r + 1881).xyz, f); }
vec3 dove(float s, float t, vec3 giu, float su, vec3 a) {
  float k = clamp(su * 1.42 - .42 * t, 0., 1.); k = k * k * (3. - 2. * k);
  vec2 g = giu.yz - vec2(1.540, .016), h = a.yz - vec2(1.540, .016); float fg = atan(g.x, g.y), fh = atan(h.x, h.y); if (fg < .5) fg += 6.28318; if (fh < -.6) fh += 6.28318;
  float rg = length(g), rh = length(h), orlo = mix(smoothstep(0., .035, s) * smoothstep(1., .965, s), 1., smoothstep(.1, .6, su)) * smoothstep(1., .92, t);
  float f = mix(fg, fh, k), r = mix(rg, rh, k) + .030 * sin(3.14159 * k) * (1. - t); // a metà strada la stoffa si gonfia
  vec3 p = vec3(mix(giu.x, a.x, k), 1.540 + r * sin(f), .016 + r * cos(f)); return mix(giu, mix(mix(giu, a, k), p, smoothstep(.02, .16, min(s, 1. - s))), orlo); } // le punte vanno dritte al loro posto: girando attorno al mento la tela si strapperebbe
void copre(inout vec4 p, inout vec3 n, inout vec4 a, inout vec4 b, inout vec4 c) {
  int y = int(chiV.y + .5); vec4 K = texelFetch(ossaT, ivec2(221, y), 0); vPortato = chiV.x > 63.5 ? 1. : 0.; float portato = floor(K.w + .01), alto = (K.w - portato) * .08; vCopre = vec4(K.xy, alto, portato); vEsce = K.x > .45 ? esce(p.xyz, alto) : -1.;
  if (chiV.x > 44.5 && chiV.x < 49.5) {
    if (dot(a, a) < 1e-9) return; // figura spenta: resta tutta in un punto
    vCopre.z = K.x; if (K.x < .002) return;
    float s = clamp((uvp.x - 0.2) / 0.52, 0., 1.), t = clamp((uvp.y - 0.036) / 0.21, 0., 1.); bool dentro = mod(floor(chiV.x + .5), 5.) > .5; vec3 giu = p.xyz;
    vec4 fo = texelFetch(tinteT, ivec2(58, y), 0); // donna e bambino: la testa di ognuno ha la sua misura
    float fr = K.w - portato, testa = clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr); int forma = mod(chiV.w, 32.) == 15. ? 1 : 0, passo = chiV.w > 31.5 ? 4 : 1;
    ivec2 q0 = ivec2(s * 56. + .5, t * 32. + .5); vec3 Pu = alzato(q0, forma, testa), P0 = dove(s, t, giu, K.x, Pu);
    vec3 nn = cross(alzato(q0 + ivec2(passo, 0), forma, testa) - alzato(q0 - ivec2(passo, 0), forma, testa), alzato(q0 + ivec2(0, passo), forma, testa) - alzato(q0 - ivec2(0, passo), forma, testa));
    float l = length(nn); vec3 fuori = normalize(Pu - vec3(0., 1.66, -.01)); nn = l > 1e-8 ? nn / l : fuori; // il verso lo dà la griglia: nelle pieghe non è quello che va via dalla testa
    float k = smoothstep(.25, .9, K.x); P0 += nn * (dentro ? -1. : 1.) * (forma == 1 ? .0046 : .0020 + .0018 * smoothstep(.07, 0., t)) * smoothstep(0., .06, min(min(s, 1. - s) * 2., 1. - t)) * k; vCopre.z = K.x * (dentro ? .5 : 1.);
    float kb = 1. + .24 * fo.y, w = smoothstep(.05, .7, K.x); vec3 q = P0; q.x *= 1. - .045 * fo.x; q.y = 1.66 + (q.y - 1.66) * (1. - .035 * fo.x); q.xz *= kb; q.y = 1.55 + (q.y - 1.55) * kb - .05 * fo.y;
    p.xyz = mix(P0, q, w); n = normalize(mix(n, dentro ? -nn : nn, k) + 1e-4);
    // su, il cappuccio va con la testa; al colletto resta della giacca
    w *= smoothstep(1., .60, t) * smoothstep(0., .16, s) * smoothstep(1., .84, s); int o = 13 * 3; // la testa
    a = mix(a, texelFetch(ossaT, ivec2(o, y), 0), w); b = mix(b, texelFetch(ossaT, ivec2(o + 1, y), 0), w); c = mix(c, texelFetch(ossaT, ivec2(o + 2, y), 0), w);
  } else if (chiV.x > 63.5 && K.y < .999) { // il giubbotto che si infila: largo e mosso finché non è chiuso
    float d = coperto(position, K.y); p.xyz += n * ((.012 + .010 * sin(position.y * 41. + position.x * 23.)) * smoothstep(.16, 0., d) + .006) * (1. - smoothstep(.93, 1., K.y)); }
}
bool daBagno(){ return texelFetch(tinteT, ivec2(54, int(chiV.y + .5)), 0).a > .5; }
bool aMollo(){ return texelFetch(tinteT, ivec2(53, int(chiV.y + .5)), 0).g > .5 && daBagno(); }

void imbianca(vec3 n, inout vec3 t) { float q = texelFetch(ossaT, ivec2(221, int(chiV.y + .5)), 0).z, tipo = mod(chiV.w + .1, 32.) - .1; vBianca = q; if (q < .02 || chiV.w > 63.5 || tipo > 6.5 && tipo < 9.5 || tipo > 19.5) return;
  float su = normalize(n).y, g = .5 + .5 * sin(position.x * 61. + chiV.y) * sin(position.z * 53. + position.x * 17.); t.y += smoothstep(.42, .95, su) * smoothstep(.10, .9, q) * (.0045 + .0075 * g); }

#ifdef USE_BATCHING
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
#endif
#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif
#ifdef USE_FOG
	varying float vFogDepth; varying vec3 vFoschiaDir;
#ifdef MOSSO
	varying vec3 vPosa;
#endif
#endif
#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif
#ifdef USE_MORPHTARGETS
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
#endif
#ifdef USE_SKINNING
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
#endif
#if 0 > 0
	uniform mat4 spotLightMatrix[ 0 ];
	varying vec4 vSpotLightCoord[ 0 ];
#endif
#ifdef USE_SHADOWMAP
	#if 0 > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if 2 > 0
		uniform mat4 directionalShadowMatrix[ 2 ];
		varying vec4 vDirectionalShadowCoord[ 2 ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ 2 ];
	#endif
	#if 0 > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ 0 ];
	#endif
	#if 0 > 0
		uniform mat4 pointShadowMatrix[ 0 ];
		varying vec4 vPointShadowCoord[ 0 ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ 0 ];
	#endif
#endif
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif
#if 0 > 0
	varying vec3 vClipPosition;
#endif
void main() { chiV = floor(chi * 255. + .5); ossa4V = floor(ossa4 * 255. + .5);
#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif
#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif
#if defined( USE_MORPHCOLORS )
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
#endif
#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif
	vec4 oA, oB, oC; posa(oA, oB, oC); vec3 objectNormal = vec3(dot(oA.xyz, normal.xyz), dot(oB.xyz, normal.xyz), dot(oC.xyz, normal.xyz)); vec4 pR = vec4(position, 1.); vec3 nC = normal.xyz; 
#ifndef SNELLA
mimica(pR.xyz, nC);
#endif
copre(pR, nC, oA, oB, oC); objectNormal = vec3(dot(oA.xyz, nC), dot(oB.xyz, nC), dot(oC.xyz, nC)); vec3 vivo = vec3(dot(oA, pR), dot(oB, pR), dot(oC, pR)); float tT = mod(chiV.w + .1, 32.) - .1; if (tT > 7.5 && tT < 8.5 || tT > 19.5) vBianca = cella(221).z; else { bA = cella(0); bB = cella(1); bC = cella(2); snoda(oA, oB, oC, normal.xyz, vivo, objectNormal); drappeggia(oA, normal.xyz, objectNormal, vivo); orla(oA, oB, oC, objectNormal, vivo); accoscia(oA, oB, oC, objectNormal, vivo); imbianca(objectNormal, vivo); } vUvp = uvp; { float z = floor(chiV.z + .5), k = z > 254.5 ? 0. : floor(z / 16. + .001); vCav = k < .5 ? -9. : (k - 8.) / 6.; vChi = vec4(chiV.xy, z > 254.5 ? 255. : z - k * 16., mod(chiV.w + .1, 32.) - .1); if (chiV.x > 63.5) vChi.x -= 49.; } /* nel terzo numero: la mappa del capo + 16 × quanto il punto sta in una piega (8 = piano, 15 = fodera, 0 = capo senza sartoria) */ vRest = position;
vFer = texelFetch(ossaT, ivec2(206, int(chiV.y + .5)), 0);
 if (abs(vChi.w - 8.) < .1) vCav = gMimica;
#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif
#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif
#ifdef USE_SKINNING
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
#endif
vec3 transformedNormal = objectNormal;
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
#endif
#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif
	vec3 transformed = vivo + soffia(); vAlt = transformed.y;
#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif
#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif
#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
      // La coscia che si alza bucherebbe l'orlo della giacca a denti di sega. In cima i calzoni passano sempre dietro: stessa posizione sullo schermo, qualche centimetro più in fondo.
      if (chiV.x > 24.5 && chiV.x < 29.5 || chiV.x < .5 && abs(mod(chiV.w + .1, 32.) - 7.1) < .5) { float k = clamp(.05 - mvPosition.z * .009, .06, mix(.085, .19, smoothstep(24., 45., -mvPosition.z))); // di più, da vicino, finiva dietro anche il davanti della giacca: macchie sull'orlo dei bambini
       
        if (chiV.x > 24.5 && chiV.w < 63.5 && position.y > .52) {
          float piega = smoothstep(.25,1.37,cella(position.x < 0. ? 213 : 212).w);
          k = max(k,.06 + .083 * piega) * (1. - .85 * smoothstep(1.65, 2.1, cella(position.x < 0. ? 213 : 212).w)); // coscia al petto: l'orlo ci si posa sopra davvero, spingerla dietro la tagliava a denti
        }
        k *= min(1., dot(oA.xyz, oA.xyz)); // un bambino è più sottile: a misura sua
        k *= 1. - .9 * smoothstep(.95, .8, dot(oA.xyz, oA.xyz)) * smoothstep(.13, .05, abs(position.x)) * smoothstep(.86, .78, position.y) * smoothstep(.01, -.04, position.z); // e dietro, nel cavallo, resta dov'è: spinto indietro lasciava spuntare il davanti della giacca fra le gambe
        k *= smoothstep(.52,.703,position.y) * (1. - smoothstep(.88,.93,position.y));
        if (chiV.x > 24.5 && mod(floor(chiV.z + .5), 16.) == 13.) k -= .013; // toppe, ghette e zip hanno una maglia più rada della tela: senza questo, sulle pieghe la tela le bucava a macchie
        if (abs(k) > .0001) { vec4 q = projectionMatrix * (mvPosition - vec4(0., 0., k, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; } }
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif
#if 0 > 0
	vClipPosition = - mvPosition.xyz;
#endif
	vViewPosition = - mvPosition.xyz;
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || 0 > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif
	#if ( defined( USE_SHADOWMAP ) && ( 2 > 0 || 0 > 0 || 0 > 0 ) ) || ( 0 > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if 0 > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if 2 > 0
		
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ 0 ].shadowNormalBias * 2.5, 0 );
			vDirectionalShadowCoord[ 0 ] = directionalShadowMatrix[ 0 ] * shadowWorldPosition;
		
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ 1 ].shadowNormalBias * 2.5, 0 );
			vDirectionalShadowCoord[ 1 ] = directionalShadowMatrix[ 1 ] * shadowWorldPosition;
		
	#endif
	#if 0 > 0
		
	#endif
#endif
#if 0 > 0
	
#endif
#ifdef USE_FOG
	vFogDepth = - mvPosition.z; vFoschiaDir = mvPosition.xyz * mat3( viewMatrix );
#ifdef MOSSO
	vPosa = position * length( modelMatrix[ 0 ].xyz );
#endif
#endif
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}