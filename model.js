/* BREWMENTARY 002 · household section. Site coordinates in metres, +y toward the far wall, +z up.
   The local rotation & pitch follow apartment-nation-pages/architecture.js. Depth is per fragment.
   The 8.60 x 7.40 m model is fictional. Its dimensions and fittings do not encode wealth. */
window.Dwelling=(()=>{
const PI=Math.PI,cos=Math.cos,sin=Math.sin,tau=2*PI
const clamp=x=>Math.min(1,Math.max(x,0)),mix=(x,y,t)=>x+(y-x)*t
const smooth=(a,b,t)=>{let v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
function model(){
 let data=[],parts={},begin=0,seed=33832
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function end(n){parts[n]=[begin,data.length/10-begin];begin=data.length/10}
 const rgb=c=>[c>>16&255,c>>8&255,c&255].map(v=>v/255)
 const tint=(c,t)=>rgb(c).reduce((n,v)=>n*256+Math.round(255*clamp(v*t)),0)
 function tri(a,b,c,col,mat=0){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],s=c[0]-a[0],t=c[1]-a[1],u=c[2]-a[2]
  let X=y*u-z*t,Y=z*s-x*u,Z=x*t-y*s,l=Math.hypot(X,Y,Z)||1,cl=rgb(col)
  for(let v of [a,b,c])data.push(...v,X/l,Y/l,Z/l,...cl,mat)
 }
 function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat)}
 // Prisms stand on z. Chamfer corners on upholstery and cabinetry.
 function prism(pts,z,h,col,m=0){
  let a=pts.map(p=>[...p,z]),b=pts.map(p=>[...p,z+h])
  for(let i=0;i<a.length;i++){
   let j=(i+1)%a.length
   quad(a[i],a[j],b[j],b[i],col,m)
   if(i>0&&i<a.length-1){tri(a[0],a[j],a[i],col,m);tri(b[0],b[i],b[j],col,m)}
  }
 }
 function box(x,y,z,w,d,h,col,m=0,ang=0,r=0){
  w*=.5;d*=.5
  const pts=r?[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]]:[[-w,-d],[w,-d],[w,d],[-w,d]]
  prism(pts.map(([u,v])=>[x+u*cos(ang)-v*sin(ang),y+v*cos(ang)+u*sin(ang)]),z,h,col,m)
 }
 function round(x,y,z,r,h,c,m=0,n=18,scale=1){
  let pts=Array.from({length:n},(_,i)=>[x+r*cos(tau*i/n),y+r*scale*sin(tau*i/n)])
  prism(pts,z,h,c,m)
 }
 const paper=0xece4d2,tile=0x9caea9,wood=0xac6a40,oak=0xd29b68,walnut=0x68432f,iron=0x272c30,ink=0x30434a,milk=0xfff0da
 const palette=[0x4b635f,0x9f4534,0xc08a4c,0xd8c6a2,0xdbddd0,0x845640,0x345266]
 const randomColor=()=>palette[Math.floor(rnd()*palette.length)]
 function books(x,y,z,n){
  for(let i=0;i<n;i++){let w=.028+rnd()*.045
   box(x+w/2,y,z,w-.003,.184+rnd()*.04,.18+rnd()*.12,randomColor())
   box(x+w/2,y-.113,z+.052,w*.9,.006,.014,milk)
   x+=w
  }
 }
 function plant(x,y,z,s=1){
  round(x,y,z,.133*s,.21*s,0xa95b38)
  round(x,y,z+.18*s,.153*s,.05*s,0xcc8659)
  round(x,y,z+.23*s,.133*s,.008,0x301e19)
  for(let i=0;i<19;i++){
   let a=i*2.399,r=(.153+.21*rnd())*s,h=(.37+.49*rnd())*s
   let e=[x,y,z+.23*s],p=[x+cos(a)*r*.38,y+sin(a)*r*.38,z+h*.89],tip=[x+cos(a)*r,y+sin(a)*r,z+h*.88]
   let leaf=u=>[x+cos(a)*r*.68+u*sin(a)*s,y+sin(a)*r*.68-u*cos(a)*s,z+h]
   let m=leaf(0),c=[0x435a35,0x709049,0x92a55c,0x405c3e][i%4]
   tri(e,p,[p[0]+.012,p[1]+.008,p[2]],0x45482a)
   for(let j of [-1,1]){let q=leaf(j*.057);q[2]-=.038*s;quad(p,m,tip,q,tint(c,j<0?.82:1),6)}
  }
 }
 function chair(x,y,sign){
  box(x,y,.414,.416,.43,.068,0xb07948,1,0,.045)
  for(let i of [-1,1])for(let j of [-1,1])box(x+i*.157,y+j*.16,0,.037,.038,j===sign?.823:.42,walnut,1)
  box(x,y+sign*.167,.671,.41,.046,.162,wood,1,0,.015)
 }
 function legs(x,y,z,w,d,h,sz=.052,c=walnut){
  for(let i of [-1,1])for(let j of [-1,1])box(x+i*w/2,y+j*d/2,z,sz,sz,h,c,1)
 }
 function lamp(x,y,z,r){
  round(x,y,z,.13,.025,walnut);round(x,y,z,.016,r*3.9,0xb58850)
  round(x,y,z+r*3.7,r,r*1.07,0xffd398,3,28)
  round(x,y,z+r*4.77,r*.94,.01,0xffefc2,3,28)
 }
 function mug(x,y,z,c){
  round(x,y,z,.051,.096,c);round(x,y,z+.096,.039,.004,walnut)
  box(x+.058,y,z+.04,.04,.013,.037,c)
 }
 // Section base, maple floorboards, wet rooms and sill.
 box(0,0,-.38,8.72,7.52,.33,0x75675b)
 box(0,0,-.12,8.745,7.545,.113,0xd4bda0)
 box(0,0,-.024,8.6,7.4,.023,0x664933)
 for(let j=0;j<37;j++){
  let x=-4.3,y=-3.60+j*.20
  while(x<4.298){
   let w=Math.min(4.30-x,x===-4.3?.46+rnd()*1.77:1.64+rnd()*1.06)
   if(w>.003)box(x+w/2,y,-.015,w-.002,.198,.016,tint(0xd2a373,.9+rnd()*.15),1)
   x+=w
  }
 }
 // Perimeter and cut edges. Clear doorway to the bedroom.
 function wall(x,y,w,d,h){
   box(x,y,0,w,d,h,paper)
   box(x,y,.013,w+.021,d+.021,.074,0x97735a,1)
   box(x,y,h,w+.003,d+.003,.019,0xf3dec0)
 }
 wall(0,3.65,8.72,.17,2.51);wall(-4.24,0,.16,7.3,2.51)
 wall(4.24,.16,.16,7.02,1.14);wall(1.02,-2.06,.14,3.05,1.09)
 wall(1.02,2.04,.14,3.08,2.46);wall(2.27,.59,2.48,.145,1.54)
 wall(4,.59,.48,.145,1.54)
 box(.997,-.004,2.18,.17,1.097,.151,wood,1)
 for(let y of [-.54,.515])box(1.017,y,0,.17,.085,2.22,wood,1)
 box(.997,-.54,1.10,.24,.1,1.18,paper)
 // Kitchen, appliances, stone countertop, tile course.
 box(-2.14,3.221,.04,3.93,.631,.812,0x5f695e)
 for(let i=0;i<7;i++){
  let x=-3.82+.56*i
  box(x,2.899,.096,.549,.049,.75,0x77857b)
  box(x,2.862,.756,.207,.022,.022,0xd3b78c)
  box(x,3.373,1.482,.549,.381,.739,0xe2d6be)
  box(x,3.174,1.436,.54,.039,.032,walnut)
  box(x,3.204,1.427,.521,.041,.01,0xffd194,3)
 }
 box(-2.14,3.192,.85,4,.722,.064,0xe3dccc)
 for(let i=0;i<20;i++)for(let j=0;j<3;j++)
  box(-4.034+i*.199,3.554,.919+j*.168,.196,.016,.164,0xd7d2be)
 box(-2.977,3.177,.917,.774,.422,.016,ink)
 for(let i=0;i<2;i++)round(-3.17+.381*i,3.177,.931,.129,.011,iron)
 box(-1.3,3.17,.915,.929,.456,.017,0x949d9c)
 box(-1.3,3.17,.933,.854,.392,.01,0x404e51)
 round(-1.32,3.42,.923,.027,.312,ink)
 box(-1.32,3.31,1.223,.039,.248,.029,ink)
 box(-1.32,3.195,1.18,.034,.028,.062,ink)
 for(let j=0;j<5;j++)round(-.5,3.16,.921+j*.022,.132,.022,tint(milk,1-.03*j))
 box(.368,3.143,.03,1.004,.783,1.931,0xafb5ac,0,0,.036)
 for(let j of [0,1]){
  box(.368,2.721,.049+j*.733,.992,.08,j?1.17:.69,0xd3d6cd,0,0,.021)
  box(-.018,2.668,.421+j*.433,.045,.04,.27,ink)
 }
 for(let j=0;j<4;j++)box(.13+j*.13,2.663,1.46-.036*(j%2),.105,.009,.14,randomColor())
 plant(-3.86,3.232,.92,.64)
 // Table with two place settings and a pendant.
 legs(-1.51,1.38,.006,1.38,.61,.722)
 box(-1.51,1.38,.72,1.62,.818,.069,oak,1,0,.04)
 for(let j of [-1,1]) {
  chair(-1.52+j*.267,1.38+j*.553,j)
  round(-1.52+j*.267,1.38+j*.19,.79,.144,.021,paper)
  round(-1.52+j*.267,1.38+j*.19,.812,.117,.016,0xbdc8bb)
  mug(-1.51+j*.541,1.38+j*.19,.796,randomColor())
 }
 plant(-1.563,1.434,.795,.441)
 round(-1.51,1.38,1.957,.012,.564,ink)
 round(-1.51,1.38,1.85,.134,.126,0x53695e)
 round(-1.51,1.38,1.811,.295,.058,0x516763)
 round(-1.51,1.38,1.78,.259,.032,0xffd896,3)
 // Living area
 box(-1.6,-1.479,.002,2.65,2.294,.019,0xc8b08d,2,0,.056)
 for(let i of [-1,1])for(let n of [.88,.92,.98])
  box(-1.6,-1.479+i*n,.022,2.59,.018,.003,0x985f43)
 legs(-3.561,-1.2,0,.656,2.132,.14)
 const sofa=0x537475
 box(-3.589,-1.202,.111,.978,2.47,.237,sofa,2,0,.089)
 box(-3.934,-1.202,.3,.224,2.369,.537,sofa,2,0,.065)
 for(let i of [-1,1]){
  box(-3.59,-1.202+i*1.132,.212,.97,.218,.419,sofa,2,0,.05)
  box(-3.467,-1.202+i*.503,.352,.72,.986,.156,0x728e88,2,0,.057)
  box(-3.739,-1.202+i*.503,.467,.183,.986,.42,0x6b8783,2,0,.061)
  box(-3.52,-1.202+i*.77,.512,.18,.441,.362,i<0?0xb85735:0xe7c88b,2,.25*i,.052)
 }
 lamp(-3.759,.565,.018,.276)
 // Framed geometric landscape on west wall.
 box(-4.14,-1.119,1.11,.06,1.543,.96,walnut)
 box(-4.101,-1.119,1.151,.031,1.469,.887,paper)
 for(let i=0;i<7;i++)box(-4.081,-1.689+.186*i,1.249,.014,.184,.22+.30*sin((i+1)*.41),palette[i])
 legs(-1.81,-1.546,.025,.593,1.121,.278,.045)
 box(-1.81,-1.546,.303,.839,1.377,.071,walnut,1,0,.116)
 for(let i=0;i<3;i++)box(-1.834,-1.205,.377+i*.038,.41,.251,.035,randomColor(),0,-.09+i*.089)
 mug(-1.666,-1.79,.376,paper)
 box(.651,-2.011,.067,.491,2.316,.46,wood,1)
 for(let i=0;i<5;i++)box(.395,-2.921+.456*i,.073,.029,.447,.389,oak,1)
 box(.635,-1.861,.548,.094,1.52,.896,iron)
 box(.582,-1.861,.603,.018,1.452,.786,0x23363e)
 plant(.64,-2.995,.535,.757)
 plant(-3.65,-3.07,.009,1.49);plant(-2.957,-3.161,.011,.909)
 // Bedroom. Blankets, two pillows, a clipped page, a nightstand and bookshelves.
 box(2.851,-1.21,.05,1.72,2.246,.20,walnut,1)
 box(2.851,-1.214,.251,1.63,2.146,.215,paper,2,0,.073)
 box(2.851,-.094,.03,1.777,.093,.861,wood,1)
 for(let i of [-1,1])box(2.851+.41*i,-.51,.467,.712,.444,.128,milk,2,-i*.064,.072)
 box(2.851,-1.54,.467,1.686,1.575,.098,0xb85f3d,2,0,.073)
 box(2.851,-.883,.544,1.673,.266,.044,0xe6b277,2,0,.024)
 for(let i=0;i<13;i++)box(2.101+.125*i,-1.729,.566,.009,1.08,.004,0xda8e60)
 for(let i of [-1,1])box(2.851+i*.835,-1.545,.293,.042,1.472,.22,0xb0623c,2)
 box(1.568,-.463,.008,.639,.708,.492,oak,1)
 lamp(1.521,-.392,.51,.166)
 box(1.562,-2.379,.002,.598,1.542,.019,0x40716c,2,0,.03)
 box(2.32,.375,.019,2.257,.266,1.142,walnut,1)
 for(let i=0;i<3;i++){
  box(2.32,.335,.023+i*.38,2.264,.316,.038,oak,1)
  books(1.28,.232,.061+i*.38,12+i*4)
  books(2.473,.23,.061+i*.38,13-i*3)
 }
 plant(1.518,.33,1.164,.56)
 box(3.308,.502,1.224,.732,.058,.626,walnut)
 box(3.308,.456,1.277,.631,.025,.511,0xc7c4ad)
 box(3.308,.427,1.311,.59,.014,.222,0x475d6d)
 // Tiled bathroom and front hall with a row of shoes.
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)
  box(2.172+i*.311,1.827+j*.296,.007,.307,.29,.034,0xb4c4bf)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)
  box(1.217+i*.23,2.227+j*.37,.007,.225,.367,.037,0x736d60)
 wall(2.04,2.554,.087,1.987,1.62)
 wall(3.67,1.684,1,.087,1.234)
 box(3.04,3.099,.05,1.718,.862,.477,milk,0,0,.087)
 box(3.04,3.099,.531,1.551,.731,.02,tile,0,0,.136)
 box(3.04,3.099,.553,1.464,.641,.005,0x748f90,0,0,.153)
 box(3.763,2.176,.034,.52,.649,.709,wood,1)
 round(3.73,2.21,.742,.269,.142,milk)
 round(3.73,2.21,.887,.22,.014,tile)
 round(2.527,2.11,.065,.244,.392,milk,0,16,1.35)
 box(2.527,2.431,.064,.535,.178,.688,milk)
 box(1.548,3.538,0,.881,.077,2.19,0x374649)
 box(1.848,3.474,1.019,.168,.072,.042,0xcaa864)
 for(let i=0;i<4;i++)box(1.279+.165*i,2.33+.129*(i%2),.053,.128,.256,.079,i<2?paper:ink,0,.27,.027)
 end('home')
 // Sliding panes, metal handrail and translucent pleated curtains at the cut plane.
 for(let x of [-4.22,1.04,4.201])box(x,-3.6,0,.134,.131,2.513,paper)
 for(let z of [.012,2.454])box(0,-3.6,z,8.592,.164,.074,ink)
 for(let i=0;i<8;i++)box(-4.24+i*1.056,-3.631,.026,.051,.07,2.449,ink)
 for(let x of [-4.01,.774,1.362,3.91]){
  for(let i=0;i<12;i++)box(x-.229+i*.044,-3.48+cos(i*1.73)*.039,.139,.05,.046,2.36,tint(paper,.91+sin(1.73*i)*.08),2)
 }
 for(let i=0;i<=51;i++)box(-4.25+i/6,-3.793,.062,.016,.023,.879,0x42535a)
 for(let z of [.091,.94])box(0,-3.791,z,8.623,.054,.045,0x3a4a50)
 end('front')
 // Night facade on the same 8.6 m rhythm. The central apartment has no front slab.
 for(let f=-3;f<=3;f++)for(let i=-2;i<=2;i++){
  let x=8.74*i,z=f*2.91
  if(i===0&&f===0) continue
  let cc=rnd(), c=cc<.33?0xf3a55f:cc<.48?0xeebd81:cc<.63?0xaac1ba:0x21303a
  box(x,-2.57,z,8.701,1.102,2.54,0x303e48)
  box(x,-3.486,z-.38,8.748,.841,.392,0x82908c)
  for(let j of [-4.15,1.036,4.128])box(x+j,-3.51,z,.435,.513,2.54,0x677570)
  for(let j=0;j<8;j++){
   let px=x-3.66+1.042*j
   box(px,-3.51,z+.09,.998,.069,2.35,tint(j>=5&&cc<.37?0x36464c:c,.73+rnd()*.33),4)
   box(px,-3.668,z, .956,.031,.319,0x203543)
  }
  for(let j=0;j<34;j++)box(x-4.126+j*.248,-3.803,z,.024,.033,.913,0x35434c)
  box(x,-3.801,z+.912,8.413,.066,.05,0x536362)
 }
 end('neighbours')
 return {data:new Float32Array(data),parts}
}
const vert=`#version 300 es
precision highp float;
layout(location=0)in vec3 pos;
layout(location=1)in vec3 norm;
layout(location=2)in vec3 col;
layout(location=3)in float mat;
uniform vec3 focus;
uniform vec4 R;
uniform vec4 lens;
uniform vec2 shift;
uniform bool baking;
out vec3 P,N,C,S;
flat out float M;
vec3 lamp(vec3 v){return vec3((v.x*.82-v.y*.572)/6.55,(v.y*.82+v.x*.572+v.z*1.3)/7.55,(v.y*.82+v.x*.572-v.z*.77)/12.);}
void main(){
 P=pos;N=norm;C=col;M=mat;S=lamp(pos);
 if(baking){gl_Position=vec4(S,1.);return;}
 vec3 p=pos-focus;
 float a=p.x*R.x+p.y*R.y;
 float d=p.y*R.x-p.x*R.y;
 float h=d*R.z+p.z*R.w;float z=d*R.w-p.z*R.z;
 float w=1.+z*lens.z;
 gl_Position=vec4(vec2(a*lens.x,h*lens.y)+shift*w,z/65.,w);
}`
const frag=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow shadowMap;
uniform float dark;
uniform float strength;
in vec3 P,N,C,S;
flat in float M;
out vec4 color;
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float light(vec3 p){
 float t=.0;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
  t+=texture(shadowMap,vec3(p.xy+vec2(i,j)*.00079,p.z-.00095));
 return t/9.;
}
float lamp(vec3 p,vec3 q){vec3 d=p-q;return 1./(1.+dot(d,d)*3.7);}
void main(){
 vec3 n=normalize(N);vec3 sun=normalize(vec3(-.57,-.82,.77));
 float a=max(dot(n,sun),.0);
 float l=a>0.?light(S*.5+.5):.0;
 float room=lamp(P,vec3(-3.759,.565,1.20))+lamp(P,vec3(1.521,-.392,1.27))+lamp(P,vec3(-1.51,1.38,1.68));
 float floorAO=1.-.22*exp(-max(P.z,0.)*5.)*(1.-max(n.z,0.));
 float ao=floorAO*(.98-.21*exp(-abs(P.x-1.)*5.)-.17*exp(-abs(P.y-3.58)*5.)-.18*exp(-abs(P.x+4.12)*4.));
 vec3 base=vec3(.51,.565,.61)+vec3(.114*n.z-.049*n.x);
 vec3 result=C*(base*ao*mix(1.,.49,dark)+vec3(1.,.769,.476)*(.91*a*l*strength+room*(.72+dark*1.51)));
 if(M==1.){float g=P.y*151.+sin(P.x*2.6+P.y)*2.+P.z*81.;result*=.98+.048*sin(g)+.03*sin(g*3.712);}
 if(M==2.)result*=.942+.115*hash(floor((P.xy+P.z)*216.));
 if(M==3.)result=C*.955+vec3(.25,.133,.07);
 if(M==4.)result=C*(.88+.075*sin(P.x*18.)+.026*sin(P.x*7.9)+min(.0,P.z*.032));
 if(M==6.)result+=C*.28;
 float noise=hash(floor((P.xy+P.z)*294.));
 result+=vec3((noise-.5)*.024);
 color=vec4(min(result,vec3(1.,.977,.924)),1.);
}`
function create(canvas,film=false){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:film,premultipliedAlpha:true})
 if(!gl)throw Error('WebGL2 is unavailable')
 let mesh=model()
 function program(v,f){
  const pr=gl.createProgram()
  for(let [kind,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   let a=gl.createShader(kind);gl.shaderSource(a,code);gl.compileShader(a)
   if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a))
   gl.attachShader(pr,a)
  }
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
  return pr
 }
 const main=program(vert,frag),cast=program(vert,'#version 300 es\nprecision highp float;out vec4 color;void main(){color=vec4(1.);}')
 const va=gl.createVertexArray();gl.bindVertexArray(va)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,12*i)}
 const batch=n=>gl.drawArrays(gl.TRIANGLES,...mesh.parts[n])
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 const size=film?2048:1024
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size)
 for(let [key,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,key,v)
 const fb=gl.createFramebuffer()
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('shadow buffer')
 gl.useProgram(cast);gl.uniform1i(gl.getUniformLocation(cast,'baking'),1)
 gl.viewport(0,0,size,size);gl.clear(gl.DEPTH_BUFFER_BIT)
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.7,2)
 batch('home');batch('front')
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 gl.useProgram(main)
 let O={};for(let name of ['focus','R','lens','shift','dark','strength'])O[name]=gl.getUniformLocation(main,name)
 return function draw({yaw=.51,pitch=.647,span=10.5,target=[0,0,.78],offset=[0,0],perspective=.012,night=.0,front=false,block=false}={}){
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3fv(O.focus,target);gl.uniform2fv(O.shift,offset)
  gl.uniform4f(O.R,cos(yaw),sin(yaw),sin(pitch),cos(pitch))
  gl.uniform4f(O.lens,2*canvas.height/canvas.width/span,2/span,perspective,0)
  gl.uniform1f(O.dark,night);gl.uniform1f(O.strength,mix(1.08,.074,night))
  batch('home');if(front)batch('front');if(block)batch('neighbours')
  return canvas
 }
}
return {create}
})()
