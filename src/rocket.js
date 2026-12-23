// Source for rocket.min.js. Build: esbuild src/rocket.js --bundle --minify --format=esm --outfile=rocket.min.js (needs three@0.180 beside it)
// A small two-stage reusable rocket: launch, stage separation, boost back, tower catch.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mixn=(a,b,k)=>a+(b-a)*k;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
// brushed steel in welded rings, each ring a slightly different shade
const steel=(rows,seed=1)=>{let q=seed;const r=()=>(q=(q*16807)%2147483647)/2147483647;const shade=Array.from({length:rows},()=>.955+r()*.045);
 const map=cv(512,1024,(g,w,h)=>{const H=h/rows;for(let i=0;i<rows;i++){const s=shade[i]*225|0;g.fillStyle=`rgb(${s},${s+2},${s+6})`;g.fillRect(0,i*H,w,H);{let x=r()*60;while(x<w){const pw=70+r()*120,v=r();g.fillStyle=v<.5?`rgba(24,34,58,${.02+v*.15})`:`rgba(255,250,240,${(v-.5)*.2})`;g.fillRect(x,i*H,pw,H);g.fillStyle='rgba(20,22,28,.22)';g.fillRect(x,i*H,1,H);x+=pw}}for(let k=0;k<130;k++){g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.05})`;g.fillRect(r()*w,i*H,1+r()*2,H)}g.fillStyle='rgba(20,22,28,.42)';g.fillRect(0,i*H,w,1.5);const x=r()*w;g.fillStyle='rgba(20,22,28,.28)';g.fillRect(x,i*H,1.4,H)}});
 const rough=cv(256,512,(g,w,h)=>{for(let i=0;i<rows;i++){const s=96+r()*24|0;g.fillStyle=`rgb(${s},${s},${s})`;g.fillRect(0,i*h/rows,w,h/rows)}for(let k=0;k<900;k++){g.fillStyle=`rgba(0,${r()<.5?0:255},0,${r()*.045})`;g.fillRect(r()*w,r()*h,1+r()*3,20+r()*60)}});
 const m=tex(map);m.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:m,roughnessMap:tex(rough),roughness:.5,metalness:.98,envMapIntensity:1.25})};
const DARK=new T.MeshStandardMaterial({color:0x15171c,metalness:.75,roughness:.5}),MID=new T.MeshStandardMaterial({color:0x4a4f5a,metalness:.9,roughness:.42});
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const cyl=(r1,r2,h,m,p,y)=>mesh(new T.CylinderGeometry(r1,r2,h,72,1),m,p,0,y+h/2,0);
const bell=(p,x,z,s)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(new T.Vector2((.035+.075*Math.sqrt(u))*s,-u*.24*s))}const b=mesh(new T.LatheGeometry(pts,20),new T.MeshStandardMaterial({color:0x2a2c33,metalness:.9,roughness:.35,side:T.DoubleSide}),p,x,0,z);return b};
const flameMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},p:{value:0},vac:{value:0}},
 vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 u;varying vec3 n,e;uniform float t,p,vac;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){float d=1.-u.y;float f=pow(abs(dot(normalize(n),normalize(e))),1.6);float k=ns(vec2(u.x*14.,d*7.+t*16.))*.6+ns(vec2(u.x*30.,d*18.+t*30.))*.4;float a=f*pow(1.-d,1.35)*(.55+.75*k)*p;float di=.75+.35*sin(d*46.)*exp(-d*5.);
 vec3 hot=vec3(1.,.96,1.),mid=vec3(1.,.60,.72),end=vec3(1.,.40,.30);float st=ns(vec2(u.x*46.,d*5.+t*9.));vec3 c=mix(hot,mid,smoothstep(.0,.22,d));c=mix(c,end,smoothstep(.25,.85,d));c=mix(c,mix(vec3(.75,.85,1.),vec3(.25,.4,1.),d),vac);c*=mix(1.,.62+.76*st,smoothstep(.12,.5,d));float eg=pow(1.-abs(dot(normalize(n),normalize(e))),2.)*(1.-smoothstep(.0,.55,d))*p*(1.-vac);c=mix(c,vec3(.62,.30,1.),clamp(eg*1.4,0.,.85));gl_FragColor=vec4(c*di*(1.15+.35*vac),(a+eg*.42)*(1.-vac*.55));}`});
const plume=(p,r,len)=>{const g=new T.Group(),mats=[];for(const[a,b,l]of[[1,1.5,1],[.6,.75,.62]]){const q=new T.CylinderGeometry(r*a,r*b*.55,len*l,40,24,true);q.translate(0,-len*l/2,0);const m=flameMat();mats.push(m);g.add(new T.Mesh(q,m))}p.add(g);g.set=(pw,t,vac=0,cut=1)=>{g.visible=pw>.01;for(const m of mats){m.uniforms.t.value=t;m.uniforms.p.value=pw;m.uniforms.vac.value=vac}g.scale.set(1+vac*1.2,(.35+.75*pw+.05*Math.sin(t*47))*cut,1+vac*1.2)};return g};
export function model(name='REYES'){
 const booster=new T.Group(),ship=new T.Group();
 // booster
 cyl(.5,.5,6.4,steel(17,7),booster,.35);cyl(.515,.53,.42,DARK,booster,0);cyl(.506,.506,.05,DARK,booster,2.4);cyl(.506,.506,.05,DARK,booster,4.7);
 for(const[n,q,s]of[[16,.435,.72],[8,.25,.78],[3,.09,.78]])for(let i=0;i<n;i++){const a=i/n*6.283;bell(booster,Math.cos(a)*q,Math.sin(a)*q,s)}
 const many=(g,m,list,p)=>{const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D();list.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.set(0,q[3]||0,0);d.scale.set(1,q[4]||1,1);d.updateMatrix();o.setMatrixAt(i,d.matrix)});p.add(o);return o};
 const round=(n,R,y,sy)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283;return[Math.sin(a)*R,y,Math.cos(a)*R,a,sy]});
 const RIB=new T.MeshStandardMaterial({color:0xc4c8d0,metalness:.92,roughness:.42});
 many(new T.BoxGeometry(.035,.09,.02),RIB,round(28,.527,.24),booster);many(new T.BoxGeometry(.014,.15,.014),RIB,round(64,.503,2.55),booster);many(new T.BoxGeometry(.014,.15,.014),RIB,round(64,.503,4.85),booster);many(new T.BoxGeometry(.014,.17,.014),RIB,round(64,.503,.42),ship);many(new T.BoxGeometry(.014,.12,.014),RIB,round(64,.503,2.78),ship);
 // feed pipes with clamps
 for(const[p,a,y,h]of[[booster,.55,3.4,5.3],[booster,2.7,3.0,4.6],[booster,4.4,3.4,5.2],[ship,.95,1.6,2.1],[ship,2.2,1.6,2.1],[ship,4.1,1.6,2.1]]){const x=Math.sin(a)*.525,z=Math.cos(a)*.525;mesh(new T.CylinderGeometry(.021,.021,h,10),RIB,p,x,y,z);for(let k=0;k<=5;k++)mesh(new T.CylinderGeometry(.03,.03,.05,10),MID,p,x,y-h/2+h*k/5,z)}
 // open truss between the stages
 const tr=new T.Group();booster.add(tr);for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+(i%2?1:-1)*.92)/20*6.283,p=V(Math.cos(a)*.47,6.75,Math.sin(a)*.47),q=V(Math.cos(b)*.47,7.12,Math.sin(b)*.47),m=mesh(new T.CylinderGeometry(.018,.018,p.distanceTo(q),6),MID,tr);m.position.copy(p).lerp(q,.5);m.quaternion.setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize())}
 cyl(.5,.5,.07,MID,booster,7.1);
 // steering vanes, also the catch points
 for(let i=0;i<4;i++){const g=new T.Group();g.rotation.y=i*Math.PI/2+.785;const v=mesh(new T.BoxGeometry(.5,.07,.4),DARK,g,.74,6.42,0);for(let k=0;k<3;k++)mesh(new T.BoxGeometry(.5,.075,.02),MID,g,.74,6.42,-.13+k*.13);booster.add(g)}
 
 // ship
 cyl(.5,.5,2.9,steel(8,23),ship,.12);cyl(.505,.505,.12,DARK,ship,0);for(let i=0;i<3;i++)bell(ship,Math.cos(i*2.094)*.2,Math.sin(i*2.094)*.2,1.3);
 const prof=(u0,u1)=>{const a=[];for(let i=0;i<=26;i++){const u=u0+(u1-u0)*i/26;a.push(new T.Vector2(.5*Math.pow(1-Math.pow(u,1.9),.78),u*2))}return new T.LatheGeometry(a,72)};
 mesh(prof(0,.7),steel(5,41),ship,0,3.02);mesh(prof(.7,1),new T.MeshStandardMaterial({color:0x1c4fd0,metalness:.55,roughness:.34}),ship,0,3.02);
 // cabin glass band
 const gl=new T.MeshStandardMaterial({color:0x06080d,metalness:.2,roughness:.08,envMapIntensity:2});for(let i=0;i<5;i++){const w=mesh(new T.SphereGeometry(.075,20,14),gl,ship);const a=1.571+(i-2)*.36;w.position.set(Math.cos(a)*.462,3.72,Math.sin(a)*.462);w.scale.set(1,1.25,1)}
 // three swept fins
 const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.52,-.12);sh.lineTo(.52,.42);sh.lineTo(0,1.35);sh.closePath();const fg=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});
 for(let i=0;i<3;i++){const f=mesh(fg,MID,ship);f.rotation.y=i*2.094+.52+Math.PI;f.position.set(Math.cos(-f.rotation.y)*.48,.22,Math.sin(-f.rotation.y)*.48)}
 // livery
 const c=cv(256,1024,(g,w,h)=>{g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillStyle='#12141a';g.font='600 190px "Inter Tight",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name,0,6)});const lt=new T.CanvasTexture(c);lt.colorSpace=T.SRGBColorSpace;lt.anisotropy=8;
 const lv=new T.Mesh(new T.CylinderGeometry(.503,.503,2.5,24,1,true,-.31,.62),new T.MeshStandardMaterial({map:lt,transparent:true,metalness:.5,roughness:.5}));lv.position.y=1.62;ship.add(lv);
 const fb=plume(booster,.44,7.4),fs=plume(ship,.3,3.6);fb.position.y=-.2;fs.position.y=-.2;return{booster,ship,fb,fs}}
export function studio(r){ // soft boxes for the steel to reflect
 const s=new T.Scene();s.background=new T.Color(0x050608);const box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 box(5,14,-9,2,5,0xffffff,5.5);box(1.6,14,9,1,3,0xcfe0ff,5);box(2,12,6,2,-9,0xffe6cf,2.2);box(14,14,0,-10,0,0x24262c,1);box(8,8,0,12,0,0x8b93a5,.8);const p=new T.PMREMGenerator(r),e=p.fromScene(s,.03).texture;p.dispose();return e}
export function daylight(r){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 q=normalize(p);float y=q.y;vec3 c=mix(vec3(1.5,1.25,.98),vec3(.42,.66,1.05),smoothstep(0.,.3,y));c=mix(c,vec3(.10,.26,.62),smoothstep(.2,.9,y));c=mix(vec3(.17,.13,.10),c,smoothstep(-.06,.01,y));float s=max(0.,dot(q,normalize(vec3(-.80,.34,.50))));c+=vec3(1.,.86,.66)*(pow(s,60.)*30.+pow(s,9.)*1.3);c*=mix(1.,.30,smoothstep(-.25,.75,q.x));gl_FragColor=vec4(c,1.);}'})));const p=new T.PMREMGenerator(r),e=p.fromScene(s,.015).texture;p.dispose();return e}
export function earth(url,R){const g=new T.Group(),t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 g.add(new T.Mesh(new T.SphereGeometry(R,160,120),new T.ShaderMaterial({uniforms:{m:{value:t},o:{value:1}},transparent:true,vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D m;uniform float o;varying vec2 u;varying vec3 n,e;void main(){float f=1.-max(0.,dot(normalize(n),normalize(e)));vec3 c=pow(texture2D(m,u).rgb,vec3(1.25))*vec3(5.2,4.1,2.9);c+=vec3(.012,.05,.16)+vec3(.10,.34,.9)*pow(f,7.)*1.3+vec3(.42,.62,.95)*pow(f,22.);gl_FragColor=vec4(c,o);}'})));
 const a=new T.Mesh(new T.SphereGeometry(R*1.014,160,120),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{o:{value:1}},vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float o;varying vec3 n,e;void main(){float f=max(0.,-dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.13,.36,1.)*1.15,pow(min(1.,f*5.2),2.2)*o*.9);}'}));g.add(a);g.fade=o=>{g.visible=o>.005;g.children.forEach(m=>m.material.uniforms.o.value=o)};return g}
export{T};
export function launchpad(canvas,{onState=()=>{},calm=false}={}){
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,3000);const envS=studio(r),envD=daylight(r);sc.environment=envS;
 const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-6,9,7);sc.add(key);const rim=new T.DirectionalLight(0x9fc0ff,.9);rim.position.set(7,5,-6);sc.add(rim);const fire=new T.PointLight(0xff8a3c,0,26,1.6);sc.add(fire);
 const{booster,ship,fb,fs}=model();
 // glowing engine bells, sun glint, cold vent
 const soft=new T.CanvasTexture(cv(64,64,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'#fff');q.addColorStop(.3,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}));
 const dots=(p,rings,y,size)=>{const a=[];for(const[n,q]of rings)for(let i=0;i<n;i++){const k=i/n*6.283;a.push(Math.cos(k)*q,y,Math.sin(k)*q)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));const o=new T.Points(g,new T.PointsMaterial({map:soft,color:0xf3e6ff,size,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));p.add(o);return o};
 const db=dots(booster,[[16,.435],[8,.25],[3,.09]],-.2,.3),ds=dots(ship,[[3,.2]],-.32,.42);
 const glint=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,opacity:0,map:new T.CanvasTexture(cv(256,256,(g,w)=>{const m=w/2;let q=g.createRadialGradient(m,m,0,m,m,m);q.addColorStop(0,'rgba(255,248,232,1)');q.addColorStop(.08,'rgba(255,232,196,.55)');q.addColorStop(.4,'rgba(255,214,170,.1)');q.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=q;g.fillRect(0,0,w,w);g.globalCompositeOperation='lighter';for(let i=0;i<6;i++){g.save();g.translate(m,m);g.rotate(i*Math.PI/3+.3);q=g.createLinearGradient(0,0,m,0);q.addColorStop(0,'rgba(255,240,215,.7)');q.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-2.2);g.lineTo(m*(i%2?.6:.95),0);g.lineTo(0,2.2);g.fill();g.restore()}}))}));glint.scale.set(2.1,2.1,1);sc.add(glint);const stack=new T.Group();sc.add(stack);stack.add(booster,ship);
 // sky: studio black, then dusk, then space
 const NS='float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(q);q=q*2.03+17.;a*=.5;}return s;}';
 const sky=new T.Mesh(new T.SphereGeometry(900,40,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{d:{value:0},s:{value:0},t:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float d,s,t;${NS}
 void main(){vec3 q=normalize(p);float y=q.y;vec3 st=mix(vec3(.02,.021,.025),vec3(.004,.004,.006),smoothstep(-.1,.32,abs(y-.04)));st=pow(st,vec3(1./1.6));vec3 c=st;
 if(d>.002){vec3 k=mix(vec3(.80,.70,.58),vec3(.42,.60,.74),smoothstep(0.,.09,y));k=mix(k,vec3(.10,.33,.62),smoothstep(.06,.34,y));
 vec2 u=vec2(q.x/max(.2,-q.z)*7.+t*.006,y*15.);float n=fb(u+vec2(0.,fb(u*.7)*1.1)),m=fb(u+vec2(-.35,.42)),cv=smoothstep(.47,.66,n+.10*smoothstep(.0,.12,y)-.12*smoothstep(.16,.4,y));vec3 cl=mix(vec3(.38,.40,.46),vec3(1.,.90,.75),clamp(.62+(n-m)*3.4,0.,1.));k=mix(k,cl,cv*.88);
 float w=fb(vec2(u.x*1.5+y*9.,y*42.));k=mix(k,vec3(.93,.93,.92),smoothstep(.55,.8,w)*.35*smoothstep(.1,.25,y)*(1.-cv));k=mix(k,vec3(.90,.76,.60),.5*exp(-abs(y)*42.));
 vec3 sea=mix(vec3(.13,.27,.33),vec3(.44,.52,.55),smoothstep(-.03,-.001,y));k=mix(sea,k,smoothstep(-.0016,.0016,y));c=mix(st,k*.80,d);}
 c=mix(c,vec3(.017,.02,.04),s);gl_FragColor=vec4(c,1.);}`}));sc.add(sky);
 const sp=[];for(let i=0;i<1400;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(800);sp.push(v.x,v.y,v.z)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false}));sc.add(stars);
 const globe=earth('earth-night.jpg',420);globe.rotation.set(-.62,-1.7,0);sc.add(globe);globe.fade(0);
 // floor with a soft pool of light
 const floor=new T.Mesh(new T.CircleGeometry(60,64),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(cv(512,512,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(92,94,106,.95)');q.addColorStop(.1,'rgba(52,53,62,.8)');q.addColorStop(.32,'rgba(18,19,24,.7)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}))}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.02;sc.add(floor);
 const land=new T.Mesh(new T.PlaneGeometry(1600,1000),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0},f:{value:0}},vertexShader:'varying vec2 w;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xz;gl_Position=projectionMatrix*viewMatrix*a;}',fragmentShader:`varying vec2 w;uniform float o,f;${NS}
 void main(){float r=length(w),n=fb(w*vec2(.055,.13)),g=fb(w*vec2(.5,.9)+9.);vec3 c=mix(vec3(.25,.19,.14),vec3(.36,.28,.20),g);c=mix(c,vec3(.19,.19,.09)*(.7+.6*g),smoothstep(.50,.56,n));float po=smoothstep(.40,.36,n);c=mix(c,mix(vec3(.80,.62,.42),vec3(.36,.50,.62),smoothstep(.2,.7,g)),po*.75);
 c=mix(c,vec3(.44,.42,.40)*(.85+.3*g),smoothstep(8.,2.5,r)*.8);c=mix(c,vec3(.55,.50,.44),smoothstep(30.,190.,r)*.6);c+=vec3(1.,.42,.10)*f*exp(-r*.13);
 float edge=smoothstep(-430.,-400.,w.y+(fb(vec2(w.x*.008,3.))-.5)*260.);gl_FragColor=vec4(c*.78,o*edge);}`}));land.rotation.x=-Math.PI/2;land.position.set(0,-1.05,-380);land.renderOrder=-2;sc.add(land);sky.renderOrder=-5;
 // pad and tower
 const pad=new T.Group();sc.add(pad);const TW=new T.MeshStandardMaterial({color:0x8b8474,metalness:.45,roughness:.62}),TD=new T.MeshStandardMaterial({color:0x5d584e,metalness:.5,roughness:.6}),CON=new T.MeshStandardMaterial({color:0x6d675d,metalness:0,roughness:.95}),PIPE=new T.MeshStandardMaterial({color:0xcfcabd,metalness:.35,roughness:.5});
 const ringG=new T.CylinderGeometry(.98,1.02,.3,56,1,true);ringG.translate(0,0,0);const MR=TW.clone();MR.side=T.DoubleSide;mesh(ringG,MR,pad,0,-.45,0);mesh(new T.RingGeometry(.6,.98,56).rotateX(-Math.PI/2),MR,pad,0,-.3,0);
 for(let i=0;i<20;i++){const a=i/20*6.283,c=mesh(new T.BoxGeometry(.1,i%2?.17:.11,.13),TD,pad,Math.sin(a)*.74,-.23,Math.cos(a)*.74);c.rotation.y=a}
 for(const s of[-1,1]){mesh(new T.BoxGeometry(.42,.5,1.7),CON,pad,s*.95,-.82,0);mesh(new T.BoxGeometry(.5,.07,1.8),PIPE,pad,s*.95,-.6,0)}
 const tw=new T.Group();tw.position.set(2.75,-1.05,-.45);pad.add(tw);const TH=13.4,HW=.56,bars=(list,rad,m)=>{const g=new T.CylinderGeometry(rad,rad,1,6),o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D(),up=V(0,1,0);list.forEach(([a,b],i)=>{d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());d.scale.set(1,a.distanceTo(b),1);d.updateMatrix();o.setMatrixAt(i,d.matrix)});return o};
 for(const x of[-HW,HW])for(const z of[-HW,HW])mesh(new T.BoxGeometry(.13,TH,.13),TW,tw,x,TH/2,z);
 {const X=[],H=[],st=.62;for(let y=.1;y<TH-st;y+=st)for(const s of[-HW,HW]){X.push([V(-HW,y,s),V(HW,y+st,s)],[V(HW,y,s),V(-HW,y+st,s)],[V(s,y,-HW),V(s,y+st,HW)],[V(s,y,HW),V(s,y+st,-HW)]);H.push([V(-HW,y,s),V(HW,y,s)],[V(s,y,-HW),V(s,y,HW)])}tw.add(bars(X,.02,TD),bars(H,.034,TW))}
 for(const x of[.2,.32,.44]){mesh(new T.CylinderGeometry(.032,.032,TH-.2,10),PIPE,tw,x,TH/2,HW+.1);const c=[];for(let y=.5;y<TH;y+=.95)c.push([V(x-.05,y,HW+.1),V(x+.05,y,HW+.1)]);tw.add(bars(c,.045,TD))}
 // crown: deck, railing, winch drums, mast
 mesh(new T.BoxGeometry(1.5,.12,1.5),TW,tw,0,TH+.02,0);{const R=[],q=.72;for(const y of[.22,.36])for(const s of[-q,q])R.push([V(-q,TH+y,s),V(q,TH+y,s)],[V(s,TH+y,-q),V(s,TH+y,q)]);for(let k=-3;k<=3;k++)for(const s of[-q,q])R.push([V(k*q/3,TH+.06,s),V(k*q/3,TH+.36,s)],[V(s,TH+.06,k*q/3),V(s,TH+.36,k*q/3)]);tw.add(bars(R,.008,PIPE))}
 for(const x of[-.3,.2]){mesh(new T.BoxGeometry(.1,.42,.3),TW,tw,x,TH+.28,.1);const d=mesh(new T.CylinderGeometry(.17,.17,.16,24),TD,tw,x+.14,TH+.34,.1);d.rotation.z=Math.PI/2}mesh(new T.CylinderGeometry(.008,.018,.95,8),PIPE,tw,.55,TH+.55,-.5);
 const lampM=new T.MeshBasicMaterial({color:0xff4a3a});mesh(new T.SphereGeometry(.035,10,8),lampM,tw,.55,TH+1.04,-.5);
 // catch arms: box trusses on a carriage
 mesh(new T.BoxGeometry(.2,.75,1.5),TW,tw,-HW-.12,7.18,0);const arms=[];for(const s of[-1,1]){const g=new T.Group();g.position.set(-HW-.1,7.27,s*.56);tw.add(g);const L=2.95,A1=[],A2=[];for(const y of[-.17,.17])for(const z of[-.09,.09])A1.push([V(0,y,z),V(-L,y,z)]);for(let k=0;k<9;k++){const a=-L*k/9,b=-L*(k+1)/9,u=k%2?1:-1;for(const z of[-.09,.09])A2.push([V(a,-.17*u,z),V(b,.17*u,z)],[V(b,-.17,z),V(b,.17,z)])}g.add(bars(A1,.034,TW),bars(A2,.016,TD));mesh(new T.BoxGeometry(L,.03,.2),TW,g,-L/2,.2,0);mesh(new T.BoxGeometry(.13,.42,.24),TW,g,-L,0,0);mesh(new T.BoxGeometry(.24,.42,.28),TD,g,-.05,0,0);g.s=s;arms.push(g)}
 // tank farm behind the pad
 const WH=new T.MeshStandardMaterial({color:0xded8cc,metalness:.05,roughness:.45}),farm=new T.Group();farm.position.set(10.5,-1.05,-17);sc.add(farm);for(let i=0;i<4;i++){mesh(new T.CylinderGeometry(.75,.75,2.7,32),WH,farm,i*1.75,1.35,0);const d=mesh(new T.SphereGeometry(.75,32,12,0,6.283,0,1.571),WH,farm,i*1.75,2.7,0);d.scale.y=.35}for(let i=0;i<3;i++){const t=mesh(new T.CapsuleGeometry(.5,2.4,8,24),WH,farm,-.2+i*3,.55,2.4);t.rotation.z=Math.PI/2}
 const armOpen=k=>arms.forEach(g=>g.rotation.y=g.s*mixn(-.02,.6,k));
 // smoke
 const puffs=[1,2,3,4].map(()=>new T.CanvasTexture(cv(256,256,(g,w)=>{const L=[];for(let i=0;i<120;i++){const a=Math.random()*6.283,d=Math.pow(Math.random(),.55)*84;L.push([w/2+Math.cos(a)*d,w/2+Math.sin(a)*d*.86,8+Math.pow(Math.random(),2)*40*(1-d/130)])}L.sort((a,b)=>b[1]-a[1]);
  for(const[x,y,q]of L){let m=g.createRadialGradient(x-q*.3,y-q*.4,q*.05,x,y,q);const s=205+(w/2-y)*.42|0,k=v=>Math.min(255,Math.max(0,v))|0;m.addColorStop(0,`rgba(${k(s+45)},${k(s+44)},${k(s+42)},.6)`);m.addColorStop(.55,`rgba(${k(s+5)},${k(s+3)},${k(s+4)},.46)`);m.addColorStop(.86,`rgba(${k(s-42)},${k(s-42)},${k(s-34)},.2)`);m.addColorStop(1,'rgba(120,120,130,0)');g.fillStyle=m;g.beginPath();g.arc(x,y,q,0,7);g.fill()}})));puffs.forEach(p=>p.colorSpace=T.SRGBColorSpace);
 const VN=[];for(let i=0;i<34;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puffs[i%4],transparent:true,depthWrite:false,opacity:0}));sc.add(m);VN.push({m,k:i/34,j:Math.random()})}
 const NP=W0=>W0<760?210:300,S=[];for(let i=0;i<NP(canvas.clientWidth);i++){const m=new T.Sprite(new T.SpriteMaterial({map:puffs[i%4],transparent:true,depthWrite:false,opacity:0}));m.visible=false;sc.add(m);S.push({m,l:0,v:V(0,0,0)})}
 let si=0,acc=0;const emit=(dt,x,rate,pow,big)=>{acc+=rate*dt;while(acc>=1){acc--;const p=S[si++%S.length],sd=Math.random()<.5?-1:1,q=.04+Math.random()*1.05,up=Math.random();p.m.visible=true;p.m.position.set(x+sd*(.5+Math.random()*1.4),-1+Math.random()*.5,(Math.random()-.8)*3);p.v.set(sd*pow*q,(.5+up*up*2.3)*big*(.55+q*.75),(Math.random()-.7)*3);p.l=p.L=4.6+Math.random()*2.6;p.g=(3.4+Math.random()*3.8)*big*(.75+q*.5);p.w=(Math.random()-.5)*.35;p.m.material.rotation=(Math.random()-.5)*1.1}};
 let W=0,H=0,t=-1,run=false,spin=-.3,vs=calm?0:.14,drag=null,time=0,camY=5.2,last='';
 const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w===W&&h===H||!w)return;W=w;H=h;r.setPixelRatio(Math.min(devicePixelRatio||1,W>900?1.5:2));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 const A=2.6,SEP=7,CATCH=14;
 const say=(s,km)=>onState(s,km);
 const step=dt=>{size();time+=dt;let yS=7.17,yB=0,xB=0,rz=0,xS=0,pB=0,pS=0,dusk=0,arm=0,focus=0,shipA=1,name='On the pad';
  if(t>=0){t+=dt;arm=ss(0,1.6,t);dusk=ss(.2,2.6,t);if(t>1.7)pB=ss(1.7,2.5,t);name=t<1.7?'Arms open':t<A?'Ignition':'Liftoff';
   if(t>A&&t<SEP){const q=t-A;yB=1.05*Math.pow(q,2.55);yS=yB+7.17;focus=yB}
   if(t>=SEP){const y0=1.05*Math.pow(SEP-A,2.55),q=t-SEP;pB=0;pS=ss(.35,.9,q);yS=y0+7.17+q*3+q*q*7;xS=q*q*.5;const b=cl((q-1.5)/(CATCH-SEP-1.5));yB=q<1.5?y0+q*3.4-q*q*1.2:(y0+2.4)*Math.pow(1-b,2.1);xB=-3.4*ss(0,.35,b)*(1-ss(.35,.93,b));rz=.16*Math.sin(b*7)*(1-b)*(q>1.5?1:0);pB=q>1.5?ss(.3,.42,b)*(1-ss(.985,1,b))*mixn(.95,.55,ss(.8,1,b)):0;focus=yB;name=q<1.5?'Stage separation':b<.3?'Heading home':b<1?'Landing burn':'Caught';
    if(b>=1){yB=0;xB=0;rz=0;const z=t-CATCH;dusk=1-ss(1.6,4,z);const k=ss(1.1,3.4,z);yS=7.17+(1-k)*7;xS=0;pS=0;shipA=z>1?1:0;name=z<1.1?'Caught':z<3.4?'Stacking the next one':'Ready to fly again';if(z>4.2){t=-1;run=false;say('Ready to fly again',0,true)}}
    arm=q>1.5?1-ss(.93,1,b):1}}
  if(t>1.55&&t<SEP&&yB<9)emit(dt,0,S.length/3,12,1);if(t>SEP&&pB>.1&&yB<7)emit(dt,xB,S.length/7,7,.62);
  armOpen(arm);booster.position.set(xB,yB,0);booster.rotation.z=rz;ship.position.set(xS,yS,0);ship.visible=!!shipA;fb.set(pB,time,ss(18,50,yB)*.55,cl((yB+.62)/5,.1,1));fs.set(pS,time,1);key.color.setRGB(1,1-.13*dusk,1-.32*dusk);key.intensity=1.6-.75*dusk;
  if(!drag)spin+=vs*dt;vs+=((run||calm?0:.14)-vs)*Math.min(1,dt*1.2);stack.rotation.y=t>SEP&&t<CATCH?0:0;booster.rotation.y=ship.rotation.y=spin;
  const sp0=ss(12,42,focus);sky.material.uniforms.d.value=dusk;sky.material.uniforms.s.value=sp0;stars.material.opacity=Math.max(sp0,dusk*.0+(.35*(1-dusk)));globe.fade(sp0);floor.material.opacity=(1-sp0)*(1-dusk);
  fire.intensity=pB*(yB<14?90:30)*(1+.12*Math.sin(time*60));fire.position.set(xB,yB-1.1,.6);
  const glow=pB*Math.exp(-Math.max(0,yB-2)*.09);farm.visible=dusk>.5&&sp0<.5;pad.visible=yB<60||focus<60;land.material.uniforms.o.value=dusk*(1-sp0);land.material.uniforms.f.value=glow;sky.material.uniforms.t.value=time;
  for(const p of S){if(p.l<=0)continue;p.l-=dt;const u=1-p.l/p.L,o=p.m.position;o.addScaledVector(p.v,dt);p.v.x*=1-dt*.95;p.v.z*=1-dt*1.1;p.v.y*=1-dt*.32;const k=1.3+p.g*(1-Math.pow(1-u,2.2));p.m.scale.set(k,k,1);o.y=Math.max(o.y,-1.1+k*.26);p.m.material.rotation+=p.w*dt;p.m.material.opacity=Math.max(0,Math.min(1,u*14)*Math.pow(1-u,.8))*.93;
   // lit from below by the engines, cool and white on top
   const h=cl((glow+.14)*1.7*Math.exp(-(Math.abs(o.x-xB)*.085+Math.max(0,o.y+.4)*.26))),z=dusk*.86+.1;p.m.material.color.setRGB(z*(.90+h*.85),z*(.86-h*.36),z*(.90-h*.78));if(p.l<=0)p.m.visible=false}
  const day=dusk>.5;if((sc.environment===envD)!==day)sc.environment=day?envD:envS;sc.environmentIntensity=(day?.46:1.15)*(.35+.65*Math.min(1,Math.abs(dusk-.5)*3))*(1-.35*sp0);
  db.material.opacity=pB;ds.material.opacity=pS*.9;glint.material.opacity=dusk*(1-ss(16,40,focus))*(.62+.1*Math.sin(time*3))*(t<SEP?1:0);glint.position.set(-.36,yS+3.35,.45);
  {const fl=t>A&&t<SEP?1:0;for(const q of VN){q.k+=dt*(fl?.85:.34);if(q.k>1){q.k-=1;q.j=Math.random()}const u=q.k,w=.16+u*(fl?.55:.95);q.m.position.set(xS-.5-u*(fl?.18:1.15)-q.j*.1*u,yS+.95-u*(fl?4.2:.75),.22+q.j*.2);q.m.scale.set(w,w,1);q.m.material.rotation=q.j*6+u;q.m.material.color.setScalar(.45+.5*dusk);q.m.material.opacity=t>=SEP?0:Math.min(1,u*9)*Math.pow(1-u,1.5)*(fl?.6:.4)}}
  const tall=W<760,fit=(tall?16.6:15.4)/(2*Math.tan(cam.fov*Math.PI/360)),wide=Math.max(fit,tall?11.500/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect):0);
  const shake=!calm&&pB>.2&&yB<8?.05*pB:0,ty=5.35+focus+(t>=SEP&&t<SEP+1.5?3.2*Math.sin((t-SEP)/1.5*Math.PI):0);camY=run&&!drag?camY+(ty-camY)*Math.min(1,dt*7):camY+(ty-camY)*Math.min(1,dt*3);const sx=tall?.35:-3.9*(cam.aspect/1.9);
  cam.position.set(sx+(Math.random()-.5)*shake,camY+.6+(Math.random()-.5)*shake,wide);cam.lookAt(sx,camY,0);sky.position.copy(cam.position);stars.position.copy(cam.position);globe.position.set(cam.position.x-40,camY-452,-190);
  r.render(sc,cam);if(run&&name!==last){last=name}if(run)say(name,Math.max(0,Math.round(focus*2.1)))};
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now()};vs=0});addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)*.011,n=performance.now();vs=d/Math.max(.008,(n-drag.t)/1000);spin+=d;drag={x:e.clientX,t:n}});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>drag=null);
 return{step,launch:()=>{if(run)return false;run=true;t=0;return true},get busy(){return run}}}
