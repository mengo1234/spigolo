// Quanto cambia il punto della neve da un pixel all'altro, preso una volta sola e fuori da ogni «se».
// Una lettura texture2D (o un fwidth) dentro un «se» fa eseguire a Direct3D il ramo in ogni punto, anche dove è spento: il ghiaccio costava così 5 ms.
// Con le pendenze già pronte si legge con textureGrad e il ramo si salta davvero. Le pendenze si dividono per la stessa misura del punto.
/** Va dopo GLSL_ROCCIA (uRumore). `pendenze_(vM)` si chiama per prima cosa. fil_: lo scarto dell'ingrandimento, che esiste solo con la curva dei toni (non nelle fotografie per gli specchi). */
export const GLSL_PENDENZE = /* glsl */`
  vec3 gX_, gY_; float fil_;
  void pendenze_(vec3 p){
    #ifdef TONE_MAPPING
    fil_=exp2(uScarto);
    #else
    fil_=1.;
    #endif
    gX_=dFdx(p)*fil_; gY_=dFdy(p)*fil_; }
  #define RUR(p,a,b) textureGrad(uRumore,p,a,b)
  #define ROR(p,a,b) textureGrad(uRoccia,p,a,b)
  #define GNR(p,a,b) textureGrad(uGneiss,p,a,b)
  #define RUD(p,a,b) textureGrad(uRumore,p,a,b)
  #define RUS(p,a,b) textureGrad(uRumore,p,a,b)
  #define RUB(p,a,b) textureGrad(uRumore,p,a,b)`
/** ru3, sasso e strato (aperto.js, paesaggio.js, pietra.js) con le pendenze date da fuori: gli stessi conti, x e y sono le pendenze di p. */
export const GLSL_ROCCIA_SVELTA = /* glsl */`
  vec4 ru3G(vec3 p, vec3 n, float s){ vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; return RUR(p.zy*s,gX_.zy*s,gY_.zy*s)*w.x+RUR(p.xz*s+.3,gX_.xz*s,gY_.xz*s)*w.y+RUR(p.xy*s+.6,gX_.xy*s,gY_.xy*s)*w.z; }
  vec2 sassoG(vec3 p, vec3 n, float s, out vec3 dn, vec3 x, vec3 y){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; const vec3 S=vec3(.23,1.,.11); float su=p.y+.23*p.x+.11*p.z, sx=dot(x,S), sy=dot(y,S);
    vec4 a=ROR(vec2(p.z,su)*s,vec2(x.z,sx)*s,vec2(y.z,sy)*s), b=ROR(p.xz*s*.9+.37,x.xz*s*.9,y.xz*s*.9), c=ROR(vec2(p.x,su)*s+.61,vec2(x.x,sx)*s,vec2(y.x,sy)*s);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return vec2(a.r*w.x+b.r*w.y+c.r*w.z, a.a*w.x+b.a*w.y+c.a*w.z); }
  vec2 stratoG(vec3 p, vec3 n, float s, out vec3 dn, vec3 x, vec3 y){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; const vec3 S=vec3(.34,1.,.16); float su=p.y+.34*p.x+.16*p.z, sx=dot(x,S), sy=dot(y,S);
    vec4 a=GNR(vec2(p.z,su)*s,vec2(x.z,sx)*s,vec2(y.z,sy)*s), b=GNR(vec2(p.x+p.z*.3,p.z*.8)*s+.37,vec2(x.x+x.z*.3,x.z*.8)*s,vec2(y.x+y.z*.3,y.z*.8)*s), c=GNR(vec2(p.x,su)*s+.61,vec2(x.x,sx)*s,vec2(y.x,sy)*s);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return a.ra*w.x+b.ra*w.y+c.ra*w.z; }`
