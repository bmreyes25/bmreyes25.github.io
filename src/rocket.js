// Source for rocket.min.js. Build: esbuild src/rocket.js --bundle --minify --format=esm --outfile=rocket.min.js (needs three@0.180 beside it)
// A small two-stage reusable rocket: launch, stage separation, boost back, tower catch.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mixn=(a,b,k)=>a+(b-a)*k;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
// brushed steel in welded rings, each ring a slightly different shade
const steel=(rows,seed=1)=>{let q=seed;const r=()=>(q=(q*16807)%2147483647)/2147483647;const shade=Array.from({length:rows},()=>.955+r()*.045);
 const map=cv(512,1024,(g,w,h)=>{const H=h/rows;for(let i=0;i<rows;i++){const s=shade[i]*225|0;g.fillStyle=`rgb(${s},${s+2},${s+6})`;g.fillRect(0,i*H,w,H);for(let k=0;k<130;k++){g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.05})`;g.fillRect(r()*w,i*H,1+r()*2,H)}g.fillStyle='rgba(20,22,28,.42)';g.fillRect(0,i*H,w,1.5);const x=r()*w;g.fillStyle='rgba(20,22,28,.28)';g.fillRect(x,i*H,1.4,H)}});
 const rough=cv(256,512,(g,w,h)=>{for(let i=0;i<rows;i++){const s=120+r()*14|0;g.fillStyle=`rgb(${s},${s},${s})`;g.fillRect(0,i*h/rows,w,h/rows)}for(let k=0;k<900;k++){g.fillStyle=`rgba(0,${r()<.5?0:255},0,${r()*.045})`;g.fillRect(r()*w,r()*h,1+r()*3,20+r()*60)}});
 const m=tex(map);m.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:m,roughnessMap:tex(rough),roughness:.72,metalness:.94,envMapIntensity:1.25})};
const DARK=new T.MeshStandardMaterial({color:0x15171c,metalness:.75,roughness:.5}),MID=new T.MeshStandardMaterial({color:0x4a4f5a,metalness:.9,roughness:.42});
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const cyl=(r1,r2,h,m,p,y)=>mesh(new T.CylinderGeometry(r1,r2,h,72,1),m,p,0,y+h/2,0);
const bell=(p,x,z,s)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(new T.Vector2((.035+.075*Math.sqrt(u))*s,-u*.24*s))}const b=mesh(new T.LatheGeometry(pts,20),new T.MeshStandardMaterial({color:0x2a2c33,metalness:.9,roughness:.35,side:T.DoubleSide}),p,x,0,z);return b};
const flameMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},p:{value:0},vac:{value:0}},
 vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec2 u;varying vec3 n,e;uniform float t,p,vac;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){float d=1.-u.y;float f=pow(abs(dot(normalize(n),normalize(e))),1.6);float k=ns(vec2(u.x*14.,d*7.+t*16.))*.6+ns(vec2(u.x*30.,d*18.+t*30.))*.4;float a=f*pow(1.-d,1.35)*(.55+.75*k)*p;float di=.75+.35*sin(d*46.)*exp(-d*5.);
 vec3 hot=vec3(1.,.96,.9),mid=vec3(1.,.56,.2),end=vec3(.95,.24,.07);vec3 c=mix(hot,mid,smoothstep(.02,.38,d));c=mix(c,end,smoothstep(.35,1.,d));c=mix(c,mix(vec3(.75,.85,1.),vec3(.25,.4,1.),d),vac);gl_FragColor=vec4(c*di*1.5,a*(1.-vac*.55));}`});
const plume=(p,r,len)=>{const g=new T.Group(),mats=[];for(const[a,b,l]of[[1,1.5,1],[.6,.75,.62]]){const q=new T.CylinderGeometry(r*a,r*b*.55,len*l,40,24,true);q.translate(0,-len*l/2,0);const m=flameMat();mats.push(m);g.add(new T.Mesh(q,m))}p.add(g);g.set=(pw,t,vac=0,cut=1)=>{g.visible=pw>.01;for(const m of mats){m.uniforms.t.value=t;m.uniforms.p.value=pw;m.uniforms.vac.value=vac}g.scale.set(1+vac*1.2,(.35+.75*pw+.05*Math.sin(t*47))*cut,1+vac*1.2)};return g};
export function model(name='REYES'){
 const booster=new T.Group(),ship=new T.Group();
 // booster
 cyl(.5,.5,6.4,steel(17,7),booster,.35);cyl(.515,.53,.42,DARK,booster,0);cyl(.506,.506,.05,DARK,booster,2.4);cyl(.506,.506,.05,DARK,booster,4.7);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;bell(booster,i===8?0:Math.cos(i/8*6.283)*.33,i===8?0:Math.sin(i/8*6.283)*.33,1.15)}
 // open truss between the stages
 const tr=new T.Group();booster.add(tr);for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+(i%2?1:-1)*.92)/20*6.283,p=V(Math.cos(a)*.47,6.75,Math.sin(a)*.47),q=V(Math.cos(b)*.47,7.12,Math.sin(b)*.47),m=mesh(new T.CylinderGeometry(.018,.018,p.distanceTo(q),6),MID,tr);m.position.copy(p).lerp(q,.5);m.quaternion.setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize())}
 cyl(.5,.5,.07,MID,booster,7.1);
 // steering vanes, also the catch points
 for(let i=0;i<4;i++){const g=new T.Group();g.rotation.y=i*Math.PI/2+.785;const v=mesh(new T.BoxGeometry(.5,.07,.4),DARK,g,.74,6.42,0);for(let k=0;k<3;k++)mesh(new T.BoxGeometry(.5,.075,.02),MID,g,.74,6.42,-.13+k*.13);booster.add(g)}
 const duct=mesh(new T.BoxGeometry(.07,5.4,.05),MID,booster,0,3.3,.505);
 // ship
 cyl(.5,.5,2.9,steel(8,23),ship,.12);cyl(.505,.505,.12,DARK,ship,0);for(let i=0;i<3;i++)bell(ship,Math.cos(i*2.094)*.2,Math.sin(i*2.094)*.2,1.3);
 const prof=(u0,u1)=>{const a=[];for(let i=0;i<=26;i++){const u=u0+(u1-u0)*i/26;a.push(new T.Vector2(.5*Math.pow(1-Math.pow(u,1.9),.78),u*2))}return new T.LatheGeometry(a,72)};
 mesh(prof(0,.7),steel(5,41),ship,0,3.02);mesh(prof(.7,1),new T.MeshStandardMaterial({color:0x1c4fd0,metalness:.55,roughness:.34}),ship,0,3.02);
 // cabin glass band
 const gl=new T.MeshStandardMaterial({color:0x06080d,metalness:.2,roughness:.08,envMapIntensity:2});for(let i=0;i<5;i++){const w=mesh(new T.SphereGeometry(.075,20,14),gl,ship);const a=1.571+(i-2)*.36;w.position.set(Math.cos(a)*.462,3.72,Math.sin(a)*.462);w.scale.set(1,1.25,1)}
 // three swept fins
 const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.52,-.12);sh.lineTo(.52,.42);sh.lineTo(0,1.35);sh.closePath();const fg=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});
 for(let i=0;i<3;i++){const f=mesh(fg,MID,ship);f.rotation.y=i*2.094+.52;f.position.set(Math.cos(-f.rotation.y)*.48,.22,Math.sin(-f.rotation.y)*.48)}
 // livery
 const c=cv(256,1024,(g,w,h)=>{g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillStyle='#12141a';g.font='600 190px "Inter Tight",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name,0,6)});const lt=new T.CanvasTexture(c);lt.colorSpace=T.SRGBColorSpace;lt.anisotropy=8;
 const lv=new T.Mesh(new T.CylinderGeometry(.503,.503,2.5,24,1,true,-.31,.62),new T.MeshStandardMaterial({map:lt,transparent:true,metalness:.5,roughness:.5}));lv.position.y=1.62;ship.add(lv);
 const fb=plume(booster,.42,5.2),fs=plume(ship,.3,3.6);fb.position.y=-.2;fs.position.y=-.2;return{booster,ship,fb,fs}}
export function studio(r){ // soft boxes for the steel to reflect
 const s=new T.Scene();s.background=new T.Color(0x050608);const box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 box(5,14,-9,2,5,0xffffff,5.5);box(1.6,14,9,1,3,0xcfe0ff,5);box(2,12,6,2,-9,0xffe6cf,2.2);box(14,14,0,-10,0,0x24262c,1);box(8,8,0,12,0,0x8b93a5,.8);const p=new T.PMREMGenerator(r),e=p.fromScene(s,.03).texture;p.dispose();return e}
export function earth(url,R){const g=new T.Group(),t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 g.add(new T.Mesh(new T.SphereGeometry(R,160,120),new T.ShaderMaterial({uniforms:{m:{value:t},o:{value:1}},transparent:true,vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D m;uniform float o;varying vec2 u;varying vec3 n,e;void main(){float f=1.-max(0.,dot(normalize(n),normalize(e)));vec3 c=pow(texture2D(m,u).rgb,vec3(1.25))*vec3(5.2,4.1,2.9);c+=vec3(.012,.05,.16)+vec3(.10,.34,.9)*pow(f,7.)*1.3+vec3(.42,.62,.95)*pow(f,22.);gl_FragColor=vec4(c,o);}'})));
 const a=new T.Mesh(new T.SphereGeometry(R*1.014,160,120),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{o:{value:1}},vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float o;varying vec3 n,e;void main(){float f=max(0.,-dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.13,.36,1.)*1.15,pow(min(1.,f*5.2),2.2)*o*.9);}'}));g.add(a);g.fade=o=>{g.visible=o>.005;g.children.forEach(m=>m.material.uniforms.o.value=o)};return g}
export{T};
export function launchpad(canvas,{onState=()=>{},calm=false}={}){
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,3000);sc.environment=studio(r);
 const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-6,9,7);sc.add(key);const rim=new T.DirectionalLight(0x9fc0ff,.9);rim.position.set(7,5,-6);sc.add(rim);const fire=new T.PointLight(0xff8a3c,0,26,1.6);sc.add(fire);
 const{booster,ship,fb,fs}=model();const stack=new T.Group();sc.add(stack);stack.add(booster,ship);
 // sky: studio black, then dusk, then space
 const sky=new T.Mesh(new T.SphereGeometry(900,40,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{d:{value:0},s:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float d,s;void main(){vec3 q=normalize(p);float y=q.y;vec3 st=mix(vec3(.02,.021,.025),vec3(.004,.004,.006),smoothstep(-.1,.32,abs(y-.04)));vec3 k=mix(vec3(.62,.33,.17),vec3(.30,.27,.31),smoothstep(-.015,.07,y));k=mix(k,vec3(.10,.14,.22),smoothstep(.05,.24,y));k=mix(k,vec3(.02,.03,.06),smoothstep(.2,.6,y));k=mix(vec3(.02,.022,.028),k,smoothstep(-.03,-.005,y));vec3 c=mix(st,k*.62,d);c=mix(c,vec3(.0015,.002,.006),s);gl_FragColor=vec4(pow(c,vec3(1./1.6)),1.);}`}));sc.add(sky);
 const sp=[];for(let i=0;i<1400;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(800);sp.push(v.x,v.y,v.z)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false}));sc.add(stars);
 const globe=earth('earth-night.jpg',420);globe.rotation.set(-.62,-1.7,0);sc.add(globe);globe.fade(0);
 // floor with a soft pool of light
 const floor=new T.Mesh(new T.CircleGeometry(60,64),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(cv(512,512,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(92,94,106,.95)');q.addColorStop(.1,'rgba(52,53,62,.8)');q.addColorStop(.32,'rgba(18,19,24,.7)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}))}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.02;sc.add(floor);
 // pad and tower
 const pad=new T.Group();sc.add(pad);mesh(new T.CylinderGeometry(.95,1.1,.16,48),MID,pad,0,-.42,0);for(let i=0;i<6;i++){const a=i/6*6.283;mesh(new T.CylinderGeometry(.06,.08,.62,10),DARK,pad,Math.cos(a)*.86,-.72,Math.sin(a)*.86)}
 const tw=new T.Group();tw.position.set(2.55,-1,-.35);pad.add(tw);const TH=12.6;for(const x of[-.42,.42])for(const z of[-.42,.42])mesh(new T.BoxGeometry(.1,TH,.1),MID,tw,x,TH/2,z);
 const br=(a,b)=>{const m=mesh(new T.CylinderGeometry(.022,.022,a.distanceTo(b),5),DARK,tw);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())};for(let y=0;y<TH-.8;y+=.9){const u=(y/.9|0)%2?1:-1;for(const s of[-.42,.42]){br(V(-.42*u,y,s),V(.42*u,y+.9,s));br(V(s,y,-.42*u),V(s,y+.9,.42*u));mesh(new T.BoxGeometry(.84,.05,.05),MID,tw,0,y+.9,s);mesh(new T.BoxGeometry(.05,.05,.84),MID,tw,s,y+.9,0)}}
 const strip=new T.MeshBasicMaterial({color:0xcfe0ff});for(const x of[-.48,.48])mesh(new T.BoxGeometry(.025,TH-.4,.025),strip,tw,x,TH/2,.48);
 const arms=[];for(const s of[-1,1]){const g=new T.Group();g.position.set(-.45,7.22,s*.42);tw.add(g);mesh(new T.BoxGeometry(2.9,.24,.13),DARK,g,-1.45,0,0);mesh(new T.BoxGeometry(2.7,.04,.17),MID,g,-1.45,.13,0);br;g.s=s;arms.push(g)}mesh(new T.BoxGeometry(.5,.7,1.1),DARK,tw,-.28,7.15,0);
 const armOpen=k=>arms.forEach(g=>g.rotation.y=-g.s*mixn(-.045,-.62,k)*-1);
 // smoke
 const puff=new T.CanvasTexture(cv(128,128,(g,w)=>{for(let i=0;i<26;i++){const x=w/2+(Math.random()-.5)*46,y=w/2+(Math.random()-.5)*46,q=g.createRadialGradient(x,y,0,x,y,14+Math.random()*22);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)}}));
 const S=[];for(let i=0;i<170;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:0}));m.visible=false;sc.add(m);S.push({m,l:0,v:V(0,0,0)})}let si=0;const emit=(x,y,z,n,pow,hot)=>{for(let i=0;i<n;i++){const p=S[si++%S.length],a=Math.random()*6.283,q=.5+Math.random();p.m.visible=true;p.m.position.set(x+Math.cos(a)*.5,y+Math.random()*.2,z+Math.sin(a)*.5);p.v.set(Math.cos(a)*pow*q,.25+Math.random()*.7,Math.sin(a)*pow*q);p.l=p.L=2.4+Math.random()*1.6;p.h=hot;p.r=Math.random()*6;p.m.material.rotation=p.r}};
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
  if(t>0&&t<SEP&&t>1.8&&yB<4)emit(0,-.95,0,3,6.2,1);if(t>SEP&&pB>.1&&yB<6)emit(xB,-.95,0,2,5,1);
  armOpen(arm);booster.position.set(xB,yB,0);booster.rotation.z=rz;ship.position.set(xS,yS,0);ship.visible=!!shipA;fb.set(pB,time,ss(18,50,yB)*.55,cl((yB+.62)/5,.1,1));fs.set(pS,time,1);
  if(!drag)spin+=vs*dt;vs+=((run||calm?0:.14)-vs)*Math.min(1,dt*1.2);stack.rotation.y=t>SEP&&t<CATCH?0:0;booster.rotation.y=ship.rotation.y=spin;
  const sp0=ss(12,42,focus);sky.material.uniforms.d.value=dusk;sky.material.uniforms.s.value=sp0;stars.material.opacity=Math.max(sp0,dusk*.0+(.35*(1-dusk)));globe.fade(sp0);floor.material.opacity=(1-sp0)*(1-dusk*.35);
  fire.intensity=pB*(yB<14?90:30)*(1+.12*Math.sin(time*60));fire.position.set(xB,yB-1.1,.6);
  for(const p of S){if(p.l<=0)continue;p.l-=dt;const u=1-p.l/p.L;p.m.position.addScaledVector(p.v,dt);p.v.multiplyScalar(1-dt*1.1);const k=1.3+u*6;p.m.scale.set(k,k,1);p.m.material.opacity=Math.max(0,(1-u)*.62*Math.min(1,u*8));const h=cl(pB*1.3-u*.9);p.m.material.color.setRGB(.32+h*.68,.30+h*.32,.31+h*.05);if(p.l<=0)p.m.visible=false}
  const tall=W<760,fit=(tall?16.6:15.4)/(2*Math.tan(cam.fov*Math.PI/360)),wide=Math.max(fit,tall?11.500/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect):0);
  const shake=!calm&&pB>.2&&yB<8?.05*pB:0,ty=5.35+focus+(t>=SEP&&t<SEP+1.5?3.2*Math.sin((t-SEP)/1.5*Math.PI):0);camY=run&&!drag?camY+(ty-camY)*Math.min(1,dt*7):camY+(ty-camY)*Math.min(1,dt*3);const sx=tall?.35:-3.9*(cam.aspect/1.9);
  cam.position.set(sx+(Math.random()-.5)*shake,camY+.6+(Math.random()-.5)*shake,wide);cam.lookAt(sx,camY,0);sky.position.copy(cam.position);stars.position.copy(cam.position);globe.position.set(cam.position.x-40,camY-452,-190);
  r.render(sc,cam);if(run&&name!==last){last=name}if(run)say(name,Math.max(0,Math.round(focus*2.1)))};
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now()};vs=0});addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)*.011,n=performance.now();vs=d/Math.max(.008,(n-drag.t)/1000);spin+=d;drag={x:e.clientX,t:n}});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>drag=null);
 return{step,launch:()=>{if(run)return false;run=true;t=0;return true},get busy(){return run}}}
