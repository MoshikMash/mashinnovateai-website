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
    const s=i%2?-15:-3.2-(i*1.3)%2.6;
    rod(front,[s,Y(y),F],[X(end),Y(y),F],.055,M.ink);
    if(inner)rod(front,[X(inner[0]),Y(y),F],[X(inner[1]),Y(y),F],.055,M.ink);
    if(!(i%2))ball(front,.14,M.ink,s,Y(y),F);
    dots.forEach(([x,r])=>ball(front,r/50,M.ink,X(x),Y(y),F));
    if(i%2)for(let k=0;k<4;k++)run.push([ball(front,.1,M.white,0,Y(y),F),X(end),k*3.5+i]);
  });
  layer.slice(0,4).forEach((l,j)=>[285,320,352,384].forEach((y,i)=>{
    const s=(i+j)%2?-15:-3-((i*2+j*3)%4)*.8,yy=Y(y)-j*.07;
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
// Three rooms as houses: height is the price, colour is the person
rent(g){
  const own=['#22bcc3','#ff6242','#ffffff'].map(c=>mat({color:new THREE.Color(c).convertSRGBToLinear()})),dark=mat({color:0x05181b}),pale=mat({color:0x9fd6d8});
  const h=[0,1,2].map(()=>{const q=new THREE.Group();g.add(q);const body=cube(q,1,1,.95,own[0]),roof=add(q,new THREE.ConeGeometry(.86,.5,4),pale);roof.rotation.y=Math.PI/4;cube(q,.24,.42,.08,dark,0,-1.29,.47);const win=[-.26,.26].map(x=>cube(q,.2,.2,.06,dark,x,0,.47));return {q,body,roof,win,s:.2}});
  return (t,v)=>{const d=window.rentDeal;if(d)h.forEach((o,i)=>{
    const goal=.75+Math.max(0,d[i].part)*3;o.s=still?goal:o.s+(goal-o.s)*.1;o.body.material=own[d[i].who];
    o.body.scale.y=o.s;o.body.position.y=-1.5+o.s/2;o.roof.position.y=-1.5+o.s+.25;o.win.forEach(w=>w.position.y=-1.5+o.s-.26);
    o.q.position.x=(i-1)*v.wide/3;o.q.rotation.y=.38+.12*Math.sin(t*.7+i)})};
},
// A stack of pages; the right one slides out
docs(g){
  const o=[];for(let i=0;i<9;i++){const p=new THREE.Group();g.add(p);const hit=i==5;add(p,soft(1.7,.07,2.1,.025),hit?M.coral:M.page);
    if(hit)[-.6,-.3,0,.3].forEach((z,k)=>cube(p,k==3?.7:1.2,.02,.09,M.ink,k==3?-.25:0,.045,z));p.rotation.y=Math.sin(i*2.3)*.09;o.push(p)}
  return t=>{const k=wave(t,.8);o.forEach((p,i)=>{p.position.set(i==5?k*1.15:0,-1.1+i*.17+(i>5?k*.42:0)+(i==5?k*.2:0),0);if(i==5)p.rotation.z=-k*.12})};
},
// A page of text whose telling words lift out
words(g){
  const p=new THREE.Group();g.add(p);p.rotation.x=.12;cube(p,2,2.6,.1,M.teal,0,.1,0);const up=[];
  [[.5,.7,.3],[.9,.6],[.3,.8,.4],[.7,.3,.5],[.5,.9],[.4,.5]].forEach((row,i)=>{let x=-.82;row.forEach((w,k)=>{const hot=[1,0,1,2,0,1][i]==k&&i%2==0;const m=cube(p,w-.08,.17,.07,hot?M.coral:M.ink,x+w/2,1.05-i*.38,.07);if(hot)up.push([m,i]);x+=w})});
  return t=>{p.rotation.y=-.95-t*.22+.45*Math.sin(t*.6);up.forEach(([m,i])=>m.position.z=.07+.5*wave(t-i*.35,1.1))};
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
// A house whose rooms separate so each can be priced
house(g){
  const c=[M.teal,M.coral,M.coral,M.teal],o=c.map((m,i)=>[cube(g,.92,.72,1.2,m,0,0,0),i%2?1:-1,i>1?1:-1]);
  const roof=add(g,new THREE.ConeGeometry(1.5,.8,4),M.ink);roof.rotation.y=Math.PI/4;roof.scale.z=.8;
  return t=>{const k=.12*wave(t);o.forEach(([m,x,y])=>m.position.set(x*(.48+k),y*(.38+k)-.4,0));roof.position.y=.84+k*2.2};
},
// Five players; some join into a coalition
players(g){
  const s=[.46,.3,.38,.24,.34],p=s.map((r,i)=>{const a=i*Math.PI*.4+.3;return [Math.cos(a)*1.15,0,Math.sin(a)*1.15]});
  const b=s.map((r,i)=>ball(g,r,i<3?M.coral:M.teal,...p[i]));
  [[0,1],[1,2],[0,2]].forEach(([i,j])=>rod(g,p[i],p[j],.06,M.ink));
  add(g,new THREE.CylinderGeometry(1.75,1.75,.1,64),M.ink,0,-.62,0);
  return t=>b.forEach((m,i)=>{m.position.y=i<3?0:.18*Math.sin(t*1.6+i*2)});
},
// A ball climbs, gets stuck at a block, then the block drops away
stairs(g){
  const X=i=>(i-2)*.6,H=i=>-1+i*.36;
  for(let i=0;i<5;i++)cube(g,.58,.4+i*.36,1.1,M.teal,X(i),-1.2+(.4+i*.36)/2,0);
  const wall=cube(g,.16,.8,1.1,M.coral,X(2)+.36,0,0),b=ball(g,.22,M.ink,0,0,0);
  return t=>{const u=(t*.9)%9;let s=u<2?u:u<5?2:u<7?u-3:4;const i=Math.min(4,Math.floor(s)),f=s-i,stuck=u>2&&u<4.4;
    b.position.set(X(i+f)+(stuck?.05*Math.sin(u*14):0),H(i)+f*.36+.42+Math.sin(f*Math.PI)*.4,0);
    const d=u<4.2?0:u<5?ease((u-4.2)/.8):u<8?1:ease(9-u);wall.position.y=H(2)+.6-d*1.25};
}};

const views=[...document.querySelectorAll('canvas[data-m]')].map(c=>{
  const scene=new THREE.Scene(),g=new THREE.Group(),hero=c.dataset.m=='head',flat=c.dataset.m=='rent';scene.environment=env;
  scene.add(g,new THREE.HemisphereLight(0xffffff,0x9fc7ca,.12));
  const sun=new THREE.DirectionalLight(0xffffff,.95);sun.position.set(3,6,7);sun.castShadow=true;
  sun.shadow.mapSize.set(hero?2048:512,hero?2048:512);const S=sun.shadow.camera,e=hero?5:3;S.left=S.bottom=-e;S.right=S.top=e;S.far=20;sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun);
  if(!hero){const f=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.22}));f.rotation.x=-Math.PI/2;f.position.y=-1.52;f.receiveShadow=true;scene.add(f)}
  const v={c,x:c.getContext('2d'),scene,g,hero,flat,age:0,scroll:0,cam:new THREE.PerspectiveCamera(28,1,.1,80),step:models[c.dataset.m](g),on:false,spin:0,tilt:0,vx:0,drag:null};
  c.addEventListener('pointerdown',ev=>{v.drag=[ev.clientX,ev.clientY];c.setPointerCapture(ev.pointerId)});
  c.addEventListener('pointermove',ev=>{if(!v.drag)return;v.vx=(ev.clientX-v.drag[0])*.008;v.spin+=v.vx;v.tilt=Math.max(-.6,Math.min(.6,v.tilt+(ev.clientY-v.drag[1])*.005));v.drag=[ev.clientX,ev.clientY];dirty=true});
  for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>v.drag=null);
  c.addEventListener('keydown',ev=>{const d={ArrowLeft:-.2,ArrowRight:.2}[ev.key];if(d){ev.preventDefault();v.spin+=d;dirty=true}});
  return v});
const seen=new IntersectionObserver(es=>{es.forEach(e=>{views.find(v=>v.c==e.target).on=e.isIntersecting});dirty=true},{rootMargin:'80px'});
views.forEach(v=>seen.observe(v.c));
addEventListener('resize',()=>dirty=true);

let W=0,H=0,sharp=1;window.redraw3d=()=>dirty=true;
const draw=(v,t)=>{
  const q=Math.min(devicePixelRatio||1,v.hero?1.75:2)*sharp,w=Math.round(v.c.clientWidth*q),h=Math.round(v.c.clientHeight*q);if(!w||!h)return;
  if(v.c.width!=w||v.c.height!=h){v.c.width=w;v.c.height=h}
  if(w>W||h>H){W=Math.max(W,w);H=Math.max(H,h);gl.setSize(W,H,false)}
  const a=w/h,tall=v.hero?4.3:3.5,need=Math.max(tall,(v.hero?4:3.5)/a),dist=need/2/Math.tan(14*Math.PI/180);
  v.cam.aspect=a;v.cam.position.set(0,v.hero?0:dist*.34,dist);v.cam.lookAt(0,0,0);v.cam.updateProjectionMatrix();
  v.wide=need*a;v.step(t,v);
  if(!v.drag){v.vx*=.94;v.spin+=v.vx;if((v.hero||v.flat)&&!still){v.spin*=.985;v.tilt*=.985}}
  v.g.rotation.set((v.hero?.1:0)+v.tilt,v.flat?v.spin:v.hero?-.62-v.scroll*.35+.2*Math.sin(t*.45)+v.spin:.55+t*.22+v.spin,0);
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
