'use strict';
// Pass 1: the desert, raymarched at a few samples per character cell.
const HEAD=`#version 300 es
precision highp float;precision highp int;`;
const VS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const SKYF=`
// sky brightness in steps: whole steps are flat colours, the remainder is written in characters
float skyV(vec3 d,float sk,float cl){float a=atan(d.x,d.z)+.08,e=d.y-.17;float h=pow(clamp(1.-(d.y+.02)/.46,0.,1.),1.5);float s=exp(-(a*a*2.2+e*e*9.)*2.2);
 return clamp(h*.68+s*.3-cl*.16,0.,.999)*13.;}`;
const WORLD=HEAD+`
in vec2 uv;out vec4 o;
uniform vec3 cp,cr,cu,cf;uniform float F,asp,T,sk,room;uniform int ch;uniform vec4 rk[8];uniform vec4 wm[2];uniform vec4 sh2[2];uniform sampler2D fx,crew;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
// keep in step with ground() in show.js
float H(vec2 q){float x=q.x,z=q.y;
 float roll=.55*sin(z*.09)+.3*sin(z*.17+x*.15)+.35*sin(x*.21+z*.05);
 float ln=smoothstep(42.,70.,abs(x));
 float a=x*.055+z*.031+sin(z*.019)*.9;float r=1.-abs(sin(a));
 float b=1.-abs(sin(x*.021-z*.043+1.3));
 return roll+ln*(pow(r,1.5)*9.+pow(b,2.)*5.);}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float torus(vec3 p,float R0,float r){return length(vec2(length(p.xy)-R0,p.z))-r;}
float cone(vec3 p,float h,float r0,float r1){float k=clamp(p.y/h,0.,1.);return max(length(p.xz)-mix(r0,r1,k),max(-p.y,p.y-h))*.8;}
float M;
void add(inout float d,float e,float m){if(e<d){d=e;M=m;}}
float piece(vec3 p){
 float id=floor(p.z/62.);float ty=mod(id,4.);vec3 q=p;q.z-=(id+.5)*62.;float d=1e3;
 float side=max(abs(q.z)-30.,0.);
 if(ty<.5){ // ribs of something enormous
  q.x+=15.;q.y-=1.;float n=clamp(floor(q.z/5.+.5),-4.,4.);vec3 r=q;r.z-=n*5.;float s=11.-abs(n)*.9;
  r.z+=r.y*.18;add(d,torus(r,s,.62-.035*max(r.y,0.)),3.);
  add(d,length(vec2(q.x,q.y-11.+.05*q.z*q.z*.6))-.7+max(abs(q.z)-21.,0.),3.);
 }else if(ty<1.5){ // crashed ring ship
  q-=vec3(-23.,5.,0.);q.xz=R(.75)*q.xz;q.xy=R(.2)*q.xy;
  float t=torus(q,14.,2.1);add(d,t,2.);
  float an=atan(q.y,q.x);float sg=6.2832/6.;float a2=mod(an+sg*.5,sg)-sg*.5;float l=length(q.xy);vec3 s=vec3(cos(a2)*l,sin(a2)*l,q.z);
  add(d,max(length(s.yz)-.55,abs(s.x-7.)-7.),2.);add(d,length(q)-3.4,2.);
 }else if(ty<2.5){ // domed town with wind towers
  q.x+=21.;
  add(d,length((q-vec3(0,0,0))*vec3(1,1.05,1))-8.,2.);
  add(d,length(q-vec3(7,0,11))-4.6,2.);add(d,length(q-vec3(5,0,-12))-5.4,2.);
  add(d,cone(q-vec3(6,0,1.5),19.,1.7,1.),2.);add(d,cone(q-vec3(1,0,17),15.,1.5,.8),2.);add(d,cone(q-vec3(-4,0,-15),23.,2.,1.),2.);
  vec3 e=q-vec3(6,18.6,1.5);add(d,length(e*vec3(1,3.2,1))/2.-1.7,2.);
  e=q-vec3(-4,22.4,-15);add(d,length(e*vec3(1,3.2,1))/2.-2.,2.);
  e=q-vec3(1,14.6,17);add(d,length(e*vec3(1,3.2,1))/2.-1.5,2.);
 }else{ // rock needles
  q.x+=17.;float w=.5*sin(q.y*1.3)+.35*sin(q.y*2.9+q.z);
  add(d,cone(q,17.,4.6+w,.7),6.);add(d,cone(q-vec3(-7,0,10),23.,5.4+w,.9),6.);add(d,cone(q-vec3(3,0,-13),11.,3.6+w,.8),6.);
 }
 return max(d,-1.)*.86;}
float mapS(vec3 p){M=0.;float d=1e3;
 if(p.y<34.){
  if(p.x<-31.&&p.x>-90.)d=piece(p+vec3(45.,0,0));else if(p.x>34.&&p.x<96.)d=piece(vec3(-p.x+49.,p.y,p.z+124.));else if(p.x>=-31.&&p.x<=34.)d=min(p.x+36.,39.-p.x);
  for(int i=0;i<8;i++){if(rk[i].z<=0.)continue;vec3 q=p-vec3(rk[i].x,0,rk[i].y);float e=cone(q+vec3(0,2,0),rk[i].w+2.,rk[i].z*1.25+.3*sin(q.y*1.7+rk[i].x),rk[i].z*.35);if(e<d){d=e;M=6.;}}}
 for(int i=0;i<2;i++)if(wm[i].z>-29.){vec3 w=p-wm[i].xzy;float t=torus(w,13.,3.+.3*sin(atan(w.y,w.x)*30.));if(t*.7<d){d=t*.7;M=5.;}}
 return d;}
float city(float a){ // far skyline, height by heading
 float h=0.;for(int i=0;i<3;i++){float k=9.+float(i)*7.;float c=floor(a*k),f=fract(a*k)-.5;float r=hsh(vec2(c,float(i)*7.+2.));
  if(r>.55){h=max(h,(.05+.05*r)*sqrt(max(0.,1.-f*f*5.)));}
  else if(r>.3){float w=abs(f);h=max(h,w<.08?.10+.2*r:(w<.17&&w>.0?.0:0.));if(w<.15)h=max(h,.02);}}
 return h*smoothstep(1.35,.3,abs(a+.1));}
${SKYF}
// the garage: one lamp, a corrugated wall, and things that fell off riders
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cyl(vec3 p,float r,float h){return max(length(p.xz)-r,abs(p.y)-h);}
uniform vec4 lb[28];uniform int nb;
float cap2(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,l=b.xyz-a.xyz;float h=clamp(dot(q,l)/max(dot(l,l),1e-4),0.,1.);return length(q-l*h)-mix(a.w,b.w,h);}
// the drone, sunk into a work slab so the mechanic can get at it
float SB=0.;
float slab(vec3 p){SB=0.;vec3 c=p-vec3(0,5.05,3.9);float o=bx(c,vec3(2.,3.45,.55));if(o>.7)return o-.05;
 float d=bx(c,vec3(1.9,3.35,.34)),f=max(o,-bx(c,vec3(1.72,3.17,2.)));float s=min(d,f);M=2.;SB=1.;if(f<d){M=3.;SB=0.;}
 float b=9.;for(int i=0;i<nb;i++)b=min(b,cap2(p,lb[i*2],lb[i*2+1]));float k=.2,h=clamp(.5+.5*(d-b)/k,0.,1.);float m=mix(d,b,h)-k*h*(1.-h);if(m<s){s=m;if(b<d+.03){M=3.;SB=2.;}}
 for(int i=0;i<4;i++){vec3 q=c-vec3(i<2?-1.81:1.81,(i==0||i==2)?1.1:-1.5,-.55);float g=bx(q,vec3(.17,.42,.14));if(g<s){s=g;M=6.;SB=0.;}}
 return s;}
float BD=0.;
float garage(vec3 p){M=2.;BD=0.;float rb=.09*smoothstep(-.3,.3,sin(p.x*4.2));float d=4.-p.z-rb*step(1.3,p.y);
 if(nb>0){float m0=M,e=slab(p);if(e>=d)M=m0;else BD=SB;d=min(d,e);}add(d,p.y,1.);add(d,13.-p.y,2.);add(d,12.5-p.x,2.);
 add(d,bx(p-vec3(0,.6,3.9),vec3(30.,.7,.25)),6.);
 vec3 q=p-vec3(0,9.55,3.2);add(d,max(length(q.yz)-.16,abs(q.x)-6.2),3.);for(int i=0;i<2;i++){float s=i==0?-5.2:5.2;add(d,bx(p-vec3(s,9.7,3.6),vec3(.16,.42,.5)),3.);}
 q=p-vec3(0,8.75,3.);add(d,max(length(q.xz)-.07,abs(q.y)-.8),3.);
 for(int i=0;i<2;i++){float y=i==0?2.6:6.9;add(d,bx(p-vec3(3.05,y,3.5),vec3(.8,.12,.5)),3.);}
 q=p-vec3(8.9,7.6,3.45);add(d,length(vec2(length(q.xy)-1.7,q.z))-.2,3.);float a=mod(atan(q.y,q.x),1.2566)-.6283;float l=length(q.xy);add(d,max(length(vec2(sin(a)*l,q.z))-.09,l-1.7),3.);
 add(d,bx(p-vec3(8.9,4.4,3.1),vec3(2.5,.11,.9)),3.);add(d,cyl(p-vec3(7.4,5.1,3.),.45,.62),6.);add(d,cyl(p-vec3(8.6,4.9,2.9),.34,.42),6.);add(d,bx(p-vec3(10.1,5.,3.),vec3(.75,.5,.5)),2.);
 add(d,bx(p-vec3(9.6,1.1,2.),vec3(1.5,1.1,1.2)),2.);add(d,length(p-vec3(6.9,.95,1.6))-.95,6.);
 for(int i=0;i<3;i++){float f=float(i);vec3 c=p-vec3(0,11.2-f*.35-.5*cos(p.x*.32+f),3.5);add(d,length(c.yz)-.07,3.);}
 q=p-vec3(1.4,11.4,-.6);add(d,max(length(q.xz)-mix(1.5,.25,clamp((q.y+.5),0.,1.)),abs(q.y)-.5),3.);add(d,max(length(q.xz)-.05,abs(q.y-1.4)-1.),3.);
 return d*.85;}
void main(){
 if(room>.5){vec2 s0=(uv*2.-1.)*vec2(asp,1.);vec3 rd=normalize(cf*F+cr*s0.x+cu*s0.y);float t=.2,d=0.;vec3 p;for(int i=0;i<90;i++){p=cp+rd*t;d=garage(p);if(d<.004*t+.004)break;t+=d;if(t>60.)break;}
  float m=garage(p)*0.+M,bd=BD;vec2 e=vec2(.03,0);vec3 n=normalize(vec3(garage(p+e.xyy)-garage(p-e.xyy),garage(p+e.yxy)-garage(p-e.yxy),garage(p+e.yyx)-garage(p-e.yyx)));
  vec3 lp=vec3(1.4,10.6,-.6),L=lp-p;float dl=length(L);L/=dl;float df=max(dot(n,L),0.),cone=smoothstep(.45,.8,L.y),fl=.94+.06*step(.04,fract(sin(floor(T*9.))*43.7));
  float sh=1.,u=.15;for(int i=0;i<22;i++){float g=garage(p+L*u);sh=min(sh,7.*g/u);u+=clamp(g,.06,.9);if(sh<.02||u>dl-1.3)break;}sh=clamp(sh,0.,1.);
  float lum=.07+(df*sh*cone*1.5+.16*df)*fl*34./(12.+dl*dl*.34);float rim=pow(1.-max(dot(n,-rd),0.),3.);if(m==3.)lum+=.22*rim+.05;
  if(m==1.)lum*=.55+.45*step(.12,abs(fract(p.x*.25+.5)-.5)*2.);
  if(p.z>3.7&&p.y>1.3){vec2 k=(p.xy-vec2(3.3,4.6))/vec2(1.,3.8);lum*=1.-.6*exp(-dot(k,k)*1.3);}
  if(bd==1.)lum=lum*.22+.03;if(bd==2.){float q=max(dot(n,normalize(vec3(-.45,.75,-.6))),0.);lum=.2+.8*q*q+.25*max(0.,-n.z)*sh;}
  if(p.y>11.05&&dl<1.7&&n.y<-.2){lum=1.;m=7.;}
  o=vec4(clamp(lum,0.,1.),(m==7.?3.:m)/16.,0.,1.);vec3 f=texture(fx,uv).rgb;float fm=max(f.r,max(f.g,f.b));if(fm>.12)o=vec4(fm,9./16.,f.g>.8*fm?0.:(f.b>f.r?.5:1.),1.);return;}
 vec2 s=(uv*2.-1.)*vec2(asp,1.);vec3 rd=normalize(cf*F+cr*s.x+cu*s.y);
 vec3 L=normalize(vec3(.42,.42,.62));
 float t=.5,lum=0.,mat=0.;bool hit=false;vec3 p;float dt=0.;
 float far=230.;
 for(int i=0;i<110;i++){p=cp+rd*t;float g=(p.y-H(p.xz))*.62;float e=mapS(p);float d=min(g,e);
  if(d<.006*t+.01){hit=true;mat=e<g?M:1.;break;}
  t+=max(d,.03);if(t>far||(p.y>40.&&rd.y>0.))break;}
 if(hit){
  float fog=exp(-t*(mat==1.?.0105:.0075));
  vec2 e=vec2(.05+.004*t,0);vec3 n;
  if(mat==1.){n=normalize(vec3(H(p.xz-e.xy)-H(p.xz+e.xy),2.*e.x,H(p.xz-e.yx)-H(p.xz+e.yx)));
   float df=max(dot(n,L),0.);
   float sh=1.;float u=1.;for(int i=0;i<14;i++){vec3 q=p+L*u+vec3(0,.2,0);float g=min(q.y-H(q.xz),mapS(q));sh=min(sh,6.*g/u);u+=max(g,.7);if(sh<.02||u>45.)break;}sh=clamp(sh,0.,1.);
   mat=1.;
   lum=.05+.62*pow(df,1.5)*mix(.12,1.,sh);
   float w=p.z*.62+p.x*.34+2.2*vn(p.xz*.16)+.7*sin(p.x*.3);
   float rp=abs(fract(w)-.5)*2.;lum+=(.38*smoothstep(.55,1.,rp)-.1)*smoothstep(70.,14.,t)*(.35+.65*sh);
   float ed=1.-smoothstep(0.,.3,abs(abs(p.x)-36.4));lum+=ed*.8*step(.35,fract(p.z*.09))*smoothstep(150.,30.,t);
   for(int i=0;i<2;i++){vec2 k=(p.xz-sh2[i].xy)/sh2[i].zw;lum*=1.-.92*exp(-dot(k,k)*1.3);}
  }else{float m=mat;
   n=normalize(vec3(mapS(p+e.xyy)-mapS(p-e.xyy),mapS(p+e.yxy)-mapS(p-e.yxy),mapS(p+e.yyx)-mapS(p-e.yyx)));mat=m;
   float df=max(dot(n,L),0.);float rim=pow(1.-max(dot(n,-rd),0.),3.);
   lum=.07+.85*df+.55*rim;
   if(m==2.){float b=fract(p.y*.42);lum*=.55+.6*step(.24,b);float wz=hsh(floor(vec2(p.z*.9+p.x*.5,p.y*.84)));if(b>.5&&wz>.86)lum=1.;}
   if(m==3.)lum=lum*.9+.16;
   if(m==5.){float a=atan(p.y,p.x);lum=(lum+.2)*(.45+.75*step(.3,fract(p.y*.55+p.x*.2)));}
   if(m==6.)lum*=.5+.6*step(.35,fract(p.y*.33+.12*sin(p.z)));
  }
  lum=mix(ch==1?.30:.06,lum,fog);
 }else{
  mat=4.;float el=rd.y,az=atan(rd.x,rd.z);
  vec2 sp=vec2(az+.08,el-.17);float r=length(sp);
  float R0=.2;
  float cl=smoothstep(.55,.75,vn(vec2(az*3.+T*.01,el*26.)))*smoothstep(.03,.12,el)*smoothstep(.55,.2,el);lum=fract(skyV(rd,sk,cl))*.85;
  if(r<R0){lum=.96;float q=fract(r*22.-T*.12);if(q<.22&&r>.05)lum=.35;mat=7.;}
  else{float ry=length(vec2(sp.x*.98+sp.y*.2,(sp.y-sp.x*.2)*4.3));if(abs(ry-.34)<.022&&!(r<.21)){lum=.8;mat=7.;}
   vec2 m2=vec2(az+.86,el-.36);if(length(m2)<.075){lum=max(0.,dot(normalize(vec3(m2,sqrt(max(0.,.0057-dot(m2,m2))))),normalize(vec3(.7,.3,.6))))*.9+.05;mat=7.;}
   vec2 g=floor(vec2(az*70.,el*60.));if(sk<.5&&hsh(g)>.975&&el>.22){lum=.45+.4*sin(T*2.+hsh(g+3.)*40.);mat=7.;}}
  float c=city(az);if(el<c&&el>-.1){lum=.3;if(hsh(floor(vec2(az*160.,el*130.)))>.8)lum=.85;mat=2.;}
 }
 if(hit)lum=mat==1.?smoothstep(-.06,.58,lum):clamp(lum*1.25,0.,1.);
 if(ch==1){if(hit&&mat==1.)lum=pow(1.-smoothstep(.02,.5,lum),1.6);else if(mat==4.)lum=lum>.6?.8:lum*.8;else if(mat==7.)lum=lum>.6?.06:.75;else lum=1.-clamp(lum*1.25,0.,1.);}// // daylight prints ink where it is dark
 float col=0.;
 vec4 c=texture(crew,uv);
 if(false){lum=dot(c.rgb,vec3(.34,.33,.33));col=c.b>c.r+.2?.5:(c.r>c.b+.2?1.:0.);lum=col>0.?max(lum,.8):lum;mat=8.;}
 vec3 f=texture(fx,uv).rgb;float fm=max(f.r,max(f.g,f.b));
 if(fm>.12){lum=ch==1?fm:max(mat==8.?lum:0.,fm);mat=9.;col=f.g>.8*fm?.0:(f.b>f.r?.5:1.);}
 o=vec4(clamp(lum,0.,1.),mat/16.,col,1.);
}`;
// Pass 2: per cell, pick the character whose shape best matches the 2x3 samples.
const PICK=HEAD+`
out vec4 o;uniform sampler2D w,gv;uniform int N,ch;uniform float storm,T;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);float v[6];float mx=0.,sum=0.,mat=0.,col=0.;float bm=-1.;
 for(int j=0;j<3;j++)for(int i=0;i<2;i++){vec4 s=texelFetch(w,c*ivec2(2,3)+ivec2(i,2-j),0);v[j*2+i]=s.r;sum+=s.r;mx=max(mx,s.r);float pr=s.r+step(8.5/16.,s.g)*2.+step(7.5/16.,s.g);if(pr>bm){bm=pr;mat=s.g*16.;col=s.b;}}
 float av=sum/6.;
 for(int k=0;k<6;k++)v[k]=mx>0.?pow(v[k]/mx,2.2)*mx:0.;
 int m=int(mat+.5);int set=m==1?1:(m==2||m==6?2:(m==3||m==5?4:(m==9?8:(m==8?32:16))));
 float best=1e9;int bi=0;
 for(int k=0;k<N;k++){vec4 a=texelFetch(gv,ivec2(k,0),0),b=texelFetch(gv,ivec2(k,1),0);int ms=int(b.a*255.+.5);if((ms&set)==0)continue;
  vec3 d1=a.rgb-vec3(v[0],v[1],v[2]),d2=b.rgb-vec3(v[3],v[4],v[5]);float d=dot(d1,d1)+dot(d2,d2);if(d<best){best=d;bi=k;}}
 float r=hsh(vec2(c)+floor(T*24.));
 if(r<storm){bi=int(hsh(vec2(c)*1.7+floor(T*24.))*float(N-1));mx=hsh(vec2(c)*.31+floor(T*20.));mat=2.;col=0.;av=mx*.25;}
 o=vec4(float(bi)/255.,mx,floor(mat+.5)/16.+col*.0,av);o.b=(floor(mat+.5)*4.+floor(col*2.+.5))/255.;}`;
// Pass 3: print characters, lay riders and graphics on top, then the TV itself.
const SHOW=HEAD+`
in vec2 uv;out vec4 o;uniform sampler2D pk,at,crew,ui,fx;uniform vec2 grid,res,atl;uniform float T,kick,wipe,storm;uniform int ch;uniform float sk,tn[7];uniform vec2 blk;uniform vec3 cr,cu,cf;uniform float F;uniform vec3 bg,ink,cy,cr2,sky,ground;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
${SKYF}
vec3 ramp(float v){v=clamp(v/12.,0.,1.);
 vec3 a=mix(vec3(.035,.035,.045),vec3(.13,.01,.04),sk),b=mix(vec3(.02,.10,.13),vec3(.62,.03,.10),sk),c=mix(vec3(.06,.29,.31),vec3(.93,.13,.19),sk),d=mix(vec3(.62,.72,.62),vec3(1.,.68,.60),sk);
 return v<.35?mix(a,b,v/.35):(v<.7?mix(b,c,(v-.35)/.35):mix(c,d,(v-.7)/.3));}
vec3 cellCol(vec2 u){
 vec2 g=u*grid;ivec2 c=ivec2(floor(g));if(c.x<0||c.y<0||c.x>=int(grid.x)||c.y>=int(grid.y))return bg;
 vec4 k=texelFetch(pk,c,0);int idx=int(k.r*255.+.5);int b=int(k.b*255.+.5);int m=b/4,cl=b-m*4;
 vec2 f=fract(g);vec2 gc=vec2(mod(float(idx),16.),floor(float(idx)/16.));vec2 a=(gc+vec2(f.x,1.-f.y))/atl;
 float t=texture(at,a).r;
 vec3 pa=bg,q=ink;float I=.38+.62*k.g;
 if(ch==1)I=.55+.45*k.g;
 if(cl==1)q=cy;if(cl==2)q=cr2;
 if(m==4||m==7){vec2 cs=(vec2(c)+.5)/grid*2.-1.;vec3 rd=normalize(cf*F+cr*cs.x*res.x/res.y+cu*cs.y);float v=skyV(rd,sk,0.);pa=ramp(floor(v));if(m==4){q=ramp(floor(v)+1.6);I=1.;}}
 if(ch==2&&m==1){pa=bg;q=mix(ground,ink,smoothstep(.3,.9,k.g));I=1.;}
 if(m==7)pa=mix(pa,q,.42*k.a);
 if(m!=4&&m!=9&&m!=7&&m!=1)pa=mix(pa,q,.38*k.a);
 if(m==9){pa=mix(pa,q,ch==1?.22*k.a:.3*k.a);I=1.;}
 if(ch==0&&m==1)q=mix(q*vec3(.86,.8,.66),q,k.g);
 
 return mix(pa,mix(pa,q,I),t);}
void main(){
 vec2 u=uv;vec2 d=u-.5;u+=d*dot(d,d)*.035;
 float row=floor(u.y*grid.y);float j=(hsh(vec2(row,floor(T*18.)))-.5);
 float tear=step(.86-kick*.5,hsh(vec2(floor(row/3.),floor(T*15.))))*kick;
 u.x+=floor(j*tear*22.)/grid.x;
 float rollB=smoothstep(.06,.0,abs(fract(u.y+T*.07)-.5)-.0);
 u.x+=rollB*.0012;
 vec3 c=cellCol(u);
 vec2 sp=vec2(1.5+kick*4.,0.)/res;
 vec3 gl=vec3(0);for(int i=0;i<8;i++){float a=float(i)*.785;vec3 f=texture(fx,u+vec2(cos(a),sin(a)*1.7)*(i%2==0?.008:.018)).rgb;gl+=f;}gl/=8.;
 float gb=gl.b*(1.-step(.8*max(gl.b,gl.r),gl.g)),gr=gl.r;
 if(ch!=1)c+=cy*max(gl.b-gl.r,0.)*.55+cr2*max(gl.r-gl.b,0.)*.55;else c=mix(c,cy,clamp(max(gl.b-gl.r,0.)*.35,0.,1.)),c=mix(c,cr2,clamp(max(gl.r-gl.b,0.)*.35,0.,1.));
 if(ch!=2){vec4 a=texture(crew,u-sp),b=texture(crew,u),e=texture(crew,u+sp);
  c.r=c.r*(1.-a.a)+a.r;c.g=c.g*(1.-b.a)+b.g;c.b=c.b*(1.-e.a)+e.b;}
 { // riders: solid colour snapped to teletext blocks, finer than the scenery's characters
  vec2 b=(floor(u*blk)+.5)/blk;float s=kick*4./blk.x;vec4 a=texture(crew,b);
  if(a.a>.42){vec3 k=a.rgb/a.a;vec2 f=fract(u*blk);float gap=.86+.14*step(.12,f.y);
   bool nb=k.b>k.r+.12,nr=k.r>k.b+.2;float L=max(k.r,k.b);vec3 hue=nb?cy:(nr?cr2:ink);bool acc=nb||nr;if(wipe<0.){float mx=max(L,k.g),mn=min(k.r,min(k.g,k.b));L=mx;acc=mx-mn>.2;hue=acc?k/max(mx,.01):ink;}
   if(acc?L>.72:L>.74)c=hue*gap*(acc?1.08:.95);
   else if(L<.17)c=bg*1.15;
   else{ // cloth and metal are written in small characters, like the ruins
    vec2 g2=u*grid*1.45;vec2 gc=floor(g2),gf=fract(g2);bool hi=acc||L>.41;float ix=floor(hsh(gc)*(hi?4.:3.));float id=hi?tn[int(ix)]:tn[4+int(ix)];
    vec2 at2=(vec2(mod(id,16.),floor(id/16.))+vec2(gf.x,1.-gf.y))/atl;float t=texture(at,at2).r;c=mix(hue*(acc?.42:(hi?.40:.10)),hue*(hi?.92:.5),t);}}
  else if(s>0.&&kick>.15){float l=texture(crew,b-vec2(s*2.,0)).a,r=texture(crew,b+vec2(s*2.,0)).a;c=mix(c,cy,step(.5,l)*.55);c=mix(c,cr2,step(.5,r)*.55);}
 }
 vec4 h=texture(ui,uv+d*dot(d,d)*.035);c=c*(1.-h.a)+h.rgb;
 // cut between cameras: a wall of characters sweeps the screen
 if(wipe>0.){vec2 g=floor(u*grid);float e=g.x/grid.x*.7+hsh(g)*.3;float w=wipe*2.;bool on=w<1.?e<w:e>w-1.;if(on){vec2 f=fract(u*grid);float ix=floor(hsh(g+floor(T*20.))*60.);vec2 a=(vec2(mod(ix,16.),floor(ix/16.))+vec2(f.x,1.-f.y))/atl;c=mix(bg,hsh(g+7.)>.8?cy:(hsh(g+9.)>.86?cr2:ink),texture(at,a).r);}}
 float sl=.5+.5*sin(uv.y*res.y*3.14159*2./3.);
 c*=ch==1?1.-.07*sl:1.-.2*sl;
 c+=rollB*(ch==1?-.03:.035);
 c+=(hsh(gl_FragCoord.xy+fract(T)*91.)-.5)*.05;
 float v=pow(clamp(16.*uv.x*(1.-uv.x)*uv.y*(1.-uv.y),0.,1.),ch==1?.07:.16);c*=v;
 vec2 q=abs(uv-.5)*res;float R=res.y*.05;vec2 z=max(q-(res*.5-R),0.);c*=smoothstep(R,R-2.,length(z));
 o=vec4(c,1);}`;
