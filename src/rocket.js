// Source for rocket.min.js. Build: esbuild src/rocket.js --bundle --minify --format=esm --outfile=rocket.min.js (needs three@0.180 beside it)
// The REYES launch system: an original two-stage reusable rocket, its tower, and one full flight.
// Everything on screen is a function of one clock, t, so any moment can be replayed or skipped to. 1 unit = 1 hull diameter.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
// smooth curve through [time,value] keys
const key=(K,t)=>{const n=K.length-1;if(t<=K[0][0])return K[0][1];if(t>=K[n][0])return K[n][1];let i=0;while(t>K[i+1][0])i++;const s=j=>{if(j<=0||j>=n)return 0;const a=(K[j][1]-K[j-1][1])/(K[j][0]-K[j-1][0]),b=(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]);return a*b<=0?0:2*a*b/(a+b)};const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*K[i][1]+(u3-2*u2+u)*h*s(i)+(3*u2-2*u3)*K[i+1][1]+(u3-u2)*h*s(i+1)};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const NS='float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(q);q=q*2.03+17.;a*=.5;}return s;}';

/* ---------- materials ---------- */
// welded steel rings, each made of panels that catch the light a little differently
const steel=(rows,seed)=>{const r=rnd(seed);
 const map=cv(1024,1024,(g,w,h)=>{const H=h/rows;for(let i=0;i<rows;i++){const s=196+r()*12|0;g.fillStyle=`rgb(${s},${s+2},${s+6})`;g.fillRect(0,i*H,w,H);let x=r()*90;while(x<w){const p=110+r()*190,v=r();g.fillStyle=v<.5?`rgba(30,38,58,${.02+v*.13})`:`rgba(255,250,240,${(v-.5)*.22})`;g.fillRect(x,i*H,p,H);g.fillStyle='rgba(24,26,32,.3)';g.fillRect(x,i*H,1.4,H);x+=p}
   g.fillStyle='rgba(18,20,26,.5)';g.fillRect(0,i*H,w,2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,i*H+2,w,1.5);for(let k=0;k<90;k++){g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.035})`;g.fillRect(r()*w,i*H,1+r()*2,H)}}
   const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(20,18,16,.28)');q.addColorStop(.06,'rgba(20,18,16,0)');q.addColorStop(.9,'rgba(20,18,16,0)');q.addColorStop(1,'rgba(20,18,16,.4)');g.fillStyle=q;g.fillRect(0,0,w,h)});
 const rough=cv(256,512,(g,w,h)=>{g.fillStyle='rgb(150,150,150)';g.fillRect(0,0,w,h);for(let i=0;i<rows;i++){const s=128+r()*70|0;g.fillStyle=`rgb(${s},${s},${s})`;g.fillRect(0,i*h/rows,w,h/rows)}for(let k=0;k<700;k++){g.fillStyle=`rgba(0,${r()<.5?60:255},0,${r()*.06})`;g.fillRect(r()*w,r()*h,1+r()*3,20+r()*60)}});
 return new T.MeshStandardMaterial({map:tex(map,1,1,1),roughnessMap:tex(rough),roughness:.5,metalness:.95})};
const std=(color,metalness,roughness,o)=>new T.MeshStandardMaterial({color,metalness,roughness,...o});
const M={dark:std(0x15171c,.75,.48),mid:std(0x4a4f5a,.9,.4),rib:std(0xb9bdc6,.94,.36),blue:std(0x1747d6,.86,.26),gun:std(0x33333a,.92,.34,{side:T.DoubleSide}),hot:std(0x6d5546,.9,.36,{side:T.DoubleSide}),
 tw:std(0x777a80,.55,.55),td:std(0x474b53,.6,.55),pipe:std(0xc9c9c6,.5,.42),con:std(0x5f5c58,0,.95),white:std(0xd9d6cf,.05,.45),rail:std(0x0d0e11,.4,.7)};
// ceramic tiles around the ship's tail
M.tile=std(0xffffff,.12,.82,{map:tex(cv(512,128,(g,w,h)=>{g.fillStyle='#0c0d10';g.fillRect(0,0,w,h);const r=rnd(77),s=9;for(let y=0;y<16;y++)for(let x=0;x<33;x++){const c=26+r()*13|0,X=x*s*1.78+(y%2)*s*.89,Y=y*s*1.54;g.fillStyle=`rgb(${c},${c+1},${c+4})`;g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(X+Math.cos(a)*s*.93,Y+Math.sin(a)*s*.93)}g.fill()}}),1,1,1)});

/* ---------- geometry helpers ---------- */
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const cyl=(r1,r2,h,m,p,y,seg=80)=>mesh(new T.CylinderGeometry(r1,r2,h,seg,1),m,p,0,y+h/2,0);
const box=(w,h,d,m,p,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
const inst=(g,m,n,p,f)=>{const o=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(let i=0;i<n;i++){d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);f(d,i);d.updateMatrix();o.setMatrixAt(i,d.matrix)}o.computeBoundingSphere();p.add(o);return o};
const round=(g,m,n,R,y,p,off=0)=>inst(g,m,n,p,(d,i)=>{const a=(i+off)/n*TAU;d.position.set(Math.sin(a)*R,y,Math.cos(a)*R);d.rotation.y=a});
const UP=V(0,1,0),bars=(list,rad,m,p,seg=6)=>inst(new T.CylinderGeometry(rad,rad,1,seg),m,list.length,p,(d,i)=>{const[a,b]=list[i];d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize());d.scale.set(1,a.distanceTo(b),1)});
const bellG=(()=>{const a=[];for(let i=0;i<=12;i++){const u=i/12;a.push(new T.Vector2(.032+.068*Math.sqrt(u),-u*.23))}return new T.LatheGeometry(a,22)})();
const pipe=(p,a,y0,y1,R=.522)=>{const x=Math.sin(a)*R,z=Math.cos(a)*R,h=y1-y0;mesh(new T.CylinderGeometry(.017,.017,h,10),M.rib,p,x,y0+h/2,z);inst(new T.CylinderGeometry(.025,.025,.04,10),M.mid,9,p,(d,i)=>d.position.set(x,y0+h*i/8,z))};

/* ---------- exhaust ---------- */
const FV='varying vec2 u;varying vec3 n,e;';
const flameMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},p:{value:0},vac:{value:0}},vertexShader:FV+'void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:FV+`uniform float t,p,vac;${NS}void main(){float d=1.-u.y,N=abs(dot(normalize(n),normalize(e))),f=pow(N,1.5);float k=ns(vec2(u.x*14.,d*7.+t*16.))*.6+ns(vec2(u.x*30.,d*18.+t*30.))*.4;float a=f*pow(1.-d,1.3)*(.5+.75*k)*p,di=.8+.3*sin(d*46.)*exp(-d*5.);
 vec3 c=mix(vec3(1.,.97,1.),vec3(.80,.74,1.),smoothstep(0.,.16,d));c=mix(c,vec3(1.,.58,.52),smoothstep(.14,.5,d));c=mix(c,vec3(1.,.42,.20),smoothstep(.45,1.,d));c=mix(c,mix(vec3(.80,.88,1.),vec3(.30,.42,1.),d),vac);c*=mix(1.,.66+.7*ns(vec2(u.x*46.,d*5.+t*9.)),smoothstep(.12,.5,d));
 float g=pow(1.-N,2.)*(1.-smoothstep(0.,.5,d))*p*(1.-vac);c=mix(c,vec3(.50,.38,1.),clamp(g*1.4,0.,.8));gl_FragColor=vec4(c*di*1.15,(a+g*.35)*(1.-vac*.5));}`});
const plume=(p,r,len,y)=>{const g=new T.Group(),mats=[];for(const[a,b,l]of[[1,1.45,1],[.6,.7,.62]]){const q=new T.CylinderGeometry(r*a,r*b*.55,len*l,40,24,true);q.translate(0,-len*l/2,0);const m=flameMat();mats.push(m);const o=new T.Mesh(q,m);o.renderOrder=3;g.add(o)}g.position.y=y;p.add(g);
 g.set=(pw,t,vac=0,cut=1)=>{g.visible=pw>.01;for(const m of mats){m.uniforms.t.value=t;m.uniforms.p.value=Math.min(1,pw*1.3);m.uniforms.vac.value=vac}g.scale.set((.8+.2*pw)*(1+vac*1.2),(.18+.86*pw+.04*Math.sin(t*47)*pw)*cut,(.8+.2*pw)*(1+vac*1.2))};return g};
// one short jet per engine, lit ring by ring
const jets=(p,list,y,s)=>{const g=new T.CylinderGeometry(.075*s,.035*s,1.15*s,14,6,true);g.translate(0,-.57*s,0);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},p:{value:0},n:{value:list.length}},
  vertexShader:FV+'uniform float t,p,n;varying float k;void main(){u=uv;float i=float(gl_InstanceID);k=smoothstep(0.,.25,p*1.25-i/n);vec3 q=position;q.y*=k*(.8+.25*sin(t*60.+i*7.));vec4 m=modelViewMatrix*instanceMatrix*vec4(q,1.);n;e=-m.xyz;gl_Position=projectionMatrix*m;}'.replace('n;e=','e=').replace('varying vec3 n,e;','varying vec3 e;'),
  fragmentShader:'varying vec2 u;varying float k;void main(){float d=1.-u.y;gl_FragColor=vec4(mix(vec3(1.,.98,1.),vec3(.55,.50,1.),smoothstep(0.,.8,d))*1.1,k*pow(1.-d,1.4)*.8);}'});m.vertexShader=m.vertexShader.replace('varying vec3 n,e;','varying vec3 e;');
 const o=inst(g,m,list.length,p,(d,i)=>d.position.set(list[i][0],y,list[i][1]));o.renderOrder=3;o.set=(v,t)=>{o.visible=v>.01;m.uniforms.p.value=v;m.uniforms.t.value=t};return o};

/* ---------- vehicle ---------- */
export function vehicle(name='REYES'){
 const booster=new T.Group(),ship=new T.Group();
 /* booster: 8 tall. steel hull, flared engine skirt, fold-out air brakes, open lattice on top */
 cyl(.5,.5,6.55,steel(21,7),booster,.85);
 mesh(new T.LatheGeometry([[.56,0],[.565,.1],[.55,.34],[.515,.74],[.5,.86]].map(q=>new T.Vector2(...q)),80),M.dark,booster);
 round(new T.BoxGeometry(.05,.14,.02),M.mid,30,.556,.2,booster);round(new T.BoxGeometry(.012,.3,.02),M.mid,30,.53,.56,booster);
 cyl(.504,.504,.16,M.blue,booster,1.02);cyl(.504,.504,.035,M.blue,booster,1.24);
 for(const y of[2.9,5.2])round(new T.BoxGeometry(.012,.13,.012),M.rib,72,.502,y,booster);
 for(const[a,y,z]of[[.5,1.3,6.6],[.62,1.3,4.4],[2.5,1.3,6.6],[4.2,1.3,5.8],[5.3,1.3,6.6]])pipe(booster,a,y,z);
 const eng=[];for(const[n,q,o]of[[1,0,0],[6,.19,0],[14,.42,.5]])for(let i=0;i<n;i++){const a=(i+o)/n*TAU;eng.push([Math.cos(a)*q,Math.sin(a)*q])}
 inst(bellG,M.gun,eng.length,booster,(d,i)=>d.position.set(eng[i][0],.04,eng[i][1]));inst(new T.TorusGeometry(.1,.007,6,22),M.hot,eng.length,booster,(d,i)=>{d.position.set(eng[i][0],-.19,eng[i][1]);d.rotation.x=Math.PI/2});cyl(.54,.54,.02,M.dark,booster,.02);
 // lattice ring: rails, posts and crossed struts you can see through
 cyl(.505,.505,.07,M.mid,booster,7.4);const top=new T.TorusGeometry(.488,.022,8,72);top.rotateX(Math.PI/2);mesh(top,M.rib,booster,0,7.97,0);mesh(top,M.rib,booster,0,7.71,0);
 {const X=[],n=18,p=(i,y)=>V(Math.sin(i/n*TAU)*.488,y,Math.cos(i/n*TAU)*.488);for(let i=0;i<n;i++)for(const y of[7.45,7.71])X.push([p(i,y),p(i+1,y+.26)],[p(i+1,y),p(i,y+.26)]);bars(X,.011,M.rib,booster)}
 const dome=mesh(new T.SphereGeometry(.46,40,12,0,TAU,0,1.571),M.dark,booster,0,7.44,0);dome.scale.y=.4;
 // six air brakes, hinged at the bottom edge, flush until needed
 const brakes=[];for(let i=0;i<6;i++){const a=new T.Group();a.rotation.y=(i+.5)/6*TAU;booster.add(a);const h=new T.Group();h.position.set(0,6.42,.497);a.add(h);const c=new T.CylinderGeometry(.512,.512,.82,14,1,true,-.36,.72);c.translate(0,.42,-.497);const b=mesh(c,M.mid,h);b.material=M.gun;
  for(const x of[-.1,.1])box(.018,.76,.022,M.mid,h,x,.42,.012);for(let k=0;k<5;k++)box(.3,.014,.02,M.mid,h,0,.12+k*.15,.012);box(.3,.05,.05,M.dark,a,0,6.41,.505);const s=bars([[V(0,0,0),V(0,.42,0)]],.012,M.rib,a);s.position.set(0,6.8,.48);brakes.push({h,s})}
 /* ship: 5.5 tall. steel hull, ceramic tail, three pivoting stabilisers, window ring, cobalt tip */
 const NY=3.35,NH=2.1,prof=u=>.5*Math.pow(Math.max(0,1-Math.pow(u,1.85)),.72);
 cyl(.5,.5,NY-.62,steel(9,23),ship,.62);cyl(.503,.503,.56,M.tile,ship,.08);cyl(.506,.506,.03,M.rib,ship,.63);
 const nose=(a,b,m)=>{const q=[];for(let i=0;i<=40;i++){const u=a+(b-a)*i/40;q.push(new T.Vector2(prof(u)+(m===M.blue?.002:0),u*NH))}return mesh(new T.LatheGeometry(q,88),m,ship,0,NY,0)};nose(0,.84,steel(7,41));nose(.84,1,M.blue);
 {const u=.84,y=NY+u*NH;const t=new T.TorusGeometry(prof(u)+.002,.008,8,64);t.rotateX(Math.PI/2);mesh(t,M.rib,ship,0,y,0)}
 cyl(.504,.504,.05,M.blue,ship,.78);
 const wy=NY+.72,wr=prof(.72/NH);inst(new T.CylinderGeometry(.052,.052,.02,24),std(0x05070c,.3,.06),14,ship,(d,i)=>{const a=i/14*TAU;d.position.set(Math.sin(a)*(wr-.004),wy,Math.cos(a)*(wr-.004));d.rotation.order='YXZ';d.rotation.set(1.571-.19,a,0)});inst(new T.TorusGeometry(.056,.008,8,26),M.rib,14,ship,(d,i)=>{const a=i/14*TAU;d.position.set(Math.sin(a)*wr,wy,Math.cos(a)*wr);d.rotation.order='YXZ';d.rotation.set(-.19,a,0)});
 for(const y of[.75,2.05,3.28])round(new T.BoxGeometry(.012,.1,.012),M.rib,72,.502,y,ship);
 for(const[a,y,z]of[[1.25,.85,3.2],[1.37,.85,2.4],[3.6,.85,3.2],[5.1,.85,3.0]])pipe(ship,a,y,z);
 round(new T.BoxGeometry(.07,.05,.03),M.dark,4,.505,2.72,ship,.35);
 // stabilisers: thick tapered blades on their own pivots
 const sh=new T.Shape();sh.moveTo(0,-.42);sh.lineTo(.3,-.5);sh.lineTo(.34,-.44);sh.lineTo(.34,-.1);sh.lineTo(0,.5);sh.closePath();const fg=new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:true,bevelSize:.014,bevelThickness:.016,bevelSegments:3});fg.translate(0,0,-.0175);
 const fins=[];for(let i=0;i<3;i++){const a=new T.Group();a.rotation.y=-(i/3*TAU+TAU/4+Math.PI);ship.add(a);const f=new T.Group();f.position.set(.545,.66,0);a.add(f);mesh(fg,M.mid,f);box(.3,.02,.05,M.blue,f,.17,-.47,0);const hub=mesh(new T.CylinderGeometry(.05,.06,.1,20),M.dark,a,.52,.66,0);hub.rotation.z=1.571;for(const y of[-.26,.2])box(.05,.07,.07,M.dark,f,-.005,y,0);fins.push(f)}
 // engine bay
 const bay=mesh(new T.CylinderGeometry(.485,.47,.3,48,1,true),std(0x0b0c0f,.5,.7,{side:T.BackSide}),ship,0,.15,0);cyl(.48,.48,.02,M.dark,ship,.28);const se=[0,1,2].map(i=>[Math.cos(i/3*TAU+.5)*.22,Math.sin(i/3*TAU+.5)*.22]);inst(bellG,M.gun,3,ship,(d,i)=>{d.position.set(se[i][0],.3,se[i][1]);d.scale.set(1.75,1.45,1.75)});
 // name
 const lt=tex(cv(256,1024,(g,w,h)=>{g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillStyle='#0d0f14';g.font='600 205px "Inter Tight",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.letterSpacing='12px';g.fillText(name,0,8)}),1,1,1);
 const lv=mesh(new T.CylinderGeometry(.5035,.5035,1.9,24,1,true,-.242,.484),std(0xffffff,.3,.55,{map:lt,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}),ship,0,1.86,0);lv.renderOrder=1;
 // catch pins, front and back, on both stages
 for(const[g,y]of[[booster,6.05],[ship,2.95]])for(const s of[-1,1]){const p=mesh(new T.CylinderGeometry(.05,.05,.24,18),M.rib,g,0,y+.05,s*.6);p.rotation.x=1.571;box(.15,.17,.035,M.mid,g,0,y+.05,s*.505)}
 return{booster,ship,brakes,fins,fb:plume(booster,.45,7.6,-.2),fs:plume(ship,.3,3.6,-.02),jb:jets(booster,eng,-.16,1),js:jets(ship,se,-.02,1.5),PB:6.05,PS:2.95}}

/* ---------- tower, mount and ground equipment ---------- */
export function site(){
 const root=new T.Group(),G=-1.9,TH=16.4,HW=.62,tw=new T.Group();tw.position.set(2.62,G,0);root.add(tw);
 for(const x of[-HW,HW])for(const z of[-HW,HW]){box(.17,TH,.17,M.tw,tw,x,TH/2,z);box(.3,.24,.3,M.con,tw,x,.1,z)}
 {const X=[],H=[],D=[],st=1.02;for(let i=0;i<16;i++){const y=.1+i*st;for(const s of[-HW,HW]){X.push([V(-HW,y,s),V(HW,y+st,s)],[V(HW,y,s),V(-HW,y+st,s)],[V(s,y,-HW),V(s,y+st,HW)],[V(s,y,HW),V(s,y+st,-HW)]);H.push([V(-HW,y,s),V(HW,y,s)],[V(s,y,-HW),V(s,y,HW)])}D.push([V(-HW,y,-HW),V(HW,y,HW)])}bars(X,.03,M.td,tw);bars(H,.045,M.tw,tw);bars(D,.02,M.td,tw)}
 for(let y=3.2;y<TH-1;y+=3.06)box(1.2,.03,1.2,M.td,tw,0,y,0); // service floors
 for(const z of[-.42,.42])box(.07,TH-.6,.09,M.rail,tw,-HW-.12,TH/2,z); // carriage rails
 for(const x of[.1,.24,.38]){mesh(new T.CylinderGeometry(.034,.034,TH-.4,10),M.pipe,tw,x,TH/2,HW+.13);inst(new T.BoxGeometry(.09,.05,.1),M.td,16,tw,(d,i)=>d.position.set(x,.6+i,HW+.11))}
 box(.42,TH-1,.05,M.td,tw,-.28,TH/2,-HW-.1);box(.36,.6,.34,M.tw,tw,-.28,4.6,-HW-.24); // lift
 // crown
 box(1.62,.14,1.62,M.tw,tw,0,TH+.02,0);box(1.1,.62,1.3,M.tw,tw,.16,TH+.4,0);box(1.16,.05,1.36,M.td,tw,.16,TH+.73,0);for(const z of[-.42,.42]){const s=mesh(new T.CylinderGeometry(.21,.21,.09,28),M.td,tw,-.62,TH+.24,z);s.rotation.x=1.571}
 {const R=[],q=.79;for(const y of[.2,.33])for(const s of[-q,q])R.push([V(-q,TH+y,s),V(q,TH+y,s)],[V(s,TH+y,-q),V(s,TH+y,q)]);for(let k=-4;k<=4;k++)for(const s of[-q,q])R.push([V(k*q/4,TH+.08,s),V(k*q/4,TH+.33,s)],[V(s,TH+.08,k*q/4),V(s,TH+.33,k*q/4)]);bars(R,.008,M.pipe,tw,5)}
 mesh(new T.CylinderGeometry(.008,.02,1.3,8),M.pipe,tw,.62,TH+1.4,-.4);const beacon=mesh(new T.SphereGeometry(.04,10,8),new T.MeshBasicMaterial({color:0xff4a3a}),tw,.62,TH+2.05,-.4);
 const strip=new T.MeshBasicMaterial({color:0xdfe8ff});for(const[x,z]of[[-HW-.09,HW+.09],[HW+.09,HW+.09],[-HW-.09,-HW-.09]])box(.022,TH-.3,.022,strip,tw,x,TH/2,z);
 /* carriage: rides the rails and carries two separate arms. its y is the height of the catch surface */
 const car=new T.Group();car.position.set(2.62-HW-.2,0,0);root.add(car);box(.14,1.75,.2,M.tw,car,.02,-.55,.5);box(.14,1.75,.2,M.tw,car,.02,-.55,-.5);for(const y of[.2,-.5,-1.3])box(.13,.14,1.2,M.tw,car,.02,y,0);bars([[V(.02,.2,-.5),V(.02,-1.3,.5)],[V(.02,.2,.5),V(.02,-1.3,-.5)]],.035,M.td,car);for(const y of[.2,-1.3])for(const z of[-.42,.42]){const w=mesh(new T.CylinderGeometry(.09,.09,.1,18),M.rail,car,.1,y,z);w.rotation.x=1.571}
 const cables=[];for(const z of[-.42,.42])for(const o of[-.035,.035]){const c=mesh(new T.CylinderGeometry(.009,.009,1,6),M.rail,root,2.62-HW-.2,0,z+o);cables.push(c)}
 const arms=[];for(const s of[-1,1]){const g=new T.Group();g.position.set(-.1,0,s*.68);car.add(g);const L=2.75,W=.085,top=-.03,dep=x=>mix(1.18,.3,Math.pow(x/L,.62)),A=[],B=[],n=9;
  for(const z of[-W,W]){A.push([V(0,top,z),V(-L,top,z)]);let q=null;for(let k=0;k<=n;k++){const x=L*k/n,p=V(-x,top-dep(x),z);if(q)A.push([q,p]);q=p;B.push([V(-x,top,z),p]);if(k<n){const x2=L*(k+1)/n;B.push(k%2?[V(-x,top,z),V(-x2,top-dep(x2),z)]:[p,V(-x2,top,z)])}}}
  for(let k=0;k<=n;k++){const x=L*k/n;B.push([V(-x,top,-W),V(-x,top,W)],[V(-x,top-dep(x),-W),V(-x,top-dep(x),W)]);if(k<n)B.push([V(-x,top,-W),V(-L*(k+1)/n,top,W)])}
  bars(A,.034,M.tw,g);bars(B,.017,M.td,g);box(L*.93,.045,.13,M.tw,g,-L*.52,top+.02,0);box(1.7,.05,.05,M.rail,g,-1.83,top+.045,-s*.075);box(1.7,.16,.03,M.rail,g,-1.83,top-.08,-s*.115);box(.1,.36,.26,M.tw,g,-L,top-.13,0);
  const piv=mesh(new T.CylinderGeometry(.1,.1,1.42,22),M.td,g,.02,-.58,0);for(const y of[.1,-1.26])box(.2,.09,.26,M.tw,g,.04,y,0);const ram=bars([[V(-.02,-.42,-s*.18),V(-.85,-.3,-s*.09)]],.032,M.pipe,g);g.s=s;arms.push(g)}
 // quick-disconnect arm: plugs into the ship, swings clear before launch
 const qd=new T.Group();qd.position.set(2.62-HW-.12,8.55,-HW-.02);root.add(qd);{const L=1.62,A=[],B=[];for(const y of[-.16,.16])for(const z of[-.11,.11])A.push([V(0,y,z),V(-L,y,z)]);for(let k=0;k<=6;k++){const x=-L*k/6;for(const z of[-.11,.11]){B.push([V(x,-.16,z),V(x,.16,z)]);if(k<6)B.push([V(x,k%2?.16:-.16,z),V(x-L/6,k%2?-.16:.16,z)])}B.push([V(x,.16,-.11),V(x,.16,.11)])}bars(A,.024,M.tw,qd);bars(B,.013,M.td,qd);box(.13,.42,.32,M.td,qd,-L,0,0);for(const z of[-.06,.06])mesh(new T.CylinderGeometry(.028,.028,L,10),M.pipe,qd,-L/2,.23,z).rotation.z=1.571;const pv=mesh(new T.CylinderGeometry(.08,.08,.62,18),M.td,qd,0,0,0)}
 /* mount: open ring on six legs over concrete, with clamps and water mains */
 const pad=new T.Group();root.add(pad);const rg=[[.62,-.52],[1.06,-.52],[1.1,-.4],[1.06,-.2],[.62,-.2],[.62,-.52]].map(q=>new T.Vector2(...q));mesh(new T.LatheGeometry(rg,64),std(0x777a80,.5,.6,{side:T.DoubleSide}),pad);
 round(new T.BoxGeometry(.13,.24,.16),M.rail,20,.7,-.1,pad);round(new T.BoxGeometry(.05,.1,.2),M.td,20,.64,.02,pad);round(new T.BoxGeometry(.1,.16,.05),M.td,28,1.09,-.36,pad);
 {const L=[],B=[];for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,b=(i+1.5)/6*TAU,p=(q,r,y)=>V(Math.sin(q)*r,y,Math.cos(q)*r);L.push([p(a,.9,-.5),p(a,1.12,G)]);if(i!==1&&i!==4)B.push([p(a,.95,-.8),p(b,1.1,G+.1)],[p(b,.95,-.8),p(a,1.1,G+.1)])}bars(L,.105,M.tw,pad,14);bars(B,.028,M.td,pad)}
 {const t=new T.TorusGeometry(1.24,.045,10,72);t.rotateX(1.571);mesh(t,M.pipe,pad,0,-.62,0);round(new T.CylinderGeometry(.022,.035,.16,10),M.td,18,1.2,-.54,pad);for(const[x,z]of[[-1.24,0],[0,1.24]]){mesh(new T.CylinderGeometry(.05,.05,1.25,12),M.pipe,pad,x,-1.25,z)}const m=mesh(new T.CylinderGeometry(.06,.06,4.2,12),M.pipe,pad,-3.3,G+.1,0);m.rotation.z=1.571}
 cyl(2.05,2.2,.08,M.con,pad,G,64);box(4.4,.07,2.6,M.con,pad,2.7,G+.03,0);for(let i=0;i<3;i++){mesh(new T.CylinderGeometry(.2,.2,.7,20),M.white,pad,-2.7-i*.5,G+.36,-1.5);}
 round(new T.CylinderGeometry(.05,.07,.34,12),M.pipe,8,1.75,G+.2,pad,.5);
 // tanks in the distance
 const farm=new T.Group();farm.position.set(7.5,G,-24);root.add(farm);inst(new T.CylinderGeometry(.75,.75,2.7,32),M.white,5,farm,(d,i)=>d.position.set(i*1.75,1.35,0));inst(new T.SphereGeometry(.75,28,10,0,TAU,0,1.571),M.white,5,farm,(d,i)=>{d.position.set(i*1.75,2.7,0);d.scale.y=.35});inst(new T.CapsuleGeometry(.5,2.4,8,22),M.white,3,farm,(d,i)=>{d.position.set(i*3,.55,2.4);d.rotation.z=1.571});
 return{root,tw,car,arms,qd,cables,beacon,strip,farm,G,TOP:G+TH+.2,setCar(y){car.position.y=y;for(const c of cables){const t=G+TH+.2;c.position.y=(t+y+.2)/2;c.scale.y=Math.max(.01,t-y-.2)}},open(k){for(const g of arms)g.rotation.y=g.s*k*.72},plug(k){qd.rotation.y=(1-k)*-1.25}}}

/* ---------- sky, sea, reflections ---------- */
export function daylight(r){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,64,40),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;void main(){vec3 q=normalize(p);float y=q.y,a=atan(q.x,q.z);vec3 c=mix(vec3(1.05,.80,.66),vec3(.40,.50,.68),smoothstep(0.,.22,y));c=mix(c,vec3(.12,.19,.34),smoothstep(.25,.95,y));c=mix(vec3(.20,.15,.13),c,smoothstep(-.10,.02,y));
 c*=mix(.26,1.,smoothstep(.15,1.35,abs(a-.12)));c+=vec3(1.,.86,.72)*7.5*exp(-pow((a+1.02)*7.,2.))*smoothstep(-.35,.1,y)*smoothstep(1.,.55,y);c+=vec3(.74,.84,1.)*2.6*exp(-pow((a-1.75)*8.,2.))*smoothstep(-.3,.1,y);
 float t=smoothstep(.13,.10,abs(a-1.32))*smoothstep(-.2,-.05,y);c*=1.-.72*t;gl_FragColor=vec4(c,1.);}`})));const p=new T.PMREMGenerator(r),e=p.fromScene(s,.008).texture;p.dispose();return e}
export function earth(url,R){const g=new T.Group(),t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const vs='varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}';
 g.add(new T.Mesh(new T.SphereGeometry(R,120,90),new T.ShaderMaterial({uniforms:{m:{value:t},o:{value:1}},transparent:true,vertexShader:vs,fragmentShader:'uniform sampler2D m;uniform float o;varying vec2 u;varying vec3 n,e;void main(){float f=1.-max(0.,dot(normalize(n),normalize(e)));vec3 c=pow(texture2D(m,u).rgb,vec3(1.25))*vec3(5.2,4.1,2.9);c+=vec3(.012,.05,.16)+vec3(.10,.34,.9)*pow(f,7.)*1.3+vec3(.42,.62,.95)*pow(f,22.);gl_FragColor=vec4(c,o);}'})));
 g.add(new T.Mesh(new T.SphereGeometry(R*1.014,120,90),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{o:{value:1}},vertexShader:vs,fragmentShader:'uniform float o;varying vec3 n,e;varying vec2 u;void main(){float f=max(0.,-dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.13,.36,1.)*1.15,pow(min(1.,f*5.2),2.2)*o*.9);}'})));g.fade=o=>{g.visible=o>.005;g.children.forEach(m=>m.material.uniforms.o.value=o)};return g}
export{T};

/* ---------- vapour, steam, dust, smoke: one pool, one draw call ---------- */
const cloudAtlas=()=>{const S=192,c=cv(S*2,S*2,g=>{for(let k=0;k<4;k++){const r=rnd(91+k*331),P=Array.from({length:4096},r),vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(m,n)=>P[((n&63)<<6)+(m&63)];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b},fb=(x,y)=>{let s=0,a=.5;for(let o=0;o<5;o++){s+=a*vn(x,y);x=x*2+7;y=y*2+3;a*=.5}return s};
  const F=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*2-1,v=y/S*2-1,R=Math.hypot(u,v),w=fb(u*2.1+9,v*2.1+4)-.5;F[y*S+x]=(1-R*1.06)*1.25+(fb(u*2.6+w*1.6+20,v*2.6+w*1.6+11)-.5)*1.7}
  const d=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,f=F[i],L=F[Math.max(0,y-7)*S+Math.max(0,x-6)],R=Math.hypot(x/S*2-1,y/S*2-1),a=cl(f*1.5)*cl((1-R)*4),s=cl(.60+(f-L)*.78,.14,1);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=s*255;d.data[i*4+3]=a*a*(3-2*a)*255}g.putImageData(d,(k&1)*S,(k>>1)*S)}});const t=new T.CanvasTexture(c);t.premultiplyAlpha=false;return t};
class Vapour{constructor(n,parent){this.n=n;this.i=0;this.acc={};const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);const A=(k,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a};this.P=A('iP',3);this.S=A('iS',4);this.C=A('iC',3);
  this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:cloudAtlas()},f:{value:V(0,0,0)},p:{value:0},sky:{value:new T.Color(1,1,1)},hc:{value:new T.Color(.62,.27,.14)}},
   vertexShader:'attribute vec3 iP,iC;attribute vec4 iS;uniform vec3 f;uniform float p;varying vec2 u;varying vec3 c;varying float a,h;void main(){vec4 v=modelViewMatrix*vec4(iP,1.);float s=sin(iS.y),k=cos(iS.y);v.xy+=mat2(k,s,-s,k)*position.xy*iS.x;float t=floor(iS.w);u=(position.xy+.5+vec2(mod(t,2.),floor(t/2.)))*.5;a=iS.z;c=iC;vec3 q=iP-f;h=p*exp(-length(q*vec3(.75,1.25,.75))*.19)*1.5;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform sampler2D m;uniform vec3 sky,hc;varying vec2 u;varying vec3 c;varying float a,h;void main(){vec4 q=texture2D(m,u);vec3 k=c*sky*(.22+.74*q.r)*mix(vec3(1.),vec3(.96,.80,.76),min(1.,h*1.6));k+=hc*h*(.30+.55*(1.-q.r));k=mix(k,vec3(1.,.80,.60)*(.62+.42*q.r),clamp((h-.75)*1.1,0.,.75));k=k/(1.+max(vec3(0.),k-.82)*.9);gl_FragColor=vec4(k,q.a*a);}'});
  this.o=new T.Mesh(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=4;parent.add(this.o);this.d=Array.from({length:n},()=>({l:0,x:0,y:0,z:0,a:0,b:0,c:0}))}
 rate(id,dt,r,f){let a=(this.acc[id]||0)+r*dt;while(a>=1){a--;f(this.d[this.i++%this.n])}this.acc[id]=a}
 add(p,x,y,z,vx,vy,vz,life,s0,s1,al,col,drag=.9,lift=0){Object.assign(p,{x,y,z,a:vx,b:vy,c:vz,l:life,L:life,s0,s1,al,col,drag,lift,r:Math.random()*TAU,w:(Math.random()-.5)*.35,k:Math.random()*4|0})}
 clear(){for(const p of this.d)p.l=0}
 step(dt,floor){let n=0;for(const p of this.d){if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;const u=1-p.l/p.L,e=Math.exp(-p.drag*dt);p.a*=e;p.c*=e;p.b=p.b*Math.exp(-p.drag*.6*dt)+p.lift*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;p.r+=p.w*dt;const s=mix(p.s0,p.s1,1-Math.pow(1-u,2.1));p.y=Math.max(p.y,floor+s*.22);
   this.P.setXYZ(n,p.x,p.y,p.z);this.S.setXYZW(n,s,p.r,p.al*Math.min(1,u*9)*Math.pow(1-u,1.15),p.k+.1);this.C.setXYZ(n,...p.col);n++}
  this.o.geometry.instanceCount=n;for(const a of[this.P,this.S,this.C]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}}}

/* ---------- the flight ---------- */
const IGN=2.4,UP0=4.6,HOT=10.9,SEP=11.5,CAUGHT=25.6,CUT=28.6,GRAB=39.6,END=46.6;
export const PHASES=[[0,'Fueling line clear'],[1.1,'Water on'],[IGN,'Ignition'],[UP0,'Liftoff'],[7.4,'Climbing'],[HOT,'Second stage lit'],[SEP,'Stage separation'],[13,'Flip and burn back'],[16.6,'Booster coming home'],[21,'Landing burn'],[24.4,'Arms closing'],[CAUGHT,'Booster caught'],[CUT,'Ship falling sideways'],[34.9,'Relight and flip'],[37.6,'Lining up'],[GRAB,'Ship caught'],[41.3,'Stacking it back up'],[45,'Ready to fly again']];
const climb=t=>.27*Math.pow(Math.max(0,t-UP0),2.5),Y1=climb(SEP);
const K={car:[[0,5],[5,5],[12,10.2],[25.6,10.2],[26,9.92],[26.45,10.03],[26.9,9.99],[27.6,10],[31.6,6.05],[32.2,6.05],[35,13.2],[39.6,13.2],[40,12.93],[40.45,13.03],[40.9,12.99],[41.4,13],[44,10.95],[44.7,10.95],[46.5,5]],
 arm:[[.2,.12],[2,1],[23.8,1],[25.35,0],[31.7,0],[32.3,1],[38.1,1],[39.35,0],[44,0],[44.7,1],[45.9,1],[46.5,.12]],qd:[[0,1],[1.6,0],[44.8,0],[46.2,1]],
 by:[[SEP,Y1],[12.6,Y1+6.5],[14.6,Y1+10],[16.6,Y1+5],[19,27],[21,16.5],[23,8.6],[24.6,4.9],[25.6,4.15]],bx:[[12.6,0],[14.8,-1.2],[17.4,-3.6],[20,-2.6],[22.6,-.7],[24.4,-.04],[25.2,0]],br:[[12.3,0],[14,1.75],[15.7,1.95],[17.8,.22],[19,-.16],[20.4,.1],[22,-.07],[23.6,.03],[24.8,0]],
 bp:[[IGN,0],[UP0-.5,1],[HOT,1],[SEP-.1,.12],[SEP+.3,0],[13.8,0],[14.3,.85],[15.8,.8],[16.2,0],[20.8,0],[21.4,.95],[23.6,.62],[25.2,.3],[25.7,0]],
 sy:[[SEP,Y1+8],[12.6,Y1+20],[14,Y1+42],[16,Y1+90]],ry:[[CUT,78],[33.4,33],[35.2,24.5],[36.8,17.2],[38.2,12.2],[39.6,10.25]],rx:[[CUT,-11],[33.4,-6.6],[36.4,-2.4],[38.2,-.25],[39.2,0]],rr:[[CUT,1.36],[31,1.5],[33.6,1.42],[34.9,1.32],[36.6,-.2],[37.7,.07],[38.8,0]],
 sp:[[HOT-.05,0],[SEP,1],[16,1],[16.4,0],[34.7,0],[35.3,1],[36.8,.85],[39.2,.32],[39.7,0]],km:[[UP0,0],[7,4],[9,21],[SEP,64],[14.6,92],[17,58],[19,24],[21,8],[23,2],[25.4,0],[CUT-.01,0],[CUT,41],[31,24],[33.4,11],[35.2,5],[37,1],[39,0]]};
export async function launchpad(canvas,{onState=()=>{},calm=false,lite=false}={}){
 const small=lite||Math.min(innerWidth,innerHeight)<700,r=new T.WebGLRenderer({canvas,antialias:!lite,powerPreference:small?'default':'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;if(!small){r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap}
 const rest=()=>new Promise(k=>setTimeout(k,16)); // hand the page back between heavy steps
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(19,1,1,3000);sc.environment=daylight(r);await rest();const world=new T.Group();sc.add(world);
 const key1=new T.DirectionalLight(0xffdcc0,1.5);key1.position.set(-9,11,10);sc.add(key1,key1.target);if(!small){key1.castShadow=true;key1.shadow.mapSize.set(2048,2048);Object.assign(key1.shadow.camera,{left:-9,right:9,top:12,bottom:-12,near:1,far:60});key1.shadow.bias=-.0006;key1.shadow.normalBias=.02}
 const rim=new T.DirectionalLight(0xa9c4ff,1.1);rim.position.set(8,5,-9);sc.add(rim);const fire=new T.PointLight(0xff9a5c,0,34,1.5);world.add(fire);
 const U=vehicle();await rest();const S=site(),{booster,ship}=U;world.add(booster,ship,S.root);if(!small)world.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isShaderMaterial){o.castShadow=true;o.receiveShadow=true}});
 // sky: blue-grey into warm peach, thinning into space
 const sky=new T.Mesh(new T.SphereGeometry(900,40,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{d:{value:0},s:{value:0},t:{value:0},y0:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float d,s,t,y0;${NS}
 void main(){vec3 q=normalize(p);float y=q.y;vec3 k=mix(vec3(.93,.70,.53),vec3(.80,.69,.62),smoothstep(0.,.05,y));k=mix(k,vec3(.52,.56,.64),smoothstep(.03,.16,y));k=mix(k,vec3(.27,.34,.45),smoothstep(.13,.36,y));
 vec2 u=vec2(q.x/max(.2,-q.z)*6.+t*.005,y*16.+y0*.10);float n=fb(u+vec2(0.,fb(u*.7)*1.2)),m=fb(u+vec2(-.35,.42)),c0=smoothstep(.50,.78,n+.06*smoothstep(0.,.12,y));k=mix(k,mix(vec3(.45,.46,.54),vec3(1.,.82,.68),clamp(.55+(n-m)*3.,0.,1.)),c0*.5);k=mix(k,vec3(.98,.74,.56),.45*exp(-abs(y)*30.));
 vec3 sea=mix(mix(vec3(.27,.30,.36),vec3(.55,.52,.54),smoothstep(8.,30.,y0)),vec3(.84,.67,.56),smoothstep(-.09,-.001,y));k=mix(sea,k,smoothstep(-.0016,.0016,y));k*=d;k=mix(k,vec3(.006,.008,.018),s)+(h(gl_FragCoord.xy+fract(t))-.5)/170.;gl_FragColor=vec4(k,1.);}`}));sky.renderOrder=-5;sc.add(sky);
 const sp=[];for(let i=0;i<1400;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(800);sp.push(v.x,v.y,v.z)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false}));sc.add(stars);
 const globe=earth('earth-night.jpg',420);globe.rotation.set(-.62,-1.7,0);sc.add(globe);globe.fade(0);
 const land=new T.Mesh(new T.PlaneGeometry(1600,1000),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:1},d:{value:1},f:{value:0},y0:{value:0}},vertexShader:'varying vec2 w;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xz;gl_Position=projectionMatrix*viewMatrix*a;}',fragmentShader:`varying vec2 w;uniform float o,d,f,y0;${NS}
 void main(){float R=length(w),n=fb(w*vec2(.05,.12)),g=fb(w*vec2(.5,.9)+9.);vec3 c=mix(vec3(.25,.21,.18),vec3(.36,.30,.25),g);c=mix(c,vec3(.21,.21,.15)*(.7+.6*g),smoothstep(.50,.56,n));c=mix(c,mix(vec3(.88,.68,.54),vec3(.46,.52,.60),smoothstep(.2,.7,g)),smoothstep(.40,.35,n)*.8);
 c=mix(c,vec3(.33,.31,.30)*(.85+.3*g),smoothstep(11.,4.5,R)*.9);c*=1.-.55*exp(-R*R*.10)-.45*exp(-pow(length(w-vec2(2.62,0.)),2.)*.5);c=mix(c,vec3(.72,.60,.54),smoothstep(25.,260.,R)*.85);c=mix(c,vec3(.62,.55,.53),smoothstep(9.,34.,y0)*.72);c+=vec3(1.,.42,.14)*f*exp(-R*.12);
 float e=smoothstep(-430.,-400.,w.y+(fb(vec2(w.x*.008,3.))-.5)*260.);gl_FragColor=vec4(c*d,o*e);}`}));land.rotation.x=-Math.PI/2;land.position.set(0,S.G,-380);land.renderOrder=-3;sc.add(land);
 await rest();const vap=new Vapour(small?230:460,world),N=vap.n,R=Math.random,STEAM=[1,.97,.95],DUST=[.62,.50,.42],SOOT=[.62,.60,.63];
 // drifting banks of cloud that give the climb some speed
 const banks=new Vapour(16,world);banks.d.forEach((p,i)=>{banks.add(p,(R()-.5)*34,20+i*3.1,-9-R()*16,0,0,0,1e9,0,0,.5,[1,.93,.9]);p.s1=p.s0=9+R()*9;p.w=0});
 let lost=false,cost=16,seen=0,tier=lite?2:0,odd=0;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});canvas.addEventListener('webglcontextrestored',()=>{sc.environment=daylight(r);lost=false;W=0});
 // slow device? trade sharpness first, then shadows and smoke
 const pace=dt=>{if(++seen<40||dt>=.05&&seen<90)return;cost+=(dt*1000-cost)*.04;if(cost>26&&tier<3&&seen>70){tier++;seen=45;cost=18;if(tier===2&&r.shadowMap.enabled){r.shadowMap.enabled=false;key1.castShadow=false}if(tier===3)vap.n=Math.round(vap.n*.55);W=0}};
 let W=0,H=0,stacked=true,t=-1,run=false,yaw=-.42,vy=0,drag=null,time=0,exp=1,c=null,snap=true,hold=0,insp=null;
 const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;stacked=getComputedStyle(canvas).position==='relative';r.setPixelRatio(Math.min(devicePixelRatio||1,[w>900?1.5:2,1.25,1,.8][tier]));r.setSize(w,h,false);cam.aspect=w/h;if(!run)snap=true};
 // turn a stage about its middle, not its engines
 const place=(o,x,y,rz,mid)=>{o.position.set(x+Math.sin(rz)*mid,y+mid-Math.cos(rz)*mid,0);o.rotation.z=rz};
 const pose=t=>{const s={by:0,bx:0,br:0,sy:8,sx:0,sr:0,pb:0,ps:0,car:5,arm:.12,qd:1,brk:0,ship:true,name:'On the pad',km:0,fly:0};if(t<0)return s;
  s.car=key(K.car,t);s.arm=key(K.arm,t);s.qd=key(K.qd,t);s.pb=key(K.bp,t);s.ps=key(K.sp,t);s.km=key(K.km,t);
  if(t<SEP){s.by=climb(t);s.sy=s.by+8}else{s.by=t<CAUGHT?key(K.by,t):t<31.6?s.car-U.PB:0;s.bx=key(K.bx,t);s.br=key(K.br,t);if(t<CUT){s.sy=key(K.sy,t);s.sx=ss(SEP,16,t)*7;s.ship=t<16}else{s.sy=t<GRAB?key(K.ry,t):s.car-U.PS;s.sx=key(K.rx,t);s.sr=key(K.rr,t)}}
  s.brk=ss(16.2,17.4,t)*(1-ss(25.8,27,t));s.name=PHASES.reduce((a,p)=>t>=p[0]?p[1]:a,'');return s};
 const view=(t,s)=>{const home={x:0,y:6.35,h:18.6};if(t<UP0)return home;const m=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),h:mix(a.h,b.h,k)}),B={x:s.bx,y:s.by+4,h:13.5},A={x:0,y:s.by+7.2,h:17.4};
  if(t<CUT){const go=m(home,A,ss(UP0+.6,8,t)),b=m(go,B,ss(12.1,13.8,t));return m(b,{x:0,y:7,h:18.6},ss(21.8,24.2,t))}
  return m(m({x:s.sx,y:s.sy+2.75,h:10.5},{x:0,y:8.6,h:18.6},ss(36,38.4,t)),home,ss(42.4,45.6,t))};
 const smoke=(dt,s)=>{const G=S.G,gb=s.pb*(1-ss(6,13,s.by)),near=(id,x,pw,y,rate)=>vap.rate(id,dt,rate*pw,p=>{const a=R()*TAU,v=(3+R()*9)*pw,q=.5+R()*.9;vap.add(p,x+Math.cos(a)*q,G+.3+R()*.5,Math.sin(a)*q,Math.cos(a)*v,.5+R()*1.7,Math.sin(a)*v*.7,3.6+R()*3.4,1.1,3.6+R()*4.6,.62,STEAM,.85,.12)});
  if(t>=1&&t<UP0+1.2)vap.rate('water',dt,N*.08,p=>{const a=R()*TAU;vap.add(p,Math.cos(a)*1.2,-.7-R()*.8,Math.sin(a)*1.2,Math.cos(a)*(1+R()*2),.2+R()*.5,Math.sin(a)*(1+R()*2),2.4+R()*2,.5,2.2+R()*1.6,.42,STEAM,.8,.1)});
  if(t>=IGN&&t<SEP&&gb>.05){near('steam',0,gb,0,N/3.7);vap.rate('dust',dt,N*.05*gb,p=>{const a=R()*TAU;vap.add(p,Math.cos(a)*1.6,G+.2,Math.sin(a)*1.6,Math.cos(a)*13,.2,Math.sin(a)*9,2.2+R()*1.6,.6,3+R()*2,.34,DUST,1.1,0)})}
  if(t>UP0&&t<SEP&&s.by>7)vap.rate('trail',dt,N*.07,p=>vap.add(p,(R()-.5)*.5,s.by-3.4-R()*2,(R()-.5)*.5,(R()-.5)*.8,-3,(R()-.5)*.8,2.4+R()*1.4,.7,2.6+R(),.26*(1-ss(16,32,s.by)),STEAM,.5));
  if(t>HOT&&t<SEP+.5)vap.rate('hot',dt,46,p=>{const a=R()*TAU;vap.add(p,Math.cos(a)*.5,s.by+7.75,Math.sin(a)*.5,Math.cos(a)*4,s.vy||10,Math.sin(a)*4,.8+R()*.6,.3,1.9,.45,STEAM,1.6)});
  const low=(id,x,y,pw)=>{const k=pw*(1-ss(5,17,y-G));if(k>.03)near(id,x,Math.min(1,k*1.25),y,N/5)};if(t>21&&t<CAUGHT+.2)low('b',s.bx,s.by,s.pb);if(t>35)low('s',s.sx,s.sy-4,s.ps);
  if(t>=CAUGHT-.2&&t<CAUGHT+2.6)vap.rate('res',dt,10,p=>vap.add(p,(R()-.5)*.6,s.by-.3,(R()-.5)*.6,(R()-.5)*.6-.3,-.5,(R()-.5)*.6,2.2+R()*1.6,.4,1.7,.3,SOOT,.5));if(t>=GRAB-.2&&t<GRAB+2.4)vap.rate('res',dt,9,p=>vap.add(p,(R()-.5)*.5,s.sy-.2,(R()-.5)*.5,-.4,-.45,(R()-.5)*.5,2+R()*1.6,.35,1.5,.28,SOOT,.5));
  // cold boil-off while fuelled
  const cold=t<0?1:t<UP0?1.8:t>45?.6:0;if(cold)for(const[id,y,a]of[['v1',8.75,-1.15],['v2',6.2,-1.35],['v3',.9,1.9]])vap.rate(id,dt,(calm?2:5)*cold*(.45+.55*Math.max(0,Math.sin(time*.5+y))),p=>vap.add(p,Math.sin(a)*.54,y,Math.cos(a)*.54,Math.sin(a)*(.6+R()*.4)-.1,-.12-R()*.25,Math.cos(a)*.5,1.9+R()*1.5,.12,.75+R()*.7,.36,STEAM,.75,-.05))};
 const step=dt=>{if(lost)return;if(!run&&!drag&&(odd+=dt)<.03)return;if(!run&&!drag){dt=Math.min(.05,odd);odd=0}else pace(dt);size();time+=dt;if(run)t+=dt;if(t>=END){t=-1;run=false;onState('Ready to fly again',0,true)}
  const s=pose(t);place(booster,s.bx,s.by,s.br,4);place(ship,s.sx,s.sy,s.sr,2.6);ship.visible=s.ship;S.setCar(s.car);S.open(s.arm);S.plug(s.qd);
  // surfaces trim independently
  U.brakes.forEach(({h,s:rod},i)=>{const k=s.brk*(.82+.22*Math.sin(time*2.1+i*1.9)*(t<24?1:.2));h.rotation.x=k;rod.visible=k>.05;rod.rotation.x=k*1.02});
  const air=t>CUT&&t<38.6?1:t>UP0&&t<SEP?.16:0;U.fins.forEach((f,i)=>f.rotation.x=air*(t>CUT&&t<35?.42*Math.sin(time*1.7+i*2.2)+.2*(i-1):.16*Math.sin(time*2.4+i*2)));
  const gy=s.by-S.G-.15,vac=ss(24,44,s.by)*(t<SEP?1:0);U.fb.set(s.pb,time,vac*.6,cl(gy/7.4/Math.max(.25,.2+.86*s.pb),.05,1));const lit=t<IGN?0:t<UP0?ss(IGN,UP0-.3,t):s.pb>.01?(t>20.5?.34:1):0;U.jb.set(lit,time);
  const hot=t>HOT-.1&&t<SEP+.25;U.fs.set(s.ps,time,t<16?.75:0,hot?mix(.09,.5,ss(SEP,SEP+.4,t)):1);U.js.set(s.ps>.02?Math.min(1,s.ps+.4):0,time);
  const useS=s.ps>s.pb&&t>HOT,px=useS?s.sx:s.bx,py=(useS?s.sy:s.by)-1,pw=Math.max(s.pb,s.ps*.7);fire.position.set(px,py,.9);fire.intensity=pw*150*(1+.12*Math.sin(time*61)+.08*Math.sin(time*37));
  // light: dusk at rest, brighter in flight
  const go=t<0?0:ss(0,2.6,t)*(1-ss(43.5,46.3,t)),sp0=t<0||t>CUT?0:ss(15,38,s.by),lv=mix(.50,.88,go);const u=sky.material.uniforms;u.d.value=lv;u.s.value=sp0;u.t.value=calm?0:time;
  if(!drag){yaw+=vy*dt;vy*=Math.exp(-2.4*dt)}const sway=calm||drag?0:Math.sin(time*.16)*.05;world.rotation.y=yaw+sway;
  let g=insp||view(t,s);if(!c||snap){c={...g};snap=false}else{const k=1-Math.exp(-dt*(t>UP0?6:3));for(const q in g)c[q]+=(g[q]-c[q])*k;if(run&&t>UP0){c.y+=(g.y-c.y)*.5}}u.y0.value=c.y;
  // frame it: beside the text on wide screens, centred on phones
  const tn=Math.tan(cam.fov*Math.PI/360),phone=stacked,free=phone?1:.52,needW=phone?7.4:7.6;let h=c.h*(phone?1:1.09);h=Math.max(h,needW*(c.h/18.6)/(cam.aspect*free));const D=h/(2*tn),vw=h*cam.aspect,ox=phone?-1.05*(c.h/18.6):vw*(.5-free/2)-1.05*(c.h/18.6);
  const q=calm?0:Math.max(t>IGN-.7&&t<IGN?.25:0,s.pb*(1-ss(3,20,s.by)*.85),s.ps*.35)*(insp?0:1)*.045,sh=(a,b)=>q*(Math.sin(time*a)+Math.sin(time*b))*.5;
  const cx=c.x-ox,dy=phone||insp?0:-h*.035;cam.position.set(cx+sh(71,43),c.y+dy+h*.035+sh(83,57),D);cam.lookAt(cx+sh(71,43)*.6,c.y+dy+sh(83,57)*.6,0);cam.far=3000;cam.updateProjectionMatrix();sky.position.copy(cam.position);stars.position.copy(cam.position);globe.position.set(cam.position.x-40,c.y-452,-190);
  key1.target.position.set(0,Math.min(c.y,8),0);key1.position.set(-9,Math.min(c.y,8)+7,11);key1.intensity=mix(.75,1.35,go);rim.intensity=mix(.8,1.3,go);sc.environmentIntensity=mix(.46,.72,go)*(1-.3*sp0);
  stars.material.opacity=sp0;globe.fade(sp0);const L=land.material.uniforms;L.o.value=1-sp0;L.d.value=lv*.86;L.y0.value=c.y;const glow=pw*Math.exp(-Math.max(0,py-S.G-1)*.12);L.f.value=glow;S.farm.visible=sp0<.4;S.root.visible=c.y<40||t>CUT&&c.y<46;S.beacon.material.color.setScalar(.25+.75*Math.pow(Math.max(0,Math.sin(time*2.2)),6)).multiply(RED);S.strip.color.setRGB(.62,.68,.8).multiplyScalar(mix(1.15,.95,go));
  if(run||!calm||hold++<90)smoke(dt,s);vap.step(dt,S.G);const vu=vap.m.uniforms;vu.f.value.set(px,Math.max(py,S.G+.5),0);vu.p.value=pw;vu.sky.value.setRGB(.98,.93,.95).multiplyScalar(lv*1.02);banks.o.visible=!insp&&c.y>12;if(banks.o.visible){banks.step(1e-6,-99);banks.m.uniforms.sky.value.setRGB(1,.92,.88).multiplyScalar(lv*(1-sp0));banks.m.uniforms.p.value=0}
  // the only cut in the film, hidden behind a dip in exposure
  exp=1.02*(1-ss(CUT-.3,CUT,t)*(1-ss(CUT,CUT+.4,t)));if(run&&t>=CUT&&t-dt<CUT)snap=true;r.toneMappingExposure=exp;r.render(sc,cam);if(run)onState(s.name,Math.round(s.km))};
 const RED=new T.Color(1,.28,.22);
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now()};vy=0});addEventListener('pointermove',e=>{if(!drag)return;const d=(e.clientX-drag.x)*.008,n=performance.now();vy=cl(d/Math.max(.008,(n-drag.t)/1000),-3,3);yaw+=d;drag={x:e.clientX,t:n}});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>drag=null);
 size();try{await r.compileAsync(sc,cam)}catch{}
 return{step,launch(){if(run)return false;run=true;t=0;return true},
  // jump to the next chapter
  skip(){if(!run)return;const n=[UP0,HOT-.2,13,21,CUT+.02,34.6,GRAB-1.6,END-.01].find(x=>x>t+.3);t=n??END;snap=true;vap.clear()},
  get busy(){return run},get info(){return r.info.render},seek(x){run=true;t=x;snap=true},inspect(y,v){yaw=y;insp=v;snap=true}}}
