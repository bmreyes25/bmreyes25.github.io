{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const FONT='"Inter Tight",system-ui,sans-serif';
// Size a canvas to its box and return a context in CSS pixels
const fit=c=>{const d=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]};
// Run a frame loop only while the element is on screen
const loop=(el,fn)=>{let on=false,last=0;const f=t=>{if(!on)return;fn(Math.min(.05,(t-last)/1000||0));last=t;requestAnimationFrame(f)};new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(f)}else on=v}).observe(el)};

/* keep things alive: older browsers, dropped images, and phones that wipe canvases in the background */
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(+r||0,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
try{const again=e=>{const n=+(e.dataset.n||0);if(n>2)return;e.dataset.n=n+1;setTimeout(()=>{const u=e.getAttribute('src').replace(/[?&]r=\d+$/,'');e.src=u+(u.includes('?')?'&':'?')+'r='+(n+1)},700*(n+1))};
 document.querySelectorAll('img').forEach(e=>{e.addEventListener('error',()=>again(e));if(e.complete&&!e.naturalWidth&&e.getAttribute('src')&&e.loading!=='lazy')again(e)});
 const redraw=()=>dispatchEvent(new Event('redraw'));addEventListener('pageshow',redraw);document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw()});
 if(!('popover'in HTMLElement.prototype)){const m=$('menu');$('mb').addEventListener('click',e=>{e.stopPropagation();m.classList.toggle('open')});document.addEventListener('click',()=>m.classList.remove('open'))}}catch(e){console.warn(e)}

/* the climb: dusk on the coast, through the clouds, over the edge of Earth, out to where the whole planet fits on screen.
   only transforms and opacity move, so the browser can do it all on the graphics chip */
try{const L=n=>document.querySelector('#sky .'+n),ground=L('gnd'),c1=L('c1'),c2=L('c2'),air=L('air'),edge=L('edg'),globe=L('glb'),s1=L('s1'),s2=L('s2'),glow=L('glow');
 // tiny canvases stretched by the graphics chip cost almost no memory
 const small=innerWidth<900,R=Math.random,paintTo=(c,w,h,f)=>{c.width=w;c.height=h;f(c.getContext('2d'),w,h)};
 const stars=()=>[[s1,1.5,.6,9e3],[s2,2.2,.9,3e4]].forEach(([c,z,a,per],k)=>{if(small&&k)return;const w=Math.round(innerWidth*(small?1.5:1)),h=Math.round((innerHeight+860)*(small?1.5:1));paintTo(c,w,h,g=>{for(let i=w*h/per/(small?1.7:1);i>0;i--){const d=small&&R()<.22?2.2:z;g.fillStyle=`rgba(${R()<.25?'190,210,255':'255,255,255'},${.14+R()*a})`;g.fillRect(R()*w,R()*h,d,d)}})});stars();
 paintTo(glow,64,64,(g,w)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#1b2c5c70');q.addColorStop(1,'#1b2c5c00');g.fillStyle=q;g.fillRect(0,0,w,w)});
 paintTo(air,8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);for(const[p,c]of[[0,'#0a173800'],[.45,'#10245a8c'],[.82,'#2a4f9e66'],[1,'#5d7fc24d']])q.addColorStop(p,c);g.fillStyle=q;g.fillRect(0,0,w,h)});
 // far layers load after the page is up
 const far=()=>document.querySelectorAll('#sky img[data-src]').forEach(e=>{const u=innerWidth<900&&e.dataset.small||e.dataset.src;e.src=u;e.removeAttribute('data-src')});if(document.readyState==='complete')setTimeout(far,200);else addEventListener('load',()=>setTimeout(far,200));
 const N=80,ruler=$('ruler');ruler.innerHTML='<i></i>'.repeat(N);const ticks=[...ruler.children];let lit=[];
 const words=$('say').textContent.split(' ');$('say').innerHTML=words.map(w=>`<span>${w}</span>`).join(' ');const spans=[...$('say').children];let shown=-1;
 const inner=document.querySelector('#sky .in'),frame=inner.parentNode;let H=1,total=1,A=1,B=2,C=3,docH=1,frH=1,last=-1,cur=scrollY,busy=false;const top=id=>$(id).getBoundingClientRect().top+scrollY;
 const measure=()=>{H=innerHeight;docH=document.body.offsetHeight;frH=frame.offsetHeight;total=Math.max(1,document.documentElement.scrollHeight-H);A=top('mousetrade');B=top('resume');C=top('contact')};
 const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const put=(e,o,t)=>{const v=o>.004;if(e._v!==v){e._v=v;e.style.display=v?'block':'none'}if(!v)return;const a=o.toFixed(3);if(e._o!==a)e.style.opacity=e._o=a;if(e._t!==t)e.style.transform=e._t=t};
 const paint=y=>{const over=Math.max(0,Math.round(scrollY-140+frH-docH));if(over!==last){last=over;inner.style.transform=over?`translateY(${over}px)`:''}const q=y/H,p=clamp(y/total,0,1),k=calm?0:1;
  put(ground,1-ss(.35,1.25,q),`translate3d(-50%,calc(-140px + ${(k*q*46).toFixed(2)}vh),0)`);
  put(air,ss(.15,1.2,q)*(1-ss(A-H*1.6,A+H*.6,y))*.95,'none');
  put(c1,.62*ss(.15,.6,q)*(1-ss(1.7,2.5,q)),`translate3d(-50%,${k*(-70+q*62)}vh,0)`);
  put(c2,.5*ss(.9,1.5,q)*(1-ss(2.9,3.8,q)),`translate3d(-50%,${k*(-120+q*58)}vh,0)`);
  const e=ss(A-H*1.5,A+H*.2,y),f=ss(B-H*2.6,B-H*.2,y);put(edge,e*(1-ss(.55,1,f)),`translate3d(-50%,calc(-60px + ${(k*((1-e)*46+f*62)).toFixed(2)}vh),0) scale(${(1.12-.12*e-.1*f).toFixed(4)})`);
  const g=ss(C-H*1.15,total,y);put(globe,ss(0,.55,g)*.92,`translate3d(0,${k*(1-g)*30}vh,0) scale(${(1.3-.3*g).toFixed(4)})`);
  const st=.4+.6*ss(A-H*2.4,A,y);put(s1,st,`translate3d(0,${(k*Math.min(300,p*150)).toFixed(1)}px,0)`);put(s2,small?0:st,`translate3d(0,${(k*p*300).toFixed(1)}px,0)`);
  put(glow,1-.35*ss(0,1,q<1?1-q:0),`translate3d(${20+60*(.5-.5*Math.cos(p*9))}vw,0,0)`);
  const m=p*(N-1),now=[];for(let i=Math.max(0,Math.floor(m-7));i<=Math.min(N-1,Math.ceil(m+7));i++){const d=Math.abs(i-m);if(d>=7)continue;now.push(i);ticks[i].style.transform=`scaleX(${(1+(1-d/7)*2.4).toFixed(2)})`;ticks[i].style.background=d<1?'var(--route)':'#fff'}for(const i of lit)if(!now.includes(i)){ticks[i].style.transform='';ticks[i].style.background=''}lit=now;
  const r=$('say').getBoundingClientRect(),n=calm?spans.length:Math.ceil(clamp((H*.88-r.top)/(H*.62),0,1)*spans.length);if(n!==shown){shown=n;spans.forEach((s,i)=>s.style.opacity=i<n?1:.18)}};
 const run=()=>{const d=scrollY-cur;if(calm||Math.abs(d)<.6||Math.abs(d)>H*3)cur=scrollY;else cur+=d*.22;paint(cur);if(cur!==scrollY)requestAnimationFrame(run);else busy=false};
 const go=()=>{if(!busy){busy=true;requestAnimationFrame(run)}};measure();paint(cur);addEventListener('scroll',go,{passive:true});const again=()=>{measure();go()};addEventListener('resize',again);addEventListener('load',again);addEventListener('redraw',again);new ResizeObserver(again).observe(document.body)}catch(e){console.warn(e)}

/* polish: heading and photo reveals, light that follows the pointer, magnetic buttons, sliding pills */
try{const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
document.querySelectorAll('h2').forEach(h=>h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" style="transition-delay:${i*70}ms">${w}</span>`).join(' '));
document.querySelectorAll('#ba,#both img').forEach(e=>e.classList.add('shot'));
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.remove('wait');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});document.querySelectorAll('h2,.shot').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('wait');io.observe(e)}})}
document.querySelectorAll('#path,#court').forEach(c=>{c.classList.add('glow');const mv=e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px');c.classList.add('lit')};c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',mv);for(const x of['pointerleave','pointercancel'])c.addEventListener(x,()=>c.classList.remove('lit'))});
if(fine&&!calm)document.querySelectorAll('.btn').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.12}px ${(e.clientY-r.top-r.height/2)*.18}px`});b.addEventListener('pointerleave',()=>b.style.translate='')});
document.querySelectorAll('.seg').forEach(s=>{const i=document.createElement('i');s.prepend(i);const set=()=>{const b=s.querySelector('[aria-pressed=true]');i.style.width=b.offsetWidth+'px';i.style.transform=`translateX(${b.offsetLeft}px)`};new MutationObserver(set).observe(s,{subtree:true,attributeFilter:['aria-pressed']});new ResizeObserver(set).observe(s);set();document.fonts?.ready.then(set)});
$('menu').addEventListener('click',e=>{if(e.target.closest('a'))$('menu').hidePopover?.()})}catch(e){console.warn(e)}

/* rolling word */
try{const box=$('roll'),k=[...box.children];let i=0;const set=()=>{box.style.width=k[i].offsetWidth+2+'px';k.forEach(s=>s.style.transform=`translateY(${-i*100}%)`)};set();document.fonts?.ready.then(set);addEventListener('resize',set);
 if(!calm)setInterval(()=>{i++;set();if(i===k.length-1)setTimeout(()=>{k.forEach(s=>s.style.transition='none');box.style.transition='none';i=0;set();box.offsetWidth;k.forEach(s=>s.style.transition='');box.style.transition=''},700)},2600)}catch(e){console.warn(e)}

/* the drivable dash */
try{const c=$('map');let pw=0,miles=168378,s=0,v=0,held=false,link=true,mix=0,left=2.4,done=0,boot=calm?0:1.6;
const rx=z=>70*Math.sin(z/420)+38*Math.sin(z/190+1),slope=z=>70/420*Math.cos(z/420)+38/190*Math.cos(z/190+1),rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const ST=['Nutwood Ave','Yorba Linda Blvd','Bastanchury Rd','Chapman Ave'];
const draw=()=>{const[g,w,h]=fit(c),H=62,F=h*1.93,hz=-h*.02,back=150,a=Math.atan(slope(s)),ca=Math.cos(a),sa=Math.sin(a),x0=rx(s),k=h/122;
 const P=(o,z)=>{const dx=rx(z)+o-x0,dz=z-s,X=dx*ca-dz*sa,Z=dx*sa+dz*ca+back;return Z<62?null:[w/2+X*F/Z,hz+H*F/Z]};
 const quad=(p,col)=>{if(p.some(q=>!q))return;g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
 const line=(p,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();let on=false;for(const q of p){if(!q){on=false;continue}on?g.lineTo(...q):g.moveTo(...q);on=true}g.stroke()};
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#212f78');sky.addColorStop(.35,'#2a3f95');sky.addColorStop(1,'#4468c9');g.fillStyle=sky;g.fillRect(0,0,w,h);
 const C=300,i0=Math.floor((s-120)/C),i1=i0+7;g.lineJoin='round';
 // lots and side streets, thin like the real map
 for(let i=i1;i>=i0;i--)for(const d of[-1,1]){const r=rnd(i*7+d*3),z0=i*C+34,z1=(i+1)*C-34,o0=d*62,o1=d*(200+r*90);const near=clamp(1.7-(z0-s)/900,.5,1.6)*k;
  line([P(o0,z0),P(o1,z0),P(o1,z1),P(o0,z1),P(o0,z0)],'#5f8ce0',near);const n=r<.3?0:r<.65?7:4;for(let j=1;j<n;j++){const q=z0+(z1-z0)*j/n;line([P(d*92,q),P(d*(170+r*60),q+d*10)],'#5781d8',near*.8)}
  line([P(o1,(z0+z1)/2),P(d*520,(z0+z1)/2+40)],'#5b87dc',near*1.3)}
 const road=(pts,hw,col)=>{for(let j=0;j<pts.length-1;j++){const[A,B]=[pts[j],pts[j+1]];quad([P(A[0]-hw*A[2],A[1]-hw*A[3]),P(A[0]+hw*A[2],A[1]+hw*A[3]),P(B[0]+hw*B[2],B[1]+hw*B[3]),P(B[0]-hw*B[2],B[1]-hw*B[3])],col)}};
 const main=o=>{const p=[];for(let z=Math.floor((s-100)/22)*22+1900;z>s-110;z-=22)p.push([o,z,1,0]);return p},cross=(z,o)=>{const p=[];for(let x=-720;x<=720;x+=40)p.push([x,z+o,0,1]);return p};
 for(let i=i1;i>=i0;i--){for(const o of[-9,11]){road(cross(i*C,o),8.5,'#3a5cb4');road(cross(i*C,o),6.8,'#7db4ec')}}
 for(const o of[-25,0]){road(main(o),10.5,'#3a5cb4');road(main(o),8.4,'#7db4ec')}
 road(main(0).filter(p=>p[1]>s-4),5,'#35cfe0');
 for(let z=Math.floor(s/26)*26+900;z>s-90;z-=26)for(const o of[-25])quad([P(o-.5,z),P(o+.5,z),P(o+.5,z+12),P(o-.5,z+12)],'#cfe6ff');
 const f=g.createLinearGradient(0,0,0,h*.34);f.addColorStop(0,'#1c2968f0');f.addColorStop(1,'#1c296800');g.fillStyle=f;g.fillRect(0,0,w,h*.34);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 for(let i=i0+1;i<=i0+3;i++){const z=i*C,q=P(-150,z+2),l=P(0,z+26);if(q&&q[1]>h*.16&&q[1]<h*.95&&q[0]>w*.1){const fs=clamp(15.5*k*(.62+q[1]/h*.5),10,21);g.font=`600 ${fs}px Dash,${FONT}`;g.strokeStyle='#24398f';g.lineWidth=fs*.24;const n=ST[((i%4)+4)%4];const tw=g.measureText(n).width/2;q[0]=Math.max(q[0],w*.115+tw+(q[1]/h<.35?w*.03:0));g.strokeText(n,q[0],q[1]);g.fillStyle='#fff';g.fillText(n,q[0],q[1])}
  if(l&&l[1]>h*.2&&l[1]<h*.72){const u=clamp(l[1]/h,.3,.8)*k*13;g.fillStyle='#fff';g.beginPath();g.roundRect(l[0]-u*.5,l[1]-u*1.7,u,u*1.75,u*.28);g.fill();g.fillStyle='#22337e';g.beginPath();g.roundRect(l[0]-u*.36,l[1]-u*1.55,u*.72,u*1.46,u*.2);g.fill();['#ff6a5e','#ffc84a','#57e08a'].forEach((q,n)=>{g.fillStyle=q;g.beginPath();g.arc(l[0],l[1]-u*(1.3-n*.47),u*.17,0,7);g.fill()})}}
 const p=P(0,s);g.save();g.translate(...p);g.scale(k*.86,k*.86);g.fillStyle='#8fc0ff38';g.beginPath();g.ellipse(0,2,34,24,0,0,7);g.fill();g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(6,-4,15,9);g.quadraticCurveTo(16,14,10,13.5);g.quadraticCurveTo(0,8.500,-10,13.5);g.quadraticCurveTo(-16,14,-15,9);g.quadraticCurveTo(-6,-4,0,-15);g.closePath();g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.fillStyle='#4fcfc6';g.fill();g.restore()};
// The gauge, matched to video of the real one: the needle rests on the white line, climbs into POWER,
// drops into CHARGE, drags a white trail along the outer edge and lights the marks around it.
const was={},same=(k,v)=>was[k]===v||(was[k]=v,false),at=(id,k,v)=>{if(!same(id+k,v))$(id).setAttribute(k,v)},op=(id,v)=>{v=(+v).toFixed(2);if(!same(id+'o',v))$(id).style.opacity=v},put=(id,v)=>{if(!same(id+'t',v))$(id).textContent=v};let seen='';addEventListener('redraw',()=>seen='');let ev=1,eng=false,park=true,tm=0;const b=$('drive');
const dial=p=>{const d=p>0?p*180:p*19,m=Math.round(d);at('needle','transform',`rotate(${d.toFixed(2)} 912 410)`);
 at('trp','stroke-dasharray',`${Math.max(0,d).toFixed(2)} 999`);at('trc','stroke-dasharray',`${Math.max(0,-d).toFixed(2)} 999`);
 at('hb','transform',`rotate(${m} 912 410)`);at('hg','transform',`rotate(${m} 912 410)`);at('hb','opacity',clamp(d/7,0,1).toFixed(2));at('hg','opacity',clamp(-d/3,0,1).toFixed(2))};
const evbar=()=>{const e=ev*39,n=Math.floor(Math.max(0,e));at('evu','stroke-dasharray',`${e.toFixed(1)} 999`);at('evs','stroke-dasharray',`${Math.min(30,e).toFixed(1)} 999`);at('evt','stroke-dasharray',n?'.5 .5 '.repeat(n).trim()+' 0 999':'0 999');op('ev',ev<.02?0:1);op('evl',eng?0:1)};
// factory page: a compass that turns with the road
const DIR=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const compass=()=>{const[g,w,h]=fit($('fac')),k=w/488,cx=w*.503,cy=h*.55,hd=337+Math.atan(slope(s))*57.3*1.6;g.lineCap='round';
 g.strokeStyle='#8f93b8';g.lineWidth=1.3*k;g.beginPath();const vy=-150*k,yt=h*.16,yb=h*.98,sc=y=>(y-vy)/(yb-vy);for(let i=-5;i<=5;i++){const x=i*44*k;g.moveTo(cx+x*sc(yt),yt);g.lineTo(cx+x,yb)}for(let i=0;i<7;i++){const y=yt+(yb-yt)*(i/6.4)**1.45,r=232*k*sc(y);g.moveTo(cx-r,y);g.lineTo(cx+r,y)}g.stroke();
 // a flat steel ring: rims with a bright front edge, grey ticks, white E S W marks and a tall red north
 const F=.45,E=(r,dy=0)=>{g.beginPath();g.ellipse(cx,cy+dy*k,r*k,r*F*k,0,0,7)},met=(a,b)=>{const m=g.createLinearGradient(cx-105*k,0,cx+105*k,0);[[0,a],[.18,b],[.34,'#77788a'],[.5,b],[.68,'#77788a'],[.84,b],[1,a]].forEach(q=>m.addColorStop(...q));return m};
 E(105,9);g.fillStyle='#0009';g.fill();E(104,7);g.fillStyle=met('#4b4c5c','#f4f4f8');g.fill();E(104);g.fillStyle='#34333f';g.fill();const f=g.createLinearGradient(0,cy-46*k,0,cy+46*k);f.addColorStop(0,'#24232e');f.addColorStop(1,'#45444f');g.fillStyle=f;g.fill();g.strokeStyle='#fbfaf5';g.lineWidth=2.6*k;g.stroke();
 g.save();E(65);g.clip();g.fillStyle=met('#5a5b6b','#fff');g.fill();E(65,7);g.fillStyle='#1c1b25';g.fill();g.restore();E(65);g.strokeStyle='#fbfaf5';g.lineWidth=2.4*k;g.stroke();
 g.save();g.translate(cx,cy);g.scale(k,k*F);g.rotate(-hd*Math.PI/180);for(let i=0;i<16;i++){g.save();g.rotate(i*Math.PI/8);if(!i){g.beginPath();g.moveTo(0,-103);g.lineTo(15,-64);g.lineTo(-15,-64);g.closePath();const n=g.createLinearGradient(0,-103,0,-64);n.addColorStop(0,'#8a0f16');n.addColorStop(1,'#ee2a34');g.fillStyle=n;g.fill();g.strokeStyle='#fff';g.lineWidth=2.6;g.stroke()}else if(i%4===0){g.fillStyle='#fff';g.beginPath();g.moveTo(0,-93);g.lineTo(6.500,-77);g.lineTo(-6.500,-77);g.closePath();g.fill()}else{g.fillStyle='#c9c9d2';g.fillRect(-2,-92,4,16)}g.restore()}g.restore();
 g.fillStyle='#fbfaf5';g.font=`600 ${34*k}px Dash,${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(DIR[Math.round(((hd%360)+360)%360/22.5)%16],cx,cy+2*k)};
const shift=x=>{park=x;op('gp',x?1:0);op('gd',x?0:1);op('brk',x?1:0)};shift(true);
loop(c,dt=>{boot-=dt;tm+=dt;if(held&&park&&!done)shift(false);
 // hold: power builds and the needle climbs. let go: it drops below the line, the motor charges the battery and the car slows to a stop
 const want=held&&!done?.8:v>.4?-clamp(.3+v/55,0,1):0;pw+=(want-pw)*Math.min(1,dt*(want>0?(pw<0?3:.42):want<0?3.2:5));if(!held&&v<=.4&&Math.abs(pw)<.004)pw=0;
 v=clamp(v+(held&&!done?pw*17-v*v*.0007:v>0?-(3.5+Math.max(0,-pw)*11):0)*dt,0,112);if(!held&&v<.35)v=0;s+=v*1.5*dt;
 if(pw*180>39)eng=true;else if(pw<-.12||v===0&&!held)eng=false;ev=calm?+!eng:clamp(ev+(eng?-3.2:2.2)*dt,0,1);
 if(!done){left-=v*dt/3600*14;if(left<=.04)done=7}else{done-=dt;if(v===0&&!park)shift(true);if(done<=0){done=0;left=2.4}}
 mix=calm?+link:clamp(mix+(link&&boot<0?1:-1)*dt*2.6,0,1);op('map',mix);op('fac',1-mix);{const now=s.toFixed(2)+c.clientWidth+(mix>0)+(mix<1);if(now!==seen){seen=now;if(mix>0)draw();if(mix<1)compass()}}
 miles+=v*dt/3600*14;put('mph',Math.round(v));put('odo',Math.floor(miles));put('trip',done?'Arrived at Cal State Fullerton':left.toFixed(1)+' mi to Cal State Fullerton');dial(pw);evbar();op('amw',clamp((pw-.22)*2.6,0,.9)); // side lights: green when gentle, white when pushed hard

 const say=held?'Let go to slow down':v>0?'Slowing down':'Hold to drive';if(b.textContent!==say)b.textContent=say});
const go=x=>{held=x};
b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch{}go(true)});for(const e of['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(e,()=>go(false));b.addEventListener('contextmenu',e=>e.preventDefault());
b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();go(true)}});b.addEventListener('keyup',()=>go(false));
const pick=x=>{link=x;boot=0;$('link').setAttribute('aria-pressed',x);$('stock').setAttribute('aria-pressed',!x)};$('link').onclick=()=>pick(true);$('stock').onclick=()=>pick(false);
if(!calm&&matchMedia('(hover:hover)').matches)$('top').addEventListener('pointermove',e=>{$('pod').style.transform=`rotateY(${(e.clientX/innerWidth-.5)*9}deg) rotateX(${(.5-e.clientY/innerHeight)*7}deg)`})}catch(e){console.warn(e)}

/* drive clip: plays only while visible; stays still for reduced motion until asked */
for(const[vi,bi]of[['vid','play'],['vid2','play2']]){const v=$(vi),b=$(bi);let want=!calm;v.muted=true;const go=()=>v.play().catch(()=>{});v.onplay=()=>b.textContent='Pause';v.onpause=()=>b.textContent='Play';b.onclick=()=>{want=v.paused;want?go():v.pause()};new IntersectionObserver(e=>{e[0].isIntersecting?want&&go():v.pause()},{threshold:.25}).observe(v)}
$('cmp').oninput=e=>$('ba').style.setProperty('--c',e.target.value+'%');

/* signal path */
try{const S=[['iPhone','The iPhone plugs in over USB as usual. ClarityLink tells it this car has a second screen, so it starts sending a separate map stream.'],['Hook','A small C library loads with the car’s own CarPlay receiver and adds one more display to the list the car advertises.'],['Decrypt','The map stream arrives encrypted. The library calls the receiver’s own functions to unlock each frame as it comes in.'],['Decode','Frames cross a local socket to a module inside the factory cluster app, where the Tegra chip decodes the video in hardware.'],['Dash','The map appears on the cluster’s navigation page. Speed, power and warnings stay exactly where they were.']];
$('steps').insertAdjacentHTML('beforeend',S.map(x=>`<button>${x[0]}</button>`).join(''));const b=[...$('steps').querySelectorAll('button')];const go=n=>{b.forEach((e,i)=>{e.setAttribute('aria-pressed',i===n);e.classList.toggle('on',i<=n)});$('fill').style.width=n*20+'%';const w=$('what');clearTimeout(go.t);if(!w.textContent||calm)w.textContent=S[n][1];else{w.classList.add('swap');go.t=setTimeout(()=>{w.textContent=S[n][1];w.classList.remove('swap')},150)}};let n=0,auto=!calm,on=false;b.forEach((e,i)=>e.onclick=()=>{auto=false;$('what').setAttribute('aria-live','polite');go(n=i)});go(0);new IntersectionObserver(e=>on=e[0].isIntersecting,{threshold:.6}).observe($('path'));setInterval(()=>{if(auto&&on)go(n=(n+1)%5)},3200)}catch(e){console.warn(e)}

/* Mouse Trade: a small working phone with sample data */
try{const seed=q=>{let x=q*9301+7;return()=>(x=(x*9301+49297)%233280)/233280},mk=(q,end,vol,up)=>{const r=seed(q);let p=1;const d=Array.from({length:90},()=>p*=1+(r()-.5+up)*vol);const k=end/d[89];return d.map(v=>v*k)};
const f$=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const plot=(c,px,ch,d0)=>{let d=d0,at=null,raf=0,grow=1;const draw=()=>{if(!c.clientWidth)return;const[g,w,h]=fit(c),lo=Math.min(...d),hi=Math.max(...d),X=i=>4+i/89*(w-14),Y=p=>h-14-(p-lo)/(hi-lo||1)*(h-28),i=at??Math.round(89*grow),col=d[i]>=d[0]?'#5ecb3c':'#f0622d';
 if(at!==null){g.strokeStyle='#ffffff30';g.lineWidth=2.5;g.beginPath();d.forEach((p,j)=>g.lineTo(X(j),Y(p)));g.stroke()}g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=col;g.beginPath();for(let j=0;j<=i;j++)g.lineTo(X(j),Y(d[j]));g.stroke();if(at!==null){g.strokeStyle='#ffffff60';g.lineWidth=1;g.beginPath();g.moveTo(X(i),0);g.lineTo(X(i),h);g.stroke()}g.fillStyle=col+'40';g.beginPath();g.arc(X(i),Y(d[i]),10,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(X(i),Y(d[i]),5,0,7);g.fill();
 const x=d[i]-d[0];px.textContent=f$(d[i]);ch.textContent=(x<0?'−':'+')+f$(Math.abs(x))+' ('+Math.abs(x/d[0]*100).toFixed(2)+'%)';ch.style.color=col};
 const tween=(ms,step)=>{cancelAnimationFrame(raf);const t0=performance.now();if(calm){step(1);draw();return}const f=n=>{const u=clamp((n-t0)/ms,0,1);step(u);draw();if(u<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
 const mv=e=>{const r=c.getBoundingClientRect();cancelAnimationFrame(raf);grow=1;at=clamp(Math.round((e.clientX-r.left-4)/(r.width-14)*89),0,89);draw()};c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',mv);for(const e of['pointerleave','pointercancel'])c.addEventListener(e,()=>{at=null;draw()});new ResizeObserver(draw).observe(c);addEventListener('redraw',()=>{c.width=0;draw()});
 return{trace:()=>tween(1100,u=>grow=1-(1-u)**3),glide:to=>{const from=d;grow=1;at=null;tween(380,u=>{const e=1-(1-u)**4;d=u<1?from.map((v,i)=>v+(to[i]-v)*e):to})}}};
const R=[mk(3,12480,.007,.02),mk(6,12480,.011,.05),mk(9,12480,.016,.04),mk(4,12480,.022,.07)],main=plot($('chart'),$('px'),$('ch'),R[1]),one=plot($('chart2'),$('px2'),$('ch2'),mk(5,64.2,.014,.05));
const rb=[...$('rng').querySelectorAll('button')];rb.forEach((e,i)=>e.onclick=()=>{rb.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));main.glide(R[i])});
const order=['home','quote','trade','port','ai'],tabs=['home','trade','port','ai'],glow={home:'#2f9e4460',quote:'#2f9e4460',trade:'#f0622d50',port:'#9780dc60',ai:'#8b5cf680'};let cur='home';
const show=n=>{if(n===cur)return;const at=order.indexOf(n);cur=n;order.forEach((k,i)=>{const e=$(k);e.classList.toggle('on',k===n);e.classList.toggle('past',i<at);e.inert=k!==n});$('phone').style.setProperty('--glow',glow[n]);const ti=tabs.indexOf(n==='quote'?'home':n);document.querySelector('#tabs i').style.transform=`translateX(${ti*100}%)`;document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===ti));if(n==='home')main.trace();if(n==='quote')one.trace()};
order.forEach(k=>$(k).inert=k!=='home');$('phone').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)show(b.dataset.go)});
// order ticket: the uncertain-order rule, playable
let q=10,busy=0;const tot=()=>{$('qty').textContent=q;$('tot').textContent=f$(q*64.2)};$('less').onclick=()=>{q=Math.max(1,q-1);tot()};$('more').onclick=()=>{q=Math.min(99,q+1);tot()};$('drop').onclick=()=>$('drop').setAttribute('aria-checked',$('drop').getAttribute('aria-checked')!=='true');
const res=(h,p,c)=>{const r=$('res');r.style.setProperty('--c',c);r.children[0].textContent=h;r.children[1].textContent=p;r.classList.remove('hide');r.scrollIntoView&&($('trade').scrollTop=999)};
$('send').onclick=()=>{const lost=$('drop').getAttribute('aria-checked')==='true';$('res').classList.add('hide');$('send').disabled=true;$('send').textContent='Order saved, sending';clearTimeout(busy);busy=setTimeout(()=>{$('send').disabled=false;$('send').textContent='Send order';lost?res('Needs review','The connection dropped, so the broker may already have this order. Check it before sending again.','#ffc65c'):res('Order accepted',`Buy ${q} DEMO at $64.20 is waiting to fill.`,'#5ecb3c')},1300)};
// assistant: canned answers about a made-up ticker
const A=['DEMO is up over the past month and sits near the top of its recent range. Most of that move came in the last two weeks.','Recent support is near $61 and resistance is near $66. The current price of $64.20 sits between them.','You hold 10 shares at an average cost of $58.90. The position is up about 9% and $1.77 from its next milestone.','DEMO moves more than the broad market from day to day. It’s one of three holdings here, so swings will show in your total.'];let typing=0;
[...$('asks').children].forEach((b,i)=>b.onclick=()=>{$('ai').classList.add('talk');document.querySelector('#ans .me').textContent=b.querySelector('small').textContent;clearTimeout(typing);$('out').innerHTML=A[i].split(' ').map((w,j)=>`<span style="animation-delay:${300+j*38}ms">${w}</span>`).join(' ')});$('again').onclick=()=>$('ai').classList.remove('talk');
// the phone follows the story as you scroll
const li=[...$('feat').children];li[0].classList.add('act');if(matchMedia('(min-width:761px)').matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){li.forEach(o=>o.classList.toggle('act',o===e.target));show(e.target.dataset.s)}}),{rootMargin:'-48% 0px -48% 0px'});li.forEach(l=>io.observe(l))}
const first=new IntersectionObserver(e=>{if(e[0].isIntersecting){first.disconnect();main.trace()}},{threshold:.3});first.observe($('phone'))}catch(e){console.warn(e)}

$('copy').onclick=async()=>{try{await navigator.clipboard.writeText('benjamin.reyes9@icloud.com');$('copy').textContent='Copied'}catch{getSelection().selectAllChildren($('mail'))}setTimeout(()=>$('copy').textContent='Copy email',1800)};

/* the rocket loads only when you get close to it. if the phone is short on graphics memory it says so and offers another try */
try{let c=$('rocket'),api=null,busy=false,tries=0;const b=$('go'),word=(k,p)=>{$('km').textContent=k;$('phase').textContent=p};
 const start=async()=>{if(busy||api)return;busy=true;try{const m=await import('./rocket.min.js'+(tries?'?again='+tries:''));if(tries){const n=c.cloneNode();n.classList.remove('on');c.replaceWith(n);c=n}
   const a=await m.launchpad(c,{calm,lite:tries>0,onState:(s,km,end)=>{word(km+' km',s);if(end)b.textContent='Launch again'}});let n=0;api=a;b.disabled=false;b.textContent='Launch';word('0 km','Drag to look around');loop(c,dt=>{a.step(dt);if(n++===2)c.classList.add('on')})}
  catch(e){console.warn(e);tries++;try{c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()}catch{}if(tries<3){busy=false;await new Promise(r=>setTimeout(r,900*tries));return start()}b.textContent='Try again';word('','The 3D view didn’t start. ('+String(e&&e.message||e).slice(0,60)+')')}busy=false};
 const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();start()}},{rootMargin:'600px'});io.observe($('pad'));
 b.onclick=async()=>{if(!api){b.textContent='Loading';await start();if(!api)return}if(api.busy){api.skip();return}if(api.launch()){b.textContent='Skip ahead';c.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}}}catch(e){console.warn(e)}

/* free throws */
try{const c=$('hoop');let t=0,shot=null,made=0,streak=0,net=0;const E=()=>Math.sin(t*2.6);
const ball=(g,x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#f08a3c';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#3a1c08';g.lineWidth=1.6;g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.beginPath();g.arc(-r*1.3,0,r*.95,-.75,.75);g.stroke();g.beginPath();g.arc(r*1.3,0,r*.95,2.4,3.9);g.stroke();g.restore()};
loop(c,dt=>{if(!shot)t+=dt*(calm?.45:1);$('pin').style.left=50+E()*50+'%';net=Math.max(0,net-dt*2.5);const[g,w,h]=fit(c),hx=w*.78,hy=h*.36,r=15,sx=w*.16,sy=h-32;
 g.strokeStyle='#ffffff30';g.lineWidth=2;g.beginPath();g.moveTo(0,h-14);g.lineTo(w,h-14);g.stroke();g.strokeStyle='#ffffff70';g.lineWidth=6;g.beginPath();g.moveTo(hx+52,h-14);g.lineTo(hx+52,hy);g.stroke();g.fillStyle='#f5f5f8';g.fillRect(hx+34,hy-66,7,84);
 let bx=sx,by=sy,ro=0;if(shot){shot.u+=dt/.95;const u=shot.u,tx=hx+shot.e*70;if(u<1){bx=sx+(tx-sx)*u;by=sy+(hy-sy)*u-4*h*.42*u*(1-u)*.9}else{const q=u-1;if(shot.ok){bx=hx;by=hy+q*260;if(!shot.hit){shot.hit=1;net=1}}else{const dir=shot.e<0?-1:tx>hx+10?-1:1;bx=tx+dir*q*90;by=hy-60*q+330*q*q}}ro=u*7;
  if(by>h-28&&u>1){if(shot.ok){made++;streak++}else streak=0;$('score').textContent=shot.ok?(streak>2?`${streak} in a row. You’re hired.`:`Good. ${made} made.`):shot.e<0?'Short. Let it go later.':'Long. Let it go sooner.';shot=null}}
 ball(g,bx,by,r,ro);
 g.strokeStyle='#ffffffb0';g.lineWidth=1.3;const nb=hy+34+net*9;g.beginPath();for(let i=0;i<=4;i++){const a=hx-24+i*12;g.moveTo(a,hy);g.lineTo(hx-13+i*6.5,nb);if(i<4){g.moveTo(a+12,hy);g.lineTo(hx-13+i*6.5,nb)}}g.stroke();g.strokeStyle='#ff6a3c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(hx-26,hy);g.lineTo(hx+32,hy);g.stroke()});
$('shoot').onclick=()=>{if(shot)return;const e=E();shot={u:0,e,ok:Math.abs(e)<=.24}}}catch(e){console.warn(e)}
}
