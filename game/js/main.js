// Screen, touch and modes: ties the room, track and trains together.
const $=i=>document.getElementById(i);
const SAVE='bedroom-railway-1';   // the game's first name; keep it, or saved railways are lost
let G={};
function start(saved){
  const cv=$('c'),W=()=>innerWidth,H=()=>innerHeight;
  let rend;
  try{rend=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){$('load').textContent='This device can’t show 3D graphics.';return;}
  let ratio=Math.min(devicePixelRatio||1,2);rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.setClearColor('#f0c58c',1);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,3,700),ray=new THREE.Raycaster();
  const hemi=new THREE.HemisphereLight('#fff3df','#b98a5c',1.75),sun=new THREE.DirectionalLight('#ffe9c4',2.5);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);
  const room=buildRoom(scene),track=new Track(),trackG=new THREE.Group();scene.add(trackG);
  // ---- instanced details: pegs, sockets, block pillars, end markers ----
  const inst=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;scene.add(m);return m;},O=new THREE.Object3D();
  const put=(m,x,y,z,ry=0,s,c)=>{if(m.count>=m.instanceMatrix.count)return;O.position.set(x,y,z);O.rotation.set(0,ry,0);O.scale.set(...(s||[1,1,1]));O.updateMatrix();m.setMatrixAt(m.count,O.matrix);if(c)m.setColorAt(m.count,c);m.count++;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;};
  const knob=(r,l,t)=>{const s=new THREE.Shape();s.moveTo(-.1,-r*.42);s.lineTo(l-r*.9,-r*.42);s.absarc(l,0,r,-Math.PI+.43,Math.PI-.43,false);s.lineTo(-.1,r*.42);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:14});g.rotateX(-Math.PI/2);return g;};
  const pegs=inst(knob(.4,.72,.56),paint('#f6d3a1'),1200),rims=inst(knob(.47,.72,.02),paint('#6b3f1b'),1200);pegs.castShadow=true;
  const blocks=inst(rboxGeo(2,1,1.7,.12),new THREE.MeshStandardMaterial({roughness:.55}),900);blocks.castShadow=blocks.receiveShadow=true;
  const BC=['#d9503f','#2b7391','#f1b740','#7d9f55'].map(col);
  const ring=new THREE.Group();scene.add(ring);
  const dotM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthTest:false}),dotG=new THREE.MeshBasicMaterial({color:'#2fae55',transparent:true,depthTest:false});
  const arrow=(()=>{const s=new THREE.Shape();s.moveTo(-.9,-.45);s.lineTo(.1,-.45);s.lineTo(.1,-1.05);s.lineTo(1.3,0);s.lineTo(.1,1.05);s.lineTo(.1,.45);s.lineTo(-.9,.45);s.closePath();return new THREE.ShapeGeometry(s);})();
  const flat=(g,m,o,y)=>{const x=new THREE.Mesh(g,m);x.rotation.x=-Math.PI/2;x.renderOrder=o;x.position.y=y;return x;};
  ring.add(flat(new THREE.CircleGeometry(2.1,36),dotM,10,.7),flat(new THREE.CircleGeometry(1.8,36),dotG,11,.71),flat(arrow,dotM,12,.72));
  const ends=inst(new THREE.CircleGeometry(1.25,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2fae55',transparent:true,opacity:.75,depthTest:false}),300);ends.renderOrder=9;
  const swG=new THREE.Group();scene.add(swG);const swM=new THREE.MeshBasicMaterial({color:'#2fae55'}),swO=new THREE.MeshBasicMaterial({color:'#ffffff'});
  const ghostM=ok=>new THREE.MeshStandardMaterial({color:ok?'#6fdc8a':'#ef6a56',transparent:true,opacity:.75,roughness:.6}),gOK=ghostM(1),gNO=ghostM(0),selM=new THREE.MeshStandardMaterial({color:'#8fd6ff',roughness:.5});
  // puffs of steam and magnet sparks
  const fx=[];const fxG=new THREE.SphereGeometry(1,10,8);
  for(let i=0;i<36;i++){const m=new THREE.Mesh(fxG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.visible=false;scene.add(m);fx.push({m,t:0});}
  const emit=(x,y,z,o)=>{const f=fx.find(f=>f.t<=0);if(!f)return;Object.assign(f,{t:1,life:.9,v:[0,3,0],s0:.3,s1:1.1,g:0,...o});f.m.position.set(x,y,z);f.m.material.color.set(o.c||'#fff');f.m.visible=true;};
  const confetti=(x,y,z)=>{for(let i=0;i<20;i++){const a=i/20*6.28;emit(x,y+1,z,{c:['#d9503f','#2469b3','#f4b52c','#3d9150'][i%4],v:[Math.cos(a)*9,13+Math.random()*6,Math.sin(a)*9],g:32,s0:.42,s1:.3,life:1.1});}};
  const F={clack:Snd.clack,click:Snd.click,joint:Snd.joint,whistle:Snd.whistle,thud:Snd.thud,fall(c){Snd.fall();if(c)Snd.thud(.7);},
    snap(v,a,b){Snd.snap(v);if(a){const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2+1.6,z=(a[2]+b[2])/2;for(let i=0;i<6;i++){const q=i*1.05;emit(x,y,z,{c:'#ffe07a',v:[Math.cos(q)*7,4,Math.sin(q)*7],g:16,s0:.24,s1:.05,life:.45});}}}};
  const trains=new Trains(scene,track,F);
  // ---- state ----
  let home=null,mode='build',active=null,sel=null,hist=[],dirty=true,ghost=null,touched=false,saveT=0,follow=null;
  const view={x:6,z:14,d:92,yaw:0,gx:null,gz:null};
  const key=l=>l.map(p=>p.id).join();
  function push(){hist.push(track.list.slice());if(hist.length>60)hist.shift();$('undo').disabled=false;}
  function meshFor(pc,delay=0){if(!pc.mesh){pc.mesh=trackMesh(pc);}pc.anim=-delay;return pc.mesh;}
  function setList(list,delay){
    const old=new Set(track.list);let n=0;for(const p of list)if(!old.has(p)){trackG.add(meshFor(p,delay?n++*delay:0));}
    const nw=new Set(list);for(const p of old)if(!nw.has(p))trackG.remove(p.mesh);
    track.set(list);trains.recheck();dirty=true;touched=true;
    if(active&&(!nw.has(active.pc)||active.link))active=null;if(sel&&!nw.has(sel))sel=null;later();
  }
  const later=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(SAVE,JSON.stringify(state()));}catch(e){}},400);};
  const state=()=>({p:track.list.map(save1),sw:track.list.map(p=>p.sw),c:trains.save(),v:[view.x,view.z,view.d,view.yaw],m:mode});
  function details(){
    dirty=false;pegs.count=rims.count=blocks.count=ends.count=0;
    for(const pc of track.list)for(const p of pc.ports){
      if(!p.link){put(ends,p.x+Math.cos(p.h)*2.2,p.y+.65,p.z+Math.sin(p.h)*2.2);if(p.i)put(pegs,p.x,p.y+.02,p.z,-p.h);else put(rims,p.x,p.y+TOP+.012,p.z,-p.h+Math.PI);}
      else if(p.i>p.link.i||(p.i===p.link.i&&pc.id>p.link.pc.id)){put(rims,p.x,p.y+TOP+.012,p.z,-p.h);put(pegs,p.x,p.y+.085,p.z,-p.h);}
    }
    // raised track stands on toy blocks, wherever a block would not land on another track
    const spots=[];
    for(const pc of track.list)pc.paths.forEach((P,pi)=>{const L=pc.len[pi];
      for(const T of pc.t==='ramp'?[[.72,.78,.66],[.97,.9]]:L>11?[[.25,.2,.32],[.75,.8,.68]]:[[.5,.35,.65,.2,.8]])for(const t of T){
        const q=evalPath(pc,pi,L*t);if(q[1]<1.2)break;
        if(track.near(q[0],q[2],2.6,o=>o[3]!==pc&&o[1]<q[1]-1&&(o[0]-q[0])**2+(o[2]-q[2])**2<6.4))continue;
        if(spots.some(s=>Math.abs(s[2]-q[1])<2&&(s[0]-q[0])**2+(s[1]-q[2])**2<12))break;
        spots.push([q[0],q[2],q[1]]);const n=Math.max(1,Math.round(q[1]/2)),h=q[1]/n;for(let i=0;i<n;i++)put(blocks,q[0],i*h,q[2],-q[3]+Math.PI/2+(i%2?.12:-.06),[i%2?.94:1.04,h,1],BC[(pc.id+i)%4]);break;}});
    swG.clear();
    for(const pc of track.list)if(pc.t==='split'){const pts=pc.paths[pc.sw].slice(3),mk=(w,m,y)=>{const P=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],q=(e,s)=>[e[0]+Math.sin(e[3])*s,e[1]+y,e[2]-Math.cos(e[3])*s],A=q(a,-w),B=q(a,w),C=q(b,-w),D=q(b,w);P.push(...A,...B,...C,...B,...D,...C);}
      const e=pts[pts.length-1],q=(f,s)=>[e[0]+Math.cos(e[3])*f+Math.sin(e[3])*s,e[1]+y,e[2]+Math.sin(e[3])*f-Math.cos(e[3])*s];P.push(...q(-.05,-w*2.6),...q(-.05,w*2.6),...q(w*3.6,0));
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));m.side=THREE.DoubleSide;swG.add(new THREE.Mesh(g,m));};mk(.42,swO,TOP+.05);mk(.27,swM,TOP+.08);}
    $('join').hidden=!(active&&track.open().length>1);$('undo').disabled=!hist.length;
    for(const b of $('pieces').children)if(b.dataset.t==='ramp')b.disabled=!!active&&(b.dataset.k==='1'?active.y<1:active.y>MAXL*LVL-1);
    rend.shadowMap.needsUpdate=true;
  }
  // ---- building ----
  const openOf=(pc,not)=>pc.ports.filter(p=>!p.link&&p!==not).sort((a,b)=>(a.i===pc.k)-(b.i===pc.k));
  function pickNext(pc){const f=pc.t?openOf(pc):[];if(f.length)return active=f[0];const o=track.open();active=o.sort((a,b)=>Math.hypot(a.x-view.x,a.z-view.z)-Math.hypot(b.x-view.x,b.z-view.z))[0]||null;return active;}
  function closed(pc,at){if(!at)return;if(pc.ports.every(p=>p.link)){Snd.tada();confetti(at.x,at.y,at.z);}}
  function lay(t,k,quiet){ // add to the active end
    if(!active){const o=track.open();if(o.length)pickNext({ports:[]});}
    let pc;
    if(active){const a=active;pc=track.settle(make(t,k,a.x,a.y,a.z,a.h));
      if(!track.fits(pc)){if(!quiet)no();return null;}}
    else{pc=make(t,k,view.x,0,view.z,-Math.PI/2);for(let r=0;!track.fits(pc)&&r<90;r++){const a=r*2.4,d=4+r*.9;pc=make(t,k,view.x+Math.cos(a)*d,0,view.z+Math.sin(a)*d,-Math.PI/2);}if(!track.fits(pc)){no();return null;}}
    if(!quiet)push();const at=active;setList([...track.list,pc]);pickNext(pc);dirty=true;Snd.clack();if(!quiet)closed(pc,at);return pc;
  }
  let shake=0;function no(){Snd.no();shake=1;}
  function join(targets){
    if(!active)return false;const ch=track.join(active,targets);if(!ch||!ch.length)return false;
    const at=active;push();setList([...track.list,...ch],.09);ch.forEach((c,i)=>setTimeout(()=>Snd.clack(.5),i*90));
    const l=ch[ch.length-1];setTimeout(()=>closed(l,l.ports[1]),ch.length*90+120);pickNext({ports:[]});ease();return true;
  }
  function undo(){if(!hist.length)return;const l=hist.pop();sel=null;setList(l);const p=l[l.length-1];if(p)pickNext(p);Snd.click();ease();}
  function select(pc){sel=pc;if(pc)Snd.click();}
  function turn(){
    if(!sel)return;const n=DEFS[sel.t]?.ports.length;if(!n){no();return;}
    const jn=sel.ports.find(p=>p.link);let base;if(jn){const o=jn.link;base=[o.x,o.y,o.z,o.h];}else base=[sel.at[0],sel.at[1],sel.at[2],sel.at[3]+Math.PI/4];
    const rest=track.list.filter(p=>p!==sel),old=track.list.slice(),s=sel;
    track.set(rest);let nk=jn?jn.i:sel.k,pc=null;
    for(let i=1;i<(jn?n:2);i++){const k=jn?(nk+i)%n:nk,c=make(s.t,k,...base);if(track.fits(c)){pc=c;break;}}
    track.set(old);if(!pc){no();return;}
    push();setList([...rest,pc]);sel=pc;pickNext(pc);Snd.clack();
  }
  function del(){if(!sel)return;push();const s=sel,nb=s.ports.map(p=>p.link).find(Boolean);setList(track.list.filter(p=>p!==s));if(nb)active=nb;else pickNext({ports:[]});dirty=true;Snd.click();}
  // ---- camera ----
  function place(){
    const w=W(),h=H();cam.aspect=w/h;const tall=Math.max(1,1.05/cam.aspect),d=view.d*Math.min(1.5,tall);
    const k=Math.min(1,Math.max(0,(view.d-26)/90)),pit=(35+k*9)*Math.PI/180;
    cam.position.set(view.x+Math.sin(view.yaw)*Math.cos(pit)*d,Math.sin(pit)*d,view.z+Math.cos(view.yaw)*Math.cos(pit)*d);
    cam.lookAt(view.x,0,view.z);
    // keep the middle of the scene above the tray
    cam.setViewOffset(w,h,0,Math.round($('tray').offsetHeight*.38),w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }
  const clampV=()=>{view.x=Math.max(-100,Math.min(100,view.x));view.z=Math.max(-70,Math.min(78,view.z));view.d=Math.max(26,Math.min(165,view.d));view.yaw=Math.max(-1.1,Math.min(1.1,view.yaw));};
  function size(){rend.setPixelRatio(ratio);rend.setSize(W(),H(),false);place();}
  const PL=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  function aim(sx,sy){ray.setFromCamera(new THREE.Vector2(sx/W()*2-1,1-sy/H()*2),cam);return ray.ray;}
  function floor(sx,sy,y=0){const r=aim(sx,sy);PL.constant=-y;const v=new THREE.Vector3();if(!r.intersectPlane(PL,v)){v.set(view.x,y,view.z);}v.x=Math.max(-ROOM.x,Math.min(ROOM.x,v.x));v.z=Math.max(-ROOM.z,Math.min(ROOM.z+20,v.z));return v;}
  const scr=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W(),(1-v.y)/2*H()];};
  function ease(){ // glide so the active end has space ahead of it
    if(!active)return;const x=active.x+Math.cos(active.h)*7,z=active.z+Math.sin(active.h)*7,r=view.d*.16*Math.min(1,cam.aspect*1.1),d=Math.hypot(x-view.x,z-view.z);
    if(d>r){view.gx=x-(x-view.x)/d*r;view.gz=z-(z-view.z)/d*r;}
  }
  // nearest thing to a finger ray
  function rayTrack(sx,sy,max){const r=aim(sx,sy),v=new THREE.Vector3();let b=null,bd=max;for(const pc of track.list)pc.paths.forEach((P,pi)=>P.forEach((q,i)=>{v.set(q[0],q[1]+TOP,q[2]);const d=r.distanceToPoint(v)-q[1]*.05;if(d<bd){bd=d;b={pc,pi,i};}}));return b;}
  function hitEnd(sx,sy){let b=null,bd=46;for(const p of track.open()){const[x,y]=scr(p.x+Math.cos(p.h)*2,p.y+.6,p.z+Math.sin(p.h)*2),d=Math.hypot(x-sx,y-sy);if(d<bd){bd=d;b=p;}}return b;}
  function hitCar(sx,sy){let b=null,bd=1e9;for(const c of trains.cars){const m=c.mesh.position,[x,y]=scr(m.x,m.y+1.2,m.z),[x2]=scr(m.x+2.4*Math.cos(view.yaw),m.y+1.2,m.z-2.4*Math.sin(view.yaw)),d=Math.hypot(x-sx,y-sy);if(d<Math.max(30,Math.abs(x2-x)*1.15)&&d<bd){bd=d;b=c;}}return b;}
  // ---- dragging a loose piece ----
  function moveGhost(g,sx,sy){
    let best=null,bd=6.5;const r=aim(sx,sy),v=new THREE.Vector3();
    for(const p of track.open()){v.set(p.x+Math.cos(p.h)*3,p.y,p.z+Math.sin(p.h)*3);const d=r.distanceToPoint(v);if(d<bd){bd=d;best=p;}}
    let pc;if(best)pc=track.settle(make(g.t,g.k,best.x,best.y,best.z,best.h));
    else{const f=floor(sx,sy),h=g.h??-Math.PI/2,q=make(g.t,g.k,0,0,0,h),c=evalPath(q,0,q.len[0]/2);pc=make(g.t,g.k,Math.round(f.x-c[0]),0,Math.round(f.z-c[2]),h);}
    const id=[pc.t,pc.k,...pc.at.map(n=>n.toFixed(1))].join();if(id===g.id)return;g.id=id;if(g.mesh)scene.remove(g.mesh);
    g.pc=pc;g.ok=track.fits(pc);g.mesh=trackMesh(pc,g.ok?gOK:gNO);g.mesh.position.y=.25;g.to=best;scene.add(g.mesh);
  }
  const overTray=y=>y>H()-$('tray').offsetHeight;
  // ---- touch ----
  const P=new Map();let act=null;const now=()=>performance.now();
  function dragStart(p){ // decide what a finger on the scene is doing
    view.gx=null;if(intro>0){intro=0;Object.assign(view,home);place();}
    if(mode==='build'){
      const e=hitEnd(p.x,p.y);if(e){active=e;sel=null;dirty=true;hand=0;return{m:'draw',id:p.id,laid:[],t:0,from:track.list.slice(),end:e};}
      if(sel){const b=rayTrack(p.x,p.y,2);if(b&&b.pc===sel)return{m:'lift',id:p.id};}
    }else{const c=hitCar(p.x,p.y);if(c)return{m:'car',id:p.id,car:c};}
    return{m:'pan',id:p.id,at:floor(p.x,p.y)};
  }
  function down(e){
    Snd.go();if(e.button)return;const p={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:now(),far:0,k:'scene'};P.set(p.id,p);
    try{cv.setPointerCapture(e.pointerId);}catch(_){}
    const o=act&&P.get(act.id);
    if(o){const rest=o.far<12&&now()-o.t>300;           // a thumb just resting on the glass is ignored
      if(!rest&&(act.m==='pan'||(o.far<12&&!trains.held))){trains.held=null;act={m:'pinch',a:o,b:p};pinch0();return;}
      if(!rest)return;finish(o,true);}
    else if(act)return;
    act=dragStart(p);
  }
  let pz;function pinch0(){const{a,b}=act;pz={d:Math.hypot(a.x-b.x,a.y-b.y),r:Math.atan2(b.y-a.y,b.x-a.x),vd:view.d,yaw:view.yaw,at:floor((a.x+b.x)/2,(a.y+b.y)/2)};}
  function move(e){
    const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;p.far=Math.max(p.far,Math.hypot(p.x-p.sx,p.y-p.sy));
    if(p.k==='tile'){if(!act&&p.sy-p.y>12&&p.far>14){sel=null;act=mode==='build'?{m:'piece',id:p.id,g:{t:p.t,k:p.pk}}:{m:'new',id:p.id};if(mode==='play'){const c=trains.car(p.car);trains.loose.push(c);const f=floor(p.x,p.y);c.mesh.position.set(f.x,2,f.z);c.body={v:new THREE.Vector3(),w:new THREE.Vector3(),q:0,hit:0};act={m:'car',id:p.id,car:c,fresh:1};grab(p);}}}
    if(!act)return;
    if(act.m==='pinch'){const{a,b}=act,d=Math.hypot(a.x-b.x,a.y-b.y);view.d=pz.vd*pz.d/Math.max(30,d);view.yaw=pz.yaw+norm(Math.atan2(b.y-a.y,b.x-a.x)-pz.r);clampV();place();const f=floor((a.x+b.x)/2,(a.y+b.y)/2);view.x+=pz.at.x-f.x;view.z+=pz.at.z-f.z;clampV();place();follow=null;return;}
    if(act.id!==p.id)return;
    if(act.m==='pan'&&p.far>8){const f=floor(p.x,p.y);view.x+=act.at.x-f.x;view.z+=act.at.z-f.z;clampV();place();follow=null;}
    if(act.m==='lift'&&p.far>10){const s=sel,rest=track.list.filter(q=>q!==s);act={m:'piece',id:p.id,back:track.list.slice(),g:{t:s.t==='flex'?'straight':s.t,k:s.k,h:s.at[3]}};sel=null;setList(rest);}
    if(act.m==='piece')moveGhost(act.g,p.x,p.y);
    if(act.m==='car'&&!trains.held&&p.far>8)grab(p);
    if(act.m==='piece'||(act.m==='car'&&trains.held))$('tray').classList.toggle('bin',overTray(p.y)&&(act.m==='car'||!!act.back||p.far>60));
  }
  function grab(p){const c=act.car;trains.held={car:c,pt:null,h:c.body?0:heading(c.pos)+(c.f<0?Math.PI:0)};trains.last=c.body?trains.last:c;follow=null;act.off=null;
    if(!c.body){const q=evalPath(c.pos.pc,c.pos.pi,c.pos.s),f=floor(p.sx,p.sy,q[1]+TOP+1);act.off=[q[0]-f.x,q[2]-f.z];}}
  function hold(p,dt){ // every frame while a car is under a finger
    const h=trains.held;if(!h)return;const c=h.car;
    if(!c.body){const q=evalPath(c.pos.pc,c.pos.pi,c.pos.s),f=floor(p.x,p.y,q[1]+TOP+1);h.pt={x:f.x+act.off[0],y:f.y,z:f.z+act.off[1]};
      const away=Math.hypot(h.pt.x-q[0],h.pt.z-q[2]);
      if((away>5.5&&!rayTrack(p.x,p.y,4.6))||overTray(p.y)){const a=h.h=heading(c.pos)+(c.f<0?Math.PI:0);trains.off(c);c.run=0;c.body={v:new THREE.Vector3(),w:new THREE.Vector3(),q:0,hit:0};trains.loose.push(c);h.h=a;Snd.snap(.5);}}
    else{const b=rayTrack(p.x,p.y,3);let f;if(b){const q=b.pc.paths[b.pi][b.i],a=q[3];f=new THREE.Vector3(q[0],q[1]+.6,q[2]);h.h=Math.cos(a-h.h)<0?a+Math.PI:a;act.rail=b;}else{f=floor(p.x,p.y,1);f.y=0;act.rail=null;}h.pt=f;}
  }
  function letGo(p,a){const h=trains.held;if(!h)return;const c=h.car;trains.held=null;
    if(overTray(p.y)){trains.drop(c);Snd.click();}
    else if(c.body){c.body.q=0;const b=a.rail;if(b){const pos={pc:b.pc,pi:b.pi,s:b.pc.cum[b.pi][b.i],dir:Math.cos(h.h-b.pc.paths[b.pi][b.i][3])<0?-1:1};if(!trains.rail(c,pos))c.body.v.set(6,8,0);}}
    later();}
  function finish(p,quiet){
    const a=act;if(!a)return;const tap=p.far<12&&!quiet;act=null;$('tray').classList.remove('bin');
    if(a.m==='pinch'){const o=a.a===p?a.b:a.a;if(P.has(o.id)){act={m:'pan',id:o.id,at:floor(o.x,o.y)};o.far=20;}return;}
    if(a.m==='draw'){if(a.laid.length){hist.push(a.from);dirty=true;
        const f=floor(p.x,p.y,active?.y||0),t=active&&track.open().filter(o=>o!==active&&Math.hypot(o.x-f.x,o.z-f.z)<7);if(t?.length)join(t);else{const l=a.laid[a.laid.length-1];closed(l,active?null:l.ports[1]);}ease();}
      else if(!tap){const f=floor(p.x,p.y,a.end.y),t=track.open().filter(o=>o!==a.end&&Math.hypot(o.x-f.x,o.z-f.z)<7);if(t.length)join(t);}else{Snd.click();const b=rayTrack(p.x,p.y,1.3),[x,y]=scr(a.end.x+Math.cos(a.end.h)*2,a.end.y+.6,a.end.z+Math.sin(a.end.h)*2);if(b&&Math.hypot(x-p.x,y-p.y)>20)sel=b.pc;}return;}
    if(a.m==='lift'){select(null);return;}
    if(a.m==='pan'&&tap){if(mode==='build'){const b=rayTrack(p.x,p.y,1.9);select(b&&b.pc!==sel?b.pc:null);}
      else{let hit=null,bd=44;for(const pc of track.list)if(pc.t==='split'){const q=evalPath(pc,pc.sw,3.5),[x,y]=scr(q[0],q[1],q[2]),d=Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;hit=pc;}}
        if(hit){if(trains.canSwitch(hit)){hit.sw^=1;dirty=true;Snd.clack(.7);later();}else Snd.no();}}return;}
    if(a.m==='piece'){const g=a.g;if(g.mesh)scene.remove(g.mesh);
      if(overTray(p.y)){if(a.back){hist.push(a.back);dirty=true;pickNext({ports:[]});Snd.click();}}
      else if(g.pc&&g.ok){if(a.back)hist.push(a.back);else push();const at=g.to;setList([...track.list,g.pc]);pickNext(g.pc);Snd.clack();closed(g.pc,at);ease();}
      else{no();if(a.back)setList(a.back);}return;}
    if(a.m==='car'){if(trains.held)letGo(p,a);else if(tap){const c=a.car;trains.tap(c);if(c.run)follow=c;}}
  }
  function up(e){const p=P.get(e.pointerId);if(!p)return;P.delete(p.id);
    if(p.k==='tile'&&!act&&p.far<20&&e.type==='pointerup'){p.el.click2();return;}
    if(act&&(act.id===p.id||act.a===p||act.b===p))finish(p,e.type==='pointercancel');}
  cv.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();view.d*=Math.exp(e.deltaY*.001);clampV();},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
  // drawing track with a finger: lay whichever piece heads best towards it
  function draw(p){
    const a=act;if(now()-a.t<75||!active)return;const f=floor(p.x,p.y,active.y),e=active,d=Math.hypot(f.x-e.x,f.z-e.z),err=Math.abs(norm(Math.atan2(f.z-e.z,f.x-e.x)-e.h));
    const L=a.laid[a.laid.length-1];
    if(L&&err>1.9&&Math.hypot(f.x-L.at[0],f.z-L.at[2])<4.5){a.t=now();a.laid.pop();setList(track.list.filter(q=>q!==L));active=track.open().find(q=>Math.hypot(q.x-L.at[0],q.z-L.at[2])<.2&&Math.abs(q.y-L.at[1])<.2)||null;Snd.click();return;}
    if(d<7||(err>2.1&&d<17))return;
    const c=[['straight',0],['curve',0],['curve',1]].map(([t,k])=>{const pc=make(t,k,e.x,e.y,e.z,e.h),q=pc.ports[1-k],dd=Math.hypot(f.x-q.x,f.z-q.z);return{t,k,s:dd+Math.min(dd,14)*.45*Math.abs(norm(Math.atan2(f.z-q.z,f.x-q.x)-q.h)),pc};}).sort((x,y)=>x.s-y.s);
    for(const x of c.slice(0,2))if(track.fits(x.pc)){a.t=now();const pc=lay(x.t,x.k,true);if(pc)a.laid.push(pc);return;}
    if(now()-(a.bad||0)>700){a.bad=now();shake=.6;}
  }
  // ---- trays ----
  const PIECES=[['straight',0,'Straight'],['curve',0,'Curve left'],['curve',1,'Curve right'],['split',0,'Split'],['ramp',0,'Ramp up'],['ramp',1,'Ramp down'],['cross',0,'Crossing'],['tunnel',0,'Tunnel']];
  const CARS=['steam','coach','gems','logs','diesel','tank','zip','caboose'];
  function thumbs(){
    const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1.086,1,200),w=190,h=175;s.add(new THREE.HemisphereLight('#fff','#d9b48a',2.2));const l=new THREE.DirectionalLight('#fff3dd',2.4);l.position.set(-4,9,6);s.add(l);
    rend.setPixelRatio(1);rend.setSize(w,h,false);rend.setClearColor(0,0);
    const shot=(o,from,pad)=>{s.add(o);const b=new THREE.Box3().setFromObject(o),m=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;c.position.copy(m).add(from.clone().normalize().multiplyScalar(r*pad));c.lookAt(m);rend.render(s,c);const u=cv.toDataURL();s.remove(o);return u;};
    const tile=(row,label,src,ds,fn)=>{const b=document.createElement('button');b.className='tile';b.setAttribute('aria-label',label);Object.assign(b.dataset,ds);if(src){const i=new Image();i.src=src;i.draggable=false;i.alt='';b.append(i);}b.click2=()=>{if(!b.disabled)fn();};
      b.addEventListener('pointerdown',e=>{Snd.go();if(b.disabled||e.button)return;P.set(e.pointerId,{id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:now(),far:0,k:'tile',el:b,t2:0,...(ds.t?{t:ds.t,pk:+ds.k}:{car:ds.car})});});
      b.addEventListener('click',e=>{if(e.detail===0)b.click2();});$(row).append(b);return b;};
    const j=tile('pieces','Join up the track',null,{},()=>{hand=0;sel=null;if(!join())no();});j.id='join';j.classList.add('join');j.innerHTML='<svg width="52" height="52" viewBox="0 0 40 40" stroke-width="4"><path d="M11 30A14 14 0 1 1 29 30" /><path d="M15 34.500h.1M20 36h.1M25 34.500h.1" stroke-width="4.500"/></svg>';
    for(const[t,k,n]of PIECES)tile('pieces',n,shot(trackMesh(make(t,k,0,0,0,-Math.PI/2)),t==='ramp'?new THREE.Vector3(1.5,.75,k?-.5:.5):t==='tunnel'?new THREE.Vector3(.8,.8,1.2):new THREE.Vector3(0,1.7,1),t==='ramp'?4.1:4.4),{t,k},()=>{hand=0;sel=null;if(lay(t,k))ease();});
    for(const k of CARS)tile('cars',k,shot(KINDS[k].build(),new THREE.Vector3(-.75,.62,1.25),4.0),{car:k},()=>addCar(k));
    rend.setClearColor('#f0c58c',1);
  }
  function addCar(kind){
    if(trains.cars.length>=30){no();return;}
    let c=trains.behind(kind);
    if(!c&&track.list.length){c=trains.car(kind);const L=track.list.map(pc=>({pc,d:Math.hypot(pc.at[0]-view.x,pc.at[2]-view.z)})).sort((a,b)=>a.d-b.d);let ok=false;
      for(const{pc}of L){const h=evalPath(pc,0,pc.len[0]/2)[3];if(trains.rail(c,{pc,pi:0,s:pc.len[0]/2,dir:Math.cos(h)<-.01?-1:1},0)){ok=true;break;}}
      if(!ok){trains.scene.remove(c.mesh);c=null;}}
    if(!c){c=trains.car(kind);c.mesh.position.set(view.x,8,view.z);c.body={v:new THREE.Vector3(2,0,1),w:new THREE.Vector3(.5,1,.6),q:0,hit:0};trains.loose.push(c);}
    later();return c;
  }
  function setMode(m){
    if(act){const p=P.get(act.id);if(p)finish(p,true);act=null;}mode=m;document.body.className=m;sel=null;follow=null;swG.visible=m==='play';hand=0;touched=true;
    ends.visible=ring.visible=m==='build';if(m==='play'&&!trains.cars.length&&track.list.length)for(const k of['steam','coach','gems'])addCar(k);
    if(m==='build'){for(const s of trains.sets)s.v=0;if(!active)pickNext({ports:[]});}dirty=true;later();
  }
  // A small hand presses long and wobbles, which a browser click ignores: count any press that ends on or near the button
  const press=(id,fn)=>{const b=$(id);let on=null;
    b.addEventListener('pointerdown',e=>{if(!e.button)on=e.pointerId;});
    b.addEventListener('pointercancel',()=>on=null);
    b.addEventListener('pointerup',e=>{const r=b.getBoundingClientRect(),m=22;if(on===e.pointerId&&!b.disabled&&e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)fn();on=null;});
    b.addEventListener('click',e=>{if(e.detail===0)fn();});}; // keyboard
  press('mode',()=>{Snd.go();Snd.clack(.8);setMode(mode==='build'?'play':'build');});
  press('undo',()=>{Snd.go();undo();});press('turn',turn);press('del',del);
  press('snd',()=>{Snd.go();$('sndw').style.display=Snd.toggle()?'':'none';});
  press('tidy',()=>$('ask').classList.add('on'));press('no',()=>$('ask').classList.remove('on'));
  press('yes',()=>{$('ask').classList.remove('on');for(const c of trains.cars)trains.drop(c);trains.last=null;if(mode==='build'){push();setList([]);active=null;}dirty=true;later();Snd.clack();});
  // ---- frame ----
  let swWas='',intro=0,hand=0,last=0,acc=0,T=0,slow=0,fr=0,puffT=0;
  function tick(dt){
    T+=dt;const p=act&&P.get(act.id);
    if(p&&(act.m==='draw'||act.m==='piece'||(act.m==='car'&&trains.held))&&p.far>12&&!overTray(p.y)){ // scroll when the finger nears an edge
      const w=W(),b=H()-$('tray').offsetHeight,m=Math.min(70,w*.13),ex=p.x<m?p.x/m-1:p.x>w-m?1-(w-p.x)/m:0,ey=p.y<76+m?Math.max(-1,(p.y-76)/m-1):p.y>b-m*.7?1-(b-p.y)/(m*.7):0;
      if(ex||ey){const s=view.d*.62*dt,c=Math.cos(view.yaw),n=Math.sin(view.yaw);view.x+=(ex*c+ey*n)*s;view.z+=(-ex*n+ey*c)*s;clampV();place();if(act.m==='piece')moveGhost(act.g,p.x,p.y);}
    }
    if(p&&act.m==='draw'&&p.far>12)draw(p);
    if(p&&act.m==='car')hold(p,dt);
    if(mode==='play'){acc=Math.min(acc+dt,.05);while(acc>=1/120){trains.step(1/120);acc-=1/120;}
      const f=follow&&follow.run?follow.mesh.position:null;if(follow&&!follow.run)follow=null;if(f&&!act){view.gx=f.x;view.gz=f.z;}
      Snd.rolling(trains.sets.reduce((m,s)=>Math.max(m,Math.abs(s.v)),0));
      puffT-=dt;if(puffT<0){puffT=.22;for(const s of trains.sets)for(const c of s.cars)if(c.kind==='steam'&&c.run){const v=new THREE.Vector3(1.75,3.3,0).applyMatrix4(c.mesh.matrixWorld);emit(v.x,v.y,v.z,{c:'#fffaf0',v:[0,4,0],s0:.3,s1:1.05,life:1});}}
    }else{Snd.rolling(0);for(const c of trains.loose)trains.body(c,Math.min(dt,1/60));}
    trains.draw(dt);
    if(view.gx!=null){const k=1-Math.exp(-dt*3.2);view.x+=(view.gx-view.x)*k;view.z+=(view.gz-view.z)*k;clampV();if(Math.hypot(view.gx-view.x,view.gz-view.z)<.05)view.gx=null;}
    if(intro>0){intro-=dt/2.6;const t=Math.max(0,Math.min(1,intro)),e=t*t*(3-2*t);view.d=home.d+(170-home.d)*e;view.x=home.x+(4-home.x)*e;view.z=home.z+(-34-home.z)*e;view.yaw=-.16*e;}
    place();
    for(const pc of track.list)if(pc.anim<1){pc.anim+=dt*3.4;const a=pc.anim;pc.mesh.visible=a>0||a+dt*3.4>0&&a>-.01;pc.mesh.position.y=a>=1?0:a<=0?0:(1-a)*(1-a)*4;rend.shadowMap.needsUpdate=true;}
    let sw='';for(const pc of track.list)if(pc.t==='split')sw+=pc.sw;if(sw!==swWas){swWas=sw;dirty=true;}
    if(dirty)details();
    for(const f of fx)if(f.t>0){f.t-=dt/f.life;if(f.t<=0){f.m.visible=false;continue;}f.v[1]-=f.g*dt;f.m.position.x+=f.v[0]*dt;f.m.position.y+=f.v[1]*dt;f.m.position.z+=f.v[2]*dt;f.m.scale.setScalar(f.s1+(f.s0-f.s1)*f.t);f.m.material.opacity=Math.min(1,f.t*1.4)*(f.g?1:.8);}
    if(active&&mode==='build'){ring.visible=true;shake=Math.max(0,shake-dt*2.4);const w=shake?Math.sin(shake*30)*.7*shake:0,s=1+Math.sin(T*4.5)*.09;dotG.color.set(shake?'#e04a35':'#2fae55');ring.position.set(active.x+Math.cos(active.h)*2.6-Math.sin(active.h)*w,active.y,active.z+Math.sin(active.h)*2.6+Math.cos(active.h)*w);ring.rotation.y=-active.h;ring.scale.set(s,1,s);}else ring.visible=false;
    for(const pc of track.list){const m=pc===sel?selM:getWood();if(pc.mesh.material!==m)pc.mesh.material=m;}
    const pop=$('pop');pop.classList.toggle('on',!!sel&&!act);if(sel){const q=evalPath(sel,0,sel.len[0]/2),[x,y]=scr(q[0],q[1]+1,q[2]);$('turn').style.display=sel.t==='flex'?'none':'';pop.style.transform=`translate(${Math.max(10,Math.min(W()-130,x-60))}px,${Math.max(76,y-92)}px)`;}
    const hd=$('hand');if(hand&&active&&!act&&intro<=0){const t=(T%2.6)/2.6,o=Math.min(1,Math.max(0,(t-.15)/.6)),e=o*o*(3-2*o),[x,y]=scr(active.x+Math.cos(active.h)*(2.6+e*15),active.y,active.z+Math.sin(active.h)*(2.6+e*15));hd.style.display='block';hd.style.opacity=t<.1?t*10:t>.85?(1-t)/.15:1;hd.style.transform=`translate(${x-20}px,${y-6}px)`;}else hd.style.display='none';
    const foc=trains.held?trains.held.car.mesh.position:follow?follow.mesh.position:mode==='build'&&active?active:null;room.update(cam.position,foc&&foc.x,foc&&foc.z);
    const q=8,sx=Math.round(view.x/q)*q,sz=Math.round(view.z/q)*q,sr=Math.min(130,view.d*.95+18);if(sun.target.position.x!==sx||sun.target.position.z!==sz||Math.abs((sun.r||0)-sr)>6){sun.r=sr;sun.target.position.set(sx,0,sz);sun.position.set(sx+34,96,sz-52);const c=sun.shadow.camera;c.left=c.bottom=-sr;c.right=c.top=sr;c.near=5;c.far=260;c.updateProjectionMatrix();rend.shadowMap.needsUpdate=true;}
    if(mode==='play'||trains.loose.length)rend.shadowMap.needsUpdate=true;
  }
  function frame(t){
    if(G.stop)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);
    if(last&&t-last<200){slow+=((t-last)-slow)*.04;if(++fr>90&&slow>27&&ratio>1){ratio=Math.max(1,ratio-.35);fr=0;size();}}last=t;tick(dt);rend.render(scene,cam);
  }
  // ---- begin ----
  thumbs();rend.shadowMap.autoUpdate=false;
  const okSave=saved&&Array.isArray(saved.p)&&saved.p.length;
  let l=[];
  if(okSave){try{l=saved.p.map(load1).filter(Boolean);if(l.length===saved.p.length)l.forEach((p,i)=>p.sw=saved.sw?.[i]|0);if(saved.v)[view.x,view.z,view.d,view.yaw]=saved.v;}catch(e){l=[];}}
  if(!l.length){ // a railway someone has already started
    let at=[-26,0,28,0];for(const[t,k]of[['straight',0],['straight',0],['split',0],['curve',1],['straight',0],['curve',0],['curve',0],['curve',0],['ramp',0],['straight',0]]){const pc=make(t,k,...at),e=pc.ports[t==='split'?1:1-k];l.push(pc);at=[e.x,e.y,e.z,e.h];}
  }
  setList(l);if(okSave&&saved.c)try{trains.load(saved.c);}catch(e){}
  clampV();size();pickNext(l[l.length-1]);for(const p of l)p.anim=1;hand=okSave?0:1;setMode(okSave&&saved.m==='play'?'play':'build');if(!okSave)hand=1;home={...view};intro=okSave?1:1.35;
  addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(document.hidden){try{localStorage.setItem(SAVE,JSON.stringify(state()));}catch(e){}Snd.sleep();}else{last=0;rend.shadowMap.needsUpdate=true;Snd.wake();}});
  cv.addEventListener('webglcontextrestored',()=>{dirty=true;});
  window.claude?.hot?.snapshot?.(state);
  G={...G,track,trains,view,state,tick,scr,lay,join,undo,setMode,addCar,setList,trackG,render:()=>rend.render(scene,cam),get active(){return active;},set active(p){active=p;dirty=true;},get mode(){return mode;},get sel(){return sel;},get act(){return act;}};
  requestAnimationFrame(frame);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),450);
}
{
  const boot=d=>{let s=d&&d.p?d:null;if(!s)try{s=JSON.parse(localStorage.getItem(SAVE));}catch(e){}start(s);};
  requestAnimationFrame(()=>setTimeout(()=>{if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);},0));
}
