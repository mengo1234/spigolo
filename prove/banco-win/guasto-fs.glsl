#version 300 es
#define varying in
layout(location = 0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
#define gl_FragDepthEXT gl_FragDepth
#define texture2D texture
#define textureCube texture
#define texture2DProj textureProj
#define texture2DLodEXT textureLod
#define texture2DProjLodEXT textureProjLod
#define textureCubeLodEXT textureLod
#define texture2DGradEXT textureGrad
#define texture2DProjGradEXT textureProjGrad
#define textureCubeGradEXT textureGrad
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
#define ALPHA_TO_COVERAGE
#define USE_ENVMAP
#define ENVMAP_TYPE_PMREM
#define ENVMAP_MODE_REFLECTION
#define ENVMAP_BLENDING_NONE
#define ENVMAP_MAX_LOD 5.0
#define ENVMAP_SIZE 256.0
#define DOUBLE_SIDED
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;
#define TONE_MAPPING
#ifndef saturate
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
	return max(vec3(0.),c+n*floor(uPresa.z)*.0011*(1.2-g)); }
vec3 toneMapping( vec3 color ) { return CustomToneMapping( color ); }
uniform float uLineare;
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 linearToOutputTexel( vec4 value ) {
	return sRGBTransferOETF( vec4( mat3( 1.0000,0.0000,-0.0000,-0.0000,1.0000,-0.0000,-0.0000,0.0000,1.0000 ) * value.rgb, value.a ) );
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126, 0.7152, 0.0722 );
	return dot( weights, rgb );
}

#if 2 > 1
#define LUCE_DUE
#endif
#define SENZA_ORME
#define STANDARD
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
float rumore3(vec3 p); // è scritta più sotto, in tabelle-rumore.js

vec4 uFer[4], uFerT[4];
float fH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
#define fN rumore3 // la tabella di tabelle-rumore.js, già nel programma della gente
// x: quanto è bagnato, y: quanto è denso, z: il foro
vec3 ferite(vec3 P){
  vec3 o=vec3(0.);
  for(int i=0;i<4;i++) if(uFer[i].w>0.){
    vec3 q=P-uFer[i].xyz; float R0=uFer[i].w, R=R0*mix(.3,1.,uFerT[i].x), s=uFerT[i].y, cola=uFerT[i].z, tipo=uFerT[i].w;
    if(dot(q,q)>(R0*2.7+cola)*(R0*2.7+cola)) continue;
    float n=fN(P*31.+s)*.5+fN(P*74.+s)*.32+fN(P*190.)*.18, d=length(q);
    float b=tipo>1.5?0.:1.-smoothstep(R*.8,R*1.02,d+(n-.5)*R*1.25), c=tipo>1.5?0.:1.-smoothstep(R*.1,R*.75,d+(n-.5)*R*.7);
    // le colature: rivoli sottili che scendono dal bordo della macchia, ognuno lungo quanto vuole
    float g=-q.y, onda=(fN(vec3(P.y*26.,s,1.))-.5)*.013, r=fN(vec3((q.x+onda)*64.,(q.z+onda)*64.,s)), l=cola*smoothstep(.5,.92,r)+R*.6;
    float rivo=step(0.,g)*(1.-smoothstep(R*.75,R*.95,length(q.xz)))*smoothstep(.56,.66,r-.07*smoothstep(0.,l,g))*(1.-smoothstep(l*.86,l,g)); if(cola>0.){ b=max(b,rivo); c=max(c,rivo*.55); }
    // gli schizzi attorno: gocce rade, più piccole lontano
    vec3 u=P*62.+s, k=floor(u); float caso=fH(k+3.7), lon=d/(R0*2.6), rg=.12+.3*fH(k+9.1); float sp=step(caso,(tipo>1.5?.5:.24)*(1.-lon))*(1.-smoothstep(rg*.7,rg,length(fract(u)-.5-.3*(vec3(fH(k+1.),fH(k+2.),fH(k+5.))-.5)))); b=max(b,sp); c=max(c,sp*.3);
    o.x=max(o.x,b); o.y=max(o.y,c); if(tipo<.5) o.z=max(o.z,1.-smoothstep(.006,.0095,d+(n-.5)*.007));
  } return o; }
vec3 insanguina(vec3 base, vec3 f){ float luce=dot(base,vec3(.3,.5,.2)); vec3 velo=mix(base*vec3(.62,.05,.045),vec3(.30,.008,.010),.6+.2*luce), fondo=vec3(.085,.0015,.0025); return mix(mix(base,mix(velo,fondo,f.y),f.x),vec3(.006,.001,.001),f.z); }
#define tN rumore3
float taglio(vec3 P,float q){ if(q<.5) return -9.; int k=int(q)-1; vec3 a=k==0?vec3(0.4162,1.2299,-0.0192):k==1?vec3(-0.4162,1.2299,-0.0192):k==2?vec3(0.1095,0.4970,0.0163):vec3(-0.1095,0.4970,0.0163),b=k==0?vec3(0.5877,1.0456,0.0809):k==1?vec3(-0.5876,1.0456,0.0809):k==2?vec3(0.1170,0.1016,-0.0145):vec3(-0.1170,0.1016,-0.0145),n=normalize(b-a),d=P-mix(a,b,fract(q)); float s=dot(d,n); if(P.x*a.x<0.||s>.8||length(d-n*s)>(k==0?0.17:k==1?0.17:k==2?0.30:0.30)) return -9.; return s+(tN(P*42.)-.5)*.030+(tN(P*130.)-.5)*.022; }
bool mozzo(vec3 P,vec4 q,out float su){ float s=max(taglio(P,q.y),taglio(P,q.z)); bool suo=q.w>.5; su=s<-8.?0.:1.-smoothstep(.0,.15,abs(s)+(tN(P*26.)-.5)*.09); return suo?s<0.:s>0.; }


#define USE_TANGENTE_DA_UV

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

uniform highp sampler2D ossaT; uniform mediump sampler2DArray rilievo; uniform mediump sampler2DArray masch; uniform mediump sampler2DArray pelli; uniform sampler2D tinteT; uniform sampler2D scritte; uniform float uPassoStampa; uniform float ora;
varying vec2 vUvp; varying vec3 vRest; varying float vCav; flat varying vec4 vChi; flat varying float vDis; flat varying float vVia; varying float vAlt; float gStoffa; float gRuvido, gMetallo, gOcc, gVello; vec3 gNorm; float gAlt; float gDente = 0.;

// 99 punti sul polsino da 355 mm, 150 sulla protezione da 540 mm.
float passoTuta(bool polso, bool anello) {
  return polso && anello ? 355./99. : 3.6;
}

// Filo da 0,60 mm. Copertura, dorso del punto e impronta dell'ago.
// A distanza si conserva la frazione di stoffa coperta dal filo.
vec3 puntoTuta(float d, float lungo, float passo, float px, float py) {
  float fase = abs(fract(lungo/passo)-.5);
  float leggibile = 1.-smoothstep(.16,.47,py/passo);
  float tratto = mix(.74, 1.-smoothstep(.31,.43,fase), leggibile);
  float raggio = .30 + .5*px;
  float striscia = (1.-smoothstep(max(0.,.60-raggio),raggio,d))*min(1.,.60/raggio);
  float filo = striscia*tratto*(1.-smoothstep(1.6,3.8,px));
  float dorso = filo*(1.-.55*smoothstep(.04,.39,fase)*leggibile);
  float ago = striscia*smoothstep(.36,.48,fase)*(1.-smoothstep(.18,.65,max(px,py)));
  return vec3(filo,dorso,ago);
}

// Saia della protezione, coste del polsino e ordito fine. Le frequenze
// sono fisiche anche sui nastri stretti. I due assi sfumano separatamente.
float intreccioTuta(float fase, float passoPixel) {
  return sin(fase*6.2831853)*(1.-smoothstep(.14,.46,passoPixel));
}

vec3 tessutoCucito(vec2 uvPezza, vec3 base, vec3 spalla, vec3 bordo, inout float rilievoPezza, out float ruvidoPezza) {
  float fascia = uvPezza.x * 8.;
  float pezzo = floor(fascia);
  float xP = clamp((fract(fascia) - .02) / .96, 0., 1.);
  float yP = uvPezza.y * 2000.;
  bool polso = pezzo==4., ginocchio = pezzo==5., lamina = pezzo==6.;
  // L'offset di 200 mm distingue la patta della tasca e la linguetta sul polso.
  bool patta = yP>180.;
  bool anello = lamina || (polso && !patta);
  yP -= patta ? 200. : 0.;
  float lunghezza = lamina ? 120. : ginocchio ? 154. : polso ? (patta ? 87. : 40.) : patta ? 44. : 130.;
  float larghezza = lamina ? 540. : ginocchio ? 180. : polso ? (patta ? 28. : 355.) : pezzo==3. ? 19. : 116.;
  float traverso = xP*larghezza;
  float daLato = anello ? 999. : min(traverso,larghezza-traverso);
  float daFondo = min(yP,lunghezza-yP);
  float distanza = min(daLato,daFondo);
  // Derivate sulle coordinate continue, prima di scegliere il lato:
  // la fase salta agli angoli e alle due pieghe del ginocchio.
  vec2 pixelTela = max(vec2(.08), fwidth(vec2(traverso,yP)));
  bool verticale = daLato<daFondo;
  vec3 telaP = polso ? spalla : base;
  if (lamina) telaP = mix(vec3(.029,.033,.042), base, .12);
  if (ginocchio) telaP = base*.90 + vec3(.005);
  // Due file parallele sul perimetro del ginocchio. Le pieghe fra i tre
  // pannelli restano morbide e sono fermate da una singola fila di punti.
  float dP = abs(distanza-(pezzo==3. ? 2.6 : 4.));
  if (ginocchio) {
    dP=min(dP,abs(distanza-8.));
    float snodo = min(abs(yP-46.),abs(yP-108.));
    if (snodo<dP && daLato>8.) { dP=snodo; verticale=false; }
  }
  float pixelP = verticale ? pixelTela.x : pixelTela.y;
  float pixelL = verticale ? pixelTela.y : pixelTela.x;
  float lungoFilo = verticale ? yP : traverso;
  vec3 punto = puntoTuta(dP,lungoFilo,passoTuta(polso,anello),pixelP,pixelL);
  float canale = (1.-smoothstep(.45,1.35+pixelP*.5,dP)) * (1.-smoothstep(1.45,4.,pixelP));
  float profilo = 1.-smoothstep(0.,2.8,distanza);
  telaP *= 1. - .21*canale - .17*profilo - .23*punto.z;
  float risvolto = 1.-smoothstep(.2,1.6,abs(distanza-1.6));
  telaP = mix(telaP, mix(telaP,bordo,.19), risvolto*(polso ? .76 : .24));
  vec3 filato = min(vec3(.78),telaP*1.52+vec3(.047,.052,.059));
  telaP = mix(telaP, filato, punto.x);
  rilievoPezza += .00026*risvolto - .00018*canale + .00033*punto.y - .00012*punto.z;
  float tramaP = yP*(polso ? .27 : .45) + traverso*(polso ? 0. : lamina ? .25 : .14);
  float filoP = intreccioTuta(tramaP, fwidth(tramaP));
  float orditoP = intreccioTuta(traverso,pixelTela.x)*(1.-punto.x);
  telaP *= 1.+filoP*(lamina || polso ? .13 : .055) + .048*orditoP;
  rilievoPezza += filoP*(polso ? .00027 : .00009) + .000035*orditoP;
  ruvidoPezza = (polso ? .91 : lamina ? .67 : ginocchio ? .85 : .81)
    - .085*punto.y + .035*filoP + .018*orditoP;
  return telaP;
}

// Il colore del davanti alla quota y, lungo la lampo: le stesse soglie di giaccaNeve() in giacche-pista.js. Senza modello, come prima.
vec3 davantiPista(float y, int modello, vec3 base, vec3 spalla, vec3 filo) {
  if (modello < 0) return mix(base, spalla, step(1.318, y));
  if (modello > 6) modello -= 7;
  if (modello == 1) return y > 1.383 ? spalla : y > 1.353 ? filo : base;
  if (modello == 2) return y > 1.304 ? filo : y > 1.178 ? spalla : base;
  if (modello == 3) return y > 1.383 ? spalla : base;
  if (modello == 4) return y > 1.304 ? base : spalla;
  if (modello == 5) return y > 1.304 ? base : y > 1.178 ? filo : spalla;
  if (modello == 6) return y > 1.353 && y < 1.383 ? filo : base;
  return base;
}

// Le rifiniture di rifiniture-pista.js. x di traverso 0..1, y in millimetri: ogni 200 mm cambia materiale (CORSIA), a volte ogni 100.
vec3 rifinituraTuta(float x, float y, vec3 base, vec3 spalla, vec3 bordo, vec3 davanti, float gamba,
                    inout float alto, out float ruvido, out float metallo, out float stoffa) {
  float c = floor(y / 100.), l = y - floor(y / 200.) * 200.; vec3 col;
  metallo = 0.; stoffa = 1.; ruvido = .82;
  if (c > 11.5 && c < 13.5) { // automatico brunito: cerchio lucido sul bordo, conca opaca
    float r = l / 10.; col = mix(vec3(.30,.31,.33), vec3(.16,.165,.18), smoothstep(.45,.8,r)); metallo = .85; stoffa = 0.; ruvido = mix(.30,.46,smoothstep(.5,.9,r)); return col; }
  if (c > 13.5 && c < 15.5) { col = vec3(.022,.024,.028); ruvido = .44; stoffa = 0.; return col; }
  if (c > 9.5 && c < 11.5) { // cordino intrecciato
    float t = fract(l / 1.7 + x * 2.), k = smoothstep(.05,.5,t) * smoothstep(1.,.55,t); col = mix(vec3(.018,.02,.025), mix(bordo, vec3(.5), .3) * .8, step(.72, fract(l / 5.1 - x))) * (.6 + .6 * k); ruvido = .78; return col; }
  if (c > 15.5 && c < 17.5) { // lo skipass: carta plastificata, banda di colore, righe e codice
    col = vec3(.80,.82,.84); col = mix(col, vec3(.03,.17,.42), step(48., l)); col = mix(col, vec3(.80,.20,.05), step(44., l) * step(l, 48.));
    float righe = step(12., l) * step(l, 26.) * step(.12, x) * step(x, .88) * step(.45, fract(x * 23. + .6 * sin(x * 61.))); col = mix(col, vec3(.03), righe);
    col = mix(col, vec3(.25), step(.12, x) * step(x, .30 + .25 * step(.5, fract(l * .083))) * step(31., l) * step(l, 41.) * step(.55, fract(l / 5.))); ruvido = .22; stoffa = 0.; return col; }
  if (c > 7.5 && c < 8.5) { // filetto rifrangente: tubolare grigio perla con la costa cucita
    float a = abs(x - .5) * 2.; col = mix(mix(bordo, vec3(.60,.62,.64), .72), base * .55, smoothstep(.62,.80,a)); ruvido = .40; stoffa = .3; alto += .00012 * (1. - a * a); return col; }
  if (c > 18.5) { // linguetta di velcro: nastro scuro, bordo cucito
    float a = min(x, 1. - x) * 20., p = max(.08, fwidth(l)); col = mix(vec3(.030,.033,.040), base, .10); float t = intreccioTuta(l / 1.6, p / 1.6); col *= 1. + .28 * t;
    vec3 u = puntoTuta(abs(a - 2.4), l, 3.4, max(.08, fwidth(x) * 20.), p); col = mix(col, vec3(.16,.17,.19), u.x * .8); alto += .00008 * t + .0003 * u.y; ruvido = .88; return col; }
  // Da qui stoffa: misura del pezzo, distanza dal bordo, due file di punti
  bool tasca = c < 3.5, patta = c > 3.5 && c < 5.5, pattina = c > 5.5 && c < 7.5, pass = c > 8.5 && c < 9.5, orlo = c > 17.5; if (pass || orlo) l = mod(y, 100.);
  float W = tasca ? 138. : patta ? 147. : pattina ? 46. : pass ? 68. : 560., H = tasca ? 150. : patta ? 45. : pattina ? 655. : pass ? 70. : 38.; if (pattina) l *= 3.447;
  vec2 q = vec2(x * W, l), px = max(vec2(.08), fwidth(q)); float dx = orlo ? 999. : min(q.x, W - q.x), dy = min(l, H - l), d = min(dx, dy); bool vert = dx < dy;
  col = orlo ? mix(gamba > .5 ? base : davanti, vec3(.020,.022,.027), gamba > .5 ? .30 : .52) : pass ? mix(davanti, spalla, .5) * .82 : gamba > .5 ? base : davanti * (tasca ? .92 : 1.);
  if (orlo) { float o = intreccioTuta(q.x / 3.1, px.x / 3.1); col *= 1. + .16 * o * (1. - gamba * .6); alto += .00030 * o * (1. - gamba * .6); }
  else if (pass) { // finestra trasparente: la tessera bianca sotto la plastica
    vec2 w = vec2(min(q.x - 10., W - 10. - q.x), min(l - 9., 52. - l)); float f = smoothstep(-.4, .6, min(w.x, w.y)); vec3 v = mix(vec3(.60,.64,.68), vec3(.03,.17,.42), step(38., l)); v = mix(v, vec3(.05), step(.5, fract(q.x / 4.3)) * step(l, 22.) * step(14., l)); col = mix(col, v, f); ruvido = mix(ruvido, .16, f); stoffa = 1. - f; alto -= .0005 * f; if (f > .5) return col; }
  float s1 = abs(d - 2.6), s2 = abs(d - 7.6), s = min(s1, s2); vec3 u = puntoTuta(s, vert ? l : q.x, 3.5, vert ? px.x : px.y, vert ? px.y : px.x);
  float largo = vert ? px.x : px.y, vede = 1. - smoothstep(1.4, 4., largo), canale = (1. - smoothstep(.45, 1.4 + largo * .5, s)) * vede, spigolo = 1. - smoothstep(0., 2.6, d);
  col *= 1. - .22 * canale - .20 * spigolo - .22 * u.z; col = mix(col, min(vec3(.8), col * 1.5 + vec3(.045,.05,.057)), u.x);
  float sa = (q.x + q.y) * .42, tr = intreccioTuta(sa, fwidth(sa)); col *= 1. + .06 * tr; alto += .00005 * tr - .00020 * canale + .00030 * u.y - .00010 * u.z + .0002 * smoothstep(.2, 1.6, d) * (1. - smoothstep(2., 5., d));
  ruvido = .81 + .03 * tr - .08 * u.y; return col;
}


// Le tinte del guardaroba sono da schermo: accese fino in fondo e nere del tutto. Un filato tinto non arriva a tanto.
// Rende poco più di metà della luce anche se è bianco, un ventesimo anche se è nero, e in ogni canale lascia passare un po' degli altri.
vec3 telaVera(vec3 c) {
  c = max(c, vec3(0.)); float l = dot(c, vec3(.2126, .7152, .0722)), m = max(c.r, max(c.g, c.b));
  c = mix(vec3(l), c, .93 - .07 * smoothstep(.25, .9, m));
  float mm = m < .36 ? m : .36 + .40 * (1. - exp(-(m - .36) / .40));
  return c * (mm / max(m, .0001)) * .97 + vec3(.021, .0215, .023);
}
void luceStoffa(inout ReflectedLight luce, vec3 N, vec3 V, float copertura, float ruvido, float pelo) {
  float radente = 1. - saturate(dot(N, normalize(V)));
  float filo = radente * radente * (1. - .45 * radente);
  // Più ritorno sul piumino liscio, meno sul tessuto antistrappo.
  float seta = 1. - smoothstep(.62, .91, ruvido);
  float ks = mix(1., .17 + .20 * seta, copertura);
  luce.directSpecular *= ks;
  luce.indirectSpecular *= ks;
  luce.indirectDiffuse *= 1. + copertura * (.09 + .65 * pelo) * filo;
}


float caso(vec2 p); float onde(vec2 p); vec4 cella(int x); // definite più sotto in persone-corpo.js
// Una fila di cucitura: distanza in mm dalla linea, metri lungo la linea. Torna (filo, solco).
vec2 filaCalzone(float d, float lungo, float pmm){
  float vede = 1. - smoothstep(.8, 2.2, pmm), a = abs(d);
  return vec2(smoothstep(.55 + pmm * .5, .2, a) * step(.34, fract(lungo * 290.)) * vede, smoothstep(1.5 + pmm, .2, a) * (1. - smoothstep(2., 7., pmm)));
}
// Le cuciture sono in una ventina di posti e il compilatore ricopia la funzione in ognuno: chi cuce segna solo dove (la più vicina vince), e cuciVera la disegna una volta, alla fine (persone-corpo.js).
vec4 gCuci = vec4(99., 0., 1., 0.); // mm dalla linea, metri lungo la linea, mm per pixel, quanto si vede
void cuciCalzone(inout vec3 col, float d, float lungo, float pmm, float vic){ if (abs(d - 4.4) < abs(gCuci.x - 4.4)) gCuci = vec4(d, lungo, pmm, vic); }
// Le due file e i loro solchi si fanno insieme, quattro numeri alla volta. I conti sono quelli di filaCalzone.
void cuciVera(inout vec3 col, float d, float lungo, float pmm, float vic){ // cucitura ribattuta: il gradino e due file di punti
  vec3 vede = 1. - smoothstep(vec3(.8, 2., 2.5), vec3(2.2, 7., 9.), vec3(pmm)); vec2 q = abs(d - vec2(2.2, 6.6)); vec4 da = vec2(.55 + pmm * .5, 1.5 + pmm).xxyy, k = clamp((vec4(q, q) - da) / (.2 - da), 0., 1.); k = k * k * (3. - 2. * k);
  k.xy *= step(vec2(.34), fract((lungo + vec2(0., .0017)) * 290.)); float filo = max(k.x, k.y) * vede.x, solco = max(k.z, k.w) * vede.y, g = smoothstep(1.1 + pmm, .1, abs(d)) * vede.z;
  col *= 1. - .40 * g - .13 * solco; col = mix(col, min(vec3(.8), col * 1.5 + .035), filo * .8);
  gAlt += (.00042 * smoothstep(-.6, .6, d) * smoothstep(9., 7., d) - .00026 * solco + .00020 * filo) * vic;
}
// Il colore del taglio in questo punto. Lo usano anche toppe, patte e filetti cuciti sopra, così il disegno non si interrompe. bordo: metri dal confine.
vec3 taglioCalzone(vec3 col, vec3 acc, int modello, float px, out float bordo){
  vec3 p = vRest; float y = p.y; vec2 q = vec2(abs(p.x) - .088 - .029 * clamp((.895 - y) / .8, 0., 1.), p.z + .004); float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), dF = (an - 1.62) * r;
  vec3 scuro = mix(col * .42, vec3(.014, .017, .024), .35); float lu = dot(col, vec3(.3, .55, .15)); vec3 tono = lu < .03 ? col * 1.9 + .012 : col * .70;
  // i tagli: prima il colore, poi ci si cuce sopra
  bordo = 1e3;
  if (modello == 1) { float w = .030 + .020 * smoothstep(.30, .80, y), d = abs(dF) - w; col = mix(col, acc, smoothstep(px, -px, d)); bordo = d; }
  else if (modello == 2) { float d = max(abs(y - .485 - .02 * cos(an * 2.)) - .135, (aa - 1.02) * r); col = mix(col, scuro, smoothstep(px, -px, d) * .85); bordo = d; }
  else if (modello == 3) { float d = abs((an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r) - .0042; col = mix(col, acc, smoothstep(px, -px, d) * step(y, .80)); float w = (an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r; col = mix(col, scuro, smoothstep(-px, px, w - .0042) * smoothstep(px, -px, dF) * .8); } // un filetto che gira dalla tasca davanti al ginocchio di fuori, col fianco scuro
  else if (modello == 4) { float d = y - .440 - .030 * sin(an) - .014 * cos(an); /* chiude il giro: dietro faceva uno scalino */ col = mix(col, scuro, smoothstep(px, -px, d) * .9); col = mix(col, acc, smoothstep(px, -px, abs(d - .009) - .0045)); bordo = d; }
  else if (modello == 5) { float d = abs(abs(dF - .006) - .013) - .0062; col = mix(col, acc, smoothstep(px, -px, d) * smoothstep(.19, .20, y)); bordo = d; }
  else if (modello == 6) { vec2 g = vec2(an * r + p.x * .3, y) * 13.; g += .5 * vec2(onde(g * .5), onde(g * .5 + 7.)); vec2 i = floor(g), f = fract(g); float t = step(f.x * (caso(i) > .5 ? 1. : -1.) + (caso(i) > .5 ? 0. : 1.), f.y), k = caso(i + t * 17.); col = mix(col, tono, step(.45, k) * .75 + step(.82, k) * .25); }
  return col;
}
void calzoniNeve(inout vec3 col, vec3 base, vec3 acc, int modello, float pmm, float vic, float grana){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, giu = clamp((.895 - y) / .8, 0., 1.); vec2 q = vec2(ax - .088 - .029 * giu, p.z + .004);
  float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), px = max(.0004, pmm * .0006); // 0 davanti, +1.57 fuori, -1.57 dentro
  float gamba = smoothstep(.80, .74, y), dF = (an - 1.62) * r, dD = (an + 1.62) * r, dav = smoothstep(1.35, .9, aa), die = smoothstep(1.75, 2.3, aa);
  float bordo; col = taglioCalzone(col, acc, modello, px, bordo);
  if (vic < .01) return; // oltre gli undici metri basta il colore
  // cuciture: fuori, dentro, bordo del taglio
  if (modello != 5) cuciCalzone(col, dF * 1000., y, pmm, vic);
  cuciCalzone(col, -dD * 1000., y, pmm, vic * gamba);
  if (abs(bordo) < .012 && modello != 5) cuciCalzone(col, bordo * 1000., modello == 1 ? y : an * r, pmm, vic);
  // il carré dietro scende al centro; il tassello a rombo sotto il cavallo
  if (aa > 1.5) cuciCalzone(col, (.846 - .030 * smoothstep(.10, .0, ax) - y) * 1000., p.x, pmm, vic);
  float ro = (abs(y - .715) * .55 + max(0., abs(p.z + .01) - .0) * 1. - .058) * 1000.; if (ax < .062 && abs(ro) < 12.) cuciCalzone(col, ro, p.z + y, pmm, vic);
  // le riprese: due per lato, partono dalle cuciture e muoiono prima della rotula
  for (int k = 0; k < 2; k++) { float s = k == 0 ? 1. : -1., t = (1.62 - aa) / .72; if (t < 0. || t > 1.) continue; float d = (y - .490 - s * (.052 - .026 * t)) * 1000. * s; float viv = 1. - smoothstep(.75, 1., t); vec2 c = filaCalzone(d - 2.4, aa * r, pmm); float g = smoothstep(1.2 + pmm, .1, abs(d)) * viv * (1. - smoothstep(2.5, 9., pmm)); col *= 1. - .36 * g; col = mix(col, min(vec3(.8), col * 1.5 + .035), c.x * viv * .75); gAlt += (-.0004 * g + .0011 * exp(-d * d * .006) * viv * step(0., -d)) * vic; }
  // la cucitura del sedere, al centro, e l'ombra del solco quando ci si accoscia
  float piegato = smoothstep(.25, 1.1, cella(p.x < 0. ? 195 : 194).w), seduto = smoothstep(.35, 1.45, cella(p.x < 0. ? 213 : 212).w);
  if (p.z < 0. && y > .68) { if (ax < .012) cuciCalzone(col, p.x * 1000., y, pmm, vic); float o = seduto * exp(-ax * ax / .0009) * smoothstep(.69, .74, y); col *= 1. - .07 * o; gOcc *= 1. - .10 * o; }
  { float sg = seduto * exp(-(y - .640 + .10 * (ax - .10)) * (y - .640 + .10 * (ax - .10)) / .00015) * smoothstep(2.0, 2.6, aa); col *= 1. - .07 * sg; } // la piega sotto il gluteo
  // la stoffa si ammucchia sopra lo scarpone e nel cavo del ginocchio: crinali storti, uno lungo e uno corto
  float st = onde(vec2(an * 2.1 + p.x * 9., y * 9.)), pi = (y + .020 * sin(an * 1.7 + st * 4.) + .016 * st) * 1.;
  float c1 = pow(.5 + .5 * sin(pi * 104. + st * 2.6), 1.7) * smoothstep(.215, .255, y) * smoothstep(.385, .29, y) * smoothstep(.25, .6, onde(vec2(an * 1.3 + 3., y * 26.)) + .25 * die);
  float c2 = pow(.5 + .5 * sin((y + .10 * abs(an - 3.14 * sign(an)) * r * sign(y - .485)) * 118. + st * 1.6), 1.8) * smoothstep(.085, .01, abs(y - .485)) * die * piegato;
  float c3 = pow(.5 + .5 * sin((y - ax * 1.1) * 92. + st * 2.2), 1.9) * smoothstep(.645, .70, y) * smoothstep(.80, .75, y) * dav * smoothstep(.17, .10, ax);
  float c4 = pow(.5 + .5 * sin(atan(ax - .012, y - .690) * 9. + st * 1.6), 2.) * smoothstep(1.9, 2.5, aa) * smoothstep(.16, .05, length(vec2(ax, y - .70))) * seduto * .35; // dal cavallo si aprono a raggiera sul gluteo
  float cr = c4 * .7 + c1 * .8 + c2 + c3 * .8, lontano = 1. - smoothstep(4., 14., pmm); gAlt += cr * .0021 * vic; col *= 1. + (.11 * cr - .055 * (c1 + c2 + c3 + c4 > .02 ? 1. : 0.) * smoothstep(.3, .0, cr)) * lontano;
  // liso su rotula e seduta: più chiaro e più liscio; polvere di neve nelle trame basse
  float liso = max(exp(-dot(vec2(an * r, y - .50), vec2(an * r, y - .50)) / .0032) * step(aa, 1.4), exp(-(y - .74) * (y - .74) / .0036) * die * .8) * (.4 + .6 * grana);
  col = mix(col, col * 1.18 + .008, liso * .55); gRuvido = clamp(gRuvido - .09 * liso, .55, .95);
}

// Le stampe: una per modello. Lavorano sul colore già tagliato, sotto orli, rinforzi e impunture.
void stampaNeve(inout vec3 tela, vec3 base, vec3 spalla, vec3 filo, int modello, bool manica, float sp, float p, float q, float lato, float t, float taglio, float px, float vic, float mil) {
  vec3 r = vRest; float lu = dot(tela, vec3(.3,.55,.15)); vec3 tono = lu < .04 ? tela*1.9+.014 : tela*.66; float giro = atan(r.x, r.z+.01);
  if(modello==0) { // schegge tono su tono, su tutto il capo
    vec2 g = (manica ? vec2(r.z*1.5, (r.y-abs(r.x))*.8) : vec2(giro*.17, r.y))*11.; g += .6*vec2(onde(g*.6), onde(g*.6+5.)); vec2 i = floor(g), f = fract(g); bool su = caso(i)>.5; float k = caso(i+(su ? step(f.x,f.y) : 2.+step(1.-f.x,f.y))*17.);
    tela = mix(tela, tono, step(.45,k)*.8); tela = mix(tela, spalla, step(.86,k)*.9); }
  if(modello==1) for(int k=0;k<3;k++) { float c = sp+.075+.034*float(k); tela = mix(tela, k==1 ? filo : spalla, smoothstep(px,-px,abs(c)-.0125)); } // righe rétro sotto lo sprone
  if(modello==2 && !manica) { float z = abs(fract(giro*3.2)-.5)*.10-.025, c = p-.075+z; tela = mix(tela, base, smoothstep(px,-px,abs(c)-.017)*step(0.,p)*step(q,0.)); tela = mix(tela, filo, smoothstep(px,-px,abs(c+.040)-.007)*step(0.,p)*step(q,0.)); } // zig-zag nella fascia
  if(modello==3 && !manica) { float h = onde(vec2(r.z*13.+r.x*9., r.y*11.))*.7+onde(vec2(r.z*31., r.y*27.))*.3, w = fract(h*9.), fw = max(fwidth(h*9.),.02); tela = mix(tela, mix(tela,filo,.55), smoothstep(.10+fw,.10,min(w,1.-w))*smoothstep(0.,px,taglio)*(1.-smoothstep(.3,.9,fw))); } // curve di livello sui fianchi
  if(modello==5) { float w = fract((manica ? r.y-abs(r.x) : r.y+.55*abs(r.x))*15.), fw = fwidth(r.y)*15.+.01; float k = smoothstep(.5+fw,.5-fw,w)*smoothstep(0.,fw,w); if(manica) tela = mix(tela, tono, k*.55); else tela = mix(tela, spalla, k*step(0.,p)*step(q,0.)); } // sbieco nella fascia di mezzo
  if(modello==6 && !manica && sp<-.05) { vec2 g = vec2(giro*.155+r.y, giro*.155-r.y)*17., f = abs(fract(g)-.5); float e = .5-max(f.x,f.y), pw = max(mil*.017,.012), s = smoothstep(.05+pw,.01,e); tela *= 1.-.30*s*(1.-smoothstep(.05,.2,pw)); gAlt += .0016*smoothstep(.0,.30,e)*vic; } // trapunta a rombi
}
void giaccaNeve(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, bool piuma,
                bool nylon, float millimetri, float vic, float grana, float crespo, float zip) {
  bool manica = vUvp.y > .645;
  float t = manica ? (vUvp.y-.672)*3.322 : (vUvp.y-.027)*1.676;
  // La manica è distesa a partire dalla testa dell'omero. Il davanti
  // del busto ha centro a u=.25, il dietro a .75, i fianchi a 0 e .5.
  float x = 1.-4.*abs(fract(vUvp.x+.25)-.5);
  float lato = 1.-abs(x);
  // Il carré abbraccia le spalle, scende all’ascella e risale sulla schiena.
  float curva = lato*lato;
  // Le due isole UV si incontrano lungo un bordo triangolato.
  // Taglia lo sprone nello spazio di riposo comune, prima della posa.
  float ascella = abs(vRest.x);
  float lungoBraccio = dot(vec3(ascella-.21,vRest.y-1.428,vRest.z),vec3(.692,-.70,.148));
  bool stampa = modello>6; if(stampa) modello-=7;
  bool raglan = modello==2 || modello==5;
  float collo = raglan ? ascella-.130+.58*(vRest.y-1.42)
                       : vRest.y-1.383+.42*ascella;
  // Sotto il braccio la quota quasi non cambia: lì le righe del petto si strappavano in schegge. Sulla manica contano solo i giri attorno al braccio.
  if (!raglan) collo += .16*smoothstep(-.112,-.066,.70*(ascella-.21)+.692*(vRest.y-1.428))*smoothstep(.035,.085,lungoBraccio);
  float sp = min(collo,.137-lungoBraccio)*1.45;
  float daOrlo = manica ? .87-t : t-.085;
  float px = max(.0002, fwidth(sp)*.55);
  float carre = smoothstep(-px,px,sp);
  float orlo = 1.-smoothstep(-px,px,daOrlo);
  float d = min(abs(sp),abs(daOrlo));
  vec3 tela = base;
  float bordo = smoothstep(-px,px,sp+.043)-carre;
  if (modello>=0) {
    // Colori di folla.tinta. Le fantasie 2, 4 e 5 cambiano al petto.
    float p = manica ? sp : t-.495+.102*curva;
    float q = manica ? .60-t+.066*x : t-.66+.13*curva;
    // il modello 4 stampato aveva il confine a profilo di monti: sulle spalle, da dietro, sembrava un bordo strappato. Va dritto, con la sua cucitura.
    float b = smoothstep(-px,px,p), c = smoothstep(-px,px,q);
    float taglio=lato-.60+.14*abs(t-.38)-.092*smoothstep(.15,.55,t);
    // Il quarto laterale si chiude a punta sotto l'ascella. Sopra la spalla
    // le due isole UV hanno un bordo a denti: lì la pezza non deve arrivare.
    taglio-=.9*smoothstep(.66,.80,t);
    float fianco = smoothstep(-px,px,taglio);
    if(modello==1) tela=mix(mix(base,filo,bordo),spalla,carre);
    if(modello==2) {
      tela = manica ? base :
        mix(mix(base,spalla,b),mix(base,filo,(1.-fianco)*(1.-carre-bordo)),c);
    }
    if(modello==3) tela=mix(base,spalla,manica?carre:max(carre,fianco));
    if(modello==4) tela=mix(spalla,base,c);
    if(modello==5) tela=manica?base:mix(mix(spalla,filo,b),base,c);
    if(modello==6) tela=mix(base,filo,bordo);
    if(stampa) stampaNeve(tela,base,spalla,filo,modello,manica,sp,p,q,lato,t,taglio,px,vic,millimetri);
    if(!manica && (modello==2 || modello==4 || modello==5))
      d=min(d,modello==4 ? abs(q) : min(abs(p),abs(q)));
    if(modello==1 || modello==6)
      d=min(d,abs(sp+.043));
    vec3 elastico=manica && (modello==1||modello==3) ? spalla : base;
    tela=mix(tela,modello==4&&!manica?spalla:elastico*(manica?.50:.55),orlo);
    // Due pezze di tessuto da zaino proteggono gomito e avambraccio.
    // Sul busto il rinforzo si restringe sopra la cintura. Conserva
    // le tinte della stessa persona anche dove cambia il livello di dettaglio.
    float linea=manica ? t-.565+.108*x : taglio-.094;
    if(stampa && modello==1) linea=min(linea,-sp-.200); // pezza scura e filetto cominciano sotto l'ultima riga: sopra la velavano e la tagliavano a schegge
    float rinforzo=smoothstep(-px,px,linea)*(1.-orlo);
    float vivo=1.-smoothstep(.013-px,.013+px,abs(linea+.025));
    vec3 scuro = mix(tela*.35, vec3(.012,.019,.032),.42);
    vec3 contrasto = modello==0 ? base : (modello==3 ? spalla : filo);
    if(manica) {
      tela=mix(tela,scuro,rinforzo*.90);
      tela=mix(tela,contrasto,vivo*.91);
    } else {
      tela=mix(tela,scuro,rinforzo*.74);
      tela=mix(tela,contrasto,vivo*.62*(1.-carre)*(1.-orlo));
    }
    if(raglan) {
      // La pezza attraversa il giromanica, senza interrompersi alla cucitura.
      float taglioSpalla = smoothstep(-px,px,sp+.034);
      tela=mix(tela,mix(modello==5?filo:base,spalla,carre),taglioSpalla);
      d=min(d,abs(sp+.034));
    }
    d=min(d,abs(linea));
    col=mix(tela,col,zip);
  }
  float mm = d*(manica?570.:745.);
  float lungo = vUvp.x*(manica?840.:1280.);
  float filtro = 1.-smoothstep(.85,2.1,millimetri);
  float costa = 1.-smoothstep(.35,2.8+millimetri*.38,mm);
  float orditura = min(abs(mm-3.),abs(mm-7.5));
  float solco = 1.-smoothstep(.28,1.3,orditura);
  float punto = solco * (1.-smoothstep(.18,.39,abs(fract(lungo/3.6)-.5))) * filtro;
  float fascia = (1.-smoothstep(2.,11.,millimetri))*(1.-zip);
  // Polsino e orlo hanno una trama più spessa. Nei quarti laterali
  // la stoffa è rinforzata, con luce diffusa sul dritto e ombra al bordo.
  float telaFitta = max(orlo, manica?0.:smoothstep(.72,.955,lato)*(1.-smoothstep(.64,.74,t)));
  float coste = orlo*abs(fract(lungo/3.8)-.5)*filtro;
  float filoInLuce = .00034*punto-.00056*costa-.00022*solco*filtro+.00039*coste;
  gAlt += filoInLuce*fascia*vic;
  gOcc *= 1.-.26*costa*fascia;
  col *= 1.-.070*telaFitta - fascia*(.25*costa+.12*solco*filtro+.25*coste);
  col = mix(col,min(vec3(.84),col*1.49+.046),punto*.77*fascia);
  // Distinguere il rivestimento del piumino dalla saia. La marezzatura
  // è quella che ha già campionato la stoffa, filtrata prima dei riflessi.
  float materiale = piuma ? .785 : (nylon ? .834 : .876);
  float n = mix(.5, grana, 1.-smoothstep(.65,3.,millimetri));
  float piega = (crespo-.5)*(1.-smoothstep(3.,11.,millimetri));
  gRuvido = clamp(materiale+.08*telaFitta+.076*(n-.5)-.082*piega,.65,.95);
  gVello = piuma ? .16 : (nylon ? .22 : .32);
  gStoffa = piuma ? .79 : 1.;
  col *= 1.+(piuma?.135:.082)*piega;
}
void giaccaSvelta(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, float zip) {
  bool manica = vUvp.y > .645;
  float t = manica ? (vUvp.y-.672)*3.322 : (vUvp.y-.027)*1.676;
  // La manica è distesa a partire dalla testa dell'omero. Il davanti
  // del busto ha centro a u=.25, il dietro a .75, i fianchi a 0 e .5.
  float x = 1.-4.*abs(fract(vUvp.x+.25)-.5);
  float lato = 1.-abs(x);
  // Il carré abbraccia le spalle, scende all’ascella e risale sulla schiena.
  float curva = lato*lato;
  // Le due isole UV si incontrano lungo un bordo triangolato.
  // Taglia lo sprone nello spazio di riposo comune, prima della posa.
  float ascella = abs(vRest.x);
  float lungoBraccio = dot(vec3(ascella-.21,vRest.y-1.428,vRest.z),vec3(.692,-.70,.148));
  bool stampa = modello>6; if(stampa) modello-=7;
  bool raglan = modello==2 || modello==5;
  float collo = raglan ? ascella-.130+.58*(vRest.y-1.42)
                       : vRest.y-1.383+.42*ascella;
  // Sotto il braccio la quota quasi non cambia: lì le righe del petto si strappavano in schegge. Sulla manica contano solo i giri attorno al braccio.
  if (!raglan) collo += .16*smoothstep(-.112,-.066,.70*(ascella-.21)+.692*(vRest.y-1.428))*smoothstep(.035,.085,lungoBraccio);
  float sp = min(collo,.137-lungoBraccio)*1.45;
  float daOrlo = manica ? .87-t : t-.085;
  float px = max(.0002, fwidth(sp)*.55);
  float carre = smoothstep(-px,px,sp);
  float orlo = 1.-smoothstep(-px,px,daOrlo);
  float d = min(abs(sp),abs(daOrlo));
  vec3 tela = base;
  float bordo = smoothstep(-px,px,sp+.043)-carre;
  if (modello>=0) {
    // Colori di folla.tinta. Le fantasie 2, 4 e 5 cambiano al petto.
    float p = manica ? sp : t-.495+.102*curva;
    float q = manica ? .60-t+.066*x : t-.66+.13*curva;
    // il modello 4 stampato aveva il confine a profilo di monti: sulle spalle, da dietro, sembrava un bordo strappato. Va dritto, con la sua cucitura.
    float b = smoothstep(-px,px,p), c = smoothstep(-px,px,q);
    float taglio=lato-.60+.14*abs(t-.38)-.092*smoothstep(.15,.55,t);
    // Il quarto laterale si chiude a punta sotto l'ascella. Sopra la spalla
    // le due isole UV hanno un bordo a denti: lì la pezza non deve arrivare.
    taglio-=.9*smoothstep(.66,.80,t);
    float fianco = smoothstep(-px,px,taglio);
    if(modello==1) tela=mix(mix(base,filo,bordo),spalla,carre);
    if(modello==2) {
      tela = manica ? base :
        mix(mix(base,spalla,b),mix(base,filo,(1.-fianco)*(1.-carre-bordo)),c);
    }
    if(modello==3) tela=mix(base,spalla,manica?carre:max(carre,fianco));
    if(modello==4) tela=mix(spalla,base,c);
    if(modello==5) tela=manica?base:mix(mix(spalla,filo,b),base,c);
    if(modello==6) tela=mix(base,filo,bordo);

    if(!manica && (modello==2 || modello==4 || modello==5))
      d=min(d,modello==4 ? abs(q) : min(abs(p),abs(q)));
    if(modello==1 || modello==6)
      d=min(d,abs(sp+.043));
    vec3 elastico=manica && (modello==1||modello==3) ? spalla : base;
    tela=mix(tela,modello==4&&!manica?spalla:elastico*(manica?.50:.55),orlo);
    // Due pezze di tessuto da zaino proteggono gomito e avambraccio.
    // Sul busto il rinforzo si restringe sopra la cintura. Conserva
    // le tinte della stessa persona anche dove cambia il livello di dettaglio.
    float linea=manica ? t-.565+.108*x : taglio-.094;
    if(stampa && modello==1) linea=min(linea,-sp-.200); // pezza scura e filetto cominciano sotto l'ultima riga: sopra la velavano e la tagliavano a schegge
    float rinforzo=smoothstep(-px,px,linea)*(1.-orlo);
    float vivo=1.-smoothstep(.013-px,.013+px,abs(linea+.025));
    vec3 scuro = mix(tela*.35, vec3(.012,.019,.032),.42);
    vec3 contrasto = modello==0 ? base : (modello==3 ? spalla : filo);
    if(manica) {
      tela=mix(tela,scuro,rinforzo*.90);
      tela=mix(tela,contrasto,vivo*.91);
    } else {
      tela=mix(tela,scuro,rinforzo*.74);
      tela=mix(tela,contrasto,vivo*.62*(1.-carre)*(1.-orlo));
    }
    if(raglan) {
      // La pezza attraversa il giromanica, senza interrompersi alla cucitura.
      float taglioSpalla = smoothstep(-px,px,sp+.034);
      tela=mix(tela,mix(modello==5?filo:base,spalla,carre),taglioSpalla);
      d=min(d,abs(sp+.034));
    }
    col=mix(tela,col,zip);
  }
}


void bottoncino(inout vec3 col, vec2 q, float r, vec3 tinta, float vic){ // q metri dal centro: disco col bordo e quattro fori
  float l = length(q) / r; if (l > 1.6) return; float w = max(fwidth(l), .02), k = smoothstep(1. + w, 1. - w, l); vec2 f = abs(q) / r - .24;
  col = mix(col * (1. - .30 * smoothstep(1.6, 1., l)), tinta * (.80 + .35 * smoothstep(.62, .80, l)) * (1. - .75 * smoothstep(.16 + w, .16 - w, length(f))), k); gRuvido = mix(gRuvido, .34, k); gStoffa *= 1. - k; gAlt += .0011 * smoothstep(1.05, .85, l) * vic;
}
void collettoGente(inout vec3 col, bool fiocco, float pmm, float vic){ // colletto e farfallino veri: solo impuntura e tela
  if (fiocco) { float ax = abs(vRest.x), rigo = sin(vRest.x * 9000. + vRest.y * 5200.); col = vec3(.36, .020, .034) * (.86 + .20 * onde(vRest.xy * 190.)) * (1. - .35 * smoothstep(.016, .008, ax) * step(.0078, ax)); gAlt += .00004 * rigo * vic; gRuvido = .46; return; }
  float d = (vUvp.y - 0.982) * 3333.3; if (d < 14.) cuciCalzone(col, d, vRest.x + vRest.z, pmm, vic); col *= 1.04; gAlt += .00005 * sin((vRest.x + vRest.y + vRest.z) * 7000.) * vic * (1. - smoothstep(.2, .6, pmm));
}
void camiciaGente(inout vec3 col, vec3 acc, int capo, float pmm, float vic, bool bretelle){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006), lm = (ax - .21) * .695 - (y - 1.428) * .703 + p.z * .149; bool man = vUvp.y > .645, dav = p.z > 0. && !man;
  if (capo == 3) { // felpa: tascone a marsupio, cordini, e sul petto le barre di un equalizzatore
    if (dav) { float d = max(max(ax - .125 + .10 * smoothstep(1.02, 1.135, y) * .55, y - 1.135), .985 - y); if (abs(d) < .014) cuciCalzone(col, -d * 1000., y + p.x, pmm, vic); if (d < 0.) gAlt += .0012 * vic;
      vec2 q = vec2(p.x / .0135, y - 1.245); float i = floor(q.x), h = .012 + .085 * pow(caso(vec2(i, 3.7)), 1.4) * exp(-i * i * .012); float seg = step(.24, fract((y - 1.245) * 110.)), k = step(abs(i + .5), 8.) * step(.18, fract(q.x)) * step(0., q.y) * step(q.y, h) * mix(seg, .76, smoothstep(2., 5., pmm)); col = mix(col, mix(acc, vec3(.85), .55 * smoothstep(.0, .09, q.y)), k * .92); gRuvido = mix(gRuvido, .48, k);
      float c = abs(ax - .028 - .010 * sin(y * 60. + p.x * 40.) * .4), kc = smoothstep(.0028 + px, .0028 - px, c) * step(1.335 + .02 * step(0., p.x), y) * step(y, 1.47); col = mix(col, vec3(.62) * (.6 + .4 * step(.5, fract(y * 260.))), kc); gAlt += .0014 * kc * vic; }
    return; }
  vec3 tela = col; bool g = capo == 2;
  float refe = sin((vUvp.x + vUvp.y) * 8000.); gAlt += .00005 * refe * vic * (1. - smoothstep(.2, .6, pmm));
  if (dav) {
    // colletto a punte, un gradino sopra la camicia
    float lontano = smoothstep(4., 7., pmm); // da vicino c'è quello vero (colletto-camicia.js)
    float c = max((1.392 + .62 * abs(ax - .052) * step(.052, ax) + 1.25 * max(0., .052 - ax)) - y, .004 - ax), kc = smoothstep(px, -px, c) * lontano;
    // abbottonatura
    if (kc < .5) { if (abs(ax - .016) < .009) cuciCalzone(col, (.016 - ax) * 1000. + 2., y, pmm, vic); gAlt += .0006 * smoothstep(.0165, .0150, ax) * vic; float by = (y - 1.355) / .078, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x, (by - bi) * .078), .0056, vec3(.74, .72, .66), vic); }
    // taschino con la patta: solo dove non passano le bretelle
    if (!g && !bretelle) { vec2 q = vec2(ax - .088, y - 1.262); float t = max(abs(q.x) - .046, max(q.y - .052, -.052 - q.y + .010 * abs(q.x) / .046)), f = y - (1.292 - .012 * (1. - abs(q.x) / .046)); if (abs(t) < .012) cuciCalzone(col, -t * 1000., q.x + q.y, pmm, vic); if (t < 0.) { gAlt += .0007 * vic; if (abs(f) < .010) cuciCalzone(col, f * 1000., q.x, pmm, vic); bottoncino(col, q - vec2(0., .037), .0050, vec3(.74, .72, .66), vic); } }
    col = mix(col * (1. - .42 * smoothstep(.013, 0., c) * (1. - kc) * lontano), tela * 1.06, kc);  gAlt += .0016 * kc * vic;
  } else if (!man && abs(y - 1.392) < .012) cuciCalzone(col, (1.392 - y) * 1000., p.x, pmm, vic); // sprone dietro
  if (man) { if (abs(lm - .425) < .012) cuciCalzone(col, (lm - .425) * 1000., p.z, pmm, vic); if (lm > .425) gAlt += .0009 * vic; } // polsino
  if (g && !man) { // gilet: scollo a V, giro manica, dietro raso con la martingala
    float v = ax - max(0., (y - 1.165) * .42), giro = mix(.178, .128, smoothstep(1.22, 1.44, y)) - ax, d = dav ? min(v + .0005 * step(y, 1.165) * 40., giro) : giro, k = smoothstep(-px, px, d); if (y < 1.165) { d = giro; k = smoothstep(-px, px, d); }
    float sp = abs(fract((ax + y) * 95.) - .5) * 2., nt = 1. - smoothstep(1.5, 4., pmm); vec3 panno = acc * (dav ? .86 + .22 * mix(.5, sp, nt) + .16 * onde(p.xy * 300.) : .72); col = mix(col * (1. - .28 * smoothstep(-.010, 0., d) * (1. - k)), panno, k); gAlt += (.0021 * k + (dav ? .00010 * sp * k : 0.)) * vic; gRuvido = mix(gRuvido, dav ? .90 : .50, k);
    if (k > .5) { if (d < .012) cuciCalzone(col, d * 1000., y, pmm, vic);
      if (dav) { if (y < 1.165 && p.x > -.004 && p.x < .012) cuciCalzone(col, (p.x - .002) * -1000., y, pmm, vic); float by = (y - 1.140) / .048, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x + .006, (by - bi) * .048), .0068, vec3(.46, .40, .30), vic);
        float ty = y - 1.075 - .16 * (ax - .09), tx = abs(ax - .092) - .036; float t = max(tx, abs(ty) - .0065); col = mix(col, acc * 1.7 + .012, smoothstep(px, -px, t)); col *= 1. - .5 * smoothstep(.0022 + px, .0008, abs(t)); gAlt += .0008 * smoothstep(px, -px, t) * vic; if (p.x > 0.) { vec2 f = vec2(ax - .094, y - 1.096) / vec2(.015, .014); float fz = max(abs(f.x) - 1. + .35 * f.y, max(-f.y, f.y - 1. + .5 * abs(sin(f.x * 5.)))); col = mix(col, vec3(.72, .70, .66), smoothstep(.06, -.06, fz)); } } // fazzoletto nel taschino
      else { float m = abs(y - 1.095); col = mix(col, acc * 1.05, smoothstep(.013 + px, .013 - px, m)); if (abs(m - .013) < .008) cuciCalzone(col, (.013 - m) * 1000., p.x, pmm, vic); float fb = max(abs(ax - .0) - .014, abs(m) - .017); col = mix(col, vec3(.40, .36, .28), smoothstep(px, -px, abs(fb) - .0022)); } }
    if (dav) { vec2 q = vec2(ax, y - 1.400); float f = max(ax - .050, abs(q.y) - .007 - .30 * ax), kf = smoothstep(px, -px, f) * smoothstep(4., 7., pmm); vec3 raso = vec3(.30, .022, .035) * (.75 + .5 * smoothstep(.0, .05, ax)); col = mix(col, mix(raso, raso * .55, smoothstep(.009, .006, ax)), kf); gAlt += .0032 * kf * vic; gRuvido = mix(gRuvido, .46, kf); } // il farfallino
  }
}
void cuoioGente(inout vec3 col, float pmm, float vic){ // calzoni di cuoio: pattina con quattro bottoni di corno, cuciture chiare, ricamo, lacci all'orlo, ginocchio e seduta lucidi
  vec3 p = vRest, ref = vec3(.50, .43, .25); float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006);
  float lat = p.z + .004, fuori = smoothstep(.13, .15, ax);
  if (p.z > 0.) { float d = max(ax - .072, .845 - y); if (abs(d) < .012 && y < .965) cuciCalzone(col, d * -1000., y + p.x, pmm, vic); if (d < 0. && y < .965) gAlt += .0012 * vic;
    bottoncino(col, vec2(ax - .060, y - .948), .0078, vec3(.36, .27, .17), vic); bottoncino(col, vec2(ax - .060, y - .862), .0078, vec3(.36, .27, .17), vic); // non in un ciclo: una derivata dentro un ciclo, su Windows, fa calcolare tutte le stoffe a ogni punto
    // ricamo: una stella alpina e due rami sulla pattina, uguali sulle cosce
    for (int i = 0; i < 2; i++) { vec2 q = i == 0 ? vec2(ax, y - .902) : vec2(ax - .108, y - .800); float r = length(q), a = atan(q.y, q.x), pe = r - .021 * (.52 + .48 * abs(cos(a * 3.))), k = smoothstep(px, -px, pe) * (.72 + .28 * step(.5, fract(r * 420.)) * (1. - smoothstep(1., 3., pmm))); vec2 b = vec2(abs(q.x) - .038, q.y + .10 * abs(q.x) - .004); float ram = min(abs(b.y) - .0012, length(vec2(mod(b.x + .006, .012) - .006, abs(b.y) - .0055)) - .0032); k = max(k, smoothstep(px, -px, max(ram, abs(b.x) - .017)) * float(i == 0)); col = mix(col, ref, k * .85); col = mix(col, vec3(.45, .28, .04), smoothstep(.0055 + px, .0055 - px, r)); gAlt += .0008 * k * vic; } }
  if (ax > .10) { float s = abs(lat); if (s < .012 && y > .56) cuciCalzone(col, lat * 1000., y, pmm, vic); float z = (y - .50) / .013, k = step(0., z) * step(z, 6.) * step(s, .011); float x1 = abs(abs(fract(z) - .5) * 2. * .011 - s); col = mix(col, ref * 1.1, k * smoothstep(.0014 + px, .0014 - px, x1)); gAlt += .0008 * k * smoothstep(.0020, .0008, x1) * vic; }
  float lucido = smoothstep(.45, .8, onde(p.xy * 14. + p.z * 9.)); gRuvido = clamp(gRuvido - .16 * lucido, .38, .95); col *= .93 + .16 * lucido;
}
vec3 mimeticaGente(vec3 col, vec3 scura){ // macchie da bosco disegnate qui: quattro toni, orlo frastagliato
  vec3 p = vRest; vec2 q = vec2(atan(p.x, p.z + .01) * .17 + p.x * .5, p.y); float f = onde(q * 90.) * .10, a = onde(q * vec2(13., 19.)) + f, b = onde(q * vec2(17., 24.) + 31.) + f, c = onde(q * vec2(24., 33.) + 73.) + f;
  vec3 o = col; o = mix(o, col * 1.75 + vec3(.030, .026, .006), smoothstep(.62, .635, b)); o = mix(o, vec3(.060, .042, .026), smoothstep(.66, .675, a)); return mix(o, scura * .45, smoothstep(.76, .775, c)); }

void divisaGente(inout vec3 col, int strato, float pmm, float vic){ // quel che fa la differenza su una divisa vera: gomiti e spalle trapuntati, mostrine sul collo, nastro col nome, strisce rifrangenti sui calzoni
  vec3 p = vRest, argento = vec3(.52, .55, .58); float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006), lm = (ax - .21) * .695 - (y - 1.428) * .703 + p.z * .149, vede = 1. - smoothstep(2., 6., pmm); bool man = vUvp.y > .645;
  if (strato == 0) {
    float go = max(abs(lm - .335) - .052, abs(p.z + .012) - .075), sp = max(abs(y - 1.405 + .25 * (ax - .10)) - .028, abs(ax - .105) - .050); float zona = man ? smoothstep(px, -px, go) * step(p.z, .02) : p.z > 0. ? 0. : smoothstep(px, -px, sp), n = man ? lm : y;
    float cz = abs(fract(n * 72.) - .5) * 2.; col *= 1. - zona * vede * .34 * smoothstep(.72, 1., cz); gAlt += zona * .0013 * (1. - cz * cz) * vic; if (man && abs(go) < .010 && p.z < .02) cuciCalzone(col, -go * 1000., lm, pmm, vic);
    if (!man && p.z > 0.) {
      float m = max(abs(ax - .046 - .30 * (y - 1.462)) - .0095, abs(y - 1.462) - .016), k = smoothstep(px, -px, m); col = mix(col, argento * (.72 + .4 * step(.5, fract((y + ax) * 420.)) * vede), k); gMetallo = mix(gMetallo, .5, k); gRuvido = mix(gRuvido, .35, k); gAlt += .0012 * k * vic; // mostrine
      vec2 q = vec2(p.x - .088, y - 1.319); float t = max(abs(q.x) - .046, abs(q.y) - .0085), kt = smoothstep(px, -px, t); col = mix(col, col * .45, kt); float le = step(.30, fract(q.x * 150.)) * step(.35, caso(vec2(floor(q.x * 150.), 2.))) * step(abs(q.y), .0042) * step(abs(q.x), .036); col = mix(col, vec3(.66), kt * le * .8 * vede); if (abs(t) < .006) cuciCalzone(col, -t * 1000., q.x + q.y, pmm, vic); } // nastro col nome, illeggibile apposta
  } else { float b = abs(y - .335), k = smoothstep(.0135 + px, .0135 - px, b); col = mix(col, argento * (.86 + .22 * step(.5, fract((ax + p.z + y) * 260.)) * vede), k); gRuvido = mix(gRuvido, .36, k); gStoffa *= 1. - k; if (abs(b - .0135) < .008) cuciCalzone(col, (.0135 - b) * 1000., p.x + p.z, pmm, vic); }
}


varying float vEsce;
flat varying vec4 vCopre; flat varying float vPortato, vBianca;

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
void copreVia(int strato, int tipo) {
  if (vPortato > .5) { if (vCopre.y < .999 && coperto(vRest, vCopre.y) < .006 * sin(vRest.y * 60.)) discard; return; }
  // quello che sta sotto il giubbotto non serve, e muovendosi spunterebbe
  if (vCopre.y > .01 && vCopre.w > .5 && tipo != 8 && tipo != 20 && tipo != 6 && strato != 3 && strato != 12 && !(vChi.x > 24.5 && vChi.x < 44.5) && !(vChi.x > 44.5 && vChi.x < 49.5)) {
    float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703, pd = (ax - .21) * .703 + (vRest.y - 1.428) * .695; bool br = lm > .015 && pd > -.115;
    if ((br ? lm < .46 : vRest.y > .90 && (vRest.y < 1.425 || ax > .105 && vRest.y < 1.53)) && coperto(vRest, vCopre.y) > mix(.035, -.02, step(.995, vCopre.y))) discard; }
  // quello che uscirebbe dalla tela (ricci, pompon, ciuffi, trecce raccolte) resta dentro: si taglia alla distanza vera della stoffa in quella direzione
  if (vEsce > max(0., .70 - vCopre.x) * .15 && vCopre.x > .45 && (tipo == 20 || vChi.x > float(35) - .5 && vChi.x < float(35) + 4.5) && vRest.y > 1.50) discard;
  // sotto il cappuccio alzato i capelli dietro non si vedono: tolti, non bucano la tela
  if (vCopre.x > .82 && tipo == 20 && vChi.x < 9.5 && vRest.z < mix(.062, .030, smoothstep(1.66, 1.74, vRest.y)) + .060 * smoothstep(1.765, 1.80, vRest.y) && vRest.y > 1.40) discard;
}
float rumore3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec3 q = ivec3(i) & 31; vec4 a = mix(texelFetch(scritte, ivec2(q.x + q.z * 32, q.y + 1152), 0), texelFetch(scritte, ivec2(q.x + ((q.z + 1) & 31) * 32, q.y + 1152), 0), f.z); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }

float cas3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float grumi(vec3 p) { return rumore3(p); } // tabelle-rumore.js
// i fiocchi: uno per cubetto, tondo, di misura diversa
float fiocco(vec3 p, float quanti) { vec3 i = floor(p), f = fract(p) - .5; float c = cas3(i + 7.); vec3 o = (vec3(cas3(i + 11.), cas3(i + 23.), cas3(i + 37.)) - .5) * .5; return c < quanti ? smoothstep(.12 + .26 * c / max(quanti, .01), .06, length(f - o)) : 0.; }
float versoPolso(){ return smoothstep(.095, .047, length(vRest - vec3(sign(vRest.x) * .588, 1.046, .081))); } // 1 dove la mano finisce nel braccio
vec4 tinta(float k){ vec4 c = texelFetch(tinteT, ivec2(int(vChi.x + vPortato * 49. + k + .5), int(vChi.y + .5)), 0); c.rgb = pow(c.rgb, vec3(2.2)); return c; }
vec4 cella(int x){ return texelFetch(ossaT, ivec2(x, int(vChi.y + .5)), 0); }
// le pieghe vive (pieghe.js) punto per punto: le stesse che alzano i vertici, qui fanno l'ombra

float cadeCalzone(vec3 p){
  float dx = abs(p.x) - (.088 + .029 * (.895 - p.y) / .8);
  float fondo = p.y - .29 * dx + .16 * p.z * sign(p.x);
  float fianco = p.y - .44 * dx + .15 * p.z;
  float piega = .005 * (1. - smoothstep(.0,.049,abs(fondo - .225)))
              - .0017 * (1. - smoothstep(.0,.031,abs(fondo - .259)));
  float lato = smoothstep(-.06,.08,dx);
  return smoothstep(.14,.18,p.y) * piega
    + .0022 * lato * (1. - smoothstep(.0,.082,abs(fianco - .604)))
    + .0018 * (.3 + .7 * lato) * (1. - smoothstep(.0,.095,abs(p.y + .43 * dx - .355)));
}
float cadeGiacca(vec3 p){
  float x = abs(p.x), s = p.x < 0. ? -1. : 1., st = storto(p * .8) + .35 * s; vec3 q = vec3(x, p.yz) - vec3(.21, 1.428, 0.); float l = dot(q, vec3(.695, -.703, .149)), man = smoothstep(.165, .235, x - max(0., p.y - 1.4) * .5);
  float b = .0070 * smoothstep(.85, .90, p.y) * smoothstep(1.24, 1.08, p.y) * (.35 + .65 * smoothstep(.02, .14, x)) * cresta((p.y + .18 * x * (p.z > 0. ? 1. : -.7)) / .072 + .45 * st);
  float m = .0068 * smoothstep(.06, .16, l) * smoothstep(.50, .44, l) * cresta((l + .030 * sin(atan(q.z, q.x + q.y) + s)) / .066 + .40 * st);
  return mix(b, m, man); }

float viva(int strato, float mor){ int is = vRest.x < 0. ? 1 : 0; vec3 p = vRest; bool ga = strato == 3; float x = abs(p.x), h = 0.; // gamba e braccio passano dalla stessa pSnodo: scritta una volta sola il programma si prepara prima
  vec4 a = cella((ga ? 212 : 196) + is), g = cella((ga ? 194 : 192) + is); if (ga || x > .25) h = pSnodo(p, g.xyz, normalize(g.xyz - a.xyz), cella((ga ? 210 : 208) + is).xyz, g.w, ga ? .080 : .058, mor) * (ga ? 1. : smoothstep(.25, .29, x));
  if (ga) h += pAnca(p, a, mor) * smoothstep(.86, .80, p.y) + (vChi.x > 24.5 && vChi.x < 29.5 ? pGamba(p, vec4(g.xyz, g.w * (1. - .85 * smoothstep(10., 14., length(vViewPosition)))), mor) : 0.);
  else if (x < .34) h += pSpalla(p, a, mor) * smoothstep(.34, .29, x) + pVita(p, cella(214), mor) * smoothstep(.24, .20, x); return h; }
vec4 grezza(float k){ return texelFetch(tinteT, ivec2(int(k + .5), int(vChi.y + .5)), 0); }
vec3 lin(vec4 c){ return pow(c.rgb, vec3(2.2)); }
float caso(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float onde(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec4 a = texelFetch(scritte, (ivec2(i) & 511) + ivec2(0, 1536), 0); vec2 b = mix(a.xz, a.yw, f.x); return mix(b.x, b.y, f.y); }
float norve(vec2 p){ vec2 q = floor(abs(fract(p) - .5) * 17.); float d = q.x + q.y; float s = step(d, 7.5) * step(.5, abs(q.x - q.y)) * step(1.5, abs(d - 4.)) + step(d, .5); return clamp(s + step(abs(d - 8.), .4) * step(q.y, 2.5), 0., 1.); }
// una scritta dell'atlante di marche.js: c centro, larga in metri (l'altezza è un ottavo), p il punto; torna quanto è coperto da scritta e filo
vec2 scritta(int id, vec2 p, vec2 c, float larga){ vec2 q = (p - c) / vec2(larga, larga * .125) + .5; vec2 a = vec2((q.x + float(id % 2)) * .5, 1. - (float(id / 2) + 1. - q.y) / 16.); a.y *= .5; vec2 scalaStampa = vec2(.5, .03125) * (1.-uPassoStampa); vec2 g = textureGrad(scritte, a, dFdx(q)*scalaStampa, dFdy(q)*scalaStampa).rg; return (q.x < .0 || q.x > 1. || q.y < .03 || q.y > .97) ? vec2(0.) : g; }

vec3 fibraCapelli(float trasversale, float lungo, float seme, float dettaglio, float barba, float fili) {
  // Due frequenze per la fibra e la sua guaina. La seconda svanisce
  // appena un pixel copre più di mezzo periodo. Il seme resta solidale
  // alla ciocca anche quando il volto gira o il vento la muove.
  float fase = seme * 2.39996;
  float piega = sin(fase + lungo * (5.3 + 3.9 * barba));
  float u = trasversale * fili * (1.6 + fract(seme * .618) * .6) + piega * .34;
  float passo = fwidth(u);
  float q = dettaglio * (1. - smoothstep(.18, .64, passo));
  if (q < .002) return vec3(1., 0., 0.);
  float fine = 1. - smoothstep(.064, .24, passo);
  float c = u * 6.283185 + fase;
  float nervo = sin(c);
  float linea = sin(2.71 * c + lungo * 2.6);
  float lustro = (nervo * .21 + fine * .105 * linea) * q;
  return vec3(1. + lustro, q * (.24 * cos(c) + fine * .09 * linea), q * (.27 * piega + .16 * nervo));
}


// Diametro dell'iride misurato sulla maglia, circa 13 mm.
// I filamenti scompaiono prima di diventare più piccoli di un pixel.
vec3 irideGente(vec3 pe, vec3 iri, vec2 uv, float distanza, float palpebra) {
  vec2 q = uv - vec2(.2627, .9322);
  float r = length(q);
  float g = dot(pe, vec3(.33));
  float vicino = 1. - smoothstep(1.7, 5., distanza);
  vec3 colore = mix(vec3(dot(iri, vec3(.3, .55, .15))), iri, .86) * (g * 3.0 + .07);
  float px = max(length(fwidth(q)), .0001);
  if (vicino > .01 && r < .022) {
    float luce = .5 + .5 * clamp(q.y * 53., -1., 1.);
    float k = 1. - smoothstep(.00045, .0028, px);
    float a = atan(q.y, q.x + .000001);
    float fase = a * 41. + 2. * sin(11. * a + r * 360.);
    float filamenti = .19 * sin(fase) + .11 * sin(65. * a + r * 437.);
    float corona = 1. - smoothstep(.0003, .0021, abs(r - .011 + .0013 * sin(a * 14.)));
    colore *= 1. + vicino * ((luce - .5) * .34 + k * (filamenti + .11 * corona));
  }
  // Il bianco non è bianco: rosato verso gli angoli, dove si vedono i capillari.
  float angolo = smoothstep(.022, .060, abs(q.x));
  vec3 sclera = pe * mix(vec3(.94, .93, .92), vec3(.80, .62, .58), angolo);
  pe = mix(sclera, colore, 1. - smoothstep(.0175, .0205, r));
  pe = mix(pe, vec3(.004), 1. - smoothstep(.0064, .0078, r));
  pe *= mix(1., .49, smoothstep(.0165, .0195, r) * (1. - smoothstep(.0195, .0225, r)));
  // Palpebra e ciglia fanno ombra sulla metà alta del bulbo, anche da lontano: senza, l'occhio sembra acceso da dentro.
  pe *= mix(.40, 1., smoothstep(-.034, .002, q.y)) * mix(1., .72, angolo);
  return pe * (1. - .27 * vicino * smoothstep(.13, .50, palpebra));
}

// Posizioni sull'atlante condiviso delle tre pelli. Rilievo in metri,
// limitato a fronte e contorno occhi per lasciare inalterate le labbra.
void arcoGente(vec2 uv, float moto, float eta, float distanza,
               inout float alt, inout float ruvido, inout float occ) {
  vec2 p = vec2(abs(uv.x - .5), uv.y) * 1024.;
  float pixel = max(fwidth(p.x), fwidth(p.y));
  if (p.y < 192. || p.y > 338. || p.x > 153.) return;
  float vicino = (1. - smoothstep(1.4, 4.3, distanza)) * (1. - smoothstep(1.2, 4., pixel));
  if (vicino < .001) return;
  float laterale = smoothstep(13., 38., p.x) * (1. - smoothstep(95., 126., p.x));
  float dx = p.x - 71.;
  float arco = p.y - 253. - .006 * dx * dx;
  float ciglio = (1. - smoothstep(2., 10., abs(arco))) * laterale;
  float pal = p.y - 274. - .010 * dx * dx;
  float piega = (1. - smoothstep(.6, 3.2, abs(pal))) * laterale;
  float rughe = smoothstep(.25, 4., abs(moto));
  float f = p.x - 109.;
  float pelle = smoothstep(95., 114., p.x) * (1. - smoothstep(119., 150., p.x));
  float oc = p.y - 296.;
  float lato = pelle * (1. - smoothstep(.4, 2.2, min(abs(oc - .44*f), abs(oc + .24*f + 5.))));
  float corruga = (1. - smoothstep(1., 4., abs(p.x - 10. - (p.y - 239.) * .16))) *
                  smoothstep(208., 237., p.y) * (1. - smoothstep(247., 266., p.y)) * smoothstep(.1, 2., -moto);
  float incavo = .55 * piega + lato * (.36 * eta + .64 * rughe) + corruga * .82;
  alt += vicino * (.00032 * ciglio - .00024 * incavo);
  ruvido += vicino * (.076 * ciglio - .034 * piega);
  occ *= 1. - .08 * vicino * incavo;
}


const vec3 PELLE = vec3(.500, .223, .134); // il collo delle fotografie di pelle, senza l'ombra del mento
// peli: trattini nel verso v, corti e curvi; torna quanto è coperto
float peli(vec2 q, float fitto){ vec2 c = floor(q), f = fract(q); float s = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 1; j++) { vec2 d = vec2(float(i), float(j)), k = c + d; if (caso(k + 3.) > fitto) continue; vec2 e = f - d - vec2(caso(k), caso(k + 17.) * .6); float t = e.y; if (t < 0. || t > 1.1) continue; float cu = (caso(k + 31.) - .5) * .9; s = max(s, smoothstep(.10 * (1.15 - t), .03 * (1.15 - t), abs(e.x - cu * t * t)) ); } return s; }
float segmento(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, r = b - a; return length(q - r * clamp(dot(q, r) / dot(r, r), 0., 1.)); }
vec3 grana(vec2 q){ vec2 a = q * vec2(.80, 4.6) + .13, du = dFdx(q), dv = dFdy(q), m = abs(fract(a) * 2. - 1.); vec3 f1 = textureGrad(pelli, vec3(.05 + .90 * m.x, .020 + .130 * m.y, 0.), du * vec2(1.44, 1.2), dv * vec2(1.44, 1.2)).rgb / vec3(.575, .272, .166); a = q * vec2(2.1, 11.) + .37; m = abs(fract(a) * 2. - 1.); vec3 f2 = textureGrad(pelli, vec3(.05 + .90 * m.x, .020 + .130 * m.y, 1.), du * vec2(3.8, 2.9), dv * vec2(3.8, 2.9)).rgb / vec3(.60, .275, .165); return mix(vec3(1.), clamp(f1, .55, 1.5), .62) * mix(vec3(1.), clamp(f2, .55, 1.5), .42); }
// Chi è a mollo (casella 53: altezza dell'acqua, e se c'è). h = metri sopra l'acqua. La pelle bagnata è più scura e lucida, con gocce ferme e gocce che colano; vicino all'acqua ci ballano i riflessi del sole
// q: metri sulla pelle; giu: verso in cui q.y scende. Dettagli spenti con la distanza, senza derivate
float rete_(vec2 p){ float a = onde(p + vec2(ora * .55, -ora * .32)), b = onde(p * 1.37 + vec2(-ora * .42, ora * .47) + 9.); return pow(clamp(1. - abs(a - b) * 2.3, 0., 1.), 1.7); }
void bagnata(inout vec3 col, float lont, vec2 q, float giu, float stoffa){
  vec4 ac = grezza(53.); if (ac.g < .5 || grezza(54.).a < .5) return;
  float h = vAlt - ac.r * 2., vic = 1. - smoothstep(2.5, 6., lont), m = onde(q * vec2(46., 15.)), u = mix(.42, 1., 1. - smoothstep(.06, .42, h + (m - .5) * .22));
  col = mix(col, col * (stoffa > .5 ? vec3(.62, .64, .67) : vec3(.84, .77, .74)), u); gRuvido = mix(gRuvido, (stoffa > .5 ? .36 : .20) + .16 * onde(q * 90.), u);
  if (vic > .01) { float alt = 0., om = 0.;
    for (int k = 0; k < 2; k++) { float s = k == 0 ? 88. : 185.; vec3 g = vRest * s + float(k) * 7.3, c = floor(g), f = fract(g) - .5; vec2 e = c.xy + c.z * vec2(37., 17.); f -= (vec3(caso(e + 3.), caso(e + 7.), caso(e + 13.)) - .5) * .5; // palline nello spazio, tagliate dalla pelle: tonde dappertutto, anche in cima alla spalla
      float ra = .16 + .16 * caso(e + 19.), si = step(k == 0 ? .55 : .45, caso(e + 31.)), d = length(f) / ra, b = si * sqrt(max(0., 1. - d * d)); alt += b * (k == 0 ? .0011 : .0005); om += si * smoothstep(1.35, .95, d) * smoothstep(.55, 1., d) * .5; }
    { float c = floor(q.x * 34.), z = caso(vec2(c, 5.)), x = q.x * 34. - c - .5 - (z - .5) * .5 + .16 * sin(q.y * 34. + z * 40.) + .07 * sin(q.y * 81. + z * 9.), y = fract(giu * q.y * 1.7 - ora * (.035 + .05 * z) + z * 7.), si = step(.42, z) * (giu < 0. ? smoothstep(1.43, 1.35, vRest.y) + step(1.55, vRest.y) : smoothstep(.03, .10, q.y)), te = 1. - y; // la goccia scende e lascia il rivolo
      float testa = exp(-pow(x / .085, 2.) - pow((te - .03) / .016, 2.)), coda = exp(-pow(x / .05, 2.)) * smoothstep(.02, .05, te) * smoothstep(.62, .06, te); alt += si * (testa * .0014 + coda * .0005); om += si * coda * .25; }
    gAlt += alt * vic * mix(1., .25, stoffa) * smoothstep(-.004, .004, h); col *= 1. - .22 * min(om, 1.) * vic * (1. - stoffa); }
  float orlo = exp(-pow((h - .003) / .0045, 2.)); col *= 1. + .35 * orlo - .28 * smoothstep(.0, -.03, h); gRuvido = mix(gRuvido, .08, orlo); // il filo d'acqua che sale sulla pelle
  vec2 rq = vRest.xy * vec2(62., 44.) + vRest.z * 38.; float ri = rete_(rq + 1.6 * vec2(onde(rq * .35 + ora * .3), onde(rq * .35 - ora * .26 + 5.))); col *= 1. + .26 * ri * smoothstep(.24, .02, h) * smoothstep(-.01, .02, h) * (1. - .6 * smoothstep(5., 16., lont)); // la rete di luce rimandata dall'acqua
}
// la stoffa vera del due pezzi (costume.js): nella prima coordinata c'è la distanza dall'orlo. Maglina a coste sottili, orlo rivoltato con la doppia cucitura, righe da marinaio
void stoffaBagno(inout vec3 col, float lont){
  vec3 p = vRest; float d = vUvp.x * .05, x = abs(p.x); vec4 c0 = grezza(50.); vec3 c1 = lin(c0), c2 = lin(grezza(51.)); bool spalla = p.y > 1.335 || p.z < 0. && p.y > 1.264; if (spalla) d = min(d, .0030);
  float an = p.y < 1.1 ? atan(p.x, p.z) * .150 : atan(p.x, p.z) * .135, y = p.y + .0011 * sin(p.x * 60. + 1.), px = max(fwidth(an), fwidth(y)) * 1000.;
  float r = abs(fract(y / .021) - .5) * .021 - .00525, wr = max(fwidth(y), .0002), righe = smoothstep(-wr, wr, r) * step(.5, c0.a) * (spalla ? 0. : 1.);
  col = mix(c1, c2, righe); float vi = 1. - smoothstep(.35, 1.1, px), co = sin(an * 6283. / 1.15) * .5 + .5, ma = sin(y * 6283. / .9 + 3.14 * step(.5, fract(an * 1000. / 1.15))) * .5 + .5; col *= mix(.93, .84 + .12 * co + .05 * ma, vi); gAlt += (co * .00010 + ma * .00004) * vi;
  float w = max(fwidth(d), .00012), o = smoothstep(.0068 + w, .0068 - w, d) * (spalla ? 0. : 1.); col = mix(col, c1 * .94, o); gAlt += .0005 * smoothstep(.0070, .0058, d) * (spalla ? 0. : 1.); // l'orlo doppio
  float vc = 1. - smoothstep(.0002, .0007, fwidth(d)), pu = step(.32, fract((an + y) * 1000. / 2.6)) * vc; if (!spalla) { float f1 = smoothstep(.00038, .00018, abs(d - .0052)), f2 = smoothstep(.00038, .00018, abs(d - .0036)); col = mix(col, min(vec3(1.), c1 * 1.25 + .03), max(f1, f2) * pu * .8); gAlt -= max(f1, f2) * .00016 * vc; col *= 1. - .28 * smoothstep(.0009, .0, abs(d - .0070)); }
  float gr = (onde(vec2(an * 34., y * 120.)) - .5) * smoothstep(.030, .008, d) * (spalla ? 0. : 1.); gAlt += gr * .0007; col *= 1. + gr * .10; // l'elastico arriccia appena vicino all'orlo
  vec4 fl = grezza(54.); gRuvido = mix(.62, .40, fl.r); col *= 1. - .16 * fl.r; gOcc = 1.; gStoffa = 1.; gVello = .12; bagnata(col, lont, vec2(an, p.y), -1., 1.);
}
void pelleNuda(inout vec3 col, float lont){
  if (vChi.x > .5) { stoffaBagno(col, lont); return; }
  vec4 fl = grezza(54.); bool nuda = fl.a > .5; vec3 p = vRest; float x = abs(p.x), da = 1. - smoothstep(3., 7., lont), sg = p.x < 0. ? -1. : 1.;
  bool brac = x - max(0., p.y - 1.4) * .5 > .20 && p.y > .95; vec3 r0 = vec3(x, p.y, p.z) - vec3(.2104, 1.4281, -.0254), r1 = vec3(x, p.y, p.z) - vec3(.4162, 1.2299, -.0192), o1 = vec3(.720, -.693, .022), o2 = vec3(.633, -.680, .370); float t = min(.2858, dot(r0, o1)), t2 = max(0., dot(r1, o2)); vec3 rr = r0 - o1 * t; r1 -= o2 * t2; if (dot(r1, r1) < dot(rr, rr)) { rr = r1; t = .2858 + t2; } float an = atan(dot(rr, vec3(.711, .703, 0.)), rr.z);
  vec2 q = brac ? vec2(an * .045, t) : p.y < .80 ? vec2(atan(x - .1, p.z) * .06, p.y) : vec2(atan(p.x, p.z) * .16, p.y); // metri sulla pelle
  float orl = (brac ? smoothstep(.548, .47, t) : 1.) * (p.y > 1.4 && !brac ? smoothstep(.0, .035, 1.493 + max(0., .064 - p.z) * .34 - p.y) : 1.); // dove il pezzo finisce torna la tinta di collo e mani
  vec3 liscia = col; float m1 = onde(p.xy * 21. + p.z * 17.), m2 = onde(q * 260. + 3.), chz = onde(p.xy * 95. + p.z * 60.) - .5; col *= 1. + chz * vec3(.05, .11, .11); col *= mix(vec3(1.02, .95, .93), vec3(.99, 1.04, 1.04), m1); col *= .985 + .03 * m2;
  float ro = 0.; if (brac) ro = .8 * exp(-pow((t - .288 + .02 * (m1 - .5)) / .026, 2.)) * smoothstep(-.2, -.95, cos(an)) + .4 * smoothstep(.46, .54, t); else if (p.y < .80) ro = .6 * exp(-pow((p.y - .505) / .030, 2.) - pow((x - .109) / .030, 2.)) * smoothstep(.02, .06, p.z); else ro = .55 * exp(-pow((p.y - 1.44) / .035, 2.)) * smoothstep(.0, .05, p.z) + .4 * smoothstep(.13, .19, x) * smoothstep(1.40, 1.46, p.y); col = mix(col, col * vec3(1.06, .76, .72), clamp(ro * orl, 0., 1.) * .55); // gomiti, ginocchia, spalle più rossi
  { float w1 = smoothstep(.17, .25, x - max(0., p.y - 1.4) * .5) * smoothstep(.96, 1.02, p.y), lx = mix(p.x, sg * (x - .1), smoothstep(.88, .72, p.y)), fa = smoothstep(.35, .65, abs(p.z) / (abs(p.z) + abs(lx) * .75 + 1e-4)), wf = dot(rr, vec3(.711, .703, 0.)), fb = smoothstep(.35, .65, abs(wf) / (abs(wf) + abs(rr.z) + 1e-4));
    vec3 g1 = vec3(1.); if (w1 < .995) g1 = mix(grana(vec2(p.z * 1.02 + 3., p.y)), grana(vec2(p.x, p.y)), fa); if (w1 > .005) g1 = mix(g1, mix(grana(vec2(wf + 1.7, t)), grana(vec2(rr.z + .6, t)), fb), w1); { vec3 gn = cross(dFdx(p), dFdy(p)); float su = smoothstep(.62, .86, abs(gn.y) / max(length(gn), 1e-9)) * step(1.36, p.y); if (su > .01) g1 = mix(g1, grana(vec2(p.x + 5., p.z)), su); } col *= mix(vec3(1.), g1, orl); } // la grana vera della pelle fotografata, da due lati senza cuciture
  float ca = (vCav > -5. ? vCav : 0.) * orl; gOcc = 1. - .30 * smoothstep(.0, .9, ca); col = mix(col, col * vec3(.94, .80, .77), smoothstep(.05, .9, ca) * .5); gRuvido = .56 + .08 * m1;
  if (!brac && p.y < .62 && p.y > .40 && p.z > .0) { // il ginocchio di fronte: la rotula si stacca, con le fossette ai lati, il tendine sotto e due pieghe leggere sopra
    vec2 k = vec2(x - .1095, p.y - .507); float fr = smoothstep(.012, .045, p.z) * (1. - .75 * smoothstep(.3, 1.2, cella(p.x < 0. ? 195 : 194).w)), r = length(vec2(k.x, k.y + 3. * k.x * k.x) / vec2(.030 - .16 * max(0., -k.y), .033)), ro2 = smoothstep(1.25, .70, r), giro = exp(-pow((r - 1.28) / .30, 2.)) * (.12 + .50 * smoothstep(.01, -.03, k.y) + .25 * smoothstep(.2, 1., abs(k.x) / .03));
    vec2 l = vec2(abs(k.x), k.y); float fos = exp(-pow(length((l - vec2(.031, -.010)) / vec2(.011, .022)), 2.)) + .8 * exp(-pow(length((l - vec2(.017, -.044)) / vec2(.009, .013)), 2.)), pie = (exp(-pow((k.y - .040 + k.x * k.x * 9.) / .0016, 2.)) + .7 * exp(-pow((k.y - .050 + k.x * k.x * 7.) / .0014, 2.))) * smoothstep(.030, .008, l.x);
    float om = fr * clamp(.42 * giro + .60 * fos + .22 * pie, 0., 1.); col = mix(col, col * vec3(.74, .61, .57), om * .70); col *= 1. + .07 * fr * ro2; gOcc *= 1. - .25 * om; gAlt += fr * (.0022 * ro2 - .0022 * fos - .0004 * pie); }
  bool petto = !brac && p.y > .95 && p.z > 0.;
  if (petto) { vec2 e = vec2(p.x, p.y - 1.062); float d = length(e * vec2(1.25, .80)), o = smoothstep(.0085, .0020, length((e - vec2(0., .0022)) * vec2(1.05, 1.35))) * smoothstep(.0090, .0060, d); gAlt -= .0034 * smoothstep(.0095, .0020, d); gAlt += .0008 * smoothstep(.006, .0, abs(d - .0105)) * step(1.062, p.y); col *= mix(vec3(1.), vec3(.74, .60, .56), o * .8); gOcc *= 1. - .45 * o; } // l'ombelico
  if (petto && nuda && fl.g < .5) { float d = length(vec2(x - .098, p.y - 1.293)), bo = d + .0016 * (onde(p.xy * 900.) - .5); col = mix(col, col * vec3(.72, .50, .48), smoothstep(.0125, .0095, bo) * .8); gAlt += .0022 * smoothstep(.0042, .0018, d); }
  if (da > .01) { vec2 pq = q * 1150.; float fp = 1. - smoothstep(.35, 1., max(fwidth(pq.x), fwidth(pq.y))); // pori e lentiggini
    if (fp > .01) { vec2 c = floor(pq), f = fract(pq) - .5 - (vec2(caso(c), caso(c + 5.)) - .5) * .6; float po = smoothstep(.36, .05, length(f)) * (.3 + .7 * caso(c + 11.)); gAlt -= po * .00005 * fp; col *= 1. - .10 * po * fp; gAlt += (onde(q * 1900.) - .5) * .00006 * fp; }
    { vec2 nq = q * 62.; vec2 c = floor(nq), f = fract(nq) - .5 - (vec2(caso(c + 2.), caso(c + 8.)) - .5) * .7; float ne = step(.93, caso(c + 41.)) * smoothstep(.10, .05, length(f) * (1.2 + caso(c + 4.))); col = mix(col, col * vec3(.42, .30, .26), ne * da * .8 * (1. - smoothstep(.25, .7, fwidth(nq.x) * 4.))); vec2 lq = q * 210.; vec2 k = floor(lq), g = fract(lq) - .5 - (vec2(caso(k + 2.), caso(k + 8.)) - .5) * .6; float le = step(.80, caso(k + 23.)) * smoothstep(.22, .08, length(g)) * smoothstep(.5, .75, onde(p.xy * 13. + 4.)) * (brac || p.y > 1.30 ? 1. : .2); col = mix(col, col * vec3(.78, .60, .52), le * da * .55); }
    if (nuda && fl.b > .02) { float zo = 0.; vec2 hq = q; if (brac) { zo = smoothstep(.24, .36, t) * (.55 + .45 * cos(an - .8)) * .8; hq = vec2(q.x + q.y * .35, q.y); } else if (p.y < .80) { zo = .8 * smoothstep(.80, .66, p.y); hq = vec2(q.x + .010 * onde(p.xy * 38.) + q.y * .22 * sg, -q.y * 1.25); } else if (p.z > .0) { zo = exp(-pow((p.y - 1.325) / .050, 2.)) * smoothstep(.135, .03, x) + .9 * smoothstep(.024, .006, x) * smoothstep(1.24, 1.15, p.y) + .4 * smoothstep(.05, .01, x) * smoothstep(1.06, .99, p.y); hq = vec2(q.x * 1.0 + sg * (p.y - 1.33) * .5, -p.y); }
      zo *= fl.b; vec2 u = hq * vec2(560., 105.); float fu = 1. - smoothstep(.22, .65, fwidth(u.x)); float pe = max(peli(u, zo * .85), peli(u * 1.23 + 40., zo * .6)); vec3 pc = tinta(5.).rgb * .55; col = mix(col, pc, pe * (p.y < .80 ? .40 : .52) * fu * da); col = mix(col, mix(pc, col, .55), zo * .16 * smoothstep(1.4, 3., lont)); gAlt += pe * .00010 * fu; gRuvido += .1 * pe * fu; } }
  if (brac) { col = mix(liscia, col, orl); gRuvido = mix(.55, gRuvido, orl); gOcc = mix(1., gOcc, orl); gAlt *= orl; } // al polso la stessa tinta liscia della mano: con macchie e pori solo da una parte si vedeva la riga della cucitura
  if (nuda && fl.g > .5 && !brac) { // il due pezzi: sotto zero è stoffa
    float s = 1., zf = smoothstep(-.030, .030, p.z); vec2 a = vec2(x, p.y); if (p.z > 0.) { float te = max(max(1.202 + .026 * smoothstep(.115, .150, x) - p.y, p.y - (1.342 - .030 * smoothstep(.055, .0, x) - .42 * max(0., x - .110))), -1.); s = mix(max(1.226 - p.y, p.y - 1.262), te, zf * 2. - 1.); } else s = max(1.226 - p.y, p.y - 1.262); if (p.y > 1.26 && vCav < -5.) s = min(s, segmento(a, p.z > 0. ? vec2(.098, 1.325) : vec2(.100, 1.262), vec2(.122, 1.540)) - .0055);
    zf = smoothstep(-.075, .075, p.z); float sotto = max(p.y - .968 + .010 * smoothstep(.12, .0, x), mix(.791, .799, zf) + mix(.62, .72, zf) * max(0., x - .030) - p.y); s = min(s, sotto); if (vCav > -5.) { col *= 1. - .30 * smoothstep(.0060, .0, s); s += .0070; } float w = max(fwidth(s), .00025), st = smoothstep(w, -w, s);
    vec4 c0 = grezza(50.); vec3 c1 = lin(c0), c2 = lin(grezza(51.)), sc = mix(c1, c2, smoothstep(-.03, .03, sin((p.x + p.y) * 138.) * .5) * step(.5, c0.a)); float vi = 1. - smoothstep(.3, 1.2, fwidth(q.x) * 1000.), mg = sin(q.x * 5200.) * .5 + .5; sc *= .90 + .10 * mg * vi; float bo = smoothstep(-.0050, -.0042, s), cu = smoothstep(.0006, .0002, abs(s + .0046)) * step(.3, fract((q.x + q.y) * 330.)); sc = mix(sc, c1 * .86, bo); sc *= 1. - .3 * cu * vi;
    col *= 1. - .22 * smoothstep(.0045, .0, s) * (1. - st); col = mix(col, sc, st); gRuvido = mix(gRuvido, .55, st); gAlt = mix(gAlt, .0010 * smoothstep(0., -.0016, s) + .0004 * bo - .0003 * cu * vi + .00006 * mg * vi, st); }
  if (nuda && fl.r > .02) { gRuvido -= .13 * fl.r * smoothstep(.35, .75, onde(p.xy * 34. + p.z * 23.)); vec2 gq = q * vec2(170., 140.); vec2 c = floor(gq), f = fract(gq) - .5 - (vec2(caso(c + 6.), caso(c + 9.)) - .5) * .5; float g = step(.93, caso(c + 13.)), d = length(f * vec2(1.15, .85)), ra = .10 + .20 * caso(c + 27.), go = g * smoothstep(ra, ra * .6, d) * da * (1. - smoothstep(.2, .7, fwidth(gq.x))); gRuvido = mix(gRuvido, .14, go); } // la pelle bagnata luccica, qualche goccia resta
  if (nuda) bagnata(col, lont, q, brac ? 1. : -1., 0.);
}
// l'elastico in vita dei pantaloncini: arricciato, con due file di punti, il laccio davanti; e l'orlo in fondo
void elastico(inout vec3 col){
  float y = vRest.y, a = atan(vRest.x, vRest.z), px = max(fwidth(y), fwidth(a) * .15), vi = 1. - smoothstep(.0006, .0022, px), fa = smoothstep(.952, .9535, y), arr = sin(a * 95. + 1.5 * sin(a * 23.)) * .5 + .5; col *= 1. - .16 * fa * arr * vi; gAlt += fa * arr * .0009 * vi;
  float pu = max(smoothstep(.0007, .0003, abs(y - .954)), smoothstep(.0007, .0003, abs(y - .968))); pu = max(pu, smoothstep(.0007, .0003, abs(y - .633))) * step(.35, fract(a * 62.)); col = mix(col, col * 1.7 + .06, pu * vi * .6); gAlt -= pu * .0002 * vi; col *= 1. - .25 * smoothstep(.0012, .0, abs(y - .9515)) * vi;
  if (vRest.z > 0.) { float x = vRest.x, d = min(segmento(vRest.xy, vec2(-.004, .965), vec2(-.020, .905 + .004 * sin(x * 300.))), segmento(vRest.xy, vec2(.004, .965), vec2(.016, .892 + .004 * sin(x * 260.)))); d = min(d, abs(length((vRest.xy - vec2(.012, .960)) * vec2(1., 1.7)) - .010)); d = min(d, abs(length((vRest.xy - vec2(-.012, .960)) * vec2(1., 1.7)) - .010)); float w = max(fwidth(d), .0002), l = smoothstep(.0021 + w, .0021 - w, d); col *= 1. - .3 * smoothstep(.0050, .0021, d) * (1. - l); col = mix(col, vec3(.78, .77, .73) * (.82 + .18 * sin((y + x) * 2600.) * vi), l); gAlt = mix(gAlt, .0011 * sqrt(max(0., 1. - d * d / 4.8e-6)), l); }
}


float dirndl(inout vec3 col, vec3 t1, vec3 t3, float vic){
  vec3 p = vRest; float x = abs(p.x), a = abs(atan(p.x, p.z + .005)) / 1.5708, dav = step(0., p.z), y = p.y, h = 0.; if (p.z < 0.) a = 2. - a; // 0 al centro, davanti o dietro; 1 sul fianco
  float px = max(fwidth(y), max(fwidth(x), .0002)), fi = 1. - smoothstep(.0004, .0016, px);
  float scollo = 1.291 + .044 * (1. - exp(-pow(a / .34, 2.))), giro = mix(.182, .167, smoothstep(1.235, 1.300, y)) + .2 * smoothstep(1.15, 1.10, y) /* alla vita non c'è manica: su chi è largo di fianchi lì usciva una macchia di camicetta */, d = y > 1.02 ? max(y - scollo, x - giro) : -1.;  // sopra zero è camicetta
  float ca = smoothstep(-px, px, d); col = mix(col, t3, ca);
  float o = smoothstep(.0034 + px, .0034 - px, abs(d + .0034)); col = mix(col, t1 * .92, o); h += .0011 * smoothstep(.0044, .0010, abs(d + .0034)) - .0006 * smoothstep(.004, .0, d) * ca; col *= 1. - .30 * smoothstep(.0050, .0, d) * ca * (1. - o);
  float gi = smoothstep(.0045, .0, abs(d - .012)) * ca; h += gi * .0008 * (.5 + .5 * sin(p.x * 900.)) * fi * step(x, giro - .012);  // il volantino della camicetta, arricciato
  float corp = (1. - ca) * (1. - o) * step(1.036, y);
  if (corp > .0) { float st = x - (.066 + .035 * smoothstep(1.06, 1.27, y)); h -= .0007 * smoothstep(.0016, .0, abs(st)) * corp; col *= 1. - .22 * smoothstep(.0014, .0, abs(st)) * corp * (.4 + .6 * fi); // le pince
    if (dav > .5 && x < .05) { float pan = smoothstep(.0205 + px, .0205 - px, x); col = mix(col, col * .62, pan * corp); float b = smoothstep(.0024 + px, .0024 - px, abs(x - .0225)); col = mix(col, t1 * .92, b * corp); h += .0009 * smoothstep(.0032, .0008, abs(x - .0225)) * corp;
      float k = (y - 1.052) / .0345, i = floor(k), f = fract(k), su = step(0., k) * step(k, 6.); if (su > .5) { float v = abs(p.x - mix(-.027, .027, f)), w = abs(p.x - mix(.027, -.027, f)), r = min(v, w) * .82, c = smoothstep(.0017 + px, .0017 - px, r) * step(x, .027); float trec = .80 + .28 * sin((p.y + (v < w ? p.x : -p.x)) * 3400.) * fi; col *= 1. - .40 * smoothstep(.0042, .0015, r) * (1. - c) * step(x, .028); col = mix(col, t1 * 1.25 * trec + .02, c); h += .0014 * sqrt(max(0., 1. - r * r / 2.9e-6)) * c; }
      float e = length(vec2(x - .0275, (f - step(.5, f)) * .0345)), oc = step(-.3, k) * step(k, 6.3), an = smoothstep(.0036 + px, .0036 - px, e) * oc; col = mix(col, vec3(.62, .58, .50), an); col = mix(col, vec3(.03), smoothstep(.0015 + px, .0015 - px, e) * oc); h += .0010 * smoothstep(.0012, .0, abs(e - .0026)) * oc; gRuvido = mix(gRuvido, .35, an); } }
  float gr = a - mix(.235, .515, clamp((1.035 - y) / .505, 0., 1.)), rg = .150 + .215 * pow(clamp((1.03 - y) / .53, 0., 1.), .72), dg = max(gr * 1.5708 * rg, .528 - y); // il grembiule, in metri dal suo bordo
  float pg = max(fwidth(dg), .0003);
  if (dav > .5 && y < 1.010) {
    vec3 gonna = col;
    float g = 1. - smoothstep(-pg, pg, dg); col = mix(col * (1. - .30 * (1. - smoothstep(.0, .010, dg))), t1, g); h += .0012 * (1. - smoothstep(-.0015, .0015, dg)); float vg = 1. - smoothstep(.0005, .0018, pg); col *= 1. - .22 * (1. - smoothstep(.0, .0012, abs(dg + .011))) * vg; col = mix(col, min(vec3(1.), col * 1.5 + .04), (1. - smoothstep(.0004, .0009, abs(dg + .0092))) * step(.4, fract((p.x + y) * 210.)) * vg * .7);
    // Risvolto sul lato interno del grembiule. L'ombra esterna è già sulla gonna.
    float risvolto = g * (1. - smoothstep(.001, .005 + pg, abs(dg + .005)))
                   * (1. - smoothstep(.005, .012, pg));
    col *= 1. + .14 * risvolto;
    h += .00055 * risvolto;
    // Passamaneria del grembiule. Losanghe a passo 28 mm dentro due
    // cimose. Le coordinate a riposo restano solidali con la gonna.
    if (y > .54 && y < .62) {
      float distanza = abs(y - .578);
      float scalaFilo = 1. - smoothstep(.0012, .0045, px);
      float scalaNastro = 1. - smoothstep(.0045, .011, px);
      float orlato = g * smoothstep(.013, .024, -dg) * scalaNastro;
      float nastro = orlato * (1. - smoothstep(.013 - px, .013 + px, distanza));
      float cimosa = 1. - smoothstep(.00045, .00115 + px, abs(distanza - .011));
      float passo = abs(fract(p.x / .028 + .5) - .5) * .028;
      float rombo = passo * .64 + distanza;
      float ricamo = 1. - smoothstep(.00048, .00135 + px, abs(rombo - .0076));
      float nodo = 1. - smoothstep(.001, .002 + px, rombo);
      float filo = nastro * scalaFilo * max(cimosa, max(ricamo, nodo));
      col *= 1. - .18 * nastro;
      col = mix(col, t3, .64 * filo);
      // Quando il filo diventa subpixel, integra il ricamo in un centro
      // chiaro sul fondo del corpetto. Stessa passamaneria, stessi margini.
      float fondo = nastro * (1. - scalaFilo);
      float centro = fondo * (1. - smoothstep(.005 - px, .005 + px, distanza));
      col = mix(col, gonna, .34 * fondo);
      col = mix(col, t3, .40 * centro);
      h += .00032 * nastro + .00048 * filo;
    }
    float arr = smoothstep(.945, 1.0, y) * g; h += arr * .0016 * sin(p.x * 420. + 2. * sin(p.x * 90.)); col *= 1. - .12 * arr * (.5 + .5 * sin(p.x * 420. + 2. * sin(p.x * 90.))) * fi; } // arricciato sotto la cintura
  float ci = abs(y - 1.018) - .0185, cc = x < .20 ? smoothstep(px, -px, ci) : 0.; col *= 1. - .30 * smoothstep(.007, .0, ci) * step(0., ci) * step(x, .2); col = mix(col, t1 * .90, cc); h += .0018 * smoothstep(.0012, -.0016, ci) * step(x, .2); col = mix(col, min(vec3(1.), t1 * 1.35 + .03), cc * smoothstep(.0009, .0004, abs(ci + .0035)) * step(.4, fract(atan(p.x, p.z) * 32.)) * fi * .7);
  return h * vic; }

#ifdef RIPIEGO
void dirndlSvelto(inout vec3 col, vec3 t1, vec3 t3) {
  vec3 p = vRest; float x = abs(p.x), a = abs(atan(p.x, p.z + .005)) / 1.5708, dav = step(0., p.z), y = p.y, h = 0.; if (p.z < 0.) a = 2. - a; 
  float px = max(fwidth(y), max(fwidth(x), .0002)), fi = 1. - smoothstep(.0004, .0016, px);
  float scollo = 1.291 + .044 * (1. - exp(-pow(a / .34, 2.))), giro = mix(.182, .167, smoothstep(1.235, 1.300, y)) + .2 * smoothstep(1.15, 1.10, y) , d = y > 1.02 ? max(y - scollo, x - giro) : -1.;  
  float ca = smoothstep(-px, px, d); col = mix(col, t3, ca);
  float o = smoothstep(.0034 + px, .0034 - px, abs(d + .0034)); col = mix(col, t1 * .92, o);
  float gr = a - mix(.235, .515, clamp((1.035 - y) / .505, 0., 1.)), rg = .150 + .215 * pow(clamp((1.03 - y) / .53, 0., 1.), .72), dg = max(gr * 1.5708 * rg, .528 - y); 
  float pg = max(fwidth(dg), .0003);
  if (dav > .5 && y < 1.010) col = mix(col, t1, 1. - smoothstep(-pg, pg, dg));
}
#endif


// ritorna il rilievo in metri; dentro > .5 = fodera
float cappuccio(inout vec3 col, float dentro, bool piuma, float vic) {
  float s = (vUvp.x - 0.2) / 0.52, t = (vUvp.y - 0.036) / 0.21, mmx = s * 660., mmy = t * 275., h = 0.;
  float telo = abs(abs(s - .5) - mix(.155, .10, t)) * 660., punto = step(.42, fract(mmy * .30)), puntoO = step(.42, fract(mmx * .30));
  float seta = piuma ? .25 : 1.; // sul raso del piumino i punti in rilievo brillavano come lustrini
  float fw = max(fwidth(mmx), fwidth(mmy)), fine = vic * (1. - smoothstep(.5, 1.6, fw));
  // fra i teli: un solco, la stoffa che si arriccia di qua e di là, due filari
  float solco = exp(-telo * telo / 1.6), spalla = exp(-pow((telo - 3.2) / 2.4, 2.));
  float filo = smoothstep(.75, .30, abs(telo - 4.2)) * punto;
  h += (-.0011 * solco + .0005 * spalla) + .00035 * filo * fine * seta; col *= 1. - .38 * solco * vic; col = mix(col, col * 1.5 + .02, filo * fine * .75);
  // l'orlo: il cordino corre dentro, a venti millimetri la sua cucitura
  float o = mmy - 21., ro = exp(-o * o / 1.5), fo = smoothstep(.75, .30, abs(o - 3.)) * puntoO, cord = exp(-pow((mmy - 9.) / 5., 2.));
  h += -.0009 * ro + .0009 * cord * (.85 + .15 * sin(mmx * .55 + 3. * onde(vec2(mmx * .04, 3.)))) + .00035 * fo * fine * seta; col *= 1. - .34 * ro * vic; col = mix(col, col * 1.5 + .02, fo * fine * .75);
  // le grinze corte che nascono dove il filo tira
  float gri = onde(vec2(mmy * .085, telo * .02 + 7.)) - .5, gro = onde(vec2(mmx * .095, mmy * .02)) - .5;
  h += mix(.45, 1., step(.9, seta)) * (.0016 * gri * exp(-telo / 11.) + .0014 * gro * exp(-abs(o) / 9.));
  // vicino alle punte il cordino esce dall'occhiello e pende lungo l'orlo, col suo fermacorda
  float capo = min(mmx, 660. - mmx);
  if (dentro < .5 && capo < 74. && mmy < 30.) {
    float cy = 9. + (62. - capo) * .15 + 1.1 * sin(capo * .19), cor = abs(mmy - cy), su = step(16., capo) * step(capo, 62.), cn = smoothstep(2.1, 1.3, cor) * su; vec2 fq = abs(vec2(capo - 33., mmy - 13.)) - vec2(4.6, 2.2); float fe = length(max(fq, 0.)) - 1.6, fer = smoothstep(.5, -.5, fe), oc = length(vec2(capo - 64., mmy - 9.)), an = smoothstep(.9, .3, abs(oc - 3.1)), nodo = smoothstep(3.2, 2.2, length(vec2(capo - 17., mmy - 16.)));
    float ombra = exp(-max(0., min(cor - 2., fe + .5) + 1.) / 1.8) * su; col *= 1. - .30 * ombra * vic; cn = max(cn, nodo);
    h += .0016 * sqrt(max(0., 1. - cor * cor / 4.4)) * cn + .0030 * fer + .0007 * an; col = mix(col, vec3(.05, .052, .056) * (.8 + .4 * step(.5, fract(capo * .5 + mmy * .35)) * fine), cn); col = mix(col, vec3(.016), fer); col = mix(col, vec3(.30, .31, .32), an); col = mix(col, vec3(.004), smoothstep(2.6, 2.0, oc) * (1. - cn));
  }
  if (dentro > .5) { col = mix(vec3(dot(col, vec3(.3, .5, .2))), col, .62) * .80 + .006; // la fodera: rete sottile e l'etichetta in alto, alla nuca
    vec2 r = vec2(mmx, mmy) * .55; col *= 1. - .10 * fine * sin(r.x * 6.283) * sin(r.y * 6.283); vec2 q = abs(vec2(mmx - 330., mmy - 236.)) - vec2(15., 8.); float e = smoothstep(.6, -.6, max(q.x, q.y)); col = mix(col, vec3(.035), e); col = mix(col, vec3(.55), e * fine * step(.5, onde(vec2(mmx * .9, floor(mmy * .28) * 9.))) * step(abs(mmy - 236.), 4.5) * step(abs(mmx - 330.), 11.));
  }
  return h * vic;
}

vec3 gFilo; float gDir = 0., gLuce, gAlfa = 1.;
// dove cominciano i capelli: la stessa formula di attaccatura() in capelli.js
/* la forma della testa da vesti(): donna, quanto è cresciuta (1 solo i bambini), costume, corona di capelli e spalle curve dall'età. Torna le misure del modello, dove sono disegnati capelli e sopracciglia. */
vec3 testaModello(vec3 q, inout vec4 fo){ float bi = step(.9, fo.y), co = step(.45, fo.w), cu = step(.1, fo.w - .5 * co), kb = bi > .5 ? 1.24 : 1. + .25 * fo.y; fo.y = bi; fo.w = co; q.z -= .030 * cu; q.y = 1.55 + (q.y + .05 * bi - 1.55) / kb; q.xz /= kb; q.y = 1.66 + (q.y - 1.66) / (1. - .035 * fo.x); q.x /= 1. - .045 * fo.x; return q; }
float attaccatura(float an, float st){ if (an < 50.) return 1.7520 + .003 * cos(an * .1) + st * .030 * smoothstep(10., 34., an) - .024 * smoothstep(32., 50., an) * (1. - st * .5); if (an < 65.) return mix(1.7281 + st * .042, 1.664, smoothstep(50., 65., an)); if (an < 98.) return mix(1.664, 1.7005, smoothstep(73., 83., an)); return mix(1.7005, 1.588, smoothstep(96., 122., an)); }

#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif
#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif
#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif
#ifdef USE_ALPHAHASH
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
#endif
#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif
#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif
#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif
#ifdef USE_IRIDESCENCE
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
#endif
#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif
#ifdef USE_ANISOTROPY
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
#endif
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth; varying vec3 vFoschiaDir;
	uniform float uInsieme; uniform vec3 uRay, uRimbalzo, uCubo[ 6 ]; uniform vec4 uAria, uPiani, uMontiDove, uSuoloDove, uGiorno, uCase[ 4 ], uLumi[ 8 ], uLumiC[ 8 ]; uniform sampler2D uMonti, uSuolo, uPolvere; uniform vec4 uMateria; uniform float uSpecchia; uniform vec4 uFresca, uSpoglie[ 6 ], uOrmeDove; uniform sampler2D uOrme; uniform float uAddosso;
#ifdef MOSSO
	varying vec3 vPosa;
#endif
	float insAO = 1.0, insGrande = 1.0; vec3 insBase = vec3( 0.0 );
	
	uniform sampler2D uCieloT; uniform vec3 uSoleV; uniform vec2 uSoleA;
	// il cielo senza nuvole nel verso r: una carta piccola, calcolata da src/aria.js (di qua quanto si è lontani dal sole, di là quanto si è alti)
	vec3 cieloVerso( vec3 r ) {
		float c = dot( r.xz, uSoleA ) / max( length( r.xz ), 1e-4 );
		vec3 t = textureLod( uCieloT, vec2( sqrt( max( 0.0, .5 - .5 * c ) ) * .96875 + .015625, sqrt( max( r.y, 0.0 ) ) * .96875 + .015625 ), 0.0 ).rgb;
		float su = smoothstep( .04, .55, r.y ); return max( vec3( 0.0 ), mix( vec3( dot( t, vec3( .2126, .7152, .0722 ) ) ), t, 1.0 + .62 * su ) ) * ( 1.0 + .24 * su ); // il blu fondo di duemila metri, che il passaggio allo schermo spegnerebbe
	}
	
	
#ifndef FINE_DETTA
#define FINE_DETTA
uniform float uFine, uPixel;
#endif

	uniform sampler2D uNubi; uniform vec4 uNubiDove, uNubiQ;
	// quanta nuvola c'è sopra il punto q (metri): due disegni che scorrono uno sull'altro, così non si ripete mai uguale
	float nubeSopra( vec2 q ) {
		vec2 u = ( q + uNubiDove.xy ) * uNubiDove.w;
		float a = textureLod( uNubi, u, 1.5 ).r; return a * .68 + ( uFine > 1.5 ? textureLod( uNubi, mat2( .37, .93, -.93, .37 ) * u * .43 + .37, 1. ).g : a ) * .32; // un'ombra è morbida: niente filtro fine
	}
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
	}
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif
uniform bool receiveShadow;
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
#if 0 > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ 0 ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if 2 > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ 2 ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if 0 > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ 0 ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if 0 > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ 0 ];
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
#if 0 > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ 0 ];
#endif
#if 1 > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ 1 ];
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
	#if ( 1 > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		
			radiance += getHemisphereLightRadiance( hemisphereLights[ 0 ], radianceVec, roughness );
		
	#endif
	return radiance;
}
#if 0 > 0
uniform highp sampler3D probesSH[ 0 ];
uniform vec3 probesMin[ 0 ];
uniform vec3 probesMax[ 0 ];
uniform vec3 probesResolution[ 0 ];
uniform float probesIntensity[ 0 ];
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
#endif
#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif
uniform sampler2D dfgLUT;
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
#if 0 > 0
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
}
#ifdef USE_TRANSMISSION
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
#endif
#if 0 > 0
	varying vec4 vSpotLightCoord[ 0 ];
#endif
#if 0 > 0
	uniform sampler2D spotLightMap[ 0 ];
#endif
#ifdef USE_SHADOWMAP
	#if 0 > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ 0 ];
		#else
			uniform sampler2D sunShadowMap[ 0 ];
		#endif
		uniform mat4 sunShadowMatrix[ 0 * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ 0 * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ 0 ];
	#endif
	#if 2 > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ 2 ];
		#else
			uniform sampler2D directionalShadowMap[ 2 ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ 0 ];
		#else
			uniform sampler2D spotShadowMap[ 0 ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ 0 ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ 0 ];
		#endif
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
				
				vec2 insM = shadowMapSize, insU = shadowCoord.xy * insM, insB = floor( insU + .5 ), insS = insU + .5 - insB; insB = ( insB - .5 ) / insM;
				vec2 w0 = 3. - 2. * insS, w1 = 1. + 2. * insS, p0 = ( ( 2. - insS ) / w0 - 1. ) / insM * shadowRadius, p1 = ( insS / w1 + 1. ) / insM * shadowRadius;
				shadow = ( w0.x * w0.y * textureLod( shadowMap, vec3( insB + p0, shadowCoord.z ), 0.0 ) + w1.x * w0.y * textureLod( shadowMap, vec3( insB + vec2( p1.x, p0.y ), shadowCoord.z ), 0.0 )
					+ w0.x * w1.y * textureLod( shadowMap, vec3( insB + vec2( p0.x, p1.y ), shadowCoord.z ), 0.0 ) + w1.x * w1.y * textureLod( shadowMap, vec3( insB + p1, shadowCoord.z ), 0.0 ) ) / 16.;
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
	#if 0 > 0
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
	#if 0 > 0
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
#endif
#ifdef USE_BUMPMAP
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
#endif
#ifdef USE_NORMALMAP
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
#endif
mat3 getTangentFrame(vec3 eye_pos, vec3 surf_norm, vec2 uv){ vec3 q0 = dFdx(eye_pos), q1 = dFdy(eye_pos); vec2 st0 = dFdx(uv), st1 = dFdy(uv); vec3 N = surf_norm, q1perp = cross(q1, N), q0perp = cross(N, q0); vec3 T = q1perp * st0.x + q0perp * st1.x, B = q1perp * st0.y + q0perp * st1.y; float det = max(dot(T, T), dot(B, B)); float sc = det == 0. ? 0. : inversesqrt(det); return mat3(T * sc, B * sc, N); }
#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif
#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif
#if 0 > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ 0 ];
#endif
uniform float seraLume;
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
#if 0 > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		
		#if 0 < 0
			float unionClipOpacity = 1.0;
			
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		
		#if 0 < 0
			bool clipped = true;
			
			if ( clipped ) discard;
		#endif
	#endif
#endif
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif
	#ifndef RIPIEGO

  { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (vDis >= 0. ? n > vDis : n < -vDis) discard; if (n > smoothstep(.42, .74, vVia)) discard; }  // chi finisce addosso alla camera si scioglie
 
  int strato = int(vChi.z + .5), tipo = int(vChi.w + .5); copreVia(strato, tipo); bool muso = tipo == 18, capo = false; if (muso) tipo = 5; vec3 col = vec3(.5); gMetallo = 0.; gRuvido = .75; gOcc = 1.; gVello = 0.; gAlt = 0.; gNorm = vec3(.5, .5, 1.);
  float lont = length(vViewPosition), vic = 1. - smoothstep(5., 11., lont); vec2 mm = vUvp * 1280.;   // sui capi 1 = 1,28 m
  if (strato < 12) gNorm = texture(rilievo, vec3(vUvp, float(strato))).xyz; gOcc = strato == 11 ? 1. : gNorm.z; if (strato < 8) { float cuci = max(smoothstep(.34, .16, gOcc), smoothstep(.72, .92, length(gNorm.xy * 2. - 1.))); gOcc = mix(gOcc, .72, cuci); gNorm.xy = mix(gNorm.xy, vec2(.5), cuci); if (vChi.x > 44.5 && vChi.x < 49.5) { gOcc = .92; gNorm = vec3(.5, .5, 1.); } else if (strato == 1) { gOcc = max(gOcc, .75); gNorm.xy = mix(gNorm.xy, vec2(.5), .45); } else if (tipo != 2 && vCav > -5.) { gOcc = mix(gOcc, 1., .5); gNorm.xy = mix(gNorm.xy, vec2(.5), .60); } else if (tipo == 15) { gOcc = mix(gOcc, 1., .85); gNorm.xy = mix(gNorm.xy, vec2(.5), .92); } } /* il piumino da vicino è cucito dalla sartoria sulla forma della giacca: della sua mappa resta poco */ /* nelle cuciture della mappa non c'è niente di cotto: niente puntini neri */
  bool bagno = strato == 3 && grezza(54.).a > .5 && vRest.y > .60; if (bagno) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } // i pantaloncini da bagno non hanno le cuciture dei calzoni
  gStoffa = 0.; bool telo = vChi.x > 44.5 && vChi.x < 46.5, sarto = vCav > -5. && !telo;
  if (!gl_FrontFacing && sarto && vCav < 1.05 && strato < 3 && abs(vRest.x) > .13 && abs(vRest.x) < .52 && vRest.y < 1.45 && vRest.y > .97) discard; // a gomito chiuso o ascella tirata un lembo della manica si rovescia: il rovescio non si deve vedere. Sotto le maniche è il dentro della giacca: senza, ci si vedeva attraverso
  if (strato == 13) { // quello che la sartoria cuce sopra: zip, cursori, linguette. x di traverso 0..1, y in millimetri lungo la striscia
    float che = floor(vUvp.x * 8.), x = clamp((fract(vUvp.x * 8.) - .02) / .96, 0., 1.), y = vUvp.y * 2000., a = abs(x - .5); vec4 t0 = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); vec3 fo = davantiPista(vRest.y, int(grezza(59.).w * 255. + .5) - 1, t0.rgb, t1.rgb, tinta(3.).rgb); float px = max(fwidth(y), .001); gStoffa = 1.; if (vChi.x == 25.) { vec4 tg = grezza(29.); int mo = int(tg.w * 255. + .5) - 1; float bo; if (mo < 7) t0.rgb = taglioCalzone(t0.rgb, lin(tg), mo, .0006, bo); }
    if (che < .5) { float den = smoothstep(.135, .125, a), na = smoothstep(.17, .155, a) * (1. - den), pu = smoothstep(.03, .02, abs(a - .33)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)), z = fract(y / 2.6 + step(.5, x) * .5), dn = smoothstep(.12, .24, z) * smoothstep(.88, .76, z), fi = 1. - smoothstep(.7, 1.6, px);
      col = fo * .96; col = mix(col, t2.rgb * .55, na); col = mix(col, mix(t2.rgb * .62, t2.rgb * mix(.28, 1.15, dn), fi), den); col *= 1. + .5 * pu; gOcc = 1. - .55 * na; gAlt = (den * dn * fi * .0006 - pu * .0002) * vic; gRuvido = mix(.82, .42, den); gStoffa = 1. - den; }
    else if (che < 1.5) { col = mix(t2.rgb, vec3(.16), .55); gRuvido = .36; gMetallo = .55; gStoffa = 0.; }
    else if (che >= 3.) { col = tessutoCucito(vUvp, t0.rgb, t1.rgb, t2.rgb, gAlt, gRuvido); gAlt *= vic; }
    else if (y >= 200.) { col = rifinituraTuta(x, y, t0.rgb, t1.rgb, t2.rgb, fo, vChi.x > 24.5 ? 1. : 0., gAlt, gRuvido, gMetallo, gStoffa); gAlt *= vic; }
    else { col = fo * .80; float pu = smoothstep(.018, .010, abs(a - .40)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)); col *= 1. + .7 * pu; gAlt = -pu * .0002 * vic; gRuvido = .8; }
  } else if (tipo == 8) {                                           // la testa: pelle, rasatura, barba, trucco, rossore da freddo
    vec4 v0 = grezza(55.), v1 = grezza(56.); vec3 pe = texture(pelli, vec3(vUvp, floor(v0.x * 4. + .5))).rgb, m = texture(masch, vec3(vUvp, 8.)).rgb; bool occhio = vUvp.x > .2 && vUvp.y > .87, bocca = !occhio && vUvp.y > .615 && vRest.y > 1.55; vec4 t = tinta(0.);
    if (occhio) { col = irideGente(pe, lin(grezza(57.)), vUvp, lont, vCav); gRuvido = .16; gNorm.xy = vec2(.5); }
    else if (bocca) { float smalto = smoothstep(.42, .60, pe.g / max(.01, pe.r)) * smoothstep(.035, .12, pe.r); /* nella foto i denti sono già in ombra: da lei si prende il disegno, non la luce */ col = mix(pe * vec3(1.35, .85, .82), vec3(.76, .69, .58) * mix(.50, 1., smoothstep(.05, .32, pe.r)), smalto); gRuvido = mix(.85, .26, smalto); gOcc = mix(.30, 1., smalto); /* lingua e guance dentro non vedono il cielo: se no diventano grigio-viola */ gDente = smalto; } // i denti stanno nell'ombra delle labbra
    else { pe = mix(PELLE, pe, smoothstep(.004, .075, vRest.y - 1.479 - max(0., .064 - vRest.z) * .34));
      vec2 mz = vec2(abs(vRest.x), vRest.y); float gote = exp(-pow((mz.x - .048) / .024, 2.) - pow((mz.y - 1.646) / .022, 2.)) + .9 * exp(-pow(mz.x / .018, 2.) - pow((mz.y - 1.648) / .017, 2.)) * step(.1, vRest.z) + .8 * smoothstep(.066, .076, mz.x) * step(abs(mz.y - 1.665), .04);
      col = pe * t.rgb * vec3(1.85, 2.9, 3.6); col = mix(col, col * vec3(1.18, .60, .55), clamp(gote, 0., 1.) * v1.y * .55); { /* la fronte è più gialla, il centro del viso più rosso, sotto gli occhi e sulla mandibola più freddo */ float vic2 = smoothstep(.05, .10, vRest.z), fr = smoothstep(1.700, 1.735, mz.y) * vic2, ma = smoothstep(1.625, 1.600, mz.y) * vic2, oc = exp(-pow((mz.x - .034) / .016, 2.) - pow((mz.y - 1.672) / .008, 2.)) * vic2, chz = onde(vRest.xy * 95. + vRest.z * 60.) - .5; col *= mix(vec3(1.), vec3(1.00, 1.03, .93), fr) * mix(vec3(1.), vec3(.93, .97, 1.00), ma) * mix(vec3(1.), vec3(.86, .83, .90), oc) * (1. + chz * vec3(.05, .11, .11)); } vec3 ca = tinta(5.).rgb, ba = tinta(10.).rgb; float rasa = 0., gLabbra = 0., gr = onde(vUvp * 900.) * .5 + onde(vUvp * 430. + 7.) * .5;
      { vec4 fo = grezza(58.); vec3 q = testaModello(vRest, fo); // la testa di donne e bambini torna nelle misure del modello
        float an = abs(degrees(atan(q.x, q.z - .008))), h = attaccatura(an, v1.z), pet = onde(vec2(an * 1.9, q.y * 70.)) * .010 + onde(vec2(an * 5., q.y * 160.)) * .006, d = q.y - h + pet - .008, su = smoothstep(-.004, .010, d) * v1.x * (1. - fo.w * max(.15 + .85 * smoothstep(1.712, 1.742, q.y - pet * 2.), smoothstep(68., 58., an))), pu = caso(floor(vUvp * 1500.)); su *= mix(mix(.35, 1., pu), 1., smoothstep(.45, .9, v1.x)); col = mix(col, mix(ca, col, .3 * fo.w) * mix(.58 + .36 * gr, .8, fo.w), clamp(su, 0., .97)); rasa = su; gOcc *= 1. - .2 * su; }
      vec3 mo = texture(masch, vec3(vUvp, 8.), 4.).rgb; // la maschera sfumata: a grana piena faceva macchie chiare sotto i peli
      float gb = mix(.5, onde(vUvp * 2600.) * .55 + onde(vUvp * 1500. + 7.) * .45, 1. - smoothstep(.2, .7, fwidth(vUvp.x) * 2600.)), pb = clamp(max(mo.g * v0.y, mo.b * v0.z) * 2.1 * (.82 + .24 * gb), 0., .92); col = mix(col, mix(ba * (.70 + .4 * gb), col * .5, .18), pb);
      if (grezza(58.).x > .1 && vRest.z > .05) { vec4 fo = grezza(58.); vec3 qm = testaModello(vRest, fo); float by = qm.y, bx = abs(qm.x), ar = 1.6955 + .0088 * sin(clamp((bx - .012) / .043, 0., 1.) * 2.35) - .0022 * smoothstep(.040, .060, bx), al = .0025 * (1. - .62 * smoothstep(.028, .058, bx)), so = smoothstep(al, al * .25, abs(by - ar)) * smoothstep(.0115, .020, bx) * smoothstep(.0595, .050, bx) * (.62 + .38 * onde(vec2(bx * 1500. - vRest.y * 700., vRest.y * 260.))); col = mix(col, tinta(9.).rgb * .9 + .012, so * .72); } // sotto i peli delle sopracciglia, la loro ombra
      { float du = grezza(58.).x * (1. - step(.9, grezza(58.).y)) * step(.1, vRest.z); if (du > .5) { // il rossetto, ognuna il suo: solo le adulte
        vec2 q = abs(vUvp * 1024. - vec2(512., 413.)); bool giu = vUvp.y * 1024. > 413.; float bo = (giu ? 18.5 : 16.5) * sqrt(max(0., 1. - pow(q.x / 50., 2.2))), la = smoothstep(1.2, -1.2, q.y - bo) * step(q.x, 50.), h = caso(vec2(floor(vChi.y) * 1.7 + 3., 8.)), k = la * mix(.25, .80, caso(vec2(h * 91., 2.)));
        vec3 rs = h < .4 ? vec3(1.02, .60, .66) : h < .7 ? vec3(.92, .38, .42) : vec3(.98, .66, .60); col *= mix(vec3(1.), rs, k); gLabbra = la; } }
      gRuvido = mix(.50, .72, pb); gRuvido = mix(gRuvido, .30, gLabbra); gRuvido = mix(gRuvido, .86, clamp(rasa, 0., 1.)); gRuvido -= .10 * exp(-pow(mz.x / .03, 2.)) * step(1.62, mz.y); vec2 ru = texture(rilievo, vec3(vUvp, 11.)).xy - .5; gNorm.xy += ru * v0.w * 1.5; gAlt = (gr * .00012 + pb * gr * .0006) * vic; col = mix(col, col * vec3(.9, .82, .8), v0.w * .3);
      { vec2 pq = vUvp * 1450.; float fp = 1. - smoothstep(.35, 1., max(fwidth(pq.x), fwidth(pq.y))); if (fp > .01) { vec2 ce = floor(pq), fr = fract(pq) - .5 - (vec2(caso(ce), caso(ce + 5.)) - .5) * .6; float po = smoothstep(.34, .05, length(fr)) * (.35 + .65 * caso(ce + 11.)) * mix(.55, 1.25, exp(-pow((mz.x - .02) / .03, 2.) - pow((mz.y - 1.655) / .035, 2.))), ma = onde(vUvp * 210.); // i pori: più larghi su naso e guance; e le macchioline
        gAlt -= po * .00006 * fp * (1. - pb); col *= 1. - po * .13 * fp; gRuvido += .08 * po * fp; col *= mix(vec3(1.), vec3(1.03, .96, .94), (ma - .5) * 1.2 * fp); } }
      bagnata(col, lont, vec2(atan(vRest.x, vRest.z) * .085, vRest.y), -1., clamp(rasa, 0., 1.)); if (grezza(53.).g > .5 && grezza(54.).a > .5) col *= 1. - .38 * clamp(rasa, 0., 1.);
      if (lont < 4.3) arcoGente(vUvp, vCav, v0.w, lont, gAlt, gRuvido, gOcc);
    }
  } else if (tipo == 7 || tipo == 9) {
    vec3 t = tinta(0.).rgb; if (tipo == 9) { col = texture(pelli, vec3(vUvp, 3.)).rgb * vec3(.92, .885, .80); float po = versoPolso(); /* verso il polso diventa la pelle del braccio, anche nel rilievo */ col = mix(col, PELLE, po) * t * vec3(1.85, 2.9, 3.6); gRuvido = .55; gNorm = mix(gNorm, vec3(.5, .5, 1.), po); gOcc = mix(gOcc, 1., po); bagnata(col, lont, vec2(vRest.x + vRest.z, vRest.y), -1., 0.); }
    else { gNorm = vec3(.5, .5, 1.); gOcc = 1.; col = PELLE * t * vec3(1.85, 2.9, 3.6); pelleNuda(col, lont); }
  } else if (strato == 12) { // i guanti da vicino (mani-gente.js): h millimetri dal polso, q da -1 palmo a +1 dorso
    vec4 t = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); float h = vUvp.x * 1000. * 0.32 - 1000. * 0.08, q = vUvp.y * 2. - 1., ph = max(fwidth(h), .01), pq = max(fwidth(q), .001), vi = 1. - smoothstep(.6, 2.2, ph); gNorm = vec3(.5, .5, 1.); gOcc = 1.;
    float n1 = onde(vRest.xy * 90. + vRest.z * 70.), n2 = onde(vec2(vRest.x + vRest.z, vRest.y - vRest.z * .6) * 700.), palmo = smoothstep(.02 + pq, .02 - pq, q) * smoothstep(9., 11., h), cint = smoothstep(-9. - ph, -9. + ph, h) * smoothstep(9. + ph, 9. - ph, h);
    col = t.rgb * (.86 + .22 * n1); gRuvido = .72; gAlt = (n2 - .5) * .0002 * vi; float tr = step(.5, fract(h * .55)) * (1. - palmo); col *= 1. - .07 * tr * vi;
    float dorso = smoothstep(.05, .35, q), nocca = dorso * smoothstep(76., 80., h) * smoothstep(102., 98., h), f = abs(fract((h - 104.) / 11.5) - .5) * 11.5, riga = dorso * smoothstep(104., 106., h) * smoothstep(1.6, .2, f); gAlt -= riga * .0013 * vi; col *= 1. - .4 * riga * vi; gOcc *= 1. - .3 * riga * vi; // imbottitura a salsicciotti sulle dita
    float o1 = min(min(abs(h - 78.), abs(h - 100.)), abs(h - 40.)), solco = dorso * smoothstep(1.5, .2, o1); gAlt += nocca * .0012 * vi - solco * .0010 * vi; col = mix(col, t1.rgb * (.9 + .2 * n1), nocca * .85); col *= 1. - .35 * solco * vi;
    col = mix(col, t1.rgb * (.62 + .3 * n1 + .18 * n2), palmo); gRuvido = mix(gRuvido, .55, palmo); gAlt += palmo * ((n2 - .5) * .0004 + .0004 * sin(h * .55 + 3. * n1) * smoothstep(12., 40., h)) * vi; // palmo di pelle, grinzoso
    float cu = smoothstep(.10, .02, abs(q - .02)) * smoothstep(12., 16., h); gAlt -= cu * .0009 * vi; col *= 1. - .4 * cu * vi; float filo = smoothstep(.05, .0, abs(abs(q - .02) - .16)) * step(.36, fract(h / 3.4)) * smoothstep(12., 16., h); col = mix(col, col * 1.6 + .05, filo * .5 * vi); // la cucitura sul fianco delle dita
    col = mix(col, t2.rgb * (.85 + .2 * n2), cint); gAlt += cint * .0014 * vi; if (h < -9.) { float co = sin(h * 1.7); gAlt += co * .0005 * vi; col *= .86 + .1 * co * vi; } vec3 gN = vRest * 1000.; float br = onde(vec2(gN.x * .11 + gN.z * .05, gN.y * .11 - gN.z * .08)) * .6 + onde(vec2(gN.x * .37 + gN.z * .21, gN.y * .35 - gN.z * .24)) * .4, sa = smoothstep(.60, .74, br) * dorso; col = mix(col, vec3(.80, .85, .91), sa * smoothstep(60., 110., h) * .42); gRuvido = mix(gRuvido, .86, sa * .6); /* briciole di neve sulle nocche */
  } else if (tipo == 10) { // le scarpe (scarpe-gente.js): uvp.x metri lungo l'anello, uvp.y distanza dalla cucitura sul cuoio, luce sotto le leve sullo scafo
    vec4 t = tinta(0.); col = t.rgb; gRuvido = t.a; float k = vChi.x - 30., y = vRest.y, cu = (vUvp.y - .5) * 40., largo = fwidth(vUvp.x * 1000.) + fwidth(vRest.y * 1000.), vi = 1. - smoothstep(.5, 1.6, largo); bool cuoio = tinta(-k).a > .5; gNorm = vec3(.5, .5, 1.); gOcc = clamp(.62 + y * 3.2, .5, 1.);
    float n1 = onde(vRest.xy * 60. + vRest.z * 40.), n2 = onde(vec2(vRest.x + vRest.z * .7, vRest.y - vRest.z * .4) * 420.), usura = onde(vec2(vUvp.x * 26., y * 34. + 3.)) * .65 + onde(vec2(vUvp.x * 71., y * 83.)) * .35; vec2 lc = vec2(abs(vRest.x) - .117, vRest.z + .0145); float w = lc.x * .247 + lc.y * .969, u = lc.x * .969 - lc.y * .247, mmp = max(fwidth(w), fwidth(y)) * 1000., vv = 1. - smoothstep(.5, 1.6, mmp);
    if (k > 3.5) { gMetallo = .9; gRuvido = .30 + .18 * n1; }
    else if (k > 2.5) { gRuvido = .82; col *= .8 + .4 * n1; col += .03 * smoothstep(.55, .9, usura) * step(y, .06); gAlt = n2 * .0003 * vi; } // gomma, grigia dove striscia
    else if (cuoio && k < 1.5) { // cuoio ingrassato: grana, grinze dove il piede si piega, punta e tallone lisi
      float pi = vRest.z * .97 + abs(vRest.x) * .25, gr = exp(-pow((pi - .092) / .030, 2.)) * smoothstep(.055, .085, y) * smoothstep(.135, .10, y), on = sin(pi * 620. + 5. * onde(vRest.xy * 45.)); gAlt = ((n2 - .5) * .0005 + gr * on * .0010) * vi; col *= .80 + .26 * n1 + .16 * n2; col *= 1. - .22 * gr * smoothstep(.2, -.9, on);
      float li = smoothstep(.50, .78, usura) * max(smoothstep(.135, .165, pi), smoothstep(-.085, -.105, vRest.z)) * smoothstep(.10, .06, y); col = mix(col, col * 1.45 + .035, li * .7); gRuvido += .10 * n2 + .12 * li;
      if (k > .5) { gRuvido = .85; gAlt += .0008 * vi * n2; } // il collo imbottito è di feltro
      else { float pu = (w - .146 + u * u * 9. + (y - .07) * .35) * 1000., qu = (w - .062 + (y - .115) * 1.5) * 1000.; if (abs(pu) < abs(cu)) cu = pu; if (abs(u) > .024 && abs(qu) < abs(cu)) cu = qu; gAlt += (smoothstep(-.6, .4, pu) * .0006 + smoothstep(.4, -.6, qu) * step(.024, abs(u)) * .0006) * vv; vi = max(vi, vv); float d1 = abs(abs(cu) - 2.2), filo = smoothstep(.75, .25, d1) * step(.34, fract((abs(cu - pu) < .01 ? u * 1000. : abs(cu - qu) < .01 ? y * 1200. : vUvp.x * 1000.) / 3.8)); gAlt -= .0011 * smoothstep(1.1, .0, abs(cu)) * vi; gAlt += .0005 * filo * vi; col *= 1. - .45 * smoothstep(1.2, .1, abs(cu)) * vi; col = mix(col, col * 1.9 + .06, filo * .75 * vi); } }
    else if (k > 1.5) { gRuvido = cuoio ? .8 : .36; if (cuoio) col *= .78 + .4 * step(.5, fract((vRest.x + vRest.y * 1.7 + vRest.z) * 260.)); }
    else { gRuvido = t.a + .10 * n1; col *= .93 + .10 * n1; // plastica: scanalature dello stampo, la cresta dove il guscio si accavalla, la marca sul fianco
      if (k < .5) gAlt += .0016 * smoothstep(-.0005, .0009, u - .008) * smoothstep(.085, .10, y) * vv;
        // il nome sta sulla campitura del fianco (leve-gente.js), basso e lungo come sullo scarpone di chi gioca
        int id = int(grezza(59.).x * 255. + .5) - 1; if (id >= 0 && u > .0 && y < .11) { vec2 s = scritta(id, vec2(-vRest.x / abs(vRest.x) * w, y), vec2(vRest.x > 0. ? -.012 : .012, .047), .090); float q = smoothstep(.25, .75, max(s.r, s.g)); col = mix(col, dot(t.rgb, vec3(.3, .55, .15)) < .22 ? vec3(.8, .82, .84) : vec3(.015), q); } float gra = smoothstep(.80, .84, onde(vec2(vRest.z * 300. + vRest.y * 900., vRest.y * 60. + vRest.x * 40.))) * smoothstep(.12, .05, y); col = mix(col, col * .7 + .16, gra * .5 * vi); gRuvido += .25 * gra * vi; }
    
  float pxScafo = max(mmp, fwidth(u)*1000.);
  if (!cuoio && vic > .001) {
    float fineScafo = vic * (1.-smoothstep(.54, 1.65, pxScafo));
    float mezzoScafo = vic * (1.-smoothstep(1.7, 5.2, pxScafo));
    float granaScafo = (n2-.5)*fineScafo;
    float venaScafo = n1-.5;
    bool levaScafo = min(vUvp.x,vUvp.y)>.9499;
    if (k < 1.5) {
      // La V del guscio misura lo spazio libero sotto alle leve. Vale
      // uno sulla maglia senza meccanismi. Il gambetto copre lo scafo
      // a caviglia piegata, il bordo basso si appoggia sulla gomma.
      float sottoLeva = (1.-smoothstep(.02,1.,vUvp.y))*vic;
      float attaccoSuola = 1.-smoothstep(.001,.010,abs(y-.026));
      float attaccoCollo = 1.-smoothstep(.001,.013,abs(y-.120-.042*w));
      float giunta = max(attaccoSuola,attaccoCollo)*mezzoScafo;
      float scuro = max(sottoLeva,.56*giunta);
      gOcc *= 1.-.56*scuro;
      // Sul TPU pigmentato opaco la luce si allarga. Sulla costa
      // dell'innesto resta una traccia di sfregamento nella direzione dello sci.
      float puntaScafo = max(smoothstep(.103,.158,w),1.-smoothstep(-.108,-.075,w));
      float bordoScafo = max(puntaScafo,smoothstep(.025,.046,abs(u)));
      float abraso = bordoScafo*(1.-smoothstep(.036,.090,y))*smoothstep(.32,.68,usura);
      float righe = abs(fract(270.*y+15.*w+7.*abs(u)+.19*venaScafo)-.5);
      float graffio = (1.-smoothstep(.015,.14,righe))*abraso*fineScafo;
      vec3 satinato = col*(.95+.072*venaScafo+.052*granaScafo);
      satinato = mix(satinato, vec3(dot(col,vec3(.23,.68,.09))), .047);
      col = mix(col, satinato, vic)*(1.-.38*scuro);
      col = mix(col, col*.68+vec3(.137,.151,.158), graffio*.71);
      float opaco = (k<.5 ? .54 : .61) + .09*venaScafo + .095*granaScafo;
      // Conserva il sovrappiù di ruvidità dei graffi del modello originale.
      float segni = max(0.,gRuvido-t.a-.10*n1);
      gRuvido = mix(gRuvido,opaco+.105*abraso+.10*scuro+segni,vic);
      gAlt += .00013*granaScafo-.00022*graffio-.00035*giunta;
    } else if (k>3.5) {
      // Alluminio satinato lungo la leva, vivo sulle creste. La maschera
      // locale di leve-gente ferma la trama sugli accessori delle nuove maglie.
      float striaScafo = abs(fract(590.*y+34.*w-.08*venaScafo)-.5);
      float filoScafo = (.25-striaScafo)*fineScafo;
      vec3 lega = mix(col,vec3(.46,.51,.56),levaScafo ? .42 : .22);
      col = mix(col,lega,vic)*(1.+.22*filoScafo+.055*granaScafo);
      gMetallo = mix(gMetallo,.76,vic);
      gRuvido = mix(gRuvido,.415+.14*filoScafo+.08*granaScafo,vic);
      gAlt += filoScafo*.00015;
    } else if (k>2.5) {
      // Le tacche si interrompono sul ponte. L'acqua rimane nel fondo
      // dell'intaglio. I punti di presa sul ghiaccio restano più chiari.
      float soletta = 1.-smoothstep(.019,.024,y);
      float luce = smoothstep(.026,.052,abs(w-.011));
      float tagli = abs(fract(56.*w+8.*abs(u))-.5);
      float solco = (1.-smoothstep(.043,.13,tagli))*soletta*luce*mezzoScafo;
      float piede = (1.-smoothstep(.002,.009,y))*luce*vic;
      col *= 1.-.38*solco+.10*granaScafo;
      col += vec3(.022,.024,.026)*piede;
      gOcc *= 1.-.34*solco;
      gRuvido = mix(gRuvido,(levaScafo ? .74 : .86)+.05*granaScafo-.12*solco,vic);
      gAlt += .00023*granaScafo-.00085*solco;
    } else {
      // Fasce in polimero rinforzato e piccoli accenti verniciati.
      float costeScafo = (.25-abs(fract(242.*y+15.*u)-.5))*fineScafo;
      col *= 1.+.18*costeScafo+.065*granaScafo;
      gRuvido = mix(gRuvido,.51+.065*venaScafo+.115*costeScafo,vic);
      gAlt += .0003*costeScafo;
    }
  }

    // La neve pressata si ferma a chiazze sopra la gomma. Le chiazze stanno nello spazio del piede, non lungo l'anello: lì si stiravano in righe.
    float fiocco = onde(vec2(w * 62. + y * 21., u * 74. + y * 83.)) * .62 + onde(vec2(w * 171. - y * 60., u * 160. + y * 214.)) * .38; float sale = smoothstep(.049, .006, y + .034 * (fiocco - .5)) * smoothstep(.56, .69, fiocco) * step(.0015, y); col = mix(col, vec3(.78, .83, .90), sale * .78); gRuvido = mix(gRuvido, .86, sale); gMetallo *= 1. - sale; gAlt += sale * .0006 * vv; if (cuoio) col *= 1. - .25 * smoothstep(.095, .03, y); } // neve attaccata in basso, cuoio bagnato
  else if (tipo == 20) { // le ciocche: undici fili per nastro, ognuno finisce dove vuole; radice in ombra, punte schiarite
    float qx = vUvp.x * 32., se = floor(qx), a = clamp((fract(qx) - .02) / .96, 0., .999), v = clamp((fract(vUvp.y * 16.) - .01) / .98, 0., 1.), gru = floor(vChi.x / 5. + .01), k = vChi.x - gru * 5.; vec3 t = pow(texelFetch(tinteT, ivec2(int(gru * 5. + .5), int(vChi.y + .5)), 0).rgb, vec3(2.2)); t = max(t, vec3(.013, .0105, .009)); // il nero vero non è mai nero
    if (k > .5 && k < 1.5) { col = tinta(0.).rgb * (.7 + .4 * abs(sin(a * 22.))); gRuvido = .8; }
    else {
      // I fasci si aprono leggermente, ogni capello ha una linea curva
      // e il diametro apparente resta filtrato a distanza di gioco.
      float barba = step(1.5, gru);
      float cls = floor(se / 8.), nf = cls < .5 ? 5. : cls < 1.5 ? 12. : cls < 2.5 ? 34. : 64., largo = step(1.5, cls); // i capelli hanno sempre lo stesso spessore: cambia quanti ne porta il nastro
      float fil = a * nf + a * (1. - a) * nf * (.135 * sin(v * (7. + barba * 2.) + se + 2.6 * a) + largo * .05 * sin(v * 13. + a * 9. + se * 2.));
      float id = floor(fil), r = caso(vec2(id + .5, se + .5)), r2 = caso(vec2(se * 3. + 1.5, id + 7.5)), px = max(fwidth(fil), .001), r3 = caso(vec2(floor(fil / 5.) + .5, se + 9.5)), corta = step(floor(vUvp.y * 16.), .5), dett = vic * (1. - smoothstep(.5, 1.4, px));
      // Posto 10–14, barba e baffi. Se un pixel comprende più peli,
      // la variazione segue il fascio invece di saltare da un filo all'altro.
      if (gru == 2.) {
        float media = vic * (1. - dett);
        r = mix(r, .35 + .30 * fract(se * .618), .73 * media);
        r2 = mix(r2, .5, .52 * media);
      }
      // piene in mezzo, a fili solo ai bordi e in punta: niente trasparenze a retino sulla massa
      if (lont < 14.) { float fv = max(fwidth(v), .004), sfr = smoothstep(mix(.55, .22, corta), 1., v), orl = smoothstep(.29, .51, abs(a - .5)), A = clamp((mix(barba > .5 ? .46 + .54 * r : .66 + .34 * r, 1. - .46 * (.35 * r + .65 * r3), largo) - v) / fv + .5, 0., 1.) * clamp((v - mix(mix(.16, .07, corta), .30, step(1.5, gru) * step(gru, 2.5) * step(.5, cls)) * r2) / fv + .5, 0., 1.);
        float mez = (cls < .5 ? .62 : gru > 1.5 && gru < 2.5 ? .34 : .54) - mix(.46, .22, step(1.5, gru) * step(gru, 2.5)) * max(max(sfr, orl * smoothstep(.12, .5, v)), largo * .55 * smoothstep(.10, .45, v)) * (.35 + mix(r2, r3 * .6 + r2 * .6, largo)), buco = (mez - abs(fract(fil) - .5)) / px + .5; A *= mix(mix(1., min(1., 2. * mez), vic), clamp(buco, 0., 1.), dett); if (A < .12) discard; gAlfa = smoothstep(.12, .75, A); }
      col = t * mix(mix(gru > 1.5 && gru < 2.5 ? .72 : cls < .5 ? .74 : .36, .90, corta), 1., smoothstep(.0, .42, v)) * mix(1., .62 + .76 * r, .25 + .75 * dett) * mix(1., .74 + .52 * r3, largo * (.4 + .6 * vic)) * (1. - .30 * dett * pow(abs(fract(fil) - .5) * 2., 2.)) * (.86 + .28 * onde(vec2(fil * .45 * 11. / nf + se, v * 9.))) * (k > 2.5 ? 1.20 : k > 1.5 ? .72 : 1.); col += t * .10 * smoothstep(.55, 1., v); gLuce = (k > 1.5 && k < 2.5 ? .45 : 1.) * smoothstep(.02, .3, v) * (.6 + .8 * r); gRuvido = .68; { float br = texelFetch(ossaT, ivec2(207, int(vChi.y + .5)), 0).w; if (br > .01) { float g = (gru > 1.5 && gru < 2.5 ? 1. : .55 * step(vRest.y, 1.72)) * br * smoothstep(.30, .95, v + .5 * (r - .5) + .35 * (onde(vRest.xy * 90.) - .5)); col = mix(col, vec3(.80, .85, .91), min(.9, g)); gLuce *= 1. - g; } } /* la brina, in punta */ gOcc = mix(mix(.45, .95, corta), 1., smoothstep(0., .5, v)); vec3 fibra = fibraCapelli(a, v, se, dett, barba, nf);
      // Sole lungo il fusto, ombra fredda alle radici. Una componente
      // pigmentata rimane sulle punte anche per le barbe più chiare.
      col *= fibra.x * mix(vec3(1.), mix(vec3(.86, .86, .89), vec3(1.05, 1.02, .98), smoothstep(.08, .95, v)), vic);
      if (gru == 2.) {
        // Le punte canute diffondono la luce su un angolo più ampio.
        // Limita i picchi conservando i rapporti fra i canali della tinta.
        float chiara = smoothstep(.20, .70, dot(t, vec3(.213, .715, .072)));
        float picco = max(col.r, max(col.g, col.b));
        float radice = smoothstep(.02, .30, v), punta = smoothstep(.58, .98, v);
        col *= mix(1., (.78 + .22 * radice) / (1. + .67 * max(0., picco - .40)), vic);
        gLuce *= mix(1., mix(.69, .34, chiara) * (1. - .42 * punta), vic);
        gRuvido += .08 * vic;
        gAlfa *= mix(1., (.60 + .40 * radice) * (1. - .32 * punta), vic);
      }
      if (k > 3.5 && gru == 1.) {
        // La tinta 4 distingue un singolo pelo del sopracciglio. Il
        // riflesso si allarga sulla curva, lontano dalla radice.
        col *= mix(.52, .78, smoothstep(.1, .84, v));
        gRuvido = .76;
        gLuce *= .26;
      }
      if (gru > .5 && gru < 2.5 && k < 3.5 && grezza(53.).g > .5 && grezza(54.).a > .5) { // zuppi: scuri, lucidi, a ciocche appiccicate
        float cio = onde(vec2(fil * .42 + se * 3., v * 2.2 + se)); col *= mix(.62, mix(.34, .60, smoothstep(.25, .75, cio)), vic); gRuvido = mix(gRuvido, .36, .85); gLuce *= 1.05 + .8 * smoothstep(.45, .8, cio) * vic; }
      gFilo = vec3(fract(fil) - .5 + fibra.y, r - .5 + fibra.z, dett);
    }
  }
  else if (tipo == 6) {
    vec3 m = texture(masch, vec3(vUvp, 7.)).rgb; vec4 t = tinta(0.); float soglia = m.g * .95 + (m.r - .5) * 1.5; if (lont < 14. && soglia < .34) discard; { float cop = grezza(56.).w; if (cop > .2 && cop < .5) { float k = cop > .35 ? 1.24 : 1., cy = 1.55 + (.194 - .004 * cos(atan(vRest.x, vRest.z))) * k; if (abs(vRest.y - cy) < .033 * k) discard; } /* sotto la fascia i capelli stanno schiacciati: escono sopra e sotto, mai attraverso */ if (cop > .5 && vRest.y > (cop > .9 ? 1.650 : 1.705 + .02 * sin(vRest.x * 90.))) discard; } { float an = atan(vRest.x, vRest.z - .01), fi = onde(vec2(an * 95., vRest.y * 16.)) * .6 + onde(vec2(an * 210. + 3., vRest.y * 26.)) * .4; m.r = mix(m.r, clamp(m.r * .55 + fi * .55, 0., 1.), vic); } col = t.rgb * (.20 + 1.55 * m.r * m.r + .15 * m.r) * (.80 + .34 * onde(vRest.xy * 38.)); gRuvido = mix(.62, .46, m.r); gVello = .35; gAlt = m.r * .0022 * vic; gOcc *= .45 + .55 * m.r;
    if (grezza(53.).g > .5 && grezza(54.).a > .5) { col *= .50; gRuvido = .26; gVello = 0.; }
  } else {
    vec3 m = texture(masch, vec3(vUvp, float(min(strato, 7)))).rgb; vec4 t0 = tinta(0.); if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); t0 = vec4(lin(grezza(35.)), .95); float be = onde(vRest.xy * 90.) * .16; t0.rgb = mix(t0.rgb, lin(grezza(36.)), max(smoothstep(1.06, .90, length((q - vec3(0., 1.635, .135)) / vec3(.105, .075, .085)) + be), smoothstep(1.05, .85, length((q - vec3(.120, 1.838, .022)) / vec3(.028, .031, .022)) + be))); t0.rgb *= mix(1., .55, smoothstep(1.25, .95, length((q - vec3(.058, 1.735, .143)) / vec3(.026, .030, .03)))); } col = t0.rgb; gRuvido = t0.a; bool capo = strato < 6; if (sarto && strato < 2) m.g = 0.; /* le zip sono cucite davvero */ gStoffa = tipo == 15 ? .62 : 1.; vec4 t1 = tinta(1.), t2 = tinta(2.), t3 = tinta(3.);
    if (tipo == 2) { bool vela = strato == 2 && vUvp.y > 0.978, man = strato == 2 && vUvp.y > .645 && !vela; float ax = abs(vRest.x); /* i quadri girano attorno al busto e alla manica: niente righe che si spalmano sui fianchi */ vec2 q = strato == 2 ? (man ? vec2(atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01) * .6366, mix(vRest.y * 11., (vRest.y - ax) * 7.6 + 6.21, smoothstep(.17, .26, ax))) : vec2(atan(vRest.x, vRest.z + .01) * 1.7507, vRest.y * 11.)) : vRest.xy * 11.; if (vela && vUvp.x > .12) q += vec2(.31, .43); /* lo sprone continua i quadri della camicia */ vec2 f = fract(q), g = smoothstep(vec2(.0), vec2(.02), f) * smoothstep(vec2(.52), vec2(.50), f); vec2 sot = smoothstep(vec2(.70), vec2(.71), f) * smoothstep(vec2(.76), vec2(.75), f); float tr = mix(1., .8 + .4 * step(.5, fract((mm.x + mm.y) * .22)), vic); col = mix(col, t1.rgb, .5 * g.x * tr) ; col = mix(col, t1.rgb, .5 * g.y * (1.8 - tr)); col = mix(col, t2.rgb, .6 * max(sot.x, sot.y)); }
    else if (tipo == 3) { bool man = strato == 2 && vUvp.y > .645; float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703 + vRest.z * .149, y = man ? mix(vRest.y, 1.43 - lm, smoothstep(.0, .075, lm + .012)) : vRest.y; /* sulla manica le fasce girano attorno al braccio; alla cucitura della spalla hanno la quota del busto, così il disegno continua */ float gi = atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01 - lm * .149) * .6366; float b1 = step(abs(y - 1.34), .055), b2 = step(abs(y - 1.262), .010) + step(abs(y - 1.418), .010); vec2 q = vec2(man ? gi + .5 : atan(vRest.x, vRest.z + .02) * 1.7, (y - 1.34) / .11 + .5); float n = b1 * norve(q); n = max(n, b2 * step(.5, fract(q.x * 6. + step(.5, fract(y * 100.)) * .5))); float pu = (1. - b1) * step(length(fract(vec2(man ? gi * 3. : atan(vRest.x, vRest.z) * 5.5, y * 24.)) - .5), .11) * step(y, 1.24); col = mix(col, t1.rgb, clamp(n + pu, 0., 1.)); col = mix(col, t2.rgb, b2 * (1. - n)); }
    else if (tipo == 4) { float d = vRest.y + vRest.x * .55; float a = fract(d * 1.9 + .2 * sin(vRest.x * 9.)); col = a < .30 ? t0.rgb : a < .50 ? t1.rgb : a < .62 ? t2.rgb : a < .80 ? t3.rgb : t0.rgb; float z = step(.80, a) * step(.5, fract(vRest.x * 9. + step(.5, fract(vRest.y * 14.)) * .5)); col = mix(col, t2.rgb, z); }
    else if (tipo == 12) { vec2 q = vec2(atan(vRest.x, vRest.z) * 9., vRest.y * 30.); vec2 i = floor(q), f = fract(q) - .5 - (vec2(caso(i), caso(i + 9.)) - .5) * .5; float r = length(f), an = atan(f.y, f.x), fi = smoothstep(.02, -.02, r - .20 - .06 * cos(an * 5.)); col = mix(col, t2.rgb, fi * .9); col = mix(col, vec3(.8, .6, .1), smoothstep(.08, .06, r)); }
    else if (tipo == 13) { vec2 q = vRest.xy * 7. + vRest.z * 3.; float n = onde(q) * .7 + onde(q * 2.3) * .3; col = mix(col, t1.rgb, smoothstep(.50, .52, n)); }
    else if (tipo == 14) { vec2 q = (vRest.xy + vRest.z * .7) * 34.; vec2 i = floor(q), f = fract(q) - .5; float r = length(f + (vec2(caso(i), caso(i + 3.)) - .5) * .4); col = mix(col, t1.rgb, smoothstep(.40, .34, r) * smoothstep(.16, .22, r) * step(.25, caso(i + 5.) + .3 * sin(atan(f.y, f.x) * 3.))); col = mix(col, t2.rgb * .6 + col * .3, smoothstep(.2, .14, r)); }
    else if (tipo == 16) col = mix(col, t1.rgb, step(.5, fract(vRest.y * 9.)));
    if (capo && tipo != 5) { bool dir = strato == 5, mag = strato == 2; if (!mag && !dir && tipo != 4 && tipo != 13 && tipo != 14) col = mix(col, t1.rgb, smoothstep(.4, .6, m.r)); if (dir) { gDir = dirndl(col, t1.rgb, t3.rgb, vic); if (vRest.y > .99) { gNorm.xy = mix(gNorm.xy, vec2(.5), .8); gOcc = mix(gOcc, 1., .7); } } else if (!mag) col = mix(col, t2.rgb, smoothstep(.4, .6, m.g)); if (mag && vUvp.y < 0.978 && t3.a > .02 && vRest.y < 1.54 && abs(vRest.x) < .17) { // bretelle di cuoio: dritte davanti col pettorale, incrociate dietro; disegnate sulla forma, quindi col bordo netto
        float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004), k = smoothstep(.0175 + w, .0175 - w, abs(ax - asse)), wy = max(fwidth(vRest.y), .0004); if (vRest.z > .0) k = max(k, smoothstep(.019 + wy, .019 - wy, abs(vRest.y - 1.285)) * step(ax, .088));
        float cu = smoothstep(.0145, .0135, abs(ax - asse)) * smoothstep(.0115, .0125, abs(ax - asse)) * vic * step(.4, fract(vRest.y * 170.)); col = mix(col, t3.rgb * (.86 + .22 * onde(vRest.xy * 320.)) * (1. + .5 * cu), k); gRuvido = mix(gRuvido, .5, k); gAlt += k * .0016; } else if (mag && tipo == 2 && m.g > .5) col *= .8; if (strato == 1 && m.b > .5) col = t1.rgb * .7; }
    if (tipo == 1 || tipo == 3 || strato == 7 && tipo == 0 && vChi.x > 34.5 && vChi.x < 39.5) { vec2 q = mm * vec2(.20, .24); float r = abs(fract(q.x) - .5); float h = sqrt(max(0., .25 - r * r)) * (.7 + .3 * sin((q.y + r * 1.4) * 6.283)); gAlt = h * .0016 * vic * step(float(strato), 6.); col *= mix(1., .72 + .62 * h, vic); gRuvido = .92; gVello = .55; }
    else if (tipo == 5) { float n = onde(vUvp * vec2(420., 110.)) * .55 + onde(vUvp * vec2(900., 260.) + 5.) * .45, g = onde(vRest.xy * 46. + vRest.z * 40.); if (strato < 6) { col = mix(col, t1.rgb, smoothstep(.10, .075, length(vec2(vRest.x, (vRest.y - 1.12) * .55))) * step(0., vRest.z) * step(float(strato), 2.)); } col *= mix(.95, .50 + .55 * n + .35 * g, vic * .6 + .4); gAlt = (n * .0020 + g * .003) * vic; gRuvido = .97; gVello = 1.; gNorm.xy = mix(gNorm.xy, vec2(.5), .6); }
    else if (tipo == 11) { float n = onde(mm * .16) * .6 + onde(mm * .45) * .4; col *= .75 + .4 * n; gAlt = n * .0006 * vic; gRuvido = .62 + .2 * n; float ri = strato == 4 ? smoothstep(.0, 1., sin(vUvp.x * 160.) * sin(vUvp.y * 160.)) : 0.; col *= 1. + 0. * ri; if (strato == 4 && vChi.x == 20.) cuoioGente(col, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    else if (tipo == 17) { gRuvido = .95; gVello = .5; float n = onde(vRest.xy * 210. + vRest.z * 170.); col *= .88 + .2 * n; gAlt = n * .0004 * vic; }
    else { // la stoffa liscia: due generi (saia da guscio, nylon stropicciato), sempre opachi; la trama si vede finché sta nei pixel, poi diventa ruvidezza
      vec4 modello = grezza(59.); float tessitura, ge = step(.5, modello.z), pm = max(fwidth(mm.x), fwidth(mm.y)), f1 = 1. - smoothstep(.28, .75, pm), f2 = 1. - smoothstep(1.2, 4., pm), n = onde(mm * .035), me = onde(mm * vec2(.62, .17)) * .5 + onde(mm * vec2(.17, .62) + 9.) * .5, cr = 1. - abs(onde(mm * .062 + 3.) + .5 * onde(mm * .15) - .75) * 1.6, sa = sin((mm.x + mm.y) * 3.6), gq = max(smoothstep(.42, .47, abs(fract(mm.x / 6.) - .5)), smoothstep(.42, .47, abs(fract(mm.y / 6.) - .5)));
      if (tipo == 15) { gAlt = (.00048 * cr * f2 + .00030 * onde(mm * .22)) * vic; gRuvido = .62 + .12 * (me - .5); gVello = .12; tessitura = (.90 + .16 * n) * (1. + sa * .07 * f1) * mix(1., .90 + .2 * me, f2); }
      else { gAlt = (mix(sa * .00006, gq * .00010, ge) * f1 + mix(.00022, .00062, ge) * cr * f2 + .00055 * onde(mm * vec2(.05, .034))) * vic; tessitura = (.90 + .16 * n) * mix(1., .80 + .40 * me, f2 * .8) * (1. + mix(sa * .10, -gq * .13, ge) * f1); gRuvido = clamp(max(gRuvido, mix(.82, .70, ge)) + .10 * (me - .5), .6, .95); gVello = mix(.30, .10, ge); }
      if (strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15))
        giaccaNeve(col,t0.rgb,t1.rgb,t3.rgb,int(modello.w*255.+.5)-1,tipo==15,ge>.5,pm,vic,me,cr,smoothstep(.4,.6,m.g));
      if (strato == 2 && vChi.x == 15. && (tipo == 0 || tipo == 2)) { vec4 ca = grezza(19.); int q = int(ca.w * 255. + .5); if (vUvp.y > 0.978) collettoGente(col, vUvp.x > 0.5, pm, vic); else if (q > 0 && q < 4) camiciaGente(col, lin(ca), q, pm, vic, t3.a > .02); }
      if (strato == 3 && vChi.x == 25. && (tipo == 0 || tipo == 4 || tipo == 19)) { vec4 tg = grezza(29.); int mo = tipo == 0 ? int(tg.w * 255. + .5) - 1 : -1; if (mo < 7) calzoniNeve(col, t0.rgb, lin(tg), mo, pm, vic, me); }
      col *= tessitura;
    }
    if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); float oc = length((q - vec3(.058, 1.735, .143)) / vec3(.0185, .0225, .0205)), na = length((q - vec3(0., 1.688, .192)) / vec3(.026, .019, .020)), de = max(abs(q.x - .009) / .0085, max(abs(q.y - 1.583) / .026, (.168 - q.z) / .001)); if (oc < 1. || na < 1.) { col = vec3(.012); gRuvido = oc < 1. ? .06 : .32; gAlt = 0.; gVello = 0.; } else if (de < 1.) { col = lin(grezza(39.)); gRuvido = .3; gAlt = 0.; gVello = 0.; } }
    if (strato == 5) gAlt += gDir;
    if (telo && vCav > -5.) { float lu = mix(clamp((vCav * 6. + 7.) / 13., 0., 1.), vChi.x > 45.5 ? .40 : 1., vCopre.z); gOcc *= mix(.35, 1., lu); col *= mix(.55, 1., lu); } if (telo && vic > .01) gAlt += cappuccio(col, vChi.x - 45., tipo == 15, vic);
    // Stoffa prima delle finiture. Il catarifrangente e la stampa
    // del marchio hanno una loro risposta anche al sole basso.
    if ((vChi.x >= 15. && vChi.x <= 25. || vChi.x == 45.) && strato < 6 && tipo != 5) {
      float fondoTela = vChi.x == 25. ? .85 : .80;
      gRuvido = max(gRuvido, tipo == 15 ? .72 : fondoTela);
    }
    if (tipo == 19) { // la divisa: sprone più scuro col filetto rosso, banda rossa e filo catarifrangente su busto e maniche, tasche, grado sul petto, fiamma sulla manica; lungo la gamba la banda larga
      vec3 ro = t2.rgb * (.88 + .22 * onde(mm * .5)); float ax = abs(vRest.x), y = vRest.y;
      if (strato != 13 && int(grezza(59.).x * 255. + .5) == 28) col = mimeticaGente(col, t1.rgb);
      if (strato == 0 && vCav < 1.02) { bool man = vUvp.y > .645, dav = vRest.z > 0. && !man; float lm = (ax - .21) * .695 - (y - 1.428) * .703 + vRest.z * .149, sp = man ? .075 - lm : -1., b = man ? abs(lm - .205) : abs(y - 1.275), pw = max(fwidth(sp), .0003), pb = max(fwidth(b), .0003);
        col = mix(col, t1.rgb * (.9 + .16 * onde(mm * .035)), smoothstep(-pw, pw, sp)); if (!man && y < 1.24) { float fi = abs(vRest.z + .01) - .040; col = mix(col, t1.rgb, smoothstep(pw, -pw, fi) * step(.10, ax)); }
        col = mix(col, ro, smoothstep(.0032 + pw, .0032 - pw, abs(sp))); gAlt += .0008 * smoothstep(.0045, .001, abs(sp)) * vic; col = mix(col, ro, smoothstep(.020 + pb, .020 - pb, b)); float ca = smoothstep(.0050 + pb, .0050 - pb, abs(b - .0275)); col = mix(col, vec3(.47, .50, .53) * (.92 + .16 * step(.5, fract((mm.x + mm.y) * .5))), ca); gRuvido = mix(gRuvido, .34, ca);
        gStoffa *= 1. - ca; gVello *= 1. - ca;
        // Orli ribattuti della banda e punti spezzati. Il passo scompare
        // sotto il pixel, mentre l'orlo continua a ricevere ombra.
        float distanzaFilo = abs(b - .017);
        float orlo = 1. - smoothstep(.00035, .0012 + pb, distanzaFilo);
        float dettaglio = 1. - smoothstep(.0007, .003, pb);
        float punto = orlo * dettaglio * step(.37, fract(mm.x / 3.8));
        gAlt += (.00052 * punto - .0003 * orlo) * vic;
        col = col * (1. - .32 * orlo * dettaglio) + punto * vec3(.085, .019, .018);
        if (dav) { vec2 q = vec2(ax - .112, y - 1.212), d = abs(q) - vec2(.046, .021), e = abs(vec2(ax - .118, y - .905)) - vec2(.052, .024); float f = min(abs(max(d.x, d.y)), abs(max(e.x, e.y))), g = min(max(d.x, d.y), max(e.x, e.y)); col *= 1. - .45 * smoothstep(.0022, .0006, f); gAlt += .0011 * smoothstep(.001, -.0015, g) * vic; col = mix(col, col * 1.6 + .02, smoothstep(.0009, .0004, abs(g + .0045)) * step(.4, fract((mm.x + mm.y) / 3.4)) * (1. - smoothstep(.8, 2., max(fwidth(mm.x), fwidth(mm.y)))));
          vec2 gr = (vRest.xy - vec2(-.090, 1.352)) / vec2(.021, .030); float m1 = max(abs(gr.x), abs(gr.y)), gw = max(fwidth(gr.x), fwidth(gr.y)); if (m1 < 1.1) { int n = int(grezza(59.).w * 255. + .5); vec3 c = t1.rgb * .6; float v = (gr.y - .62 + abs(gr.x) * .42) / -.34, k = step(0., v) * step(v, float(n)) * step(abs(gr.x), .68) * smoothstep(.30, .20, abs(fract(v) - .42)); c = mix(c, vec3(.74, .75, .77), k); c = mix(c, ro, smoothstep(.86 - gw, .86, m1)); col = mix(col, c, smoothstep(1. + gw, 1. - gw, m1)); gAlt += .0010 * smoothstep(1.05, .95, m1) * vic; } }
        if (man && (ax - .21) * .703 + (y - 1.428) * .695 > .0) { vec2 s = scritta(24, vec2(-vRest.z * sign(vRest.x), -lm), vec2(0., -.130), .52); float k = smoothstep(.25, .75, s.r); col = mix(col, vec3(.78, .79, .80), k); col = mix(col, ro, smoothstep(.25, .75, s.g) * (1. - k)); } }
      else if (strato == 3 && vCav < 1.02) { float b = abs(vRest.z + .012), pb = max(fwidth(b), .0003); float gi = smoothstep(.022, .0, abs(y - .50) - .085) * step(.0, vRest.z); col = mix(col, t1.rgb * .8, gi * .8); col = mix(col, ro, smoothstep(.021 + pb, .021 - pb, b) * step(.13, ax)); }  if ((strato == 0 || strato == 3) && vCav < 1.02) divisaGente(col, strato, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    if (abs(gCuci.x - 4.4) < 20.) cuciVera(col, gCuci.x, gCuci.y, gCuci.z, gCuci.w);
    if ((strato == 0 || strato == 1 || strato == 3) && (tipo == 0 || tipo == 15 || tipo == 19)) { ivec4 mk = ivec4(grezza(59.) * 255. + .5); if (mk.x > 0) { int id = mk.x - 1; vec2 s = vec2(0.); float dav = step(0., vRest.z), ax = abs(vRest.x); // il marchio: piccolo sul petto a sinistra, fra le scapole, sulla coscia
      if (tipo != 19) { if (strato < 3) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.079, tipo == 15 ? 1.376 : 1.351), .116) : mk.y > 0 ? scritta(id, vec2(-vRest.x, vRest.y), mk.y > 2 ? vec2(0., 1.36) : mk.y > 1 ? vec2(0., 1.205) : vec2(0., 1.415), mk.y > 2 ? .40 : .24) : vec2(0.); else if (dav > .5) s = scritta(id, vec2(-vRest.y, vRest.x), vec2(-.70, .125), .13); }
      else if (strato == 0) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.092, 1.352), .135) : scritta(id, vec2(-vRest.x, vRest.y), vec2(0., 1.362), .40);
      float lu = dot(mix(t0.rgb, t1.rgb, strato < 2 ? smoothstep(.4, .6, m.r) : 0.), vec3(.3, .55, .15)); vec3 in_ = tipo == 19 || lu < .22 ? vec3(.80, .82, .84) : vec3(.012, .013, .016); float k = smoothstep(.25, .75, s.r); col = mix(col, in_, k); col = mix(col, tipo == 19 ? vec3(.5, .01, .02) : in_, smoothstep(.25, .75, s.g) * (1. - k)); gRuvido = mix(gRuvido, .42, k); gStoffa *= 1. - .65 * k; gAlt += k * .0003 * vic; } }
    if (sarto) { // nelle valli delle pieghe è più scuro e più pieno, sui dossi la stoffa è consumata; gli orli hanno due cuciture; dentro c'è la fodera
      float va = clamp(vCav, 0., 1.), ds = clamp(-vCav, 0., 1.), lu = dot(col, vec3(.3, .55, .15)); col = mix(col, max(vec3(0.), mix(vec3(lu), col, 1.04)) * .70, va * .75); col = mix(col, mix(vec3(lu), col, .86) * 1.13 + .006, ds * .7); gOcc *= 1. - .45 * va;
      if (strato == 0 || strato == 3) { vec2 w = strato == 0 ? vec2(57., 1222.) : vec2(52., -99.); float q = min(min(abs(mm.y - w.x), abs(mm.y - w.x - 5.)), min(abs(mm.y - w.y), abs(mm.y - w.y + 5.))), pw = max(fwidth(mm.y), .001), c1 = smoothstep(.75 + pw * .5, .35, q) * step(.36, fract(mm.x / 3.6)) * (1. - smoothstep(.9, 2.2, max(pw, fwidth(mm.x)))); col = mix(col, col * 1.5 + .02, c1 * .8); gAlt -= smoothstep(2.4, .4, q) * .00035 * vic; }
      if (vCav > 1.05) { col = mix(col, mix(vec3(lu), col, .5) * .5 + .012, smoothstep(1.05, 1.12, vCav)); gRuvido = .7; } }
    capo = true;
  }
  // le pieghe vive: capi, toppe e ghette passano di qui insieme, così il programma le contiene una volta sola
  bool cucita = strato == 13 && vChi.x > 24.5 && vChi.x < 28.5; if (tipo != 5 && (capo && strato < 6 || cucita && gMetallo < .1 && tipo != 20)) { float vip = 1. - smoothstep(20., 38., lont); if (vip > .01) { float h = viva(cucita ? 3 : strato, cucita ? 1. : tipo == 15 ? 1.8 : strato == 2 ? 1.4 : 1.); gAlt += h * vip; float va = cucita ? clamp(-h * vip * 170., 0., 1.) : clamp(-h * 170., 0., 1.) * vip; col *= 1. - .30 * va; gOcc *= 1. - .40 * va; } }
  if (capo && strato < 6 && strato != 2) { float bag = smoothstep(.34, .10, vRest.y); col = mix(col, col * .62 + vec3(.05), bag * (.35 + .4 * onde(mm * .03))); }   // l'orlo dei calzoni bagnato di neve sporca
  if ((vChi.x > 14.5 && vChi.x < 29.5 || vChi.x > 44.5 && vChi.x < 49.5) && gMetallo < .1 && (strato < 6 || strato == 13 || strato == 7) && tipo != 5 && tipo != 20) { // luce-stoffa.js
    // drappo.js: come cade la stoffa; sui calzoni già scolpiti solo un accenno, alla giacca solo quando la maglia non ha già le sue pieghe
    bool gamba = strato == 3 || cucita; float cala = 1. - smoothstep(20., 38., lont);
    if (gamba && !sarto) { // la ghetta antitaglio, che da vicino è cucita sopra: più alta all'interno
      float t = clamp((.895 - vRest.y) / .8, 0., 1.); vec2 q = vec2(.088 + .029 * t - abs(vRest.x), vRest.z); float su = .239 + .067 * clamp(q.x / (length(q) + 1e-4) * 2. - .23, 0., 1.), pw = max(fwidth(vRest.y), .0008);
      col = mix(col, mix(vec3(.029, .033, .042), tinta(0.).rgb, .12), smoothstep(su + pw, su - pw, vRest.y) * smoothstep(.153 - pw, .153 + pw, vRest.y)); }
    if (cala > .01 && (gamba || strato < 2 && tipo == 0 && !sarto)) { float h = (gamba ? cadeCalzone(vRest) * (sarto ? .16 : strato == 13 ? .75 : 1.) : cadeGiacca(vRest)) * cala, va = clamp(-h * 200., 0., 1.); gAlt += h; col *= 1. - .34 * va + .10 * clamp(h * 300., 0., 1.); gOcc *= 1. - .35 * va; }
    // sul filo scuro la piega si vede dai dossi, dove la fibra sfregata sparge luce
    if (sarto && vCav < 1.02) { float mx = max(col.r, max(col.g, col.b)), nero = 1. - smoothstep(.04, .26, mx); col = col * (1. + .9 * nero * max(0., -vCav)) + nero * (.030 * smoothstep(-.10, -.75, vCav) - .010 * smoothstep(.1, .7, vCav)) * vec3(.94, .98, 1.08); gVello = mix(gVello, max(gVello, .55), nero); }
    if (bagno) elastico(col); col = telaVera(col); }
  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16);   // la luce fredda della neve toglie un po' d'arancio alla pelle

  if (vBianca > .01 && !(tipo >= 7 && tipo <= 9) && !(vCopre.x > .5 && (tipo == 20 || tipo == 6))) {
    vec3 cie = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float su = dot(normalize(vNormal), cie), alto = smoothstep(.12, .88, su), vi = 1. - smoothstep(10., 34., lont);
    vec3 q = vChi.x > 44.5 && vChi.x < 49.5 ? vec3((vUvp.x - 0.2) / 0.52 * .62, (vUvp.y - 0.036) / 0.21 * .36, 0.) : vRest; float a = grumi(q * 30. + vChi.y * 7.), b = grumi(q * 85. + 3.), c = vi > .01 ? grumi(q * 420.) : .5, h = vBianca * 1.55 * alto - .16 - .80 * (a * .58 + b * .42), f = smoothstep(-.012, .085, h);
    // prima i fiocchi uno per uno, poi si uniscono in un velo, poi in un cuscino
    float fi = vi < .01 ? 0. : max(fiocco(q * 95. + b * .6, (.10 + .42 * vBianca) * smoothstep(-.10, .75, su)), .8 * fiocco(q * 170. + a, (.08 + .40 * vBianca) * smoothstep(-.25, .6, su))) * smoothstep(0., .10, vBianca) * vi; f = max(f, fi * .9); if (tipo == 20) f *= .75;
    col = mix(col, vec3(.84, .885, .95) * (.93 + .09 * c), f * .97); gAlt = mix(gAlt, (.0034 * smoothstep(0., .42, h) + .0011 * b * step(0., h) + fi * .0009 + c * .00025) * vi, f); gNorm = mix(gNorm, vec3(.5, .5, 1.), f); gRuvido = mix(gRuvido, .86, f); gOcc = mix(gOcc, 1., f); gVello *= 1. - f; gMetallo *= 1. - f; }
  col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
  if (vFer.x + vFer.y > .5) { int y = int(vChi.y + .5); float orlo = 0.; { vec4 bu = texelFetch(ossaT, ivec2(220, y), 0); if (bu.w > .001 && vFer.w < .5) { vec3 dv = vRest - bu.xyz; float l = length(dv) / bu.w + (tN(vRest * 34.) - .5) * .34 + (tN(vRest * 120.) - .5) * .16; if (l < 1.) discard; orlo = 1. - smoothstep(.0, .75, l - 1. + (tN(vRest * 60.) - .5) * .5); } }
    for (int i = 0; i < 4; i++) { uFer[i] = texelFetch(ossaT, ivec2(198 + i, y), 0); uFerT[i] = texelFetch(ossaT, ivec2(202 + i, y), 0); } vec3 fer = ferite(vRest); if (vFer.y > .5) { float zuppo; if (mozzo(vRest, vFer, zuppo)) discard; fer.x = max(fer.x, smoothstep(.05, .45, zuppo)); fer.y = max(fer.y, zuppo); } fer.x = max(fer.x, smoothstep(.05, .45, orlo)); fer.y = max(fer.y, orlo); diffuseColor.rgb = insanguina(diffuseColor.rgb, fer); gRuvido = mix(gRuvido, mix(.42, .17, fer.y), fer.x * .9); gVello *= 1. - fer.x; }
 diffuseColor.a = gAlfa;

#else

  { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (vDis >= 0. ? n > vDis : n < -vDis) discard; if (n > smoothstep(.42, .74, vVia)) discard; }  // chi finisce addosso alla camera si scioglie
 
  int strato = int(vChi.z + .5), tipo = int(vChi.w + .5); copreVia(strato, tipo); bool muso = tipo == 18, capo = false; if (muso) tipo = 5; vec3 col = vec3(.5); gMetallo = 0.; gRuvido = .75; gOcc = 1.; gVello = 0.; gAlt = 0.; gNorm = vec3(.5, .5, 1.);
  float lont = length(vViewPosition), vic = 1. - smoothstep(5., 11., lont); vec2 mm = vUvp * 1280.;   // sui capi 1 = 1,28 m
  if (strato < 12) gNorm = texture(rilievo, vec3(vUvp, float(strato))).xyz; gOcc = strato == 11 ? 1. : gNorm.z; if (strato < 8) { float cuci = max(smoothstep(.34, .16, gOcc), smoothstep(.72, .92, length(gNorm.xy * 2. - 1.))); gOcc = mix(gOcc, .72, cuci); gNorm.xy = mix(gNorm.xy, vec2(.5), cuci); if (vChi.x > 44.5 && vChi.x < 49.5) { gOcc = .92; gNorm = vec3(.5, .5, 1.); } else if (strato == 1) { gOcc = max(gOcc, .75); gNorm.xy = mix(gNorm.xy, vec2(.5), .45); } else if (tipo != 2 && vCav > -5.) { gOcc = mix(gOcc, 1., .5); gNorm.xy = mix(gNorm.xy, vec2(.5), .60); } else if (tipo == 15) { gOcc = mix(gOcc, 1., .85); gNorm.xy = mix(gNorm.xy, vec2(.5), .92); } } /* il piumino da vicino è cucito dalla sartoria sulla forma della giacca: della sua mappa resta poco */ /* nelle cuciture della mappa non c'è niente di cotto: niente puntini neri */
  bool bagno = strato == 3 && grezza(54.).a > .5 && vRest.y > .60; if (bagno) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } // i pantaloncini da bagno non hanno le cuciture dei calzoni
  gStoffa = 0.; bool telo = vChi.x > 44.5 && vChi.x < 46.5, sarto = vCav > -5. && !telo;
  if (!gl_FrontFacing && sarto && vCav < 1.05 && strato < 3 && abs(vRest.x) > .13 && abs(vRest.x) < .52 && vRest.y < 1.45 && vRest.y > .97) discard; // a gomito chiuso o ascella tirata un lembo della manica si rovescia: il rovescio non si deve vedere. Sotto le maniche è il dentro della giacca: senza, ci si vedeva attraverso

  if (strato == 13) { col = vUvp.x * 8. < 1. ? tinta(2.).rgb * .6 : tinta(0.).rgb; gStoffa = 1.; gRuvido = .8; }
  else if (tipo == 8) { vec3 pe = texture(pelli, vec3(vUvp, floor(grezza(55.).x * 4. + .5))).rgb; bool occhio = vUvp.x > .2 && vUvp.y > .87, bocca = !occhio && vUvp.y > .615 && vRest.y > 1.55;
    if (occhio) { col = pe; gRuvido = .16; gNorm.xy = vec2(.5); } else if (bocca) { col = pe * vec3(1.35, .85, .82); gRuvido = .6; gOcc = .5; }
    else { col = mix(PELLE, pe, smoothstep(.004, .075, vRest.y - 1.479 - max(0., .064 - vRest.z) * .34)) * tinta(0.).rgb * vec3(1.85, 2.9, 3.6); vec4 v0 = grezza(55.), v1 = grezza(56.); vec3 ca = tinta(5.).rgb, ba = tinta(10.).rgb; float rasa = 0., gr = onde(vUvp * 900.) * .5 + onde(vUvp * 430. + 7.) * .5;
      { vec4 fo = grezza(58.); vec3 q = testaModello(vRest, fo); // la testa di donne e bambini torna nelle misure del modello
        float an = abs(degrees(atan(q.x, q.z - .008))), h = attaccatura(an, v1.z), pet = onde(vec2(an * 1.9, q.y * 70.)) * .010 + onde(vec2(an * 5., q.y * 160.)) * .006, d = q.y - h + pet - .008, su = smoothstep(-.004, .010, d) * v1.x * (1. - fo.w * max(.15 + .85 * smoothstep(1.712, 1.742, q.y - pet * 2.), smoothstep(68., 58., an))), pu = caso(floor(vUvp * 1500.)); su *= mix(mix(.35, 1., pu), 1., smoothstep(.45, .9, v1.x)); col = mix(col, mix(ca, col, .3 * fo.w) * mix(.58 + .36 * gr, .8, fo.w), clamp(su, 0., .97)); rasa = su; gOcc *= 1. - .2 * su; }
      vec3 mo = texture(masch, vec3(vUvp, 8.), 4.).rgb; // la maschera sfumata: a grana piena faceva macchie chiare sotto i peli
      float gb = mix(.5, onde(vUvp * 2600.) * .55 + onde(vUvp * 1500. + 7.) * .45, 1. - smoothstep(.2, .7, fwidth(vUvp.x) * 2600.)), pb = clamp(max(mo.g * v0.y, mo.b * v0.z) * 2.1 * (.82 + .24 * gb), 0., .92); col = mix(col, mix(ba * (.70 + .4 * gb), col * .5, .18), pb);
      if (grezza(58.).x > .1 && vRest.z > .05) { vec4 fo = grezza(58.); vec3 qm = testaModello(vRest, fo); float by = qm.y, bx = abs(qm.x), ar = 1.6955 + .0088 * sin(clamp((bx - .012) / .043, 0., 1.) * 2.35) - .0022 * smoothstep(.040, .060, bx), al = .0025 * (1. - .62 * smoothstep(.028, .058, bx)), so = smoothstep(al, al * .25, abs(by - ar)) * smoothstep(.0115, .020, bx) * smoothstep(.0595, .050, bx) * (.62 + .38 * onde(vec2(bx * 1500. - vRest.y * 700., vRest.y * 260.))); col = mix(col, tinta(9.).rgb * .9 + .012, so * .72); } // sotto i peli delle sopracciglia, la loro ombra

      gRuvido = mix(mix(.50, .72, pb), .86, clamp(rasa, 0., 1.)); } }
  else if (tipo == 7 || tipo == 9) { col = (tipo == 9 ? mix(texture(pelli, vec3(vUvp, 3.)).rgb * vec3(.92, .885, .80), PELLE, versoPolso()) : PELLE) * tinta(0.).rgb * vec3(1.85, 2.9, 3.6); gRuvido = .55; if (tipo == 7) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } }
  else if (strato == 12) { col = tinta(0.).rgb * .97; gRuvido = .72; gNorm = vec3(.5, .5, 1.); gOcc = 1.; }
  else if (tipo == 10) { vec4 t = tinta(0.); float k = vChi.x - 30.; col = t.rgb; gRuvido = k > 2.5 ? .82 : t.a; if (k > 3.5) { gMetallo = .9; gRuvido = .4; } gNorm = vec3(.5, .5, 1.); gOcc = clamp(.62 + vRest.y * 3.2, .5, 1.); }
  else if (tipo == 20) { // le ciocche: undici fili per nastro, ognuno finisce dove vuole; radice in ombra, punte schiarite
    float qx = vUvp.x * 32., se = floor(qx), a = clamp((fract(qx) - .02) / .96, 0., .999), v = clamp((fract(vUvp.y * 16.) - .01) / .98, 0., 1.), gru = floor(vChi.x / 5. + .01), k = vChi.x - gru * 5.; vec3 t = pow(texelFetch(tinteT, ivec2(int(gru * 5. + .5), int(vChi.y + .5)), 0).rgb, vec3(2.2)); t = max(t, vec3(.013, .0105, .009)); // il nero vero non è mai nero
    if (k > .5 && k < 1.5) { col = tinta(0.).rgb * (.7 + .4 * abs(sin(a * 22.))); gRuvido = .8; }
    else {
      // I fasci si aprono leggermente, ogni capello ha una linea curva
      // e il diametro apparente resta filtrato a distanza di gioco.
      float barba = step(1.5, gru);
      float cls = floor(se / 8.), nf = cls < .5 ? 5. : cls < 1.5 ? 12. : cls < 2.5 ? 34. : 64., largo = step(1.5, cls); // i capelli hanno sempre lo stesso spessore: cambia quanti ne porta il nastro
      float fil = a * nf + a * (1. - a) * nf * (.135 * sin(v * (7. + barba * 2.) + se + 2.6 * a) + largo * .05 * sin(v * 13. + a * 9. + se * 2.));
      float id = floor(fil), r = caso(vec2(id + .5, se + .5)), r2 = caso(vec2(se * 3. + 1.5, id + 7.5)), px = max(fwidth(fil), .001), r3 = caso(vec2(floor(fil / 5.) + .5, se + 9.5)), corta = step(floor(vUvp.y * 16.), .5), dett = vic * (1. - smoothstep(.5, 1.4, px));
      // Posto 10–14, barba e baffi. Se un pixel comprende più peli,
      // la variazione segue il fascio invece di saltare da un filo all'altro.
      if (gru == 2.) {
        float media = vic * (1. - dett);
        r = mix(r, .35 + .30 * fract(se * .618), .73 * media);
        r2 = mix(r2, .5, .52 * media);
      }
      // piene in mezzo, a fili solo ai bordi e in punta: niente trasparenze a retino sulla massa
      if (lont < 14.) { float fv = max(fwidth(v), .004), sfr = smoothstep(mix(.55, .22, corta), 1., v), orl = smoothstep(.29, .51, abs(a - .5)), A = clamp((mix(barba > .5 ? .46 + .54 * r : .66 + .34 * r, 1. - .46 * (.35 * r + .65 * r3), largo) - v) / fv + .5, 0., 1.) * clamp((v - mix(mix(.16, .07, corta), .30, step(1.5, gru) * step(gru, 2.5) * step(.5, cls)) * r2) / fv + .5, 0., 1.);
        float mez = (cls < .5 ? .62 : gru > 1.5 && gru < 2.5 ? .34 : .54) - mix(.46, .22, step(1.5, gru) * step(gru, 2.5)) * max(max(sfr, orl * smoothstep(.12, .5, v)), largo * .55 * smoothstep(.10, .45, v)) * (.35 + mix(r2, r3 * .6 + r2 * .6, largo)), buco = (mez - abs(fract(fil) - .5)) / px + .5; A *= mix(mix(1., min(1., 2. * mez), vic), clamp(buco, 0., 1.), dett); if (A < .12) discard; gAlfa = smoothstep(.12, .75, A); }
      col = t * mix(mix(gru > 1.5 && gru < 2.5 ? .72 : cls < .5 ? .74 : .36, .90, corta), 1., smoothstep(.0, .42, v)) * mix(1., .62 + .76 * r, .25 + .75 * dett) * mix(1., .74 + .52 * r3, largo * (.4 + .6 * vic)) * (1. - .30 * dett * pow(abs(fract(fil) - .5) * 2., 2.)) * (.86 + .28 * onde(vec2(fil * .45 * 11. / nf + se, v * 9.))) * (k > 2.5 ? 1.20 : k > 1.5 ? .72 : 1.); col += t * .10 * smoothstep(.55, 1., v); gLuce = (k > 1.5 && k < 2.5 ? .45 : 1.) * smoothstep(.02, .3, v) * (.6 + .8 * r); gRuvido = .68; { float br = texelFetch(ossaT, ivec2(207, int(vChi.y + .5)), 0).w; if (br > .01) { float g = (gru > 1.5 && gru < 2.5 ? 1. : .55 * step(vRest.y, 1.72)) * br * smoothstep(.30, .95, v + .5 * (r - .5) + .35 * (onde(vRest.xy * 90.) - .5)); col = mix(col, vec3(.80, .85, .91), min(.9, g)); gLuce *= 1. - g; } } /* la brina, in punta */ gOcc = mix(mix(.45, .95, corta), 1., smoothstep(0., .5, v)); vec3 fibra = fibraCapelli(a, v, se, dett, barba, nf);
      // Sole lungo il fusto, ombra fredda alle radici. Una componente
      // pigmentata rimane sulle punte anche per le barbe più chiare.
      col *= fibra.x * mix(vec3(1.), mix(vec3(.86, .86, .89), vec3(1.05, 1.02, .98), smoothstep(.08, .95, v)), vic);
      if (gru == 2.) {
        // Le punte canute diffondono la luce su un angolo più ampio.
        // Limita i picchi conservando i rapporti fra i canali della tinta.
        float chiara = smoothstep(.20, .70, dot(t, vec3(.213, .715, .072)));
        float picco = max(col.r, max(col.g, col.b));
        float radice = smoothstep(.02, .30, v), punta = smoothstep(.58, .98, v);
        col *= mix(1., (.78 + .22 * radice) / (1. + .67 * max(0., picco - .40)), vic);
        gLuce *= mix(1., mix(.69, .34, chiara) * (1. - .42 * punta), vic);
        gRuvido += .08 * vic;
        gAlfa *= mix(1., (.60 + .40 * radice) * (1. - .32 * punta), vic);
      }
      if (k > 3.5 && gru == 1.) {
        // La tinta 4 distingue un singolo pelo del sopracciglio. Il
        // riflesso si allarga sulla curva, lontano dalla radice.
        col *= mix(.52, .78, smoothstep(.1, .84, v));
        gRuvido = .76;
        gLuce *= .26;
      }
      if (gru > .5 && gru < 2.5 && k < 3.5 && grezza(53.).g > .5 && grezza(54.).a > .5) { // zuppi: scuri, lucidi, a ciocche appiccicate
        float cio = onde(vec2(fil * .42 + se * 3., v * 2.2 + se)); col *= mix(.62, mix(.34, .60, smoothstep(.25, .75, cio)), vic); gRuvido = mix(gRuvido, .36, .85); gLuce *= 1.05 + .8 * smoothstep(.45, .8, cio) * vic; }
      gFilo = vec3(fract(fil) - .5 + fibra.y, r - .5 + fibra.z, dett);
    }
  }

  else if (tipo == 6) { float m = texture(masch, vec3(vUvp, 7.)).r; col = tinta(0.).rgb * (.20 + 1.55 * m * m + .15 * m); gRuvido = .54; gVello = .35; }
  else { vec4 t0 = tinta(0.); if (muso) t0 = vec4(lin(grezza(35.)), .95); vec3 t1 = tinta(1.).rgb; col = t0.rgb; gRuvido = max(t0.a, strato < 6 ? .75 : 0.); gStoffa = tipo == 15 ? .62 : 1.; gVello = .2;
    vec2 m = smoothstep(vec2(.4), vec2(.6), texture(masch, vec3(vUvp, float(min(strato, 7)))).rg); if (sarto && strato < 2) m.y = 0.; int mo = int(grezza(59.).w * 255. + .5) - 1;
    if (tipo == 2 || tipo == 3) col = mix(col, t1, .35); else if (strato < 6 && strato != 2 && tipo != 4 && tipo != 5 && tipo != 13 && tipo != 14) { col = mix(col, t1, m.x); if (strato != 5) col = mix(col, tinta(2.).rgb, m.y); }
    if (strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15)) giaccaSvelta(col, t0.rgb, t1, tinta(3.).rgb, mo, m.y);
    if (strato == 3 && vChi.x == 25. && (tipo == 0 || tipo == 4 || tipo == 19)) { vec4 tg = grezza(29.); int ca = tipo == 0 ? int(tg.w * 255. + .5) - 1 : -1; float bo; if (ca < 7) col = taglioCalzone(col, lin(tg), ca, .001, bo); }

    if (strato == 5) { col = t0.rgb; dirndlSvelto(col, tinta(1.).rgb, tinta(3.).rgb); }
    if (tipo == 2) { col = t0.rgb; vec3 t1 = tinta(1.).rgb, t2 = tinta(2.).rgb;
    if (tipo == 2) { bool vela = strato == 2 && vUvp.y > 0.978, man = strato == 2 && vUvp.y > .645 && !vela; float ax = abs(vRest.x);  vec2 q = strato == 2 ? (man ? vec2(atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01) * .6366, mix(vRest.y * 11., (vRest.y - ax) * 7.6 + 6.21, smoothstep(.17, .26, ax))) : vec2(atan(vRest.x, vRest.z + .01) * 1.7507, vRest.y * 11.)) : vRest.xy * 11.; if (vela && vUvp.x > .12) q += vec2(.31, .43);  vec2 f = fract(q), g = smoothstep(vec2(.0), vec2(.02), f) * smoothstep(vec2(.52), vec2(.50), f); vec2 sot = smoothstep(vec2(.70), vec2(.71), f) * smoothstep(vec2(.76), vec2(.75), f); float tr = mix(1., .8 + .4 * step(.5, fract((mm.x + mm.y) * .22)), vic); col = mix(col, t1.rgb, .5 * g.x * tr) ; col = mix(col, t1.rgb, .5 * g.y * (1.8 - tr)); col = mix(col, t2.rgb, .6 * max(sot.x, sot.y)); }
      vec4 cuoio = tinta(3.); float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004);
      if (strato == 2 && cuoio.a > .02 && vRest.y < 1.54 && ax < .17 && vUvp.y < .645) { col = mix(col, cuoio.rgb, smoothstep(.0175 + w, .0175 - w, abs(ax - asse))); if (vRest.z > .0) col = mix(col, cuoio.rgb, step(abs(vRest.y - 1.285), .019) * step(ax, .088)); } }
    if (tipo != 5) col *= .94; if (vChi.x > 14.5 && vChi.x < 29.5 && tipo != 5) col = telaVera(col);
    if (vCav > 1.05) col *= .5; }
  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16);

  if (vBianca > .01 && !(tipo >= 7 && tipo <= 9) && !(vCopre.x > .5 && (tipo == 20 || tipo == 6))) {
    vec3 cie = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float su = dot(normalize(vNormal), cie), alto = smoothstep(.12, .88, su), vi = 1. - smoothstep(10., 34., lont);
    vec3 q = vChi.x > 44.5 && vChi.x < 49.5 ? vec3((vUvp.x - 0.2) / 0.52 * .62, (vUvp.y - 0.036) / 0.21 * .36, 0.) : vRest; float a = grumi(q * 30. + vChi.y * 7.), b = grumi(q * 85. + 3.), c = vi > .01 ? grumi(q * 420.) : .5, h = vBianca * 1.55 * alto - .16 - .80 * (a * .58 + b * .42), f = smoothstep(-.012, .085, h);
    // prima i fiocchi uno per uno, poi si uniscono in un velo, poi in un cuscino
    float fi = vi < .01 ? 0. : max(fiocco(q * 95. + b * .6, (.10 + .42 * vBianca) * smoothstep(-.10, .75, su)), .8 * fiocco(q * 170. + a, (.08 + .40 * vBianca) * smoothstep(-.25, .6, su))) * smoothstep(0., .10, vBianca) * vi; f = max(f, fi * .9); if (tipo == 20) f *= .75;
    col = mix(col, vec3(.84, .885, .95) * (.93 + .09 * c), f * .97); gAlt = mix(gAlt, (.0034 * smoothstep(0., .42, h) + .0011 * b * step(0., h) + fi * .0009 + c * .00025) * vi, f); gNorm = mix(gNorm, vec3(.5, .5, 1.), f); gRuvido = mix(gRuvido, .86, f); gOcc = mix(gOcc, 1., f); gVello *= 1. - f; gMetallo *= 1. - f; }
  col *= mix(1., gOcc, .35); diffuseColor.rgb = col;
  if (vFer.x + vFer.y > .5) { int y = int(vChi.y + .5); float orlo = 0.; { vec4 bu = texelFetch(ossaT, ivec2(220, y), 0); if (bu.w > .001 && vFer.w < .5) { vec3 dv = vRest - bu.xyz; float l = length(dv) / bu.w + (tN(vRest * 34.) - .5) * .34 + (tN(vRest * 120.) - .5) * .16; if (l < 1.) discard; orlo = 1. - smoothstep(.0, .75, l - 1. + (tN(vRest * 60.) - .5) * .5); } }
    for (int i = 0; i < 4; i++) { uFer[i] = texelFetch(ossaT, ivec2(198 + i, y), 0); uFerT[i] = texelFetch(ossaT, ivec2(202 + i, y), 0); } vec3 fer = ferite(vRest); if (vFer.y > .5) { float zuppo; if (mozzo(vRest, vFer, zuppo)) discard; fer.x = max(fer.x, smoothstep(.05, .45, zuppo)); fer.y = max(fer.y, zuppo); } fer.x = max(fer.x, smoothstep(.05, .45, orlo)); fer.y = max(fer.y, orlo); diffuseColor.rgb = insanguina(diffuseColor.rgb, fer); gRuvido = mix(gRuvido, mix(.42, .17, fer.y), fer.x * .9); gVello *= 1. - fer.x; }
 diffuseColor.a = gAlfa;

#endif

#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif
#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif
#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif
	float roughnessFactor = clamp(gRuvido, .05, 1.);
	float metalnessFactor = gMetallo;
float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;

  if (vChi.x > 24.5 && vChi.x < 29.5 && vRest.z < .01 && vRest.y > .60 && vRest.y < .90 && abs(vRest.x) < .12) normal *= faceDirection;

	
  { vec2 n2 = gNorm.xy * 2. - 1.; mat3 tn = getTangentFrame(-vViewPosition, normal, vUvp); normal = normalize(tn * vec3(n2 * mix(1.15, .8, smoothstep(6., 20., lont)), sqrt(max(.05, 1. - dot(n2, n2)))));
    if (tipo == 20) { if (!gl_FrontFacing) normal = -normal; /* un capello non ha rovescio */ normal = normalize(normal + tn[0] * gFilo.x * .9 * gFilo.z); vec3 T = tn[1]; float sh = gFilo.y * .18; gFilo = normalize(T + normal * sh + 1e-5); }
    if (gAlt != 0.) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float de = dot(px, r1); vec3 g = sign(de) * (dFdx(gAlt) * r1 + dFdy(gAlt) * r2); normal = normalize(abs(de) * normal + clamp(g, -abs(de), abs(de)) * 1.); } }

#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif
#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif
 totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .62, .32) * seraLume * 1.05 * (.55 + .45 * dot(normal, normalize((viewMatrix * vec4(.35, .8, .3, 0.)).xyz)));

#ifdef USE_FOG
	if ( uInsieme > .5 ) {
		insieme_( diffuseColor.rgb, roughnessFactor, metalnessFactor, normal );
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
PhysicalMaterial material;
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
#endif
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
	#if ( 0 > 0 || 2 > 0 || 0 > 0 || 0 > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( 0 > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && 0 > 0
	PointLightShadow pointLightShadow;
	#endif
	
#endif
#if ( 0 > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && 0 > 0
	SpotLightShadow spotLightShadow;
	#endif
	
#endif
#if ( 0 > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && 0 > 0
	SunLightShadow sunLightShadow;
	#endif
	
#endif
#if ( 2 > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && 2 > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	
		directionalLight = directionalLights[ 0 ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( 0 < 2 )
		directionalLightShadow = directionalLightShadows[ 0 ];
		#if 2 > 1 && 0 == 0
		if ( receiveShadow ) {
			vec2 dalCentro = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float bordo = max( dalCentro.x, dalCentro.y ), c1 = directionalLightShadows[ 1 ].shadowIntensity, fuori = c1 > 0.0 ? smoothstep( .27, .37, bordo ) : smoothstep( .43, .495, bordo ), om = 1.0;
			if ( fuori < 1.0 ) om = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, 1.0, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
			if ( fuori > 0.0 && c1 <= 0.0 ) om = mix( om, 1.0, fuori );
			else if ( fuori > 0.0 ) { vec2 dalBordo = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ); float dentro = 1.0 - smoothstep( .42, .49, max( dalBordo.x, dalBordo.y ) );
				if ( dentro > 0.0 ) om = mix( om, 1.0, fuori ) * mix( 1.0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, 1.0, vDirectionalShadowCoord[ 1 ] ), fuori * dentro ); }
			directLight.color *= om;
		}
		#elif 2 < 2
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
		#endif
		#endif
		#ifdef USE_FOG
		if ( uInsieme > .5 ) directLight.color *= insGrande;
		#endif

		#if !defined( LUCE_DUE ) || 0 == 0
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#endif
	
		directionalLight = directionalLights[ 1 ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( 1 < 2 )
		directionalLightShadow = directionalLightShadows[ 1 ];
		#if 2 > 1 && 1 == 0
		if ( receiveShadow ) {
			vec2 dalCentro = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float bordo = max( dalCentro.x, dalCentro.y ), c1 = directionalLightShadows[ 1 ].shadowIntensity, fuori = c1 > 0.0 ? smoothstep( .27, .37, bordo ) : smoothstep( .43, .495, bordo ), om = 1.0;
			if ( fuori < 1.0 ) om = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, 1.0, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
			if ( fuori > 0.0 && c1 <= 0.0 ) om = mix( om, 1.0, fuori );
			else if ( fuori > 0.0 ) { vec2 dalBordo = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ); float dentro = 1.0 - smoothstep( .42, .49, max( dalBordo.x, dalBordo.y ) );
				if ( dentro > 0.0 ) om = mix( om, 1.0, fuori ) * mix( 1.0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, 1.0, vDirectionalShadowCoord[ 1 ] ), fuori * dentro ); }
			directLight.color *= om;
		}
		#elif 2 < 2
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ 1 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.0;
		#endif
		#endif
		#ifdef USE_FOG
		if ( uInsieme > .5 ) directLight.color *= insGrande;
		#endif

		#if !defined( LUCE_DUE ) || 1 == 0
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#endif
	
#endif
#if ( 0 > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#ifdef USE_FOG
	if ( uInsieme > .5 ) { vec3 insN = normalize( geometryNormal * mat3( viewMatrix ) ); irradiance = luceCielo( insN, insGrande ) * insAO; if ( uGiorno.w > .01 || uLumi[ 0 ].w > 0.0 ) { vec3 insP = cameraPosition + vFoschiaDir; irradiance += luceCase( insP, insN ) * uGiorno.w + luceLumi( insP, insN ); } }
	#endif
	#if ( 1 > 0 )
		
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ 0 ], geometryNormal );
		
	#endif
	#if 0 > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		
		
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
#endif
#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			
			#ifdef USE_FOG
			if ( uInsieme < .5 )
			#endif
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		
			vec3 iblRadiance;
			#ifdef USE_FOG
			if ( uInsieme > .5 && material.roughness > .62 ) iblRadiance = luceCielo( normalize( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, material.roughness * material.roughness ) * mat3( viewMatrix ) ), insGrande ) * RECIPROCAL_PI * envMapIntensity;
			else
			#endif
			iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	
	#ifdef USE_FOG
	if ( uInsieme > .5 ) iblRadiance *= insAO * ( .45 + .55 * insGrande );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif
#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
	luceStoffa(reflectedLight,normal,vViewPosition,gStoffa,roughnessFactor,gVello); reflectedLight.indirectDiffuse *= gOcc; reflectedLight.indirectSpecular *= gOcc * gOcc;
  
if (tipo == 8 && vUvp.x > .2 && vUvp.y > .87 && lont < 5.) {
  vec3 v = normalize(vViewPosition);
  float cielo = dot(normal, normalize(v + vec3(-.36, .34, .82)));
  float neve = dot(normal, normalize(v + vec3(.18, -.35, .91)));
  float k = (1. - smoothstep(1.8, 5., lont)) * (1. - smoothstep(.24, .45, vCav));
  float luce = clamp(dot(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse, vec3(.333)) /
                     max(.003, dot(diffuseColor.rgb, vec3(.333))), 0., 1.4);
  reflectedLight.indirectSpecular += k * luce *
    (vec3(.98, 1.06, 1.13) * smoothstep(.9976, .9995, cielo) + vec3(.067, .077, .091) * smoothstep(.988, .999, neve));
}

  #if 2 > 0
  if (tipo == 20 && gLuce > 0.) { // i due riflessi dei capelli: uno chiaro vicino alla radice, uno del loro colore più giù (la fibra è un cilindro, non un foglio)
    vec3 V = normalize(vViewPosition), H = normalize(directionalLights[0].direction + V); float al = clamp(dot(reflectedLight.directDiffuse, vec3(.33)) / max(1e-4, dot(diffuseColor.rgb * directionalLights[0].color, vec3(.33)) * RECIPROCAL_PI), 0., 1.), t1 = dot(gFilo, H), t2 = dot(normalize(gFilo - normal * .16), H);
    reflectedLight.directSpecular *= .35; reflectedLight.directSpecular += directionalLights[0].color * gLuce * al * (.040 * pow(max(0., 1. - t1 * t1), 46.) + (diffuseColor.rgb + .006) * .60 * pow(max(0., 1. - t2 * t2), 12.));
    vec3 su1 = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float t3 = dot(gFilo, normalize(su1 + V)); reflectedLight.indirectSpecular += gLuce * gOcc * reflectedLight.indirectDiffuse / (diffuseColor.rgb + .004) * .013 * pow(max(0., 1. - t3 * t3), 9.); } // e il cielo, che fa la fascia chiara in cima alla testa
  { vec3 su = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float alto = max(0., dot(directionalLights[0].direction, su)), giu = .5 - .5 * dot(normal, su); bool pelle = tipo >= 7 && tipo <= 9;
    reflectedLight.indirectDiffuse += diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * vec3(.86, .85, .84) * alto * giu * (pelle ? .95 : .26) * mix(1., gOcc, .6);
    if (gDente > .01) { reflectedLight.directDiffuse *= 1. - .4 * gDente; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(.333))) * vec3(1.08, 1., .88), .7 * gDente) + diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * vec3(.17, .145, .115) * gDente * max(0., alto); } // i denti stanno in ombra ma prendono la luce che rimbalza da labbra e viso: senza, col cielo azzurro sono grigi
    if (pelle) { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * mix(vec3(.30, .075, .035), vec3(.105, .036, .020), tipo == 7 ? 1. : tipo == 8 ? smoothstep(1.57, 1.49, vRest.y) : versoPolso() /* se no la mano era rossa e il braccio no, con la riga sulla cucitura */) * smoothstep(-.32, .02, nl) * smoothstep(.55, .08, nl) * gOcc; } } // al confine dell'ombra la luce passa sotto la pelle e torna rossa
  #endif
{ float bordo = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); reflectedLight.indirectDiffuse *= 1. + (1.-gStoffa) * gVello * bordo * 1.6; if (tipo >= 7 && tipo <= 9) reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.10, .025, .012) * bordo * (tipo == 7 ? .8 : tipo == 9 ? mix(2., .8, versoPolso()) : 2.); }
  { float dentro = grezza(60.).x * gOcc; if (dentro > 0.) { float su = dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .93, .80) * dentro * (.10 + .42 * clamp(.35 + .65 * su, 0., 1.) + .10 * (1. - abs(su))); } }
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
#ifdef USE_TRANSMISSION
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
#endif
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );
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
#endif
#if defined( TONE_MAPPING )
	if ( uLineare < .5 ) gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif
if ( uLineare < .5 ) gl_FragColor = linearToOutputTexel( gl_FragColor );
#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	if ( uInsieme < .5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif
#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif
#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif
}