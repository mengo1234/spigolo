// Quello che si mette fra la telecamera e chi scia si leva di mezzo: rami, tronchi, mucchi e pezzi di neve. Tre regole, uguali per tutti:
// attorno a chi scia un cono sgombro fino in fondo (non un velo che si somma ramo su ramo); a un passo dall'obiettivo niente; il passaggio è a velature intere
// (i quattro campioni di ogni punto dello schermo), senza retino. Il resto del bosco non cambia.
/** In viste: v la posizione vista dalla camera (davanti è −z), c chi scia, allo stesso modo. 1 = si vede, 0 = non c'è. */
export const SGOMBRA = /* glsl */`
  float vicinoAllOcchio_(vec3 v){ return smoothstep(1.8,2.6,length(v)); }
  float sgombra_(vec3 v, vec3 c){
    if(c.z>-1.5 || c.z<-16.) return 1.;
    vec2 d=(v.xy/max(-v.z,.05)-c.xy/-c.z)*-c.z; d.y=(d.y-.45)*.86;   // quanto dista dalla linea dello sguardo, in metri alla distanza di chi scia; un po' più su, per vedere dove si va
    float r=length(d); return 1.-(1.-smoothstep(1.8,2.8,r))*smoothstep(mix(.05,.5,smoothstep(.7,1.3,r)),mix(.3,1.3,smoothstep(.7,1.3,r)),v.z-c.z); }  // sul corpo si leva anche il ramo che lo tocca; quello che ha accanto o dietro resta
  /** Il tronco: tutto intero, non bucato. pie: dov'è piantato, o: l'occhio, c: chi scia (nel mondo); alto: metri sopra chi scia. In alto la chioma resta. */
  float scansa_(vec3 pie, vec3 o, vec3 c, float alto){
    vec2 a=c.xz-o.xz; float l=length(a); if(l<1.5 || l>16.) return 1.; a/=l; vec2 p=pie.xz-o.xz; float t=dot(p,a)/l; if(t<-.1 || t>1.) return 1.;
    float fuori=abs(p.x*a.y-p.y*a.x)/max(t,.16); return 1.-(1.-smoothstep(1.2,2.3,fuori))*(1.-smoothstep(.80,.96,t))*(1.-smoothstep(4.5,8.,alto)); }`
