{
const box=document.getElementById('head3d');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl;
try{gl=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(!gl)document.body.classList.add('nogl');
if(gl){
gl.outputEncoding=THREE.sRGBEncoding;gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.setClearColor(0,0);

// Shared materials take their colours from the page theme
const mat=(o={})=>new THREE.MeshPhysicalMaterial({roughness:.32,metalness:0,envMapIntensity:.55,clearcoat:.7,clearcoatRoughness:.18,...o});
const M={page:mat({color:0xf4fbfb}),ink:mat(),teal:mat(),coral:mat(),white:mat({color:0xffffff,emissive:0x999999})};
const probe=document.body.appendChild(document.createElement('i'));probe.hidden=true;
const css=v=>{probe.style.color=`var(${v})`;return new THREE.Color(getComputedStyle(probe).color).convertSRGBToLinear()};
const paint=()=>{M.ink.color=css('--tube');M.teal.color=css('--solid');M.coral.color=css('--coral');dirty=true};
let dirty=true;
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paint);
const themeWatch=new MutationObserver(paint);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

// A small studio of light panels, for real reflections
const studio=new THREE.Scene(),glow=(c,s,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(s)}));m.position.set(x,y,z);studio.add(m)};
studio.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:0x6f8386,side:THREE.BackSide})));
glow(0xffffff,7,0,11,2,9,.3,5);glow(0xffffff,5,-10,3,5,.3,7,4);glow(0xcff6ff,4,10,2,3,.3,9,3);glow(0xffd9cf,2.5,2,-9,4,8,.3,6);
const env=new THREE.PMREMGenerator(gl).fromScene(studio,.03).texture;

// Small builders
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const ball=(g,r,m,x,y,z)=>add(g,new THREE.SphereGeometry(r,28,20),m,x,y,z);
const soft=(w,h,d,b=Math.min(w,h,d)*.09)=>{const s=new THREE.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:4}).translate(0,0,b-d/2)};
const cube=(g,w,h,d,m,x,y,z)=>add(g,soft(w,h,d),m,x,y,z);
const rod=(g,a,b,r,m)=>add(g,new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a),new THREE.Vector3(...b)),1,r,14),m);
// Pictures and words drawn on flat canvases, to place on the models
const pic=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';paint(x,w,h);const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;map.anisotropy=8;return {map,x,w,h}};
const type=(x,s,px,a,b,c='#04191c')=>{x.font=`800 ${px}px 'Libre Franklin',Arial,sans-serif`;x.fillStyle=c;x.fillText(s,a,b)};
const pill=(x,l,t,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.fill()};
const flat=(g,p,w,h,x,y,z)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:p.map,transparent:true}));o.position.set(x,y,z);g.add(o);return o};
const tag=(g,text,x,y,z,w=.8,c='#ffffff',ink='#04191c')=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:pic(256,120,(q,W,H)=>{pill(q,4,4,W-8,H-8,40,'#04191c');pill(q,11,11,W-22,H-22,34,c);type(q,text,text.length>5?52:62,W/2,H/2+4,ink)}).map,depthTest:false}));o.scale.set(w,w*120/256,1);o.position.set(x,y,z);o.renderOrder=5;g.add(o);return o};
const person=(g,m,x,y,z,s=1)=>{const q=new THREE.Group();add(q,new THREE.CylinderGeometry(.13,.27,.6,28),m,0,.3,0);ball(q,.2,m,0,.78,0);q.position.set(x,y,z);q.scale.setScalar(s);g.add(q);return q};
const ease=t=>t*t*(3-2*t),wave=(t,s=1)=>ease((1-Math.cos(t*s))/2);

const models={
// The logo head, cut into layers, with data streaming into every layer
head(g){
  const X=x=>(x-474)/50,Y=y=>(343-y)/50;
  const face=p=>{p.bezierCurveTo(X(505),Y(269),X(529),Y(282),X(530),Y(305));p.lineTo(X(530),Y(325));p.bezierCurveTo(X(530),Y(338),X(544),Y(345),X(544),Y(352));p.bezierCurveTo(X(544),Y(357),X(535),Y(357),X(535),Y(361));p.lineTo(X(537),Y(367));p.lineTo(X(533),Y(372));p.lineTo(X(535),Y(378));p.lineTo(X(530),Y(383));p.bezierCurveTo(X(533),Y(392),X(530),Y(399),X(522),Y(398));p.bezierCurveTo(X(505),Y(396),X(490),Y(400),X(486),Y(417))};
  const shape=new THREE.Shape();shape.moveTo(X(474),Y(269));face(shape);
  shape.bezierCurveTo(X(452),Y(412),X(424),Y(380),X(424),Y(338));shape.bezierCurveTo(X(424),Y(298),X(444),Y(269),X(474),Y(269));
  const plate=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:24});
  const line=new THREE.Path();line.moveTo(X(474),Y(269));face(line);
  const pts=line.getSpacedPoints(140).map(p=>new THREE.Vector3(p.x,p.y,0));
  const edge=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),220,.062,12);
  const zs=[-1.5,-.95,-.4,.15,.7];
  const layer=zs.map(z=>{const l=new THREE.Group();g.add(l);add(l,plate,M.coral);add(l,edge,M.ink,0,0,.1);ball(l,.17,M.ink,X(486),Y(417),.1);return l}),front=layer[4];
  const rows=[[269,474,[[421,6.5],[474,9]]],[283,457,[[457,7]]],[298,425,[[439,5.5],[453,7],[507,9.5]],[453,507]],[319,469,[[469,9.5],[491,6.5]]],[341,424,[[438,6.5],[460,9.5],[513,9.5]],[460,513]],[363,496,[[420,7],[496,9.5]]],[382,426,[[440,6],[458,9],[512,9.5]],[458,512]]];
  const run=[],F=.28;
  rows.forEach(([y,end,dots,inner],i)=>{
    const s=i%2?-34:-3.2-(i*1.3)%2.6;
    rod(front,[s,Y(y),F],[X(end),Y(y),F],.055,M.ink);
    if(inner)rod(front,[X(inner[0]),Y(y),F],[X(inner[1]),Y(y),F],.055,M.ink);
    if(!(i%2))ball(front,.14,M.ink,s,Y(y),F);
    dots.forEach(([x,r])=>ball(front,r/50,M.ink,X(x),Y(y),F));
    if(i%2)for(let k=0;k<4;k++)run.push([ball(front,.1,M.white,0,Y(y),F),X(end),k*3.5+i]);
  });
  layer.slice(0,4).forEach((l,j)=>[285,320,352,384].forEach((y,i)=>{
    const s=(i+j)%2?-34:-3-((i*2+j*3)%4)*.8,yy=Y(y)-j*.07;
    rod(l,[s,yy,.36],[-.85,yy,.36],.045,M.ink);
    if((i+j)%2)for(let k=0;k<3;k++)run.push([ball(l,.08,M.white,0,yy,.36),-.85,k*4.6+i*2+j]);else ball(l,.12,M.ink,s,yy,.36);
  }));
  // Loose data drifting in from the left
  const N=150,dust=new THREE.InstancedMesh(new THREE.SphereGeometry(.045,10,8),M.white,N),mx=new THREE.Matrix4();dust.frustumCulled=false;g.add(dust);
  let n=11;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;
  const spec=[...Array(N)].map(()=>[rnd()*11,(rnd()-.5)*5.5,(rnd()-.5)*5,.35+rnd()*.7,.5+rnd()]);
  return (t,v)=>{
    run.forEach(([o,end,off])=>{o.position.x=end-13+((t*1.5+off)%13)});
    const open=(still?0:2.4*(1-ease(Math.min(1,v.age/1.9))))+v.scroll*1.5;
    layer.forEach((l,i)=>{l.position.z=(zs[i]+.4)*(1+open)-.4});
    spec.forEach(([x,y,z,s,r],i)=>{const u=((x+t*s)%11)/11,q=1-u*u*.72,k=r*Math.min(1,u*8,(1-u)*8);mx.makeScale(k,k,k).setPosition(-11.5+u*10.5,y*q,z*q);dust.setMatrixAt(i,mx)});
    dust.instanceMatrix.needsUpdate=true;
  };
},
// A stack of pages; the right one slides out
docs(g){
  const o=[];for(let i=0;i<9;i++){const p=new THREE.Group();g.add(p);const hit=i==5;add(p,soft(1.7,.07,2.1,.025),hit?M.coral:M.page);
    if(hit)[-.6,-.3,0,.3].forEach((z,k)=>cube(p,k==3?.7:1.2,.02,.09,M.ink,k==3?-.25:0,.045,z));p.rotation.y=Math.sin(i*2.3)*.09;o.push(p)}
  return t=>{const k=wave(t,.8);o.forEach((p,i)=>{p.position.set(i==5?k*1.15:0,-1.1+i*.17+(i>5?k*.42:0)+(i==5?k*.2:0),0);if(i==5)p.rotation.z=-k*.12})};
},
// A patent application is read word by word, then stamped
words(g){
  cube(g,2.3,2.95,.12,M.teal,0,.05,-.08);cube(g,.8,.2,.2,M.ink,0,1.48,.02);
  const doc=pic(640,820,(x,w,h)=>{
    x.fillStyle='#fff';x.fillRect(0,0,w,h);type(x,'Patent application',54,w/2,80);
    x.fillStyle='#04191c';x.beginPath();for(let i=0;i<40;i++){const a=i*Math.PI/20,r=i%4<2?92:72;x.lineTo(w/2+Math.cos(a)*r,235+Math.sin(a)*r)}x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(w/2,235,32,0,7);x.fill();
    [[150,90,210],[230,180,60],[80,260,120],[190,70,200],[120,230,110],[260,90,100]].forEach((r,i)=>{let l=60;r.forEach((v,n)=>{pill(x,l,370+i*68,v,34,10,(i*2+n)%5==1?'#ff6a4d':'#a9bcbe');l+=v+22})})});
  flat(g,doc,2.05,2.63,0,-.02,.0);
  const mark=flat(g,pic(512,190,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(14,14,w-28,h-28);x.lineWidth=16;x.strokeStyle='#d9391b';x.strokeRect(14,14,w-28,h-28);type(x,'GRANTED',92,w/2,h/2+4,'#d9391b')}),1.6,.6,.12,-.72,.03);mark.rotation.z=.16;mark.renderOrder=3;
  const st=new THREE.Group();g.add(st);cube(st,1.5,.55,.2,M.coral,0,0,.14);const hd=add(st,new THREE.CylinderGeometry(.1,.16,.6,24),M.ink,0,0,.5);hd.rotation.x=Math.PI/2;ball(st,.2,M.ink,0,0,.85);st.rotation.z=.16;
  return t=>{const u=(t*.2+.6)%1,d=u<.12?1:u<.2?1-ease((u-.12)/.08):u<.26?0:u<.4?ease((u-.26)/.14):1;st.position.set(.12+d*1.2,-.72+d*.55,.05+d*1.1);mark.visible=u>.2;st.visible=u<.62;mark.material.opacity=u>.94?(1-u)/.06:1};
},
// An assistant visiting one job after another
agent(g){
  const J=[0,1,2,3].map(i=>{const a=i*Math.PI/2;return [Math.cos(a)*1.25,Math.sin(a)*1.25]});
  cube(g,.8,.8,.8,M.coral,0,-.5,0);const b=J.map(([x,z],i)=>{rod(g,[0,-.75,0],[x,-.75,z],.05,M.ink);return cube(g,.5,.5,.5,M.teal,x,-.6,z)}),m=ball(g,.2,M.ink,0,0,0);
  return t=>{const u=(t*.55)%4,i=Math.floor(u),f=u-i,k=f<.4?ease(f/.4):f<.6?1:ease((1-f)/.4);m.position.set(J[i][0]*k,.12+Math.sin(k*Math.PI)*.75-.27*k,J[i][1]*k);b.forEach((c,n)=>c.position.y=-.6+(n==i&&f>.4&&f<.6?-.08:0))};
},
// People trying the system, each giving a verdict
people(g){
  cube(g,.95,.95,.95,M.coral,0,-.55,0);
  const p=[0,1,2,3,4].map(i=>{const a=i*Math.PI*.4,q=new THREE.Group();g.add(q);q.position.set(Math.cos(a)*1.3,-1,Math.sin(a)*1.3);add(q,new THREE.CylinderGeometry(.13,.27,.62,28),i%2?M.ink:M.teal,0,.31,0);ball(q,.21,i%2?M.ink:M.teal,0,.8,0);return q});
  return t=>p.forEach((q,i)=>{q.position.y=-1+Math.max(0,Math.sin(t*2-i*1.25))**3*.35});
},
// A field of values with one clear peak
bars(g){
  const o=[];for(let x=0;x<5;x++)for(let z=0;z<5;z++){const m=cube(g,.38,1,.38,x==3&&z==1?M.coral:M.teal,(x-2)*.48,0,(z-2)*.48);o.push([m,x,z])}
  cube(g,2.6,.1,2.6,M.ink,0,-1.05,0);
  return t=>o.forEach(([m,x,z])=>{const h=(x==3&&z==1?1.9:.55)+.28*Math.sin(t*1.4+x*.9+z*1.3);m.scale.y=h;m.position.y=-1+h/2});
},
// A steady core with support always circling it
orbit(g){
  ball(g,.62,M.coral,0,0,0);const r=[];
  [[1.05,0],[1.4,1.1]].forEach(([R,a],i)=>{const h=new THREE.Group();h.rotation.set(1.2+a,a*.6,0);g.add(h);add(h,new THREE.TorusGeometry(R,.05,14,80),M.ink);r.push([ball(h,.2,M.teal,R,0,0),R,i])});
  return t=>r.forEach(([m,R,i])=>{const a=t*(i?-.9:1.3);m.position.set(Math.cos(a)*R,Math.sin(a)*R,0)});
},
// A shared apartment seen from above: three rooms, three people, three fair prices
house(g){
  g.rotation.order='YXZ';const f=new THREE.Group();g.add(f);f.rotation.x=.42;f.position.y=-.35;
  cube(f,3.3,.14,2.3,M.ink,0,-.07,0);
  const wall=(w,d,x,z)=>cube(f,w,.62,d,M.page,x,.31,z);
  wall(3.3,.09,0,-1.1);wall(.09,2.2,-1.6,0);wall(.09,2.2,1.6,0);wall(.09,2.2,.25,0);wall(1.3,.09,.95,.1);
  const room=(w,d,x,z,m)=>cube(f,w,.04,d,m,x,.02,z);room(1.75,2.1,-.68,0,M.teal);room(1.25,1.1,.93,-.5,M.coral);room(1.25,.9,.93,.6,M.teal);
  const bed=(x,z)=>{cube(f,.5,.2,.8,M.page,x,.14,z);cube(f,.4,.1,.2,M.ink,x,.28,z-.26)};bed(-1.2,-.55);bed(.6,-.55);bed(.6,.62);
  const p=[person(f,M.ink,-.45,.04,.35,.75),person(f,M.ink,1.2,.04,-.35,.75),person(f,M.ink,1.2,.04,.7,.75)];
  const c=[tag(f,'$1,040',-.45,1.15,.35,.95),tag(f,'$800',1.2,1.15,-.45,.8),tag(f,'$560',1.25,1.05,.8,.8)];const y=c.map(o=>o.position.y);
  return t=>{c.forEach((o,i)=>o.position.y=y[i]+.06*Math.sin(t*1.6+i*1.9));p.forEach((o,i)=>o.position.y=.04+Math.max(0,Math.sin(t*2-i*1.4))**6*.14)};
},
// People and one robot around a table; each has votes, and three of them join to share the coins
players(g){
  add(g,new THREE.CylinderGeometry(1.15,1.15,.12,64),M.ink,0,-.5,0);add(g,new THREE.CylinderGeometry(.14,.3,.8,32),M.ink,0,-.95,0);
  const P=[0,1,2,3,4].map(i=>{const a=Math.PI/2+i*Math.PI*.4+.35;return [Math.cos(a)*1.45,-1.25,Math.sin(a)*1.3]}),votes=[4,3,5,2,3],join=[0,1,2];
  const bot=new THREE.Group();cube(bot,.5,.62,.4,M.coral,0,.42,0);cube(bot,.62,.44,.46,M.coral,0,1,0);[-.14,.14].forEach(x=>ball(bot,.07,M.ink,x,1.02,.24));rod(bot,[0,1.2,0],[0,1.42,0],.03,M.ink);ball(bot,.07,M.ink,0,1.45,0);
  const who=P.map((p,i)=>{if(i==1){bot.position.set(...p);bot.rotation.y=.9;g.add(bot);return bot}return person(g,join.includes(i)?M.coral:M.teal,...p,1.25)});
  const tags=P.map((p,i)=>tag(g,String(votes[i]),p[0],i==1?.55:.28,p[2],.52,join.includes(i)?'#ffb3a3':'#ffffff'));
  const coins=[...Array(9)].map((_,i)=>[add(g,new THREE.CylinderGeometry(.13,.13,.06,28),M.page),i]);
  return t=>{const u=(t*.16+.5)%1,k=u<.25?0:u<.5?ease((u-.25)/.25):u<.88?1:ease((1-u)/.12);
    coins.forEach(([c,i])=>{const q=P[join[i%3]],n=Math.floor(i/3);c.position.set(q[0]*.52*k,-.41+(i*(1-k)+n*k)*.065+Math.sin(k*Math.PI)*.35,q[2]*.52*k)});
    who.forEach((o,i)=>o.position.y=-1.25+(join.includes(i)?.12*k:0))};
},
// A model's accuracy climbs, then stalls, and the system notices early
stairs(g){
  cube(g,2.9,.13,1.7,M.ink,0,-1.05,.55);for(let r=0;r<4;r++)for(let c=0;c<11;c++)cube(g,.19,.04,.17,M.teal,-1.1+c*.22,-.97,.1+r*.21);cube(g,.8,.03,.36,M.teal,0,-.98,1.12);
  const lid=new THREE.Group();g.add(lid);lid.position.set(0,-1,-.3);lid.rotation.x=-.16;cube(lid,2.9,1.95,.1,M.ink,0,1,0);
  const scr=pic(800,520,()=>{});flat(lid,scr,2.7,1.755,0,1,.056);
  const f=u=>.78*(1-Math.exp(-Math.min(u,.5)*6))+.012*Math.sin(u*60)*(u>.3?1:.4);let was=-1;
  return t=>{const u=(t*.11+.62)%1,n=Math.round(u*150);if(n==was)return;was=n;const {x,w,h}=scr,X=v=>90+v*650,Y=v=>430-v*350;
    x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textAlign='left';type(x,'Model accuracy',38,90,46);x.textAlign='center';
    x.strokeStyle='#04191c';x.lineWidth=6;x.beginPath();x.moveTo(90,80);x.lineTo(90,430);x.lineTo(750,430);x.stroke();type(x,'Hours of work',30,420,476);
    if(u>.55){x.fillStyle='#ffd8cf';x.fillRect(X(.5),84,X(Math.min(u,.97))-X(.5),343)}
    x.strokeStyle='#12949b';x.lineWidth=14;x.lineJoin=x.lineCap='round';x.beginPath();for(let v=0;v<=Math.min(u,.97);v+=.01)x.lineTo(X(v),Y(f(v)));x.stroke();
    if(u>.58){x.fillStyle='#ff6a4d';x.beginPath();x.arc(X(.52),Y(f(.52)),20,0,7);x.fill();pill(x,X(.52)-10,Y(.44),290,96,26,'#ff6a4d');type(x,'Stuck here?',44,X(.52)+135,Y(.44)+50)}
    scr.map.needsUpdate=true};
}};

const views=[...document.querySelectorAll('canvas[data-m]')].map(c=>{
  const scene=new THREE.Scene(),g=new THREE.Group(),hero=c.dataset.m=='head',front=!!c.closest('.papers');scene.environment=env;if(front)g.scale.setScalar(c.dataset.m=='house'?.84:c.dataset.m=='players'?.86:.94);
  scene.add(g,new THREE.HemisphereLight(0xffffff,0x9fc7ca,.12));
  const sun=new THREE.DirectionalLight(0xffffff,.95);sun.position.set(3,6,7);sun.castShadow=true;
  sun.shadow.mapSize.set(hero?2048:512,hero?2048:512);const S=sun.shadow.camera,e=hero?5:3;S.left=S.bottom=-e;S.right=S.top=e;S.far=20;sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun);
  if(!hero){const f=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.22}));f.rotation.x=-Math.PI/2;f.position.y=-1.52;f.receiveShadow=true;scene.add(f)}
  const v={c,x:c.getContext('2d'),scene,g,hero,front,age:0,scroll:0,cam:new THREE.PerspectiveCamera(28,1,.1,80),step:models[c.dataset.m](g),on:false,spin:0,tilt:0,vx:0,drag:null};
  c.addEventListener('pointerdown',ev=>{v.drag=[ev.clientX,ev.clientY];c.setPointerCapture(ev.pointerId)});
  c.addEventListener('pointermove',ev=>{if(!v.drag)return;v.vx=(ev.clientX-v.drag[0])*.008;v.spin+=v.vx;v.tilt=Math.max(-.6,Math.min(.6,v.tilt+(ev.clientY-v.drag[1])*.005));v.drag=[ev.clientX,ev.clientY];dirty=true});
  for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>v.drag=null);
  c.addEventListener('keydown',ev=>{const d={ArrowLeft:-.2,ArrowRight:.2}[ev.key];if(d){ev.preventDefault();v.spin+=d;dirty=true}});
  return v});
const seen=new IntersectionObserver(es=>{es.forEach(e=>{views.find(v=>v.c==e.target).on=e.isIntersecting});dirty=true},{rootMargin:'80px'});
views.forEach(v=>seen.observe(v.c));
addEventListener('resize',()=>dirty=true);

let W=0,H=0,sharp=1;
const draw=(v,t)=>{
  const q=Math.min(devicePixelRatio||1,v.hero?1.75:2)*sharp,w=Math.round(v.c.clientWidth*q),h=Math.round(v.c.clientHeight*q);if(!w||!h)return;
  if(v.c.width!=w||v.c.height!=h){v.c.width=w;v.c.height=h}
  if(w>W||h>H){W=Math.max(W,w);H=Math.max(H,h);gl.setSize(W,H,false)}
  const a=w/h,tall=v.hero?4.3:3.5,need=Math.max(tall,(v.hero?4:3.5)/a),dist=need/2/Math.tan(14*Math.PI/180);
  v.cam.aspect=a;v.cam.position.set(0,v.hero?0:dist*.34,dist);v.cam.lookAt(0,0,0);v.cam.updateProjectionMatrix();
  v.step(t,v);
  if(!v.drag){v.vx*=.94;v.spin+=v.vx;if(v.hero&&!still){v.spin*=.985;v.tilt*=.985}}
  v.g.rotation.set((v.hero?.1:0)+v.tilt,v.hero?-.62-v.scroll*.35+.2*Math.sin(t*.45)+v.spin:v.front?.26*Math.sin(t*.55)+v.spin:.55+t*.22+v.spin,0);
  if(v.hero)v.g.position.x=a>1.3?need*a*.2:.15;
  gl.setViewport(0,0,w,h);gl.setScissor(0,0,w,h);gl.setScissorTest(true);gl.clear();gl.render(v.scene,v.cam);
  v.x.clearRect(0,0,w,h);v.x.drawImage(gl.domElement,0,H-h,w,h,0,0,w,h);
};
paint();box.classList.add('live');
let last=0,slow=0,count=0;
const loop=ms=>{
  requestAnimationFrame(loop);const dt=Math.min(100,ms-last);last=ms;
  if(document.hidden||still&&!dirty)return;dirty=false;
  // On a slow device, draw fewer pixels to keep the motion smooth
  slow+=dt;if(++count==40){if(slow/40>28&&sharp>.7)sharp-=.15;slow=count=0}
  const t=still?1.2:ms/1000;
  views.forEach(v=>{if(!v.on)return;v.age+=dt/1000;if(v.hero&&!still)v.scroll+=(Math.min(1,scrollY/(innerHeight*.9))-v.scroll)*.12;draw(v,t)});
};
requestAnimationFrame(loop);

// Team photos lean toward the pointer
if(!still)document.querySelectorAll('.lean').forEach(p=>{
  p.addEventListener('pointermove',e=>{const r=p.getBoundingClientRect();p.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*26+'deg');p.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*20+'deg')});
  p.addEventListener('pointerleave',()=>{p.style.removeProperty('--ry');p.style.removeProperty('--rx')})});
}
}
