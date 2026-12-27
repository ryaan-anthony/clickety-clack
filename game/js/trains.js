// Wooden trains: models, magnets, rolling, falling off.
const KINDS={};
const pal={red:'#d63f2f',blue:'#2469b3',yel:'#f4b52c',grn:'#3d9150',crm:'#fff0d2',blk:'#33302f',wood:'#e4b06e',wdk:'#b5763c'};
const gc={},rb=(w,h,d,r)=>gc[[w,h,d,r]]??=rboxGeo(w,h,d,r);
const cyl=(r,l,n=20,r2=r)=>gc['c'+[r,l,n,r2]]??=new THREE.CylinderGeometry(r2,r,l,n);
const mats={};for(const k in pal)mats[k]=paint(pal[k],{roughness:.38});mats.metal=new THREE.MeshStandardMaterial({color:'#dfe3e6',roughness:.25,metalness:.6});mats.glass=paint('#9fdcf2',{roughness:.12});
// all cars point along +x, y=0 is the top of the track
function chassis(g,len,c){
  add(g,rb(len,.5,1.7,.12),mats[c],0,.5,0);
  for(const x of[-len*.31,len*.31])for(const z of[-.83,.83]){const w=add(g,cyl(.52,.26),mats.blk,x,.52,z),h=add(g,cyl(.2,.3,12),mats.yel,x,.52,z);w.rotation.x=h.rotation.x=Math.PI/2;}
  for(const s of[-1,1]){const m=add(g,cyl(.27,.34,16),mats.metal,s*(len/2+.13),.8,0);m.rotation.z=Math.PI/2;}
}
const lay=(m)=>{m.rotation.z=Math.PI/2;return m;};
function def(k,len,engine,build){KINDS[k]={len:len+.6,engine,build(){const g=new THREE.Group();build(g,len);return g;}};}
def('steam',5.2,1,(g,l)=>{chassis(g,l,'blk');lay(add(g,cyl(.82,3.2,24),mats.red,.75,1.72,0));lay(add(g,cyl(.86,.3,24),mats.blk,2.35,1.72,0));lay(add(g,cyl(.6,.1,20),mats.yel,2.53,1.72,0));
  for(const x of[-.3,1.3])lay(add(g,cyl(.85,.16,24),mats.yel,x,1.72,0));
  add(g,rb(1.5,1.35,1.8,.12),mats.red,-1.65,.95,0);for(const x of[-2.2,-1.1])for(const z of[-.75,.75])add(g,rb(.2,.6,.2,.05),mats.red,x,2,z);add(g,rb(2,.24,2.05,.1),mats.blk,-1.65,2.5,0);
  add(g,cyl(.24,.7,16,.36),mats.blk,1.75,2.45,0);add(g,new THREE.SphereGeometry(.36,16,12),mats.yel,.5,2.5,0);});
def('diesel',5.4,1,(g,l)=>{chassis(g,l,'yel');add(g,rb(4.9,1.15,1.8,.28),mats.blue,0,.9,0);add(g,rb(2.7,.95,1.66,.3),mats.blue,-.4,1.75,0);add(g,rb(4.95,.24,1.84,.08),mats.yel,0,1.2,0);
  add(g,rb(.2,.5,1.2,.08),mats.glass,.93,1.98,0);for(const x of[-1.2,-.3,.45])for(const z of[-.8,.8])add(g,rb(.6,.46,.16,.07),mats.glass,x,1.98,z);
  for(const z of[-.5,.5])lay(add(g,cyl(.18,.12,14),mats.crm,2.46,1.65,z));});
def('zip',5.4,1,(g,l)=>{chassis(g,l,'crm');add(g,rb(3.6,1.6,1.8,.4),mats.grn,-.85,.9,0);const n=add(g,new THREE.SphereGeometry(1,24,18),mats.grn,.9,1.45,0);n.scale.set(1.65,.98,.9);add(g,rb(3.8,.26,1.86,.08),mats.crm,-.75,1.3,0);
  const w=add(g,new THREE.SphereGeometry(1,20,14),mats.glass,1.02,1.72,0);w.scale.set(1.1,.7,.7);for(const x of[-2,-1.1,-.2])for(const z of[-.84,.84])add(g,rb(.55,.44,.16,.07),mats.glass,x,1.78,z);});
def('coach',4.8,0,(g,l)=>{chassis(g,l,'blk');add(g,rb(4.4,1.4,1.75,.14),mats.yel,0,.95,0);add(g,rb(4.7,.3,1.95,.14),mats.red,0,2.3,0);for(const x of[-1.5,-.5,.5,1.5])for(const z of[-.82,.82])add(g,rb(.66,.62,.16,.07),mats.glass,x,1.4,z);});
def('logs',4.8,0,(g,l)=>{chassis(g,l,'grn');for(const x of[-1.5,1.5])for(const z of[-.76,.76])add(g,rb(.22,1,.2,.05),mats.grn,x,.95,z);
  for(const[y,z]of[[1.32,-.36],[1.32,.36],[1.93,0]]){lay(add(g,cyl(.35,4,14),mats.wdk,0,y,z));lay(add(g,cyl(.29,4.04,14),mats.wood,0,y,z));}});
def('gems',4.8,0,(g,l)=>{chassis(g,l,'blk');add(g,rb(4.3,.3,1.75,.1),mats.blue,0,.95,0);for(const z of[-.8,.8])add(g,rb(4.3,.95,.18,.06),mats.blue,0,1,z);for(const x of[-2.1,2.1])add(g,rb(.18,.95,1.7,.06),mats.blue,x,1,0);
  const c=['red','yel','grn','crm'];for(let i=0;i<22;i++)add(g,gc.gem??=new THREE.SphereGeometry(.36,12,10),mats[c[i%4]],-1.7+(i%8)*.485,1.62+(i>15?.42:0)+(i%3)*.08,((i*7)%3-1)*.47);});
def('tank',4.8,0,(g,l)=>{chassis(g,l,'blk');lay(add(g,cyl(.84,3.6,24),mats.crm,0,1.75,0));for(const s of[-1,1]){const e=add(g,new THREE.SphereGeometry(.84,20,14),mats.crm,s*1.8,1.75,0);e.scale.x=.4;}lay(add(g,cyl(.87,.5,24),mats.blue,0,1.75,0));add(g,cyl(.34,.35,16),mats.blue,0,2.6,0);});
def('caboose',4.6,0,(g,l)=>{chassis(g,l,'blk');add(g,rb(3.3,1.4,1.7,.14),mats.red,0,.95,0);add(g,rb(4.4,.24,1.95,.1),mats.crm,0,2.28,0);add(g,rb(1.3,.36,1.2,.1),mats.red,0,2.42,0);for(const x of[-.9,.9])for(const z of[-.8,.8])add(g,rb(.7,.6,.16,.07),mats.glass,x,1.4,z);for(const x of[-2,2])for(const z of[-.7,0,.7])add(g,rb(.12,1.4,.12,.04),mats.yel,x,.95,z);});

const GRAV=42,tmpV=()=>new THREE.Vector3();
class Trains{
  constructor(scene,track,fx){this.scene=scene;this.track=track;this.fx=fx;this.sets=[];this.loose=[];this.held=null;this.last=null;}
  get cars(){return[...this.sets.flatMap(s=>s.cars),...this.loose];}
  car(kind){const m=KINDS[kind].build();this.scene.add(m);return{kind,len:KINDS[kind].len,engine:KINDS[kind].engine,mesh:m,f:1,run:0,lastDir:1,pos:null,body:null,set:null,hop:0};}
  drop(c){this.off(c);this.scene.remove(c.mesh);if(this.held?.car===c)this.held=null;}
  off(c){ // take a car out of whatever it is in
    const i=this.loose.indexOf(c);if(i>=0)this.loose.splice(i,1);
    const s=c.set;if(s){const k=s.cars.indexOf(c),a=s.cars.slice(0,k),b=s.cars.slice(k+1);this.sets.splice(this.sets.indexOf(s),1);for(const x of[a,b])if(x.length)this.mk(x,s.v);c.set=null;}
  }
  mk(cars,v=0,cool=0){const s={cars,v,cool};for(const c of cars)c.set=s;this.sets.push(s);return s;}
  flip(s){s.cars.reverse();for(const c of s.cars){c.pos.dir*=-1;c.f*=-1;}s.v*=-1;}
  free(pos,len,skip){const p=evalPath(pos.pc,pos.pi,pos.s);for(const s of this.sets)for(const c of s.cars){if(c===skip)continue;const q=c.xyz||evalPath(c.pos.pc,c.pos.pi,c.pos.s);
    if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<(len+c.len)/2-.45)return false;}return true;}
  // put a car on the track at (or beside) a position
  rail(c,pos,seek=30){
    const at=(d)=>{const p={...pos};return advance(p,d)?null:p;};
    for(let d=0;d<=seek;d+=.5)for(const s of d?[1,-1]:[1]){const p=at(s*d);if(p&&this.free(p,c.len,c)){this.off(c);c.body=null;c.pos=p;c.f=1;c.run=0;c.hop=1;c.xyz=null;this.mk([c]);this.last=c;this.fx.clack(.5);return true;}}
    return false;
  }
  behind(kind){ // add to the end of the train last played with
    const s=this.last?.set;if(!s)return null;const c=this.car(kind);
    for(const e of[-1,1]){const n=e<0?s.cars[s.cars.length-1]:s.cars[0],p={...n.pos};if(advance(p,e*(n.len+c.len)/2))continue;if(!this.free(p,c.len))continue;
      c.pos=p;c.f=1;c.set=s;c.hop=1;e<0?s.cars.push(c):s.cars.unshift(c);this.fx.snap();return c;}
    this.scene.remove(c.mesh);return null;
  }
  tumble(c,v,kick=0){
    const h=heading(c.pos)+(v<0?Math.PI:0);this.off(c);c.run=0;
    const m=c.mesh,sp=Math.abs(v);c.body={v:new THREE.Vector3(Math.cos(h)*sp,kick*6,Math.sin(h)*sp),w:new THREE.Vector3(-Math.sin(h),0,Math.cos(h)).multiplyScalar(-(1.2+sp*.09)).add(new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(1.5+kick*6)),q:0,hit:0};
    m.position.y+=.05;this.loose.push(c);if(this.held?.car===c)this.held=null;
  }
  // make every car agree with the current track after building
  recheck(){const live=new Set(this.track.list);for(const s of[...this.sets])for(const c of[...s.cars])if(!live.has(c.pos.pc)){this.tumble(c,0);}
    // cut trains whose track no longer connects
    for(const s of[...this.sets])for(let i=1;i<s.cars.length;i++){const a=s.cars[i-1],b=s.cars[i],p=pointAt(a.pos,-(a.len+b.len)/2),q=evalPath(b.pos.pc,b.pos.pi,b.pos.s);
      if(Math.hypot(p[0]-q[0],p[2]-q[2])>1){const A=s.cars.slice(0,i),B=s.cars.slice(i);this.sets.splice(this.sets.indexOf(s),1);this.mk(A);this.sets.push({cars:B,v:0,cool:0});for(const c of B)c.set=this.sets[this.sets.length-1];break;}}}
  tap(c){
    if(c.body){c.body.v.y=9;c.body.w.x+=4;c.body.q=0;return;}
    this.last=c;
    if(c.engine){if(c.run){c.run=0;this.fx.click();}else{c.run=c.lastDir;this.fx.whistle(c.kind);}c.hop=.6;return;}
    const s=c.set,i=s.cars.indexOf(c);c.hop=1;if(s.cars.length<2){this.fx.click();return;}
    // pull the magnets apart on the side nearest the engine
    const e=s.cars.findIndex(x=>x.engine),cut=e<0||e<i?Math.max(i,1):i+1,A=s.cars.slice(0,cut),B=s.cars.slice(cut);
    this.sets.splice(this.sets.indexOf(s),1);this.mk(A,s.v+5,.7);if(B.length)this.mk(B,s.v-5,.7);this.fx.snap(.6);
  }
  canSwitch(pc){return!this.sets.some(s=>s.cars.some(c=>{const q=c.xyz;return q&&Math.hypot(q[0]-pc.at[0],q[2]-pc.at[2])<12&&(c.pos.pc===pc||[-c.len/2-.5,c.len/2+.5].some(o=>{const p={...c.pos};advance(p,o);return p.pc===pc;}));}));}
  step(dt){
    // speeds
    for(const s of this.sets){
      s.cool-=dt;const h=this.held,mine=h&&h.car.set===s;let drive=0,n=0,slope=0;
      for(const c of s.cars){if(c.run){drive+=c.run*c.f;n++;}slope+=evalPath(c.pos.pc,c.pos.pi,c.pos.s)[4]*c.pos.dir;}slope/=s.cars.length;
      if(mine&&h.pt){const c=h.car,p=evalPath(c.pos.pc,c.pos.pi,c.pos.s),a=heading(c.pos),d=(h.pt.x-p[0])*Math.cos(a)+(h.pt.z-p[2])*Math.sin(a);
        const want=Math.max(-48,Math.min(48,Math.abs(d)<.12?0:d*13));s.v+=(want-s.v)*Math.min(1,dt*22);
        if(Math.abs(s.v)>2)for(const e of s.cars)if(e.engine){e.lastDir=Math.sign(s.v)*e.f;if(e.run)e.run=e.lastDir;}}
      else if(n)s.v+=((drive/n)*(14-slope*Math.sign(drive||1)*10)-s.v)*Math.min(1,dt*2.2);
      else{if(Math.abs(slope)>.05)s.v-=slope*GRAV*.75*dt;s.v*=Math.exp(-dt*.45);const f=2.2*dt;s.v=Math.abs(s.v)<=f&&Math.abs(slope)<.05?0:s.v-Math.sign(s.v)*Math.min(f,Math.abs(s.v));}
    }
    // move
    for(const s of[...this.sets]){
      if(!s.v)continue;const gone=[];
      for(const c of s.cars){const a=c.pos.pc;if(advance(c.pos,s.v*dt))gone.push(c);if(c.pos.pc!==a)this.fx.joint(Math.abs(s.v));}
      for(const c of gone){this.tumble(c,s.v);this.fx.fall();}
    }
    for(const s of this.sets)for(const c of s.cars)c.xyz=evalPath(c.pos.pc,c.pos.pi,c.pos.s);
    this.meet();
    for(const c of this.loose)this.body(c,dt);
  }
  meet(){
    for(let i=0;i<this.sets.length;i++)for(let j=i+1;j<this.sets.length;j++){
      const A=this.sets[i],B=this.sets[j];
      for(const a of A.cars)for(const b of B.cars){
        const D=(a.len+b.len)/2,c=Math.hypot(a.xyz[0]-b.xyz[0],a.xyz[1]-b.xyz[1],a.xyz[2]-b.xyz[2]);if(c>D+.9)continue;
        const calm=A.cool<0&&B.cool<0;
        for(const e of[1,-1]){
          if(a!==(e>0?A.cars[0]:A.cars[A.cars.length-1]))continue;
          const q={...a.pos};if(advance(q,e*Math.min(c,D)))continue;const p=evalPath(q.pc,q.pi,q.s);if(Math.hypot(p[0]-b.xyz[0],p[1]-b.xyz[1],p[2]-b.xyz[2])>1.1)continue;
          const same=Math.cos(heading(q)-heading(b.pos))>0,end=(e>0)===same?B.cars[B.cars.length-1]:B.cars[0];if(b!==end)continue;
          if(!calm){if(c<D){const r=(D-c)/2;this.shift(A,-e*r);this.shift(B,(same?e:-e)*r);}return;}
          if(!same)this.flip(B);
          this.shift(B,e*(D-c)); // close (or open) the gap so the magnets touch
          const na=A.cars.length,nb=B.cars.length,h=this.held?.car.set,v=h===A?A.v:h===B?B.v:(A.v*na+B.v*nb)/(na+nb);
          const cars=e>0?[...B.cars,...A.cars]:[...A.cars,...B.cars];this.sets=this.sets.filter(s=>s!==A&&s!==B);this.mk(cars,v);
          this.fx.snap(1,a.xyz,b.xyz);return;
        }
        // not in line: a crash at a crossing or a split
        const near=[];for(const o of[-1.5,0,1.5])for(const u of[-1.5,0,1.5]){const p=pointAt(a.pos,o),q=pointAt(b.pos,u);near.push(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));}
        if(Math.min(...near)<1.9){const va=Math.abs(A.v),vb=Math.abs(B.v);if(va+vb<.5)continue;
          const[S,V,v]=va>=vb?[A,b,va]:[B,a,vb],h=heading((va>=vb?a:b).pos)+(S.v<0?Math.PI:0);
          if(this.held?.car===V)continue;S.v*=.6;this.tumble(V,0,.8);V.body.v.x+=Math.cos(h)*(4+v*.6);V.body.v.z+=Math.sin(h)*(4+v*.6);this.fx.fall(1);return;}
      }
    }
  }
  shift(s,d){for(const c of s.cars){advance(c.pos,d);c.xyz=evalPath(c.pos.pc,c.pos.pi,c.pos.s);}}
  ground(x,y,z){let g=0;this.track.near(x,z,1.3,q=>{if((q[0]-x)**2+(q[2]-z)**2<1.6&&q[1]+TOP>g&&y>q[1]+TOP-.9)g=q[1]+TOP;});return g;}
  body(c,dt){
    const m=c.mesh,b=c.body;
    if(this.held?.car===c&&this.held.pt){const t=this.held.pt,k=Math.min(1,dt*18);m.position.x+=(t.x-m.position.x)*k;m.position.z+=(t.z-m.position.z)*k;m.position.y+=(t.y+2.2-m.position.y)*k;
      const e=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-(this.held.h||0));m.quaternion.slerp(e,k*.7);b.v.set(0,0,0);b.w.set(0,0,0);b.q=0;return;}
    // trains push things out of their way
    for(const s of this.sets)if(Math.abs(s.v)>1)for(const o of s.cars){const dx=m.position.x-o.xyz[0],dz=m.position.z-o.xyz[2],d=Math.hypot(dx,dz);
      if(d<4&&Math.abs(m.position.y-o.xyz[1])<2.5){const h=heading(o.pos)+(s.v<0?Math.PI:0),side=dx*-Math.sin(h)+dz*Math.cos(h)>=0?1:-1,p=Math.abs(s.v)*.5;b.v.x=Math.cos(h)*p-Math.sin(h)*side*7;b.v.z=Math.sin(h)*p+Math.cos(h)*side*7;b.v.y=Math.max(b.v.y,3);b.w.y+=side*.6;b.q=0;}}
    if(b.q>.6)return;
    for(const o of this.loose)if(o!==c){const dx=m.position.x-o.mesh.position.x,dz=m.position.z-o.mesh.position.z,d=Math.hypot(dx,dz)||.01;if(d<2.6&&Math.abs(m.position.y-o.mesh.position.y)<2){b.v.x+=dx/d*30*dt;b.v.z+=dz/d*30*dt;o.body.q=0;}}
    const up=new THREE.Vector3(0,1.15,0).applyQuaternion(m.quaternion),com=m.position.clone().add(up);
    b.v.y-=GRAV*dt;com.addScaledVector(b.v,dt);const wl=b.w.length();
    if(wl>1e-4)m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(b.w.clone().divideScalar(wl),wl*dt)).normalize();
    const I=(c.len*c.len+6)/12,hx=c.len/2-.2;let touch=0,deep=0;
    for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){
      const r=new THREE.Vector3(sx*hx,sy*1.12,sz*.9).applyQuaternion(m.quaternion),y=com.y+r.y,g=this.ground(com.x+r.x,y,com.z+r.z);if(y>=g)continue;
      touch++;deep=Math.max(deep,g-y);const vp=b.w.clone().cross(r).add(b.v);
      if(vp.y<0){const e=vp.y<-5?.32:0,j=-(1+e)*vp.y/(1+(r.z*r.z+r.x*r.x)/I);
        const ft=Math.hypot(vp.x,vp.z),fr=ft>1e-3?Math.min(j*.45,ft*.5)/ft:0,J=new THREE.Vector3(-vp.x*fr,j,-vp.z*fr);
        b.v.add(J);b.w.addScaledVector(r.clone().cross(J),1/I);
        if(-vp.y>7&&b.hit<=0){this.fx.thud(Math.min(1,-vp.y/25));b.hit=.12;}}}
    b.hit-=dt;if(deep)com.y+=deep*.5;
    if(touch){b.v.multiplyScalar(1-dt*.8);b.w.multiplyScalar(1-dt*2.5);}
    const X=ROOM.x-3,Z=ROOM.z-2;if(Math.abs(com.x)>X){com.x=Math.sign(com.x)*X;b.v.x*=-.4;}if(com.z<-Z||com.z>Z+15){com.z=Math.max(-Z,Math.min(Z+15,com.z));b.v.z*=-.4;}
    for(const o of OBST)if(com.x>o[0]&&com.x<o[2]&&com.z>o[1]&&com.z<o[3]&&com.y<12){const d=[com.x-o[0],o[2]-com.x,com.z-o[1],o[3]-com.z],k=d.indexOf(Math.min(...d));if(k<2){com.x=k?o[2]:o[0];b.v.x*=-.4;}else{com.z=k>2?o[3]:o[1];b.v.z*=-.4;}}
    if(touch&&b.v.lengthSq()<.8&&b.w.lengthSq()<.5)b.q+=dt;else b.q=0;
    m.position.copy(com).sub(new THREE.Vector3(0,1.15,0).applyQuaternion(m.quaternion));
  }
  draw(dt){
    for(const s of this.sets)for(const c of s.cars){
      const w=c.len*.28,a=pointAt(c.pos,w),b=pointAt(c.pos,-w),m=c.mesh;
      const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;let y=(a[1]+b[1])/2+TOP;c.hop=Math.max(0,c.hop-dt*3.2);y+=Math.sin(c.hop*Math.PI)*.9*(c.hop>0);
      const dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2];
      m.position.set(x,y,z);m.rotation.set(0,-Math.atan2(dz,dx)+(c.f<0?Math.PI:0),Math.atan2(dy,Math.hypot(dx,dz))*c.f,'YXZ');
    }
  }
  save(){const L=this.track.list;return this.sets.map(s=>s.cars.map(c=>[c.kind,c.f,L.indexOf(c.pos.pc),c.pos.pi,+c.pos.s.toFixed(3),c.pos.dir]));}
  load(d){for(const s of d||[]){const cs=s.filter(a=>KINDS[a[0]]&&this.track.list[a[2]]?.paths[a[3]]).map(a=>{const c=this.car(a[0]);c.f=a[1];c.pos={pc:this.track.list[a[2]],pi:a[3],s:a[4],dir:a[5]};return c;});if(cs.length){this.mk(cs);this.last=cs[0];}}}
}
